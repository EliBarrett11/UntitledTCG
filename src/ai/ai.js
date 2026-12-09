// The AI opponent: a greedy one-move player (adapted from the old game's AI). It takes every legal
// action from legalActions, tries each on a copy of its own view of the state through applyAction,
// scores the result, and plays the best. It never edits state directly and never sees the other
// player's hand, Draw Pile or face-down Strats. Its small random tie-break comes from a seeded generator.
import { applyAction, legalActions, resolveStrats, drainTriggers, opponentOf, creaturesOf, isReady, dominantOf, lastBattleDominant, boosted, actionKey, locationKey, emptySpaces, guardsOf, keywordAmount, occupantAt, primeNextRound, isVeiled, besideOf, locationAt } from '../engine/game.js';
import { isCreature } from '../engine/cards.js';
import { RULES, dominanceRenown } from '../engine/rules.js';
import { baseEnergyFor } from '../engine/energy.js';
import { makeRng } from '../engine/random.js';
import { viewFor } from '../engine/view.js';

// The AI's view (stage M): the engine's viewFor, the same view a friend gets online. The other player's hand and
// Draw Pile are unknown cards (only how many), and the other player's sealed Strats are unknown; the AI leaves those
// Strats out of its look-ahead (it can't know what they'll do), and drops the log, which keeps look-ahead copies small.
//
// Two things the AI has always used in its look-ahead are put back, so that it plays exactly as it did before
// stage M: its own Draw Pile (in order) and the random-number state. With them hidden too, it plays differently
// (a reading for Elliott's approval; see docs/03-look-and-feel.md section 13).
export function hiddenView(s, who) {
  const v = viewFor(s, who);
  const own = { ...v.players[who], drawPile: s.players[who].drawPile };
  // (Stage NC3-3, the Intercepted Letter: the other player's hand as the AI saw it, while the look lasts, if they haven't
  // drawn or played since (the same number of cards): only what the state records, never more.)
  const foe = opponentOf(who);
  const seen = own.peek?.cards;
  let fp = seen && seen.length === v.players[foe].hand.length ? { ...v.players[foe], hand: structuredClone(seen) } : v.players[foe];
  // (Stage NC3-4, Hex of Forgetting's Favour: while its player chooses, it sees the other player's hand: the choice's
  // options are those cards, and a Campaign reward, which is face up anyway.)
  const hex = s.choices?.[0];
  if (hex?.kind === 'hexChoose' && hex.who === who) fp = { ...fp, hand: [...fp.hand.filter((c) => c.reward), ...hex.options.map((o) => structuredClone(o.card))] };
  return { ...v, rng: s.rng, players: { ...v.players, [who]: own, [foe]: fp }, log: [], events: [], strats: v.strats.filter((x) => x.owner === who) };
}

// A sealed Strat changes nothing yet, so a state with the AI's own pending Strats is judged partly as if they had
// resolved: STRAT_WEIGHT of the resolved board, the rest as it stands (the discount for the delay, and the risk
// that it fizzles or is Reacted to).
export const STRAT_WEIGHT = 0.7;
export function evaluate(s, who) {
  if (s.phase === 'gameOver' || !s.strats?.some((x) => x.owner === who)) return evaluateNow(s, who);
  const t = structuredClone(s);
  t.reactWindow = null;
  t.events = [];
  t.log = [];
  resolveStrats(t, who, 'turn');
  t.reactWindow = null;
  drainTriggers(t);
  return STRAT_WEIGHT * evaluateNow(t, who) + (1 - STRAT_WEIGHT) * evaluateNow(s, who);
}

// How good a state is for `who`, as it stands.
function evaluateNow(s, who) {
  const foe = opponentOf(who);
  if (s.phase === 'gameOver') return s.winner === who ? 1e6 : s.winner ? -1e6 : 0;
  const side = (w) => {
    const p = s.players[w];
    let v = p.renown * 1.6;
    v += p.hand.reduce((n, c) => n + (c.cardType === 'Item' ? 0.2 : c.cardType === 'Hidden' ? 0.45 : isCreature(c) ? 0.5 + 0.03 * c.level : 0.5), 0);
    // Stage P: a card Retained for its Prime next Round (Prime is public: every card's Prime is on its face).
    v += p.hand.reduce((n, c) => n + (c.retained && primeNext(s, c) ? PRIME_HOLD : 0), 0);
    v += p.hand.reduce((n, c) => n + honedWorth(c), 0);
    // (Stage NC3-3: a Patient card Retained for its On Retain (Ysra) costs no draw: kept for that.)
    v += p.hand.reduce((n, c) => n + (c.retained && retainsFree(c) ? RETAIN_FREE : 0), 0);
    // (Stage NC3-1: the Loremaster's "next creature counts as at its Prime", while it's waiting.)
    if (p.nextPrime === s.round) v += 0.8;
    v += p.gold * 0.3;
    // (Stage NC4, A Good Bargain's Favour: the next Item this Round costs 1 less.)
    if (p.nextItemDiscount?.round === s.round) v += NEXT_ITEM * p.nextItemDiscount.amount;
    if (s.market.soldOut?.by === w) v += 0.4;
    for (const q of p.quests.filter((x) => !x.complete)) v += (2 * q.progress) / q.quest.need;
    v += shutValue(s, w);
    for (const { card } of creaturesOf(s, w)) {
      v += Math.max(0, card.attack) * 0.9 + card.currentHealth * 0.45 + (isReady(s, card) ? 0.5 : 0) + guardsOf(card).length * 0.3;
      // (Stage NC3-4: Health that ends at Dusk (Updraft's React) is worth less than the board shows, beyond the hit it answers.)
      v -= (card.tempHealth ?? 0) * TEMP_HEALTH_LOSS;
      // (Stage BP1c: an On Defeat in any of its triggers, Mott's draw too, which is his second.)
      v += keywordAmount(card, 'armour') * 0.6 + keywordAmount(card, 'riposte') * 0.5 + ((card.triggers ?? [card.trigger]).some((t) => t?.on === 'defeat') ? 0.5 : 0);
      v += newAbilitiesValue(card);
      v += batch2Value(s, w, card);
      v += nc4Value(s, w, card);
      // Stage N2: a Frozen creature misses next Round: it can't attack, and being Spent, it can't hit back. The
      // look-ahead sees an attacker Frozen by a Chill creature, so attacking one costs that Round in the score.
      if (card.frozen) v -= FROZEN_COST + Math.max(0, card.attack) * 0.35;
      // Stage NC3-3: a Cursed Crown on an enemy creature pays its giver Renown when it falls: worth more the nearer it is to
      // falling (a hurt or fragile creature), counted for the giver.
      const crown = (card.held?.ops ?? []).find((o) => o.op === 'defeatRenown');
      if (crown && card.held.givenBy && card.held.givenBy !== w) v -= crownWorth(card, crown.amount);
    }
    // Stage B1: against an enemy with Cleave, creatures side by side take its splash: keep them spread out.
    if (cleaveAgainst(s, w)) for (const { card, space } of creaturesOf(s, w)) v -= besideOf(s, w, space, card).filter((o) => o.space > space).length * CLEAVE_CROWD;
    return v;
  };
  let dom = 0;
  for (const l of s.locations) {
    const d = dominantOf(s, l);
    // (Stage R: Renown by the Location's width; a Legendary's own Location has no countdown: valued as 2 more Dusks.)
    if (d) dom += (d === who ? 1 : -1) * dominanceRenown(l.width) * (l.roundsLeft ?? 2) * 1.6 * 0.8;
    // (Stage NC3-3, The Watchtower: holding it draws a card at each Dawn: worth about a card a Round, while it lasts.
    // Not one placed this Round: it doesn't draw for that Dusk.)
    if (d && (l.passive?.ops ?? []).some((o) => o.op === 'dominatedDraw')) dom += (d === who ? 1 : -1) * WATCH_DRAW * Math.max(0, (l.roundsLeft ?? 1) - (l.placedRound === s.round ? 1 : 0));
  }
  if (s.lastBattle) {
    const d = lastBattleDominant(s);
    if (d) dom += (d === who ? 1 : -1) * boosted(s, RULES.perLastBattleDominance) * 1.6 * 0.8;
  }
  const me = s.players[who];
  // Energy left this Round is worth something on either player's turn (a React or a Strat spends it too).
  // (Stage NC3-3: a crown counted against its holder's side is the giver's gain.)
  return side(who) - side(foe) + dom + (s.phase === 'battle' ? me.baseEnergy * 0.3 : 0) - me.exhaust.length * 0.6;
}

// Stage NC3-3: what the new set's standing values are worth beyond the board.
export const RETAIN_FREE = 1;   // (a card kept through Dusk with no draw lost is about a card gained)
export const WATCH_DRAW = 0.6;
export const SEEN_REACT = 0.5;
// Stage NC3-4: what a card Hexed away is worth beyond the hand's count, over how many they hold.
export const HEX_FEW = 2.5;
export const TEMP_HEALTH_LOSS = 0.3;
const retainsFree = (c) => !!c?.keywords?.patient && (c.triggers ?? [c.trigger]).some((t) => t?.on === 'retain');
// The chance a crowned creature falls soon: higher the less Health it has left.
const crownWorth = (card, amount) => amount * 1.6 * Math.min(0.8, Math.max(0.2, 1.5 / Math.max(1, card.currentHealth)));

// Stage N2: what being Frozen costs a creature, beyond its Attack's share (about a Round of being Ready).
export const FROZEN_COST = 0.6;

// Stage N: what Batch 1's abilities are worth on a creature, beyond what the board already shows. Venom and Chill
// make the creatures they touch Spent (Chill: Frozen, for a Round more, since stage N2) (the look-ahead sees that, when it happens); an unused Undying is about two more
// Health; Soaring reaches past Shields; Frenzy is worth more the more it's hurt (its Attack already counts the +2);
// Tinker grows with every Item bought; a trigger that keeps working (Rally, On Attack, On Dawn, On Dusk) is worth a
// little each.
const ONGOING = new Set(['rally', 'attack', 'dawn', 'dusk', 'triumph', 'wounded', 'conquest', 'action']);
export function newAbilitiesValue(card) {
  let v = 0;
  const has = (k) => keywordAmount(card, k) > 0 || !!card.keywords?.[k] || !!card.locKw?.[k] || !!card.tempKw?.[k] || (card.held?.ops ?? []).some((o) => o.op === 'keyword' && o.keyword === k);
  if (has('venom')) v += 0.6;
  if (has('chill')) v += 0.7;   // (stage N2: Frozen keeps attackers off it for a Round)
  // (Stage NC3-4: an Undying or Soaring only until Dusk (Grave Pact's and Updraft's React) is worth little beyond the
  // hit it answers, which the look-ahead already sees: so the React is saved for a creature about to fall.)
  const lasting = (k) => has(k) && !(card.tempKw?.[k] && !card.keywords?.[k] && !card.permKw?.[k] && !card.locKw?.[k]);
  if (has('undying') && !card.undyingUsed) v += lasting('undying') ? 0.45 * 2.5 : 0.1;
  if (has('soaring')) v += lasting('soaring') ? 0.5 : 0.1;
  if (has('tinker')) v += 0.4;
  if (has('frenzy') && card.currentHealth >= card.health) v += 0.3;
  v += (card.triggers ?? []).filter((t) => ONGOING.has(t.on) && !(t.prime && !card.primeSummon)).length * 0.5;
  // Stage NC3-3: Ysra grows with each Release (and the Oracle draws); the Ravener feeds on defeats near it; the Hook pulls.
  if (card.releaseAttack) v += 0.3 * card.releaseAttack + (card.releaseDraw ? 0.4 : 0);
  if (card.feedOnDefeat) v += 0.3 * ((card.feedOnDefeat.attack ?? 0) + (card.feedOnDefeat.health ?? 0));
  if ((card.held?.ops ?? []).some((o) => o.op === 'pullTarget')) v += 0.3;
  return v;
}

// Stage B1: what set 1's abilities are worth beyond what the board already shows (Inspire's Attack is already on its
// neighbours). Veiled keeps it out of reach until it strikes; Drain is worth more Health in a trade (about its Attack
// again, as Health, when it's hurt); Regrow is healing over time, worth more on a hurt creature; Cleave reaches the
// creatures beside its target; On Wounded rewards being hit; Conquest values holding its Location to Dusk.
export const CLEAVE_CROWD = 0.25;
const cleaveAgainst = (s, w) => creaturesOf(s, opponentOf(w)).some(({ card }) => keywordAmount(card, 'cleave') > 0 || !!card.keywords?.cleave);
const hasKw = (card, k) => keywordAmount(card, k) > 0 || !!card.keywords?.[k] || !!card.locKw?.[k] || !!card.tempKw?.[k] || !!card.permKw?.[k] || (card.held?.ops ?? []).some((o) => o.op === 'keyword' && o.keyword === k);
export function batch2Value(s, w, card) {
  let v = 0;
  if (isVeiled(card)) v += 0.6 + Math.max(0, card.attack) * 0.1;
  if (hasKw(card, 'drain')) v += 0.35 + Math.max(0, card.attack) * (card.currentHealth < card.health ? 0.3 : 0.18) + (card.drainWarlord ? 0.4 : 0);
  const regrow = keywordAmount(card, 'regrow');
  if (regrow > 0) v += regrow * (card.currentHealth < card.health ? 0.45 : 0.25);
  if (hasKw(card, 'cleave')) v += 0.5;
  if (keywordAmount(card, 'inspire') > 0) v += 0.15 * keywordAmount(card, 'inspire');
  const trig = (on) => (card.triggers ?? []).some((t) => t.on === on && !(t.prime && !card.primeSummon));
  // (Stage BP1c: On Wounded (Vix) hits the enemy across from it: worth more standing across from one, so it's placed
  // to be attacked.)
  if (trig('wounded')) {
    const space = s.players[w].row.indexOf(card);
    const across = space >= 0 && !!occupantAt(s, opponentOf(w), space);
    const dmg = (card.triggers ?? []).filter((t) => t.on === 'wounded').flatMap((t) => t.ops ?? []).reduce((n, o) => n + (o.op === 'damage' ? o.amount ?? 1 : 0), 0);
    v += 0.3 + (across ? 0.45 * dmg : 0);
  }
  // Stage B2: Shroud keeps the other player's spells off it; Overrun turns a kill into Warlord damage, more so the harder
  // it hits; Siege is extra damage whenever the Warlord is open to it. (The look-ahead already sees what an attack with
  // them does: these are what they're worth standing on the board.)
  if (hasKw(card, 'shroud')) v += 0.4;
  if (hasKw(card, 'overrun')) v += 0.3 + Math.max(0, card.attack) * 0.08;
  const siege = keywordAmount(card, 'siege');
  if (siege > 0) v += siege * 0.3;
  // Conquest: worth more where its side dominates the Location it stands in (or the Last Battle) right now.
  if (trig('conquest')) {
    const space = s.players[w].row.indexOf(card);
    const l = space >= 0 ? locationAt(s, space) : null;
    const mine = s.lastBattle ? lastBattleDominant(s) === w : !!l && dominantOf(s, l) === w;
    v += mine ? 0.9 : l || s.lastBattle ? 0.3 : 0;
  }
  v += nc3Value(s, w, card);
  return v;
}

// Stage NC3-1: what position and Levels are worth beyond what the board shows. Nimble is a free step after each attack;
// a hunter whose bonus is against a lone target (Sarrow) is worth more with a lone enemy to strike, so the AI pushes and
// pulls to isolate one; Warlord protection is worth more the more enemy creatures it shuts out (legalActions already
// refuses the blocked attacks); "can't move" pins whoever stands across.
export const ISOLATE = 0.3;
export const PROTECT_EACH = 0.25;
export function nc3Value(s, w, card) {
  let v = 0;
  if (hasKw(card, 'nimble')) v += 0.3;
  const foe = opponentOf(w);
  const alone = (card.triggers ?? []).flatMap((t) => t.ops ?? []).filter((o) => o.op === 'attackBonus' && o.when === 'targetAlone').reduce((n, o) => Math.max(n, o.amount ?? 0), 0);
  if (alone > 0) {
    const lone = creaturesOf(s, foe).some(({ card: c, space }) => !isVeiled(c) && besideOf(s, foe, space, c).length === 0);
    v += lone ? ISOLATE * alone : 0;
  }
  if (card.protectWarlord) {
    const space = s.players[w].row.indexOf(card);
    const covered = creaturesOf(s, foe).filter(({ space: f, card: c }) => Math.abs(f - space) <= card.protectWarlord + (c.width ?? 1) - 1).length;
    v += 0.3 + covered * PROTECT_EACH;
  }
  if (card.rootsAcross) {
    const space = s.players[w].row.indexOf(card);
    if (space >= 0 && occupantAt(s, foe, space)) v += 0.2;
  }
  // Stage NC3-2: the Hushwing keeps enemy spells off the creatures beside it; Grimble makes Items cheaper; a token removed at
  // Dusk (Militia) is worth only this Round's fight and Might; a creature without its abilities is judged as it stands.
  if (card.hushBeside) {
    const space = s.players[w].row.indexOf(card);
    v += 0.2 + (space >= 0 ? besideOf(s, w, space, card).length * 0.25 : 0);
  }
  if (card.itemDiscount) v += 0.3 * card.itemDiscount;
  if (card.duskRemove) v -= 0.5;
  v += nc3SetFourValue(s, w, card);
  return v;
}

// Stage NC3-4: Vesna's Thrall is worth more the more creatures she stands behind (each could leave one), so she is kept
// back while they trade; Skreel's and the Cinderwasp's wounds pay (a card, a token), so standing across from an enemy
// that can't kill them is worth something; the Tor Giant grows alone in a Location; in The Riven Spire (attacks there are
// Arcane) a Shield guards against nothing and a Ward against everything.
export const THRALL_EACH = 0.3;
export const WOUND_PAYS = 0.4;
export const SPIRE_GUARD = 0.4;
function nc3SetFourValue(s, w, card) {
  let v = 0;
  const foe = opponentOf(w);
  const space = s.players[w].row.indexOf(card);
  if (card.thrallOnDefeat && card.thrallRound !== s.round) {
    const others = creaturesOf(s, w).filter(({ card: c }) => c !== card).length;
    const t = card.thrallOnDefeat;
    v += 0.3 + Math.min(3, others) * THRALL_EACH * ((t.attack + t.health) / 2 + (t.undying ? 0.5 : 0));
  }
  const pays = (card.triggers ?? []).filter((t) => t.on === 'wounded').flatMap((t) => t.ops ?? []).filter((o) => o.op === 'draw' || o.op === 'createToken').length;
  if (pays && space >= 0) {
    const across = occupantAt(s, foe, space);
    if (across && Math.max(0, across.attack) < card.currentHealth) v += WOUND_PAYS * pays;
  }
  if (card.territorial && space >= 0) {
    const key = locationKey(s, space);
    const alone = key !== 'wilds' && !creaturesOf(s, w).some(({ card: c, space: o }) => c !== card && locationKey(s, o) === key);
    if (alone) v += 0.5 * (card.territorial.attack + card.territorial.health);
  }
  if (card.locKind === 'Arcane') {
    if (card.guard === 'Shield') v -= SPIRE_GUARD;
    if (card.guard === 'Ward') v += SPIRE_GUARD;
  }
  return v;
}
// Stage NC4: what the batch's lasting effects are worth beyond the board. Pip's Dawn grows a creature holding an Item (each
// for the Guildmaster), so Items are worth more on the board while Pip is out; Torva grows with each Action, so the Actions
// in hand are worth more while she is out; Orra shares her Shield at Dusk with a creature in her Location; the Ledger pays
// Gold at Dawn; Rusk's On Attack costs the enemy Gold, worth more the more they hold; an Arcane attack ignores Shields.
export const PIP_HOLDER = 0.6;
export const TORVA_ACTION = 0.35;
export const ORRA_SHARE = 0.4;
export const LEDGER_GOLD = 0.4;
export const RUSK_GOLD = 0.25;
export const ARCANE_VS_SHIELD = 0.2;
export const NEXT_ITEM = 0.3;
const opsOfTriggers = (card, on) => (card.triggers ?? [card.trigger]).filter((t) => t?.on === on).flatMap((t) => t.ops ?? []);
export function nc4Value(s, w, card) {
  let v = 0;
  const foe = opponentOf(w);
  const mine = creaturesOf(s, w);
  const space = s.players[w].row.indexOf(card);
  const pip = opsOfTriggers(card, 'dawn').find((o) => o.op === 'grant' && /Holding$/.test(o.to ?? ''));
  if (pip) {
    const holders = mine.filter(({ card: c }) => c.held).length;
    v += PIP_HOLDER * (pip.to === 'eachOwnHolding' ? holders : Math.min(1, holders));
  }
  // (Each holder, while a Pip with a holder's Dawn is out: so a bought Item is worth more with Pip on the board.)
  if (card.held && mine.some(({ card: c }) => c !== card && opsOfTriggers(c, 'dawn').some((o) => o.op === 'grant' && /Holding$/.test(o.to ?? '')))) v += PIP_HOLDER * 0.5;
  if (opsOfTriggers(card, 'action').some((o) => o.op === 'grant')) {
    const actions = s.players[w].hand.filter((c) => c.cardType === 'Action').length;
    v += TORVA_ACTION * Math.min(3, actions);
  }
  if (space >= 0 && opsOfTriggers(card, 'dusk').some((o) => o.op === 'grant' && /OtherHere$/.test(o.to ?? ''))) {
    const key = locationKey(s, space);
    if (key !== 'wilds') v += ORRA_SHARE * Math.min(2, mine.filter(({ card: c, space: o }) => c !== card && locationKey(s, o) === key).length);
  }
  if ((card.held?.ops ?? []).some((o) => o.op === 'dawnGold')) v += LEDGER_GOLD;
  if (opsOfTriggers(card, 'attack').some((o) => o.op === 'goldLoss') && isReady(s, card)) v += RUSK_GOLD * Math.min(2, s.players[foe].gold);
  if (card.permKind === 'Arcane' && creaturesOf(s, foe).some(({ card: c }) => guardsOf(c).includes('Shield'))) v += ARCANE_VS_SHIELD;
  return v;
}

// Stage NC3-2 (Close Ranks): an enemy creature shut out of the Warlord can't earn Renown off it: worth a little for each.
export const SHUT_EACH = 0.35;
function shutValue(s, w) {
  const shut = s.players[w].warlordShut ?? [];
  if (!shut.length) return 0;
  const foe = opponentOf(w);
  return creaturesOf(s, foe).filter(({ card, space }) => shut.some((x) => !x.lanes || s.lastBattle || Array.from({ length: card.width ?? 1 }, (_, i) => space + i).some((l) => x.lanes.includes(l)))).length * SHUT_EACH;
}

// Stage NC3-1: its choice of space or card mid-effect (a push's side, a pull's target, a move, a Hone's Level): each option
// tried on a copy and scored, the best kept. Its own picks only; the other player's are theirs.
export function pickChoice(s, who) {
  const ch = s.choices?.[0];
  if (!ch || ch.type !== 'pick' || ch.who !== who) return null;
  // (Stage NC3-2, the Hushwing Elder: which enemy Strat does nothing. The AI can't see a sealed Strat's card, only its
  // target: it stops the one aimed at the most of its own, or else the oldest.)
  if (ch.kind === 'cancelStrat') {
    const aimed = (o) => {
      const t = o.target;
      if (!t || t.none || t.warlord || t.released) return t?.warlord ? 2 : 0.5;
      const lanes = t.area ? [...new Set(creaturesOf(s, who).filter(({ space }) => locationKey(s, space) === locationKey(s, t.space)).map(({ card }) => card))] : [s.players[t.who].row[t.space]].filter(Boolean);
      return lanes.reduce((n, c) => n + (t.who === who || t.area ? Math.max(0, c.attack) + c.currentHealth : 0), 0) + (t.area ? 1 : 0);
    };
    const best = [...ch.options].sort((a, b) => aimed(b) - aimed(a))[0];
    return legalActions(s, who, 'pick').find((a) => a.key === best.key) ?? null;
  }
  let best = null;
  let bestScore = -Infinity;
  for (const a of legalActions(s, who, 'pick')) {
    const score = evaluate(applyAction(s, a), who);
    if (score > bestScore) { best = a; bestScore = score; }
  }
  return best;
}
// A Honed card at its Prime is worth holding at it (the summon gives the Prime's +1 Renown and its Prime lines); one Honed
// away from its Prime is worth a little less.
export const HONED_PRIME = 0.8;
const honedWorth = (c) => (!c?.honed ? 0 : c.stage === 'prime' || c.countsAsPrime ? HONED_PRIME : -0.1);

// Stage P: a creature whose Prime is next Round (the Round it would be summoned at its Prime if kept), and what
// Retaining it for that is worth: about the Prime summon's +1 Renown and its +1/+1, less the delay.
// (Stage BP1c: a card that draws or Foresees on summon (Posy) is worth more played now, while its cards can still
// help, than held a Round for its Prime: it isn't held for the Prime.)
const drawsOnSummon = (c) => (c?.triggers ?? [c?.trigger]).some((t) => t?.on === 'summon' && (t.ops ?? []).some((o) => o.op === 'draw' || o.op === 'foresee'));
export const primeNext = (s, c) => primeNextRound(s, c) && !drawsOnSummon(c);
export const PRIME_HOLD = 1.6;

// Stage B3: a card's worth on top of the Draw Pile, for Foresee: as in hand, and more for a creature that will be at its
// Prime when it's drawn next Round.
export const FORESEE_KEEP = 1.5;
// (Stage BP1c: a card is worth keeping on top if it can be played next Round: a creature that will cost more than the
// next Round's Base Energy + 1 goes to the bottom unless its Prime is next Round; an Event is judged like an Action.)
const foreseeWorth = (s, c) => {
  if (isCreature(c)) {
    if (primeNext(s, c)) return worth(c) + 1.5;
    const next = Math.min(RULES.baseEnergyCap ?? 10, baseEnergyFor(s.round + 1)) + 1;
    return (c.cost ?? 0) > next ? 1 : worth(c);
  }
  return c.cardType === 'Event' ? 2 : worth(c);
};
// A card's worth in hand, for choosing what to Release or mulligan.
const worth = (c) => (isCreature(c) ? 1 + c.level : c.cardType === 'Event' ? 0.5 : 2);

// The candidate moves: every legal action, with copies of the same card collapsed and an Event's
// Release choices narrowed to the least useful cards (and one that meets its Favour, if any).
// The spaces worth trying for a Summon: in each Location (and in the Wilds), the leftmost empty space
// across from an enemy creature and the leftmost one that isn't. Other spaces play the same.
export function summonSpaces(s, who) {
  const foe = opponentOf(who);
  const keep = new Set();
  // (Stage B1: where it stands beside matters with an Inspire creature of its own on the board, or Cleave against it:
  // every space is worth trying then.)
  // (Stage NC4: and with a Bastion Golem's aura, or a creature waiting for The Silver Market's Item bonus, likewise.)
  if (cleaveAgainst(s, who) || creaturesOf(s, who).some(({ card }) => keywordAmount(card, 'inspire') > 0 || card.besideAura)) return new Set(emptySpaces(s, who));
  const seen = new Set();
  for (const space of emptySpaces(s, who)) {
    const k = `${locationKey(s, space)}:${occupantAt(s, foe, space) ? 'faced' : 'open'}`;
    if (seen.has(k)) continue;
    seen.add(k);
    keep.add(space);
  }
  return keep;
}

export function candidates(s, who) {
  const p = s.players[who];
  const spaces = summonSpaces(s, who);
  const byUid = Object.fromEntries(p.hand.map((c) => [c.uid, c]));
  const seen = new Set();
  const out = [];
  const events = {};
  for (const a of legalActions(s, who)) {
    if (a.type === 'event') { (events[a.uid] ??= []).push(a); continue; }
    if (a.type === 'retain') continue;
    // (A wide creature's few positions are all tried: Monsters and Legendaries, 2 lanes since stage U.)
    // (Stage B1: and an Inspire creature tries every space, to stand beside its best attackers.)
    if (a.type === 'summon' && (byUid[a.uid]?.width ?? 1) === 1 && !spaces.has(a.space) && !(keywordAmount(byUid[a.uid], 'inspire') > 0)) continue;
    const card = byUid[a.uid];
    const key = actionKey({ ...a, uid: card ? `${card.id}:${card.level ?? ''}` : a.uid });
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(a);
  }
  for (const [uid, list] of Object.entries(events)) {
    const card = byUid[uid];
    if (seen.has(card.id)) continue;
    seen.add(card.id);
    const score = (a) => a.release.reduce((n, r) => n + worth(byUid[r]), 0);
    const cheapest = [...list].sort((a, b) => score(a) - score(b))[0];
    out.push(...list.filter((a) => score(a) === score(cheapest)));
    const favour = list.filter((a) => card.favour && a.release.some((r) => meets(byUid[r], card.favour.condition))).sort((a, b) => score(a) - score(b))[0];
    if (favour) out.push(...list.filter((a) => score(a) === score(favour) && a.release.join() === favour.release.join()));
  }
  // Retain: a card whose Prime is next Round, when it can be afforded; otherwise only the strongest card, and only
  // with Energy to spare.
  const retains = legalActions(s, who, 'retain');
  const forPrime = retains.filter((a) => primeNext(s, byUid[a.uid])).sort((a, b) => worth(byUid[b.uid]) - worth(byUid[a.uid]))[0];
  // (Stage NC3-3: a Patient card with an On Retain (Ysra) is Retained for it: it costs no draw.)
  const forTrigger = retains.find((a) => retainsFree(byUid[a.uid]));
  if (forTrigger && forTrigger !== forPrime) out.push(forTrigger);
  if (forPrime) out.push(forPrime);
  else if (retains.length && p.baseEnergy > 1) out.push([...retains].sort((a, b) => worth(byUid[b.uid]) - worth(byUid[a.uid]))[0]);
  return out;
}
const meets = (c, cond) => (!cond.cardType || c.cardType === cond.cardType) && (!cond.class || c.traits?.class === cond.class) && (!cond.race || c.traits?.race === cond.race) && (!cond.kind || c.traits?.kind === cond.kind) && (!cond.realm || c.traits?.realm === cond.realm);

// Its Foresee choice: best cards back on top, best first; the rest to the bottom.
export function foreseeChoice(s, who) {
  const ch = s.choices?.[0];
  if (!ch || ch.type !== 'foresee' || ch.who !== who) return null;
  const sorted = [...ch.cards].sort((a, b) => foreseeWorth(s, b) - foreseeWorth(s, a));
  const top = sorted.filter((c) => foreseeWorth(s, c) >= FORESEE_KEEP).map((c) => c.uid);
  const bottom = sorted.filter((c) => foreseeWorth(s, c) < FORESEE_KEEP).map((c) => c.uid);
  const want = actionKey({ type: 'foresee', who, top, bottom });
  return legalActions(s, who, 'foresee').find((a) => actionKey(a) === want) ?? null;
}

// The action the AI plays now. rng: a seeded generator (default: one seeded from the state).
export function chooseAction(real, who, rng = makeRng(real.rng ^ 0x9e3779b9)) {
  if (real.phase === 'mulligan') {
    // Put back creatures that cost more than 1 now, keeping the rest.
    const back = real.players[who].hand.filter((c) => isCreature(c) && c.cost > 1).map((c) => c.uid);
    return legalActions(real, who, 'mulligan').find((a) => actionKey(a) === actionKey({ type: 'mulligan', who, cards: back }));
  }
  // Stage B3 (Foresee): its best cards back on top, best first; weak ones (a card worth less than a Level 1 creature) to
  // the bottom. When the Foresee comes before a draw, the look-ahead below sees what that draw brings.
  const ch = real.choices?.[0];
  if (ch?.type === 'foresee' && ch.who === who && !ch.rest?.length) return foreseeChoice(real, who) ?? legalActions(real, who)[0];
  const s = hiddenView(real, who);
  const options = candidates(s, who);
  let best = null;
  let bestScore = -Infinity;
  for (const m of options) {
    let next = applyAction(s, m);
    // (Stage BP1c: Foresee resolves at once, so a move that Foresees (Posy) leaves the choice waiting, with the rest of
    // its effect, "then draw", after it: answer it as the AI would, so the look-ahead sees the whole move.)
    for (let k = 0; k < 3 && next.choices?.[0]?.who === who && next.choices[0].type === 'foresee'; k++) {
      const a = foreseeChoice(next, who);
      if (!a) break;
      next = applyAction(next, a);
    }
    // (Stage NC3-1: and its own picks of space or card, as it would make them.)
    for (let k = 0; k < 4 && next.choices?.[0]?.who === who && next.choices[0].type === 'pick'; k++) {
      const a = pickChoice(next, who);
      if (!a) break;
      next = applyAction(next, a);
    }
    // (Stage NC3-4, Hex of Forgetting: the other player's choice of which card to Release is theirs, and their hand is
    // unseen: judged as one card gone, worth more the fewer they hold (the one they lose is more likely to matter).)
    let hexBonus = 0;
    const hexCard = m.type === 'event' ? s.players[who].hand.find((c) => c.uid === m.uid) : null;
    if ((hexCard?.ops ?? []).some((o) => o.op === 'enemyRelease')) {
      const held = s.players[opponentOf(who)].hand.filter((c) => !c.reward).length;
      hexBonus = held ? HEX_FEW / held : 0;
    }
    if (next.choices?.[0]?.kind === 'enemyRelease' && next.choices[0].who !== who) {
      const f = next.choices[0].who;
      next = structuredClone(next);
      const i = next.players[f].hand.findIndex((c) => !c.reward);
      if (i >= 0) next.players[f].released.push(...next.players[f].hand.splice(i, 1));
      next.choices.shift();
      if (!next.choices.length) delete next.choices;
    }
    // If the other player could React, judge the move as if they let it happen.
    // (Stage NC3-3: unless the hand it saw with the Intercepted Letter holds a React they can pay for: then the move is
    // riskier by a little. Only what the state records: the look's cards, and their Energy.)
    let risk = 0;
    if (next.reactWindow && next.reactWindow.reactor !== who) {
      const r = next.reactWindow.reactor;
      const seen = s.players[who].peek?.cards ?? [];
      if (seen.some((c) => c.cardType === 'Action' && c.modes?.react && c.modes.react.cost <= next.players[r].baseEnergy)) risk = SEEN_REACT;
      next = applyAction(next, { type: 'decline', who: r });
    }
    // (Stage NC3-2: the AI's view leaves the other player's sealed Strats out, so a Hushwing Elder's cancel can't be seen
    // in the look-ahead; what it can see is how many are waiting: one stopped is worth about a card.)
    const cancels = m.type === 'summon' && (s.players[who].hand.find((c) => c.uid === m.uid)?.triggers ?? []).some((t) => t.on === 'summon' && (t.ops ?? []).some((o) => o.op === 'cancelStrat'));
    const stopBonus = cancels && real.strats.some((x) => x.owner !== who) ? 1.5 : 0;
    const score = evaluate(next, who) + stopBonus + hexBonus - risk + rng() * 0.05;
    if (score > bestScore) { best = m; bestScore = score; }
  }
  return best;
}
