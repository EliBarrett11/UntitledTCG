// The engine: the rules of a match (docs/01-rulebook.md, sections 1–12). Pure: no DOM.
//
// One entry point changes the state: applyAction(state, action) returns a new state (the old one is
// untouched), with `events` saying what happened and `log` growing by plain lines. legalActions(state,
// who) lists every legal action for a player, fully specified, so the interface and the AI choose from
// the same list. The match is deterministic from its seed (state.rng).
//
// Reused from the old game's engine (read as a reference only), rewritten in the new vocabulary.
import { RULES, SPEED_ORDER, levelFor, dominanceRenown, marketPhaseAt, phasePrice, MARKET_PHASES } from './rules.js';
import { nextRandom, shuffle } from './random.js';
import { newEnergy, refreshEnergy, canPay, payCost, energyLeft, coversWithBase, canExert } from './energy.js';
import { cardDef, cardAtRound, isCreature, campaignCreatureOf, gameItems, honeable, honeLevels, honedCard, asPrimeCard, tokenCard } from './cards.js';
import { MAX_CHAIN, PLAYER_OPS } from './abilities.js';

export const PLAYERS = Object.freeze(['p1', 'p2']);
export const opponentOf = (who) => (who === 'p1' ? 'p2' : 'p1');
const NAME = { p1: 'Player 1', p2: 'Player 2' };

// --- Setup (4) -----------------------------------------------------------------------------------------

// decks: { p1: [card ids], p2: [card ids] }. Both may be the same list (the first basic match).
export function createGame(seed, { decks, variant }) {
  const s = {
    seed, rng: seed >>> 0, round: 0, phase: 'setup', turn: null, initiative: null, passesInARow: 0,
    players: {}, locations: [], strats: [], reactWindow: null, triggers: [],
    market: { pool: [], onSale: null, stock: 0, soldOut: null },
    lastBattle: null, winner: null, result: null, log: [], events: [], actionsThisRound: 0, turnCount: 0,
  };
  // Stage BP2 (docs/93 part C): a rules variant for the balance tools' simulations only (tools/variants.mjs). The game
  // never passes one, so the live rules are unchanged; a state without it plays exactly as before.
  if (variant) s.variant = structuredClone(variant);
  for (const who of PLAYERS) {
    // Step 1: the deck is shuffled into the Draw Pile, Campaign cards included.
    const drawPile = shuffle(s, decks[who].map((id, i) => cardAtRound(id, 1, `${who}-${i}`)));
    const p = {
      drawPile, hand: [], discard: [], released: [], row: Array(RULES.lanes).fill(null),
      ...newEnergy(), renown: 0, gold: 0, quests: [], retainedNext: 0, acted: false,
      mulliganed: false, warlordDamage: 0, renownLog: [],
    };
    // Step 2: one Quest tracker per Campaign card, active from Round 1, free, at progress 0.
    for (const c of drawPile.filter((x) => x.cardType === 'Campaign')) {
      p.quests.push({ uid: `quest-${c.uid}`, cardUid: c.uid, id: c.id, name: c.name, quest: c.quest, progress: 0, complete: false });
    }
    s.players[who] = p;
  }
  // Step 3: the Market's pool holds one copy of every Item in the game, whatever the decks hold (Elliott, 30 November
  // 2026; until stage U2 it was the Items in either deck); the first goes on sale.
  const itemIds = gameItems(PLAYERS.flatMap((w) => decks[w]));
  s.market.pool = itemIds.map((id) => cardAtRound(id, 1, `market-${id}`));
  stockMarket(s, 'start');
  // Step 4: Round 1 begins with its Dawn. Initiative for Round 1 is drawn at random.
  s.initiative = nextRandom(s) < 0.5 ? 'p1' : 'p2';
  dawn(s, 1);
  return s;
}

// --- Reading the state ---------------------------------------------------------------------------------

export const creaturesOf = (s, who) => s.players[who].row.map((card, space) => (card ? { card, space, who } : null)).filter(Boolean);
const allCreatures = (s) => PLAYERS.flatMap((who) => creaturesOf(s, who));
// Stage R (7.2): a Legendary stands in the first of its 3 spaces (row[start]) and covers the next two, so every count,
// guard and target sees it once. The creature covering a lane on a side: { card, space } (space: where it stands).
export function occupantAt(s, who, lane) {
  const row = s.players[who].row;
  for (let i = lane; i >= 0 && i > lane - RULES.legendaryWidth; i--) {
    const c = row[i];
    if (c && i + (c.width ?? 1) > lane) return { card: c, space: i };
    if (c) return null;
  }
  return null;
}
export const laneFree = (s, who, lane) => lane >= 0 && lane < RULES.lanes && !occupantAt(s, who, lane);
export const emptySpaces = (s, who) => Array.from({ length: RULES.lanes }, (_, i) => i).filter((i) => laneFree(s, who, i));
// The lanes a creature stands in.
export const lanesOfCard = (space, card) => Array.from({ length: card?.width ?? 1 }, (_, i) => space + i);
// 7.2, 7.3 (stage U): where a 2-lane creature can be summoned: the first of 2 adjacent empty spaces on its side, both
// in the same Location or both in the Wilds, never straddling (in the Last Battle, any 2 adjacent empty spaces). A
// Legendary needs them in the Wilds, where its own Location arrives.
export function legendaryStarts(s, who, card) {
  return wideStarts(s, who, card);
}
export function wideStarts(s, who, card) {
  const w = card.width ?? RULES.monsterWidth;
  const out = [];
  for (let start = 0; start + w <= RULES.lanes; start++) {
    const lanes = lanesOfCard(start, card);
    if (!lanes.every((l) => laneFree(s, who, l))) continue;
    if (s.lastBattle) { out.push(start); continue; }
    if (card.legendary ? lanes.some((l) => locationAt(s, l)) : new Set(lanes.map((l) => locationKey(s, l))).size !== 1) continue;
    out.push(start);
  }
  return out;
}
// Why a 2-lane creature can't go with its first lane here (for the placement preview), or null if it can.
export function wideRefusal(s, who, card, start) {
  const w = card.width ?? 1;
  if (start < 0 || start + w > RULES.lanes) return 'Not enough room at the edge';
  const lanes = lanesOfCard(start, card);
  if (!lanes.every((l) => laneFree(s, who, l))) return `Needs ${w} empty spaces side by side`;
  if (s.lastBattle) return null;
  if (card.legendary && lanes.some((l) => locationAt(s, l))) return 'A Legendary needs the Wilds, where its Location arrives';
  if (new Set(lanes.map((l) => locationKey(s, l))).size !== 1) return 'It can\'t straddle a Location: both lanes in the same Location, or both in the Wilds';
  return null;
}
// The spaces a creature can be summoned into.
export const summonSpaces = (s, who, card) => ((card.width ?? 1) > 1 ? wideStarts(s, who, card) : emptySpaces(s, who));

// 3, 9: the placed Location covering a lane, or null (the Wilds).
export const locationAt = (s, lane) => s.locations.find((l) => lane >= l.start && lane < l.start + l.width) ?? null;
export const lanesOf = (l) => Array.from({ length: l.width }, (_, i) => l.start + i);
// The Location a lane belongs to, for guards: a placed Location, the Wilds (one Location), or the Last Battle.
export const locationKey = (s, lane) => (s.lastBattle ? 'lastBattle' : locationAt(s, lane)?.uid ?? 'wilds');
// The lanes "in the same Location" for area effects: a placed Location's lanes, every lane in the
// Last Battle, or the lane alone in the Wilds.
export function lanesHere(s, lane) {
  if (s.lastBattle) return Array.from({ length: RULES.lanes }, (_, i) => i);
  const l = locationAt(s, lane);
  return l ? lanesOf(l) : [lane];
}
export const passiveOps = (l) => l?.passive?.ops ?? [];
const heldOps = (card) => card?.held?.ops ?? [];

// 12: keywords add up from every source: the card's own, its Held Item, its Location, until-Dusk gains.
// (Stage B1: and keywords gained for good, permKw: a lasting Regrow 1 adds to a printed one.)
// (Stage NC3-2: and the keywords it has in the Last Battle, lbKw: Ketta's Cleave.)
const kwSources = (card) => [card.keywords, ...heldOps(card).filter((o) => o.op === 'keyword').map((o) => ({ [o.keyword]: o.amount ?? true })), card.locKw, card.tempKw, card.permKw, card.lbKw];
export const hasKeyword = (card, k) => !!card && kwSources(card).some((x) => x?.[k]);
export const keywordAmount = (card, k) => (card ? kwSources(card).reduce((n, x) => n + (typeof x?.[k] === 'number' ? x[k] : 0), 0) : 0);
// 12.1 Veiled (stage B1): it can't be attacked until it has attacked (reading c: only attacking ends it). While Veiled it
// doesn't guard (reading b).
export const isVeiled = (card) => !!card && hasKeyword(card, 'veiled') && !card.unveiled;
// Stage B1: the creatures beside a creature on its side: the next space on either side; for a 2-lane creature, the spaces
// beyond each of its ends. [{ card, space }], each once (Inspire, Cleave).
export function besideOf(s, who, space, card) {
  const out = [];
  for (const lane of [space - 1, space + (card?.width ?? 1)]) {
    if (lane < 0 || lane >= RULES.lanes) continue;
    const o = occupantAt(s, who, lane);
    if (o && o.space !== space && !out.some((x) => x.space === o.space)) out.push(o);
  }
  return out;
}

// 7: Active, Ready and Spent. Ready: Active and of the highest Speed among all Active cards on both sides.
const speedRank = (card) => SPEED_ORDER.indexOf(card.speed);
export const topSpeed = (s) => Math.max(-1, ...allCreatures(s).filter(({ card }) => !card.spent).map(({ card }) => speedRank(card)));
export const isReady = (s, card) => !!card && !card.spent && speedRank(card) === topSpeed(s);
export const readySpaces = (s, who) => creaturesOf(s, who).filter(({ card }) => isReady(s, card)).map(({ space }) => space);

// 8.1: guards. A Shield protects its side's other cards in the same Location from Martial attacks;
// a Ward from Arcane. A guard also protects its Warlord from matching attackers in its own Location.
// A card's guards: its own, plus any a Held Item gives it ("Its holder has a Shield").
const guardFor = (attackKind) => (attackKind === 'Martial' ? 'Shield' : 'Ward');
// (Stage B3: Nessa's "loses Shield and Ward until Dusk" leaves it no guard; Sanctuary's "a Ward until Dusk" adds one.)
// (Stage NC4: a guard given for good (Living Stone), until the next Dusk (Orra), or by a Bastion Golem beside it.)
export const guardsOf = (card) => (isVeiled(card) || card?.guardless ? [] : [card?.guard, card?.tempGuard, card?.permGuard, card?.nextDuskGuard?.guard, card?.auraGuard, ...heldOps(card).filter((o) => o.op === 'guard').map((o) => o.guard)].filter(Boolean));
export const hasGuard = (card, kind) => guardsOf(card).includes(kind);
// 12.1 Soaring (stage N): Shields can't guard against its attacks; Wards still can, if it's Arcane.
// Stage NC3-4 (The Riven Spire, rule 10 of docs/87, reading 186): the kind of its attacks: "Attacks here are Arcane" (locKind,
// kept by syncBonuses) comes before its own kind or a Held Item's.
export const attackKindOf = (card) => card?.locKind ?? card?.attackKind;
const guardKindVs = (attacker) => (attacker && hasKeyword(attacker, 'soaring') && guardFor(attackKindOf(attacker)) === 'Shield' ? null : guardFor(attackKindOf(attacker)));
export function guardOf(s, side, space, attackKind, attacker = null) {
  const kind = attacker ? guardKindVs(attacker) : guardFor(attackKind);
  if (!kind) return null;
  if (hasGuard(s.players[side].row[space], kind)) return null;
  const key = locationKey(s, space);
  return creaturesOf(s, side).find(({ card, space: i }) => i !== space && hasGuard(card, kind) && locationKey(s, i) === key) ?? null;
}
export function warlordGuard(s, who, from) {
  const a = s.players[who].row[from];
  const key = locationKey(s, from);
  const kind = guardKindVs(a);
  if (!kind) return null;
  return creaturesOf(s, opponentOf(who)).find(({ card, space }) => hasGuard(card, kind) && locationKey(s, space) === key) ?? null;
}
// Stage R: what keeps each enemy out of an attack's reach, for the labels shown while targeting it: for every enemy
// creature (and the Warlord) a guard protects from this attacker, each guard there: { who, space, name, guard, item }
// (item: the Held Item that gives the guard, when it isn't the creature's own).
export function protections(s, who, from) {
  const a = s.players[who].row[from];
  if (!a) return [];
  const foe = opponentOf(who);
  const kind = guardKindVs(a);
  if (!kind) {
    const pr = warlordProtector(s, who, from);
    return pr ? [{ target: { kind: 'warlord' }, by: [{ who: pr.who, space: pr.space, name: pr.firstName, protect: pr.lanes }] }] : [];
  }
  const guardsIn = (key, except) => creaturesOf(s, foe).filter(({ card, space }) => space !== except && hasGuard(card, kind) && locationKey(s, space) === key)
    .map(({ card, space }) => ({ who: foe, space, name: card.name, guard: kind, item: card.guard === kind ? null : heldOps(card).some((o) => o.op === 'guard' && o.guard === kind) ? card.held.name : null }));
  const out = [];
  for (const { card, space } of creaturesOf(s, foe)) {
    if (hasGuard(card, kind) || isVeiled(card)) continue;
    const by = guardsIn(locationKey(s, space), space);
    if (by.length) out.push({ target: { kind: 'creature', space }, by });
  }
  const wl = guardsIn(locationKey(s, from), null);
  // (Stage NC3-1: Ghazra's protection, "Protected by Ghazra".)
  const pr = warlordProtector(s, who, from);
  if (pr) wl.push({ who: pr.who, space: pr.space, name: pr.firstName, protect: pr.lanes });
  if (wl.length) out.push({ target: { kind: 'warlord' }, by: wl });
  return out;
}
// Stage R: a Character or Monster in hand that will be at its Prime Level next Round (so it may be worth Retaining).
// Not for a card past or at its Prime, nor once the match is over (there's no next Round).
export const primeNextRound = (s, c) => !!c && (c.cardType === 'Character' || c.cardType === 'Monster') && c.stage === 'rising' && c.primeRound === s.round + 1 && s.phase !== 'gameOver';

export function attackTargets(s, who, from) {
  const a = s.players[who].row[from];
  if (!a) return [];
  const foe = opponentOf(who);
  const out = creaturesOf(s, foe).filter(({ card, space }) => !isVeiled(card) && !guardOf(s, foe, space, a.attackKind, a)).map(({ space }) => ({ kind: 'creature', space }));
  if (!warlordGuard(s, who, from) && !warlordProtector(s, who, from) && !warlordShut(s, who, from)) out.push({ kind: 'warlord' });
  return out;
}
// Stage NC3-2 (Close Ranks, docs/80): the enemy's Warlord is shut to this attacker: by its Strat (no enemy creature can attack
// it until the next Dusk) or its Adapt (none in that Location until Dusk: the attacker stands in one of its lanes). The
// shutter's card name, or null.
export function warlordShut(s, who, from) {
  const a = s.players[who].row[from];
  const shut = s.players[opponentOf(who)].warlordShut ?? [];
  if (!a || !shut.length) return null;
  const mine = lanesOfCard(from, a);
  return shut.find((x) => !x.lanes || (s.lastBattle ? true : mine.some((l) => x.lanes.includes(l))))?.name ?? null;
}
// Stage NC3-1 (Ghazra, docs/77 rule 8): "Enemy creatures within N lanes of it can't attack your Warlord": an attacker any of
// whose lanes is within N lanes of a lane the protector stands in (reading 140), while it's on the battlefield, Active or
// Spent. The first such protector, { who, space, uid, name, firstName, lanes: N }, or null.
export function warlordProtector(s, who, from) {
  const a = s.players[who].row[from];
  if (!a) return null;
  const mine = lanesOfCard(from, a);
  for (const { card, space } of creaturesOf(s, opponentOf(who))) {
    const n = card.protectWarlord ?? 0;
    if (!n) continue;
    const theirs = lanesOfCard(space, card);
    if (mine.some((l) => theirs.some((m) => Math.abs(l - m) <= n))) return { who: opponentOf(who), space, uid: card.uid, name: card.name, firstName: firstNameOf(card), lanes: n };
  }
  return null;
}
// The lanes a Warlord protector covers on the other side (for the shield arc while targeting).
export const protectedLanes = (s, who) => [...new Set(creaturesOf(s, who).filter(({ card }) => card.protectWarlord).flatMap(({ card, space }) => lanesOfCard(space, card).flatMap((l) => Array.from({ length: 2 * card.protectWarlord + 1 }, (_, i) => l - card.protectWarlord + i))))].filter((l) => l >= 0 && l < RULES.lanes).sort((a, b) => a - b);
const firstNameOf = (card) => { try { return cardDef(card.id).firstName ?? card.name; } catch { return card.name; } };

// 5.2: the Pass rule. Unmatched Speed: your Ready cards are the fastest Active cards and the opponent
// has no Active card of that Speed.
export function unmatchedReady(s, who) {
  const top = topSpeed(s);
  if (top < 0) return [];
  const atTop = allCreatures(s).filter(({ card }) => !card.spent && speedRank(card) === top);
  if (atTop.some((x) => x.who !== who)) return [];
  return atTop.map(({ space }) => space);
}
// You can't Pass while an unmatched Ready card of yours has a legal target. (targetsOf can be
// replaced in tests to stage the no-target case.)
export const passBlockers = (s, who, targetsOf = attackTargets) => unmatchedReady(s, who).filter((sp) => targetsOf(s, who, sp).length);

// 9, 11: dominance by total Might (V5, decided at Elliott's request, 17 November 2026). A creature's Might is its
// current Attack plus its current Health, so damage, buffs, Prime, Items and Location passives all count.
export const mightOf = (card) => (card ? card.attack + card.currentHealth : 0);
// Stage NC3-1 (docs/77 rule 7, reading 138): "Its Might counts double at Dusk" (the Champion) and Raise the Banners' "this
// Dusk, your creatures' Might counts double in a Location" double a creature's Might for dominance only (once, however many).
export const mightDoubled = (s, who, space) => {
  const c = s.players[who].row[space];
  return !!c && (!!c.mightDouble || (s.players[who].banners ?? []).some((b) => b.key === locationKey(s, space)));
};
export const mightIn = (s, lanes, who) => lanes.reduce((n, i) => n + mightOf(s.players[who].row[i]) * (mightDoubled(s, who, i) ? 2 : 1), 0);
export const healthIn = (s, lanes, who) => lanes.reduce((n, i) => n + (s.players[who].row[i]?.currentHealth ?? 0), 0);
export const allLanes = () => Array.from({ length: RULES.lanes }, (_, i) => i);
export function dominantIn(s, lanes) {
  const a = mightIn(s, lanes, 'p1');
  const b = mightIn(s, lanes, 'p2');
  if (a !== b) return a > b ? 'p1' : 'p2';
  // (Stage NC3-1, Raise the Banners' Favour, reading 139: ties there go to its player, if they have a creature there; if
  // both players have it, a tie stays a tie.)
  const key = lanes.length ? locationKey(s, lanes[0]) : null;
  const ties = PLAYERS.filter((w) => (s.players[w].banners ?? []).some((b) => b.ties && b.key === key) && lanes.some((i) => occupantAt(s, w, i)));
  return ties.length === 1 ? ties[0] : null;
}
export const dominantOf = (s, l) => dominantIn(s, lanesOf(l));
export const lastBattleDominant = (s) => dominantIn(s, allLanes());

// 9: the lanes a Location of its width could start at: every lane it covers is free of Locations, and (stage U,
// decided by Elliott, 29 November 2026) it never covers only one lane of a 2-lane Monster, on either side.
export function locationStarts(s, card) {
  if (s.lastBattle) return [];
  const out = [];
  for (let start = 0; start + card.width <= RULES.lanes; start++) if (!locationRefusal(s, card, start)) out.push(start);
  return out;
}
// Why a Location can't start here (for the placement preview), or null if it can.
export function locationRefusal(s, card, start) {
  if (s.lastBattle) return 'No Location can be placed in the Last Battle';
  if (start < 0 || start + card.width > RULES.lanes) return 'Not enough room at the edge';
  const lanes = lanesOf({ start, width: card.width });
  if (lanes.some((lane) => locationAt(s, lane))) return 'It would overlap another Location';
  const inside = new Set(lanes);
  for (const { card: c, space } of allCreatures(s)) {
    const its = lanesOfCard(space, c);
    if (its.length > 1 && its.some((l) => inside.has(l)) && !its.every((l) => inside.has(l))) return `It would split ${c.name.split(',')[0]} across two Locations`;
  }
  return null;
}

// 2, 11: during the Last Battle all Renown earned is increased by half, rounded up.
export const boosted = (s, amount) => (s.lastBattle ? amount + Math.ceil(amount / 2) : amount);

// --- Targets for cards played from hand ----------------------------------------------------------------

// The targets a target spec offers: [{ who, space }] for a card, or [{ none: true }].
export function specTargets(s, who, spec) {
  const foe = opponentOf(who);
  switch (spec ?? 'none') {
    case 'none': return [{ none: true }];
    // (Stage NC3-1, Drillmaster's Whistle: no target, but a card in your hand that can be Honed.)
    case 'honeable': return s.players[who].hand.some((c) => honeLevels(c, 1).length) ? [{ none: true }] : [];
    case 'enemy': return creaturesOf(s, foe).map(({ space }) => ({ who: foe, space }));
    case 'own': return creaturesOf(s, who).map(({ space }) => ({ who, space }));
    case 'ownNoHeld': return creaturesOf(s, who).filter(({ card }) => !card.held).map(({ space }) => ({ who, space }));
    // Stage NC3-4 (Last Rites, reading 184): not a token.
    case 'ownNoToken': return creaturesOf(s, who).filter(({ card }) => !card.token).map(({ space }) => ({ who, space }));
    case 'ownDeckCard': return creaturesOf(s, who).filter(({ card }) => !card.campaignCreature).map(({ space }) => ({ who, space }));
    // A Location with a creature of that side in it: one target per Location (its leftmost lane); in the
    // Wilds each lane is its own area (rulebook 12); during the Last Battle, the whole battlefield.
    case 'enemyLocation': return areaTargets(s, foe);
    // Stage B2 (Eruption): a Location with a creature of either side in it.
    case 'anyLocation': return areaTargets(s, foe, () => true, true);
    // Stage B3 (rule 2 of docs/49): a creature card in your Released Pile (a Campaign Creature isn't a deck card, so it
    // can't come back: rulebook 12, Return to hand). One target per card; Mott's Prime takes two (summonTargets).
    case 'ownReleasedCreature': return releasedOf(s, who).map((c) => ({ who, released: [c.uid] }));
    case 'ownReleasedCharacter': return releasedOf(s, who).filter((c) => c.cardType === 'Character').map((c) => ({ who, released: [c.uid] }));
    case 'enemyUpTo3': return creaturesOf(s, foe).filter(({ card }) => card.level <= 3).map(({ space }) => ({ who: foe, space }));
    case 'enemyUpTo5': return creaturesOf(s, foe).filter(({ card }) => card.level <= 5).map(({ space }) => ({ who: foe, space }));
    case 'ownLocation': return areaTargets(s, who);
    // Stage N.
    case 'ownSpent': return creaturesOf(s, who).filter(({ card }) => card.spent).map(({ space }) => ({ who, space }));
    case 'ownSpentLocation': return areaTargets(s, who, (c) => c.spent);
    case 'enemyUpTo4': return creaturesOf(s, foe).filter(({ card }) => card.level <= 4).map(({ space }) => ({ who: foe, space }));
    case 'enemyUpTo6': return creaturesOf(s, foe).filter(({ card }) => card.level <= 6).map(({ space }) => ({ who: foe, space }));
    case 'enemyOrWarlord': return [...creaturesOf(s, foe).map(({ space }) => ({ who: foe, space })), { who: foe, warlord: true }];
    case 'otherEnemy': {
      // (A React to an attack: another enemy creature than the attacker; with none, it still deals its damage to the attacker.)
      const p = s.reactWindow?.pending;
      if (!(p?.type === 'attack' && s.reactWindow.reactor === who)) return [];
      const list = creaturesOf(s, foe).filter(({ card }) => card.uid !== p.attackerUid).map(({ space }) => ({ who: foe, space }));
      return list.length ? list : [{ none: true }];
    }
    case 'attack': {
      const p = s.reactWindow?.pending;
      return p?.type === 'attack' && s.reactWindow.reactor === who ? [{ none: true }] : [];
    }
    case 'attacker': {
      const p = s.reactWindow?.pending;
      return p?.type === 'attack' && s.reactWindow.reactor === who && s.players[p.who].row[p.from]?.uid === p.attackerUid ? [{ who: p.who, space: p.from }] : [];
    }
    case 'attacked': {
      const p = s.reactWindow?.pending;
      return p?.type === 'attack' && s.reactWindow.reactor === who && p.target.kind === 'creature' && s.players[who].row[p.target.space]?.uid === p.targetUid ? [{ who, space: p.target.space }] : [];
    }
    // Stage NC3-2 (Dispel's React): the Adapt or Strat being Reacted to.
    case 'pendingSpell': {
      const p = s.reactWindow?.pending;
      return (p?.type === 'action' || p?.type === 'strat') && s.reactWindow.reactor === who ? [{ none: true }] : [];
    }
    // Stage NC3-2 (Close Ranks' React, rule 8 of docs/80): one of your creatures in the attacker's Location, when the attack is
    // on your Warlord; none there, it can't be played.
    case 'ownInAttackerLocation': {
      const p = s.reactWindow?.pending;
      if (!(p?.type === 'attack' && p.target.kind === 'warlord' && s.reactWindow.reactor === who) || s.players[p.who].row[p.from]?.uid !== p.attackerUid) return [];
      const lanes = new Set(lanesOfCard(p.from, s.players[p.who].row[p.from]).flatMap((l) => lanesHere(s, l)));
      return creaturesOf(s, who).filter(({ card, space }) => lanesOfCard(space, card).some((l) => lanes.has(l))).map(({ space }) => ({ who, space }));
    }
    // Stage NC3-2 (Raze, Stand Fast): a placed Location, not a Legendary's own (which has no countdown either).
    case 'placedLocation': case 'countdownLocation': return s.locations.filter((l) => !l.legendaryUid && l.roundsLeft != null).map((l) => ({ who: l.owner, space: l.start, area: true, loc: l.uid }));
    // Stage NC3-3 (docs/84): Shatter's Adapt and Strat (a Frozen enemy creature; a Location with one in it), Muster's React
    // (your creature being attacked, with an empty space beside it), Light Fingers (an enemy creature holding an Item, when
    // you have a creature with no Item to take it), the Cursed Crown (an enemy creature with no Item).
    case 'enemyFrozen': return creaturesOf(s, foe).filter(({ card }) => card.frozen).map(({ space }) => ({ who: foe, space }));
    case 'enemyFrozenLocation': return areaTargets(s, foe, (c) => !!c.frozen);
    case 'attackedWithRoom': {
      const p = s.reactWindow?.pending;
      if (!(p?.type === 'attack' && s.reactWindow.reactor === who && p.target.kind === 'creature')) return [];
      const c = s.players[who].row[p.target.space];
      return c?.uid === p.targetUid && besideLanes(s, who, p.target.space, c).length ? [{ who, space: p.target.space }] : [];
    }
    case 'enemyHolding': return creaturesOf(s, who).some(({ card }) => !card.held) ? creaturesOf(s, foe).filter(({ card }) => card.held).map(({ space }) => ({ who: foe, space })) : [];
    case 'enemyNoHeld': return creaturesOf(s, foe).filter(({ card }) => !card.held).map(({ space }) => ({ who: foe, space }));
    // (Stage B1: these depend on where the creature arrives or what it attacks; summonOptions and attackOptions give them.)
    case 'acrossEnemy': case 'otherEnemyThere': return [];
    default: throw new Error(`Unknown target spec ${spec}`);
  }
}
// Stage NC3-3: the empty lanes beside a creature on its side (the next space on either side; a Monster's, beyond its ends).
const besideLanes = (s, who, space, card) => [space - 1, space + (card?.width ?? 1)].filter((l) => laneFree(s, who, l));
const releasedOf = (s, who) => s.players[who].released.filter((c) => isCreature(c) && !c.campaignCreature && !c.reward);
function areaTargets(s, side, which = () => true, eitherSide = false) {
  const seen = new Set();
  const out = [];
  const has = (l) => (eitherSide ? PLAYERS : [side]).some((w) => s.players[w].row[l] && which(s.players[w].row[l]));
  for (let lane = 0; lane < RULES.lanes; lane++) {
    const area = lanesHere(s, lane);
    if (seen.has(area[0]) || !area.some(has)) continue;
    seen.add(area[0]);
    out.push({ who: side, space: area[0], area: true });
  }
  return out;
}
// Records the chosen card's uid, so a later resolution can tell whether it's gone. (Stage N: or the enemy Warlord.)
const lockTarget = (s, t) => (t.none ? { none: true } : t.released ? { who: t.who, released: [...t.released] } : t.warlord ? { who: t.who, warlord: true } : t.area ? { who: t.who, space: t.space, area: true, ...(t.loc ? { loc: t.loc } : {}) } : { who: t.who, space: t.space, uid: s.players[t.who].row[t.space].uid });

const comboOf = (arr, k) => {
  if (k === 0) return [[]];
  if (arr.length < k) return [];
  const [first, ...rest] = arr;
  return [...comboOf(rest, k - 1).map((c) => [first, ...c]), ...comboOf(rest, k)];
};
const permsOf = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => permsOf([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
const subsetsOf = (arr) => arr.reduce((acc, x) => [...acc, ...acc.map((c) => [...c, x])], [[]]);

// --- Legal actions ---------------------------------------------------------------------------------------

// Who must act now: the mulliganing player, the React window's reactor, or the player whose turn it is.
export function actor(s) {
  // (Stage B3: a choice waiting in the middle of an effect, Foresee's, comes before anything else.)
  if (s.choices?.length) return s.choices[0].who;
  if (s.phase === 'mulligan') return PLAYERS.find((w) => !s.players[w].mulliganed) ?? null;
  if (s.reactWindow) return s.reactWindow.reactor;
  return s.phase === 'battle' ? s.turn : null;
}

// 12.1 Shroud (stage B2): an enemy creature with Shroud can't be chosen as the target of a player's Action, Event or Item.
// A Location target still reaches it (that doesn't target it), and so do creatures' own triggers and Campaign Orders.
export const shrouded = (s, who, t) => !!t && !t.none && !t.area && !t.warlord && t.who === opponentOf(who) && hasKeyword(s.players[t.who].row[t.space], 'shroud');
// Stage NC3-2 (the Hushwing, rule 5 of docs/80): like Shroud, but for the creatures beside an enemy Hushwing, and against
// Actions and Events only (kind 'item': an Item still can). The Hushwing it's beside, or null.
export function hushedBy(s, who, t) {
  if (!t || t.none || t.area || t.warlord || t.released || t.who !== opponentOf(who)) return null;
  for (const { card, space } of creaturesOf(s, t.who)) if (card.hushBeside && besideOf(s, t.who, space, card).some((o) => o.space === t.space)) return { who: t.who, space, uid: card.uid, name: card.name };
  return null;
}
export const spellTargets = (s, who, spec, kind = 'spell') => specTargets(s, who, spec).filter((t) => !shrouded(s, who, t) && (kind === 'item' || !hushedBy(s, who, t)));
const modeUsable = (s, who, card, mode) => card.cardType === 'Action' && !!card.modes?.[mode] && canPay(s.players[who], card.modes[mode].cost) && spellTargets(s, who, card.modes[mode].target).length > 0;
export const reactOptions = (s, who) => s.players[who].hand.filter((c) => modeUsable(s, who, c, 'react'));

// Every legal action for `who`, fully specified. Grouped by type; `only` limits it to one type.
export function legalActions(s, who, only = null) {
  if (s.phase === 'gameOver' || actor(s) !== who) return [];
  const p = s.players[who];
  const out = [];
  const want = (type) => !only || only === type;
  // Stage B3 (Foresee N, rule 1 of docs/49): every way to arrange the cards seen: each to the top or the bottom, in any
  // order. (top and bottom: uids, the top one first; the bottom list goes under the pile in that order.)
  if (s.choices?.length) {
    const c = s.choices[0];
    if (c.type === 'foresee' && want('foresee')) for (const perm of permsOf(c.uids)) for (let k = 0; k <= perm.length; k++) out.push({ type: 'foresee', who, top: perm.slice(0, k), bottom: perm.slice(k) });
    // Stage NC3-1: a choice of space (a move, push or pull), of a card to Hone, or of one of your creatures; or, where the
    // card says "up to" or "may", none.
    if (c.type === 'pick' && want('pick')) {
      for (const o of c.options) out.push({ type: 'pick', who, key: o.key });
      if (c.optional) out.push({ type: 'pick', who, key: 'skip' });
    }
    return out;
  }
  if (s.phase === 'mulligan') {
    // 5.1: once, in Round 1: put any number of cards back (to the Discard Pile) and draw as many.
    if (want('mulligan')) for (const cards of subsetsOf(p.hand.map((c) => c.uid))) out.push({ type: 'mulligan', who, cards });
    return out;
  }
  if (s.reactWindow) {
    // 8.2: React with one card, or let it happen.
    if (want('decline')) out.push({ type: 'decline', who });
    if (want('react')) for (const c of reactOptions(s, who)) for (const target of spellTargets(s, who, c.modes.react.target)) out.push({ type: 'react', who, uid: c.uid, target });
    return out;
  }
  if (s.phase !== 'battle') return out;
  // (5.2: Pass is listed last, once the other actions are known: no opening Pass while another action is available.)
  const passOk = want('pass') && !passBlockers(s, who).length;
  for (const hc of p.hand) {
    // (Stage NC3-1: after the Loremaster, the next creature summoned this Round counts as at its Prime: its "Prime:" lines.)
    const c = isCreature(hc) && p.nextPrime === s.round ? asPrimeCard(hc) : hc;
    if (isCreature(c) && want('summon') && canPay(p, c.cost)) {
      // 12.2: an On Summon that needs a chosen target: one Summon per legal target, or none if there's none. Stage N:
      // a choose-one On Summon: one Summon per mode (and its target), or every mode at once with "Prime: Choose both".
      // Stage B1 (reading a): a card with an "Exerted:" line can be played "Exerted" (exert: true) as well as plainly.
      for (const exert of exertChoices(p, c.cost, hasExertedLine(c))) {
        for (const space of summonSpaces(s, who, c)) for (const o of summonOptions(s, who, c, { space, exert })) out.push({ type: 'summon', who, uid: c.uid, space, ...o, ...(exert ? { exert: true } : {}) });
      }
    }
    if (c.cardType === 'Action' && want('action')) {
      for (const mode of ['adapt', 'strat']) {
        if (!modeUsable(s, who, c, mode)) continue;
        for (const exert of exertChoices(p, c.modes[mode].cost, !!c.modes[mode].exerted)) for (const target of spellTargets(s, who, c.modes[mode].target)) out.push({ type: 'action', who, uid: c.uid, mode, target, ...(exert ? { exert: true } : {}) });
      }
    }
    if (c.cardType === 'Event' && want('event')) {
      // (Stage U, reading d: a Campaign reward in hand can't be Released.)
      const others = p.hand.filter((x) => x !== c && !x.reward).map((x) => x.uid);
      const targets = spellTargets(s, who, c.target);
      // (Stage B3: a Favour may name its own target, Spring Tide's "Level 5 or less instead".)
      const favourTargets = c.favour?.target ? spellTargets(s, who, c.favour.target) : targets;
      const byUid = Object.fromEntries(p.hand.map((x) => [x.uid, x]));
      for (const release of comboOf(others, c.release)) {
        const fav = !!c.favour && release.some((r) => meetsCondition(byUid[r], c.favour.condition));
        for (const target of fav ? favourTargets : targets) out.push({ type: 'event', who, uid: c.uid, release, target });
      }
    }
    if (c.cardType === 'Item' && want('buyItem')) out.push(...buyOptions(s, who, c, { from: 'hand', uid: c.uid }));
    if (c.cardType === 'Location' && want('placeLocation') && canPay(p, locationCost(s))) for (const start of locationStarts(s, c)) out.push({ type: 'placeLocation', who, uid: c.uid, start });
    if (c.cardType === 'Campaign' && want('campaignOrder') && canPay(p, c.order.cost)) for (const target of specTargets(s, who, c.order.target)) out.push({ type: 'campaignOrder', who, uid: c.uid, target });
    // (Stage U, reading d: a Campaign reward has permanent Retain: it's never Retained by choice.)
    if (want('retain') && !c.retained && !c.reward && canPay(p, RULES.retainCost)) out.push({ type: 'retain', who, uid: c.uid });
  }
  if (want('buyItem') && s.market.onSale) out.push(...buyOptions(s, who, s.market.onSale, { from: 'market', uid: s.market.onSale.uid }));
  if (want('attack')) for (const from of readySpaces(s, who)) for (const target of attackTargets(s, who, from)) for (const aux of attackAux(s, who, from, target)) out.push({ type: 'attack', who, from, target, ...(aux ? { aux } : {}) });
  // 5.2 (Elliott, 6 December 2026): a player can't Pass as their first action of a Round unless they have no other
  // action they can take; Retain alone doesn't count as one.
  if (passOk && !(p.acted === false && (only ? legalActions(s, who) : out).some((a) => a.type !== 'pass' && a.type !== 'retain'))) out.unshift({ type: 'pass', who });
  return out;
}
// Stage B1 (reading a): whether a play is offered plainly, "Exerted", or both. Without an "Exerted:" line nothing changes.
// With one: if Base Energy covers the cost, both (Exerted pays 1 with Exert); if not, the Exert that covers the shortfall
// makes it Exerted anyway, so only that one.
function exertChoices(p, cost, hasLine) {
  if (!hasLine) return [false];
  if (!coversWithBase(p, cost)) return [true];
  return canExert(p, cost) ? [false, true] : [false];
}
// A creature card has an "Exerted:" line (stage B1).
export const hasExertedLine = (card) => triggersOfCard(card).some((t) => t.exerted);
// Stage B1: an On Attack that names "another enemy creature in its target's Location" (Cairnlight Shade) picks it as part
// of the Attack action: one Attack per choice; none there (or the Warlord attacked): [null], and it does nothing.
export function attackAuxTrigger(card) {
  return triggersOfCard(card).find((t) => t.on === 'attack' && t.target === 'otherEnemyThere' && !(t.prime && !card.primeSummon)) ?? null;
}
export function attackAux(s, who, from, target) {
  const a = s.players[who].row[from];
  if (!attackAuxTrigger(a) || target.kind !== 'creature') return [null];
  const foe = opponentOf(who);
  const d = s.players[foe].row[target.space];
  const list = [...new Set(lanesHere(s, target.space).map((l) => occupantAt(s, foe, l)?.space).filter((x) => x != null && x !== target.space))].map((space) => ({ who: foe, space }));
  return list.length ? list : (d ? [{ none: true }] : [null]);
}
// A card's triggers (stage N: a card may have its main trigger and a "Prime:" one).
export const triggersOfCard = (card) => card?.triggers ?? (card?.trigger ? [card.trigger] : []);
// Its On Summon that asks for a choice when summoned now (a "Prime:" one only at its Prime; stage B1: an "Exerted:" one
// only when played Exerted), or null.
export function summonChoiceTrigger(card, exert = false) {
  return triggersOfCard(card).find((t) => t.on === 'summon' && !(t.prime && card.stage !== 'prime') && !(t.exerted && !exert) && (t.choose || (t.target && t.target !== 'none'))) ?? null;
}
// The targets an On Summon offers when it needs one (null when it doesn't). The summoned creature isn't on
// the battlefield yet, so it can't choose itself. No legal target: [{ none: true }] (it arrives; nothing happens).
const targetsFor = (s, who, spec) => {
  if (!spec || spec === 'none') return [{ none: true }];
  const list = specTargets(s, who, spec);
  return list.length ? list : [{ none: true }];
};
export function summonTargets(s, who, card, { space = null, exert = false } = {}) {
  const t = summonChoiceTrigger(card, exert);
  if (!t || t.choose) return null;
  // (Stage B3, Mott's Prime: "return two instead": two cards chosen together, or the one there is.)
  if (card.recallCount > 1 && /^ownReleased/.test(t.target)) {
    const list = specTargets(s, who, t.target).map((x) => x.released[0]);
    if (list.length < 2) return targetsFor(s, who, t.target);
    return comboOf(list, card.recallCount).map((uids) => ({ who, released: uids }));
  }
  return t.target === 'acrossEnemy' ? acrossTargets(s, who, card, space) : targetsFor(s, who, t.target);
}
// Stage B1: "an enemy creature across from it", for an On Summon: an enemy creature in any lane it arrives in.
function acrossTargets(s, who, card, space) {
  if (space == null) return [{ none: true }];
  const foe = opponentOf(who);
  const list = [...new Set(lanesOfCard(space, card).map((l) => occupantAt(s, foe, l)?.space).filter((x) => x != null))].map((sp) => ({ who: foe, space: sp }));
  return list.length ? list : [{ none: true }];
}
// Stage N: what a Summon asks for: [{}] (nothing), [{ target }...], or for a choose-one On Summon [{ mode, target }...]
// (mode: the mode's index, or 'both' for "Prime: Choose both", whose target is the one mode that needs one).
export function summonOptions(s, who, card, { space = null, exert = false } = {}) {
  const t = summonChoiceTrigger(card, exert);
  if (!t) return [{}];
  if (!t.choose) return summonTargets(s, who, card, { space, exert }).map((target) => ({ target }));
  if (card.chooseBoth) {
    const m = t.choose.find((x) => x.target && x.target !== 'none');
    return (m ? targetsFor(s, who, m.target) : [{ none: true }]).map((target) => ({ mode: 'both', target }));
  }
  return t.choose.flatMap((m, i) => targetsFor(s, who, m.target).map((target) => ({ mode: i, target })));
}
// 10 (stage U): the Market's phase now (Fresh Stock, Market Price or Clearance), its price and the turns left in it;
// null with nothing on sale. An Item in hand is always at its own price.
export function marketPhase(s) {
  const m = s.market;
  if (!m.onSale) return null;
  const full = m.full ?? m.onSale.stock;
  const at = marketPhaseAt(full, Math.max(1, m.stock));
  return { ...at, ...MARKET_PHASES[at.phase], base: m.onSale.price, price: phasePrice(m.onSale.price, at.phase) };
}
// (Stage NC3-2, Grimble, rule 2 of docs/80: "Your Items cost 1 less Gold (never below 1)": every Item its player buys, from the
// Market or the hand; two such effects add up, still never below 1.)
export const itemDiscount = (s, who) => (who ? creaturesOf(s, who).reduce((n, { card }) => n + (card.itemDiscount ?? 0), 0) : 0);
// (Stage NC4, A Good Bargain's Favour: the next Item its player buys this Round costs 1 less, never below 1, as Grimble's.)
export const nextItemOff = (s, who) => { const d = who ? s.players[who].nextItemDiscount : null; return d && d.round === s.round ? d.amount : 0; };
export const priceOf = (s, item, from, who = null) => {
  const base = from === 'market' ? marketPhase(s)?.price ?? item.price : item.price;
  const off = itemDiscount(s, who) + nextItemOff(s, who);
  return off > 0 ? Math.max(1, base - off) : base;
};
export const itemTargets = (s, who, item) => spellTargets(s, who, item.kind === 'Held' ? (item.giveToEnemy ? 'enemyNoHeld' : 'ownNoHeld') : item.target ?? 'none', 'item');
function buyOptions(s, who, item, src) {
  const p = s.players[who];
  if (p.gold < priceOf(s, item, src.from, who)) return [];
  // (Stage U, rule 1: no Bag. An Item is used as soon as it's bought, with its target; with no legal target it can't
  // be bought.)
  return itemTargets(s, who, item).map((target) => ({ type: 'buyItem', who, ...src, target }));
}

// A stable key for an action, so a submitted action can be matched against the legal list.
const tkey = (t) => (!t ? '-' : t.none ? 'none' : t.released ? `${t.who}:rel:${t.released.join('+')}` : t.warlord ? `${t.who}:warlord` : t.kind ? `${t.kind}:${t.space ?? ''}` : `${t.who}:${t.space}${t.area ? ':area' : ''}`);
export function actionKey(a) {
  const sorted = (xs) => [...(xs ?? [])].sort().join(',');
  switch (a.type) {
    case 'mulligan': return `mulligan|${a.who}|${sorted(a.cards)}`;
    case 'event': return `event|${a.who}|${a.uid}|${sorted(a.release)}|${tkey(a.target)}`;
    case 'attack': return `attack|${a.who}|${a.from}|${tkey(a.target)}${a.aux ? `|${tkey(a.aux)}` : ''}`;
    case 'foresee': return `foresee|${a.who}|${(a.top ?? []).join(',')}|${(a.bottom ?? []).join(',')}`;
    case 'pick': return `pick|${a.who}|${a.key}`;
    default: return [a.type, a.who, a.uid ?? '', a.mode ?? '', a.space ?? '', a.start ?? '', a.from ?? '', tkey(a.target), a.exert ? 'exert' : ''].join('|');
  }
}
export const isLegal = (s, a) => legalActions(s, a.who, a.type).some((x) => actionKey(x) === actionKey(a));

// --- Applying an action ----------------------------------------------------------------------------------

export function applyAction(state, action) {
  if (!isLegal(state, action)) throw new Error(`Illegal action: ${actionKey(action)}`);
  const s = structuredClone(state);
  s.events = [];
  s.actionsThisRound += 1;
  // (5.2, stage PT1: a player's first action of the Round; React, letting it happen and a Foresee choice don't count.)
  if (s.phase === 'battle' && !['react', 'decline', 'foresee', 'mulligan', 'pick'].includes(action.type)) {
    s.players[action.who].acted = true;
    // (Stage NC3-3, Intercepted Letter, reading 172: the look at the enemy's hand lasts until your next action.)
    if (s.players[action.who].peek) { delete s.players[action.who].peek; emit(s, 'handUnseen', { who: action.who }); }
  }
  const before = bonusMap(s);
  ACTIONS[action.type](s, action);
  drainTriggers(s);
  syncBonuses(s);
  bonusEvents(s, before);
  return s;
}

// Stage WY1 (docs/96 part 2): the standing bonuses a creature on the field has, one per source: its Location's passive,
// its Held Item, Inspire and the Bastion Golem's aura from beside it. Read-only; the numbers are kept by syncBonuses.
export function bonusParts(s, who, space, card) {
  const out = [];
  const add = (key, src, attack, health, until) => { if (attack || health) out.push({ key, src, attack, health, until }); };
  const l = locationAt(s, space);
  if (l && !(l.legendaryUid && l.legendaryUid === card.uid) && !s.lastBattle) {
    const ops = passiveOps(l);
    const sum = (k) => ops.filter((o) => o.op === k).reduce((n, o) => n + o.amount, 0);
    const holding = card.held ? ops.filter((o) => o.op === 'holdingAttack').reduce((n, o) => n + o.amount, 0) : 0;
    add(`loc:${l.uid}`, { name: l.name, ability: 'Location', uid: l.uid }, sum('attack') + holding, sum('health'), 'while there');
  }
  if (card.held) {
    const ops = heldOps(card);
    const sum = (k) => ops.filter((o) => o.op === k).reduce((n, o) => n + (s.lastBattle && o.lastBattle ? o.lastBattle : o.amount), 0);
    add(`item:${card.held.name}`, { name: card.held.name, ability: 'Item' }, sum('attack'), sum('health'), 'while held');
  }
  for (const o of besideOf(s, who, space, card)) {
    const x = keywordAmount(o.card, 'inspire');
    if (x > 0) add(`ins:${o.card.uid}`, { name: o.card.name, ability: 'Inspire', uid: o.card.uid }, x, o.card.inspireHealth ?? 0, 'while beside');
    if (o.card.besideAura?.health) add(`aura:${o.card.uid}`, { name: o.card.name, ability: 'aura', uid: o.card.uid }, 0, o.card.besideAura.health, 'while beside');
  }
  return out;
}
function bonusMap(s) {
  const m = new Map();
  for (const { who, space, card } of allCreatures(s)) m.set(card.uid, { who, parts: bonusParts(s, who, space, card) });
  return m;
}
// A 'bonus' event for each standing bonus that came or went with this action (an aura, a Location, an Item, Inspire).
function bonusEvents(s, before) {
  for (const { who, space, card } of allCreatures(s)) {
    const was = before.get(card.uid);
    if (!was) continue;
    const now = bonusParts(s, who, space, card);
    const keys = new Set([...was.parts.map((p) => p.key), ...now.map((p) => p.key)]);
    for (const key of keys) {
      const a = was.parts.find((p) => p.key === key);
      const b = now.find((p) => p.key === key);
      const attack = (b?.attack ?? 0) - (a?.attack ?? 0);
      const health = (b?.health ?? 0) - (a?.health ?? 0);
      if (!attack && !health) continue;
      emit(s, 'bonus', { src: (b ?? a).src, who, space, uid: card.uid, name: card.name, attack, health, until: (b ?? a).until });
    }
  }
}

const removeFromHand = (p, uid) => {
  const card = p.hand.find((c) => c.uid === uid);
  p.hand = p.hand.filter((c) => c !== card);
  const { retained, ...plain } = card;
  return plain;
};

const ACTIONS = {
  mulligan(s, { who, cards }) {
    const p = s.players[who];
    const back = p.hand.filter((c) => cards.includes(c.uid));
    p.hand = p.hand.filter((c) => !back.includes(c));
    p.discard.push(...back);
    // (Stage X1: so the cards going back can be shown leaving the hand.)
    if (back.length) emit(s, 'mulliganed', { who, n: back.length, uids: back.map((c) => c.uid) });
    withSrc({ name: 'Mulligan', rule: true }, () => draw(s, who, back.length));
    p.mulliganed = true;
    log(s, `${NAME[who]} ${back.length ? `mulliganed ${back.length} card${back.length === 1 ? '' : 's'}` : 'kept their hand'}.`);
    if (PLAYERS.every((w) => s.players[w].mulliganed)) beginBattle(s);
  },

  // 7: pay the cost and place it in an empty space on your side. It arrives Spent, a snapshot.
  summon(s, { who, uid, space, target, mode, exert }) {
    const p = s.players[who];
    const t = target ? lockTarget(s, target) : null;
    // Stage NC3-1 (the Loremaster, docs/77 rule 6, reading 137): the next creature summoned this Round counts as summoned at
    // its Prime: the Prime summon's Renown and its "Prime:" lines, with its Level's stats. Used up either way.
    const primed = p.nextPrime === s.round;
    if (p.nextPrime != null) delete p.nextPrime;
    const card = primed ? asPrimeCard(removeFromHand(p, uid)) : removeFromHand(p, uid);
    const paid = payCost(p, card.cost, s.round, !!exert);
    p.row[space] = onBoard(s, card);
    // Stage B1: played "Exerted" (Exert spent to pay for it, by choice or for a shortfall): its "Exerted:" lines work.
    if (paid.fromExert > 0 && hasExertedLine(card)) { p.row[space].exertedPlay = true; emit(s, 'exerted', { who, uid, name: card.name, space }); log(s, `${card.name} is played Exerted.`); }
    // Stage R (7.2): a Legendary's own Location arrives with it on its lanes (2, stage U), on both sides (not in the Last Battle).
    if (card.ownLocation && !s.lastBattle) placeOwnLocation(s, who, p.row[space], space);
    // Stage P: summoned at its Prime Level (a Legendary card always is): it keeps that, and its player gains Renown.
    const atPrime = card.stage === 'prime';
    p.row[space].primeSummon = atPrime;
    if (card.countsAsPrime) { emit(s, 'countsAsPrime', { who, space, uid, name: card.name }); log(s, `${card.name} counts as summoned at its Prime.`); }
    emit(s, 'summoned', { who, space, uid, name: card.name, level: card.level, active: !p.row[space].spent, prime: atPrime });
    log(s, `${NAME[who]} summoned ${card.name} (Level ${card.level}${atPrime ? ', at its Prime' : ''}) into ${laneWords(space, card)} for ${card.cost} Energy${p.row[space].spent ? '' : ' (Ambush: it arrives Active)'}.`);
    // (Stage U: a Campaign reward played from the hand; the line the match stats read.)
    if (card.campaignCreature) log(s, `${card.name}, a Campaign Creature, arrives in lane ${space + 1}.`);
    syncBonuses(s);
    if (atPrime) {
      emit(s, 'primeSummon', { who, space, uid, name: card.name });
      gainRenown(s, who, RULES.perPrimeSummon, 'prime', `summoning ${card.name} at its Prime`);
      if (s.phase === 'gameOver') return;
      // Stage B1 (rule 1 of docs/45): a Quest "Summon N creatures at their Prime" (Campaign Creatures are always Prime).
      progressQuests(s, who, 'primeSummons');
      if (s.phase === 'gameOver') return;
    }
    // Stage B3 (rule 1 of docs/51): a Quest "Summon creatures from N different Realms": each Realm once.
    progressRealms(s, who, p.row[space].traits?.realm);
    if (s.phase === 'gameOver') return;
    // (Stage B1: a presentation event, so Inspire's links can be seen as it arrives: no rule reads it.)
    if (keywordAmount(p.row[space], 'inspire') > 0) {
      const by = besideOf(s, who, space, p.row[space]);
      if (by.length) emit(s, 'inspire', { src: { name: p.row[space].name, ability: 'Inspire', uid }, who, space, uid, amount: keywordAmount(p.row[space], 'inspire'), targets: by.map((o) => ({ who, space: o.space })) });
    }
    queueTrigger(s, who, space, p.row[space], 'summon', { target: t, ...(mode != null ? { mode } : {}) });
    // 12.2 Rally (group) (stage N): each other creature of yours whose Rally names a group the summoned creature belongs
    // to; after its On Summon, left to right.
    const summoned = p.row[space];
    for (const o of creaturesOf(s, who)) {
      if (o.card === summoned) continue;
      for (const tr of triggersOfCard(o.card)) if (tr.on === 'rally' && meetsCondition(summoned, tr.group ?? {})) queueTrigger(s, who, o.space, o.card, 'rally', { rallied: { who, space, uid: summoned.uid } }, tr);
    }
    finishTurn(s, who);
  },

  // 8.1: commit an attack; the other player may React before it resolves.
  attack(s, { who, from, target, aux }) {
    const a = s.players[who].row[from];
    const d = target.kind === 'creature' ? s.players[opponentOf(who)].row[target.space] : null;
    log(s, `${NAME[who]}'s ${a.name} attacks ${d ? d.name : `${NAME[opponentOf(who)]}'s Warlord`}.`);
    // 12.1 Veiled (stage B1, reading c): attacking ends it, the moment the attack is made.
    if (isVeiled(a)) { a.unveiled = true; emit(s, 'unveiled', { who, space: from, uid: a.uid, name: a.name }); log(s, `${a.name} is no longer Veiled.`); }
    commit(s, { type: 'attack', who, from, target, attackerUid: a.uid, targetUid: d?.uid ?? null, ...(aux && !aux.none ? { aux: lockTarget(s, aux) } : {}) });
  },

  // 8.2: an Action card as Adapt (committed; may be Reacted to) or Strat (sealed face-down).
  action(s, { who, uid, mode, target, exert }) {
    const p = s.players[who];
    const card = removeFromHand(p, uid);
    const paid = payCost(p, card.modes[mode].cost, s.round, !!exert);
    const t = lockTarget(s, target);
    // Stage B1: "Exerted:" on an Action (rule 3 of docs/45): for this play of the card, if Exert paid for it.
    const exerted = paid.fromExert > 0 && !!card.modes[mode].exerted;
    if (exerted) { emit(s, 'exerted', { who, uid, name: card.name, mode }); log(s, `${card.name} is played Exerted.`); }
    if (mode === 'strat') {
      // (Stage M: the Strat's uid is numbered, not made from the card's, so it says nothing about the card.)
      s.stratsSealed = (s.stratsSealed ?? 0) + 1;
      const sid = `strat-${s.stratsSealed}`;
      s.strats.push({ uid: sid, owner: who, card, target: t, playedRound: s.round, ...(exerted ? { exerted: true } : {}) });
      emit(s, 'stratSealed', { who, uid: sid, target: t });
      log(s, `${NAME[who]} sealed a Strat${t.none ? '' : ` on ${targetName(s, t)}`}.`);
      return finishTurn(s, who);
    }
    log(s, `${NAME[who]} played ${card.name} as Adapt.`);
    // (V5: for the announcement of what the other player did; it changes nothing.)
    emit(s, 'adapt', { who, uid, name: card.name, target: t });
    commit(s, { type: 'action', who, card, target: t, ...(exerted ? { exerted: true } : {}) });
  },

  // 8.2: React: pay, resolve fully, then the committed action resolves against the new state.
  react(s, { who, uid, target }) {
    const w = s.reactWindow;
    const p = s.players[who];
    const card = removeFromHand(p, uid);
    payCost(p, card.modes.react.cost, s.round);
    const t = lockTarget(s, target);
    emit(s, 'react', { who, uid, name: card.name, target: t });
    log(s, `${NAME[who]} Reacted with ${card.name}.`);
    runEffect(s, { who, name: card.name, kind: 'react', target: t, pending: w.pending, spec: card.modes.react.target }, card.modes.react.ops);
    p.discard.push(card);
    s.reactWindow = null;
    queueActionTriggers(s, who);
    drainTriggers(s);
    // (Stage BP1b, rule 3: a Foresee the React started is chosen at once; the attack it answered waits for that choice.)
    if (s.choices?.length) { s.choices[s.choices.length - 1].resume = w.pending; return; }
    resolvePending(s, w.pending);
  },

  decline(s, { who }) {
    const w = s.reactWindow;
    s.reactWindow = null;
    emit(s, 'decline', { who });
    resolvePending(s, w.pending);
  },

  // 8.3: Release exactly N other cards, then the Event resolves (stronger with Favour) and is Released.
  event(s, { who, uid, release, target }) {
    const p = s.players[who];
    const card = removeFromHand(p, uid);
    const released = release.map((r) => removeFromHand(p, r));
    p.released.push(...released);
    // (Stage NC3-3, rule 1 of docs/84: "each time you Release a card", once per card, as they're Released.)
    onReleased(s, who, released);
    const favour = !!card.favour && released.some((c) => meetsCondition(c, card.favour.condition));
    const t = lockTarget(s, target);
    emit(s, 'event', { who, uid, name: card.name, released: released.map((c) => c.uid), favour });
    log(s, `${NAME[who]} played ${card.name}, Releasing ${released.map((c) => c.name).join(' and ') || 'nothing'}${favour ? ' (Favour)' : ''}.`);
    runEffect(s, { who, name: card.name, kind: 'event', target: t, spec: favour ? card.favour.target ?? card.target : card.target }, favour ? card.favour.ops : card.ops);
    p.released.push(card);
    if (favour) withSrc({ name: card.name, ability: 'Favour', uid }, () => gainRenown(s, who, RULES.perFavour, 'favour', `${card.name}'s Favour`));
    finishTurn(s, who);
  },

  // 10: buy an Item from your hand or the Market, and use it at once, with its target (stage U: there's no Bag).
  buyItem(s, { who, from, uid, target }) {
    const p = s.players[who];
    let item;
    // (Stage U: from the Market, the price of its phase: Fresh Stock, Market Price or Clearance.)
    const price = priceOf(s, from === 'market' ? s.market.onSale : s.players[who].hand.find((c) => c.uid === uid), from, who);
    if (from === 'market') {
      item = s.market.onSale;
      s.market.onSale = null;
      s.market.stock = 0;
      s.market.soldOut = { by: who, armed: false };
    } else item = removeFromHand(p, uid);
    p.gold -= price;
    delete p.nextItemDiscount;
    // 12.1 Tinker (stage N): each of the buyer's creatures with Tinker gets +1 Attack and +1 Health for good.
    for (const { card, space } of creaturesOf(s, who)) {
      if (!hasKeyword(card, 'tinker')) continue;
      card.attack += 1; card.health += 1; card.currentHealth += 1;
      syncFrenzy(s, who, space);
      emit(s, 'tinker', { src: { name: card.name, ability: 'Tinker', uid: card.uid }, who, space, uid: card.uid, name: card.name });
      log(s, `${card.name} Tinkers: +1 Attack and +1 Health.`);
    }
    progressQuests(s, who, 'itemsBought');
    emit(s, 'itemBought', { who, uid: item.uid, name: item.name, from, price });
    log(s, `${NAME[who]} bought ${item.name} from ${from === 'market' ? 'the Market' : 'their hand'} for ${price} Gold.`);
    useItem(s, who, item, target);
    finishTurn(s, who);
  },

  // 9: no Energy; covers the chosen lane and the lanes to its right, on both sides.
  placeLocation(s, { who, uid, start }) {
    // (Stage BP2: only a balance-tool variant makes placing cost Energy.)
    if (locationCost(s)) payCost(s.players[who], locationCost(s), s.round);
    const card = removeFromHand(s.players[who], uid);
    s.locations.push({ uid: `loc-${uid}`, owner: who, card, name: card.name, start, width: card.width, roundsLeft: card.rounds, passive: card.passive, placedRound: s.round });
    emit(s, 'locationPlaced', { who, uid: `loc-${uid}`, name: card.name, start, width: card.width });
    log(s, `${NAME[who]} placed ${card.name} over lanes ${start + 1}–${start + card.width} for ${card.rounds} Rounds.`);
    syncBonuses(s);
    // Stage B2 (rule 1 of docs/47): a Quest "Place N Locations" counts each Location placed (a Legendary's own never).
    progressQuests(s, who, 'placeLocations');
    finishTurn(s, who);
  },

  // 8.4: the Campaign Order resolves at once and can't be Reacted to; the card is discarded.
  campaignOrder(s, { who, uid, target }) {
    const p = s.players[who];
    const card = removeFromHand(p, uid);
    payCost(p, card.order.cost, s.round);
    const t = lockTarget(s, target);
    emit(s, 'campaignOrder', { who, uid, name: card.name });
    log(s, `${NAME[who]} gave ${card.name}'s Campaign Order.`);
    p.discard.push(card);
    runEffect(s, { who, name: card.name, kind: 'order', target: t, spec: card.order.target }, card.order.ops);
    finishTurn(s, who);
  },

  // Stage B3 (Foresee N): the cards seen go back, the top list on top (its first card topmost) and the bottom list under the
  // pile; then the rest of the effect that was waiting ("then draw 1 card") resolves.
  foresee(s, { who, top, bottom }) {
    const c = s.choices[0];
    return withSrc(c?.ctx ? effectSrc(c.ctx) : null, () => ACTIONS.foreseeBody(s, { who, top, bottom }));
  },
  foreseeBody(s, { who, top, bottom }) {
    const c = s.choices.shift();
    if (!s.choices.length) delete s.choices;
    const p = s.players[who];
    const seen = new Set(c.uids);
    const byUid = Object.fromEntries(p.drawPile.filter((x) => seen.has(x.uid)).map((x) => [x.uid, x]));
    const restPile = p.drawPile.filter((x) => !seen.has(x.uid));
    // (Stage BP1a fix: a card seen may have left the Draw Pile before the choice was made, e.g. drawn by an effect while
    // the attack a React answered went on resolving. Only the cards still there are moved.)
    p.drawPile = [...top.map((u) => byUid[u]).filter(Boolean), ...restPile, ...bottom.map((u) => byUid[u]).filter(Boolean)];
    emit(s, 'foreseen', { who, top: top.length, bottom: bottom.length, name: c.name });
    log(s, `${NAME[who]} put ${top.length} back on top and ${bottom.length} on the bottom of their Draw Pile.`);
    if (c.rest?.length) runEffect(s, c.ctx, c.rest);
    afterChoice(s, c, who);
  },

  // Stage NC3-1: a choice in the middle of an effect: a space to move, push or pull to, a card to Hone, one of your
  // creatures; or 'skip' where it says "up to" or "may". Then the rest of that effect, and what was waiting for it.
  pick(s, { who, key }) {
    const c = s.choices[0];
    return withSrc(c?.ctx ? effectSrc(c.ctx) : null, () => ACTIONS.pickBody(s, { who, key }));
  },
  pickBody(s, { who, key }) {
    const c = s.choices.shift();
    if (!s.choices.length) delete s.choices;
    if (key === 'skip') c.state.stop = true;
    else applyPick(s, c, c.options.find((o) => o.key === key));
    const paused = key !== 'skip' && c.op && advanceOp(s, c.ctx, c.op, c.state, c.rest);
    if (!paused && c.rest?.length) runEffect(s, c.ctx, c.rest, { resume: true });
    afterChoice(s, c, who);
  },

  // 8: pay 1 Energy to keep a card in hand through Dusk; draw one fewer at the next Dawn.
  retain(s, { who, uid }) {
    const p = s.players[who];
    payCost(p, RULES.retainCost, s.round);
    const card = p.hand.find((c) => c.uid === uid);
    card.retained = true;
    emit(s, 'retained', { who, uid, patient: hasKeyword(card, 'patient') });
    log(s, `${NAME[who]} Retained a card.`);
    // Stage P: an On Retain trigger resolves now, from the hand.
    if (card.trigger?.on === 'retain') s.triggers.push({ who, space: null, uid, trig: card.trigger, card: structuredClone(card), point: 'retain', ctx: {}, depth: s.triggerDepth ?? 0 });
    finishTurn(s, who);
  },

  // 5.2: +1 Base Energy, except the Pass that ends the phase. Unmatched Ready cards become Spent.
  pass(s, { who }) {
    const p = s.players[who];
    const ends = s.passesInARow >= 1;
    const spends = unmatchedReady(s, who);
    for (const space of spends) p.row[space].spent = true;
    if (!ends) p.baseEnergy += RULES.passEnergy;
    emit(s, 'pass', { who, endsPhase: ends, spends });
    log(s, ends ? `${NAME[who]} passed: the Battle Phase ends.` : `${NAME[who]} passed (+${RULES.passEnergy} Base Energy).`);
    endTurn(s, who, true);
  },
};

// A card as it stands on the battlefield.
// 12.1 Ambush: it arrives Active rather than Spent.
const laneWords = (space, card) => ((card.width ?? 1) > 1 ? `lanes ${space + 1}–${space + card.width}` : `lane ${space + 1}`);

// 7.2: a Legendary's own Location: on its 2 lanes (stage U), no countdown, its passive hitting every creature there but it.
function placeOwnLocation(s, who, card, start) {
  const loc = cardAtRound(card.ownLocation, s.round, `loc-of-${card.uid}`);
  const uid = `loc-${card.uid}`;
  s.locations.push({ uid, owner: who, card: loc, name: loc.name, start, width: card.width, roundsLeft: null, passive: loc.passive, legendaryUid: card.uid });
  emit(s, 'locationPlaced', { who, uid, name: loc.name, start, width: card.width, own: card.uid });
  log(s, `${loc.name}, ${card.name}'s own Location, covers lanes ${start + 1}–${start + card.width}.`);
}
// It goes as soon as its Legendary is defeated or leaves play: its lanes are the Wilds again; it leaves the match.
function removeOwnLocation(s, legendaryUid) {
  const l = s.locations.find((x) => x.legendaryUid === legendaryUid);
  if (!l) return;
  s.locations = s.locations.filter((x) => x !== l);
  emit(s, 'locationRemoved', { uid: l.uid, name: l.name, own: legendaryUid });
  log(s, `${l.name} is gone with its Legendary: its lanes are the Wilds again.`);
  syncBonuses(s);
}

export function onBoard(s, card) {
  return { ...card, currentHealth: card.health, spent: !hasKeyword(card, 'ambush'), summonedRound: s.round, bonusAttack: 0, bonusHealth: 0, tempAttack: 0, tempHealth: 0, held: null };
}

// --- Committing, React windows and resolving (8.2) -------------------------------------------------------

// An attack or an Adapt is committed (its cost is paid). If the other player has a React they can pay
// for with a target, a React window opens; otherwise it resolves now.
function commit(s, pending) {
  const foe = opponentOf(pending.who);
  s.reactWindow = { reactor: foe, pending };
  if (reactOptions(s, foe).length) {
    emit(s, 'reactWindow', { reactor: foe, action: pending.type });
    return;
  }
  s.reactWindow = null;
  resolvePending(s, pending);
}

function resolvePending(s, pending) {
  if (s.phase === 'gameOver') return;
  // (Stage NC3-1: the Strats left to resolve, after a choice of space one of them asked for.)
  if (pending.type === 'resumeStrats') {
    if (resolveStrats(s, pending.owner, pending.at) && pending.at === 'dusk') duskAfterStrats(s);
    return;
  }
  if (pending.type === 'strat') {
    if (pending.cancelled) pending.strat.cancelled = true;
    resolveStratNow(s, pending.strat);
    drainTriggers(s);
    if (waitOnPick(s, { type: 'resumeStrats', owner: pending.owner, at: pending.at })) return;
    if (resolveStrats(s, pending.owner, pending.at) && pending.at === 'dusk') duskAfterStrats(s);
    return;
  }
  // (Stage NC3-2: the Adapt itself carries Dispel's "does nothing", on the pending action.)
  if (pending.type === 'action' && pending.cancelled) pending.card.cancelled = true;
  RESOLVE[pending.type](s, pending);
  // (Stage NC4, rule 1 of docs/90: "each time you play an Action", after the Adapt has resolved, cancelled or not.)
  if (pending.type === 'action') queueActionTriggers(s, pending.who);
  // (Stage NC3-3, Shatter's React, rule 5 of docs/84: the attacker becomes Frozen once the attack has resolved.)
  if (pending.type === 'attack' && pending.freezeAfter && s.phase !== 'gameOver') {
    const a = s.players[pending.who].row[pending.from];
    if (a?.uid === pending.attackerUid) {
      a.spent = true; a.frozen = true;
      emit(s, 'frozen', { src: { name: pending.freezeAfter, ability: 'React' }, who: pending.who, space: pending.from, uid: a.uid, by: pending.freezeAfter, after: true });
      log(s, `${pending.freezeAfter}: ${a.name} becomes Frozen.`);
    }
  }
  finishTurn(s, pending.who);
}

// A target as words, for the log: a creature's name, or the Location (or Wilds lane) it names.
const targetName = (s, t) => (t.area ? (s.lastBattle ? 'the Last Battle' : locationAt(s, t.space)?.name ?? `lane ${t.space + 1}`) : s.players[t.who].row[t.space]?.name ?? `lane ${t.space + 1}`);

const fizzle = (s, who, what, why) => {
  emit(s, 'fizzled', { who, what, ...(why ? { why } : {}) });
  log(s, `${what} fizzled: ${why}.`);
};

const RESOLVE = {
  // 8.1: the attacker deals its Attack; a Ready target hits back; the attacker is Spent.
  // (Stage WY1: what the attack causes carries the attacker as its source.)
  attack(s, pending) {
    const a0 = s.players[pending.who].row[pending.from];
    return withSrc({ name: a0?.name ?? 'the attack', ability: 'attack', ...(a0 ? { uid: a0.uid } : {}) }, () => resolveAttack(s, pending));
  },
  attackBody(s, pending) {
    const { who, from, attackerUid, targetUid } = pending;
    let { target } = pending;
    const foe = opponentOf(who);
    const a = s.players[who].row[from];
    if (!a || a.uid !== attackerUid) return fizzle(s, who, `${NAME[who]}'s attack`, 'the attacker is gone');
    // (Stage N: a React that says "the attack does nothing", Glass Veil's.)
    if (pending.cancelled) { a.spent = true; return fizzle(s, who, `${a.name}'s attack`, 'it was stopped'); }
    let d = target.kind === 'creature' ? s.players[foe].row[target.space] : null;
    if (target.kind === 'creature' && (!d || d.uid !== targetUid)) { a.spent = true; return fizzle(s, who, `${a.name}'s attack`, 'its target is gone'); }
    if (!attackTargets(s, who, from).some((t) => t.kind === target.kind && t.space === target.space)) { a.spent = true; return fizzle(s, who, `${a.name}'s attack`, 'its target is guarded now'); }
    // 12.2 On Attack (stage N): after the target is chosen (and any React), before damage.
    onAttack(s, pending, a);
    if (s.phase === 'gameOver') return;
    if (s.players[who].row[from]?.uid !== a.uid) return fizzle(s, who, `${a.name}'s attack`, 'the attacker is gone');
    // (Stage NC3-3: a Grappling Hook may have pulled the target; the attack follows it, and fizzles if it's guarded now.)
    target = pending.target;
    d = target.kind === 'creature' ? s.players[foe].row[target.space] : null;
    if (target.kind === 'creature' && d?.uid !== targetUid) { a.spent = true; return fizzle(s, who, `${a.name}'s attack`, 'its target is gone'); }
    if (pending.hooked && !attackTargets(s, who, from).some((t) => t.kind === target.kind && t.space === target.space)) { a.spent = true; return fizzle(s, who, `${a.name}'s attack`, 'its target is guarded now'); }
    // A React may make the attack deal less damage (minimum 0); an On Attack may make it deal more.
    // 12.1 Siege X (stage B2): +X damage when it attacks the enemy Warlord (a React's "deals N less" still reduces it).
    const siege = !d ? keywordAmount(a, 'siege') : 0;
    const dmg = Math.max(0, a.attack + (pending.bonus ?? 0) + siege - (pending.reduce ?? 0));
    // 12.1 Nimble (stage NC3-1): once this attack has resolved (with what it causes), its player may move it beside it.
    s.nimble = { who, uid: a.uid };
    if (!d) {
      a.spent = true;
      s.players[foe].warlordDamage += dmg;
      emit(s, 'attack', { who, from, target, amount: dmg });
      // (A presentation event, after the blow it adds to: Siege's heavier impact on the Warlord.)
      if (siege > 0) emit(s, 'siege', { who, from, uid: a.uid, amount: siege });
      log(s, `${a.name} hit ${NAME[foe]}'s Warlord for ${dmg}.`);
      gainRenown(s, who, dmg * RULES.perWarlordDamage, 'warlord', `${a.name}'s attack`);
      if (dmg > 0) progressQuests(s, who, 'warlordDamage', dmg);
      return;
    }
    const trades = isReady(s, d);
    const back = trades ? Math.max(0, d.attack) : 0;
    // 12.1 Cleave (stage B1): 1 damage to each enemy creature beside the target, at the same moment as the attack's
    // damage (reading d: after any On Attack).
    const cleaved = hasKeyword(a, 'cleave') ? besideOf(s, foe, target.space, d) : [];
    const healthBefore = d.currentHealth;
    // (Stage B3, Sanctuary: "takes no damage from this attack": hitting back and Riposte still happen.)
    const hit = pending.noDamage ? 0 : damageCard(s, foe, target.space, dmg);
    const took = trades ? damageCard(s, who, from, back) : 0;
    const cleaves = cleaved.map((o) => ({ who: foe, space: o.space, card: o.card, dealt: damageCard(s, foe, o.space, 1) }));
    a.spent = true;
    if (trades) d.spent = true;
    emit(s, 'attack', { who, from, target, amount: hit, back: took });
    log(s, `${a.name} hit ${d.name} for ${hit}${trades ? `; ${d.name} was Ready and hit back for ${took}` : ''}.`);
    if (cleaves.length) {
      emit(s, 'cleave', { who, from, uid: a.uid, target, targets: cleaves.map(({ who: w, space, dealt }) => ({ who: w, space, dealt })), src: { name: a.name, ability: 'Cleave', uid: a.uid } });
      log(s, `${a.name}'s Cleave deals 1 to ${cleaves.map((c) => c.card.name).join(' and ')}.`);
    }
    // 12.1 Venom and Chill (stage N), Drain (stage B1): whoever took damage from the other side's creature.
    afterHit(s, { who, space: from, card: a }, { who: foe, space: target.space, card: d }, hit);
    if (trades) afterHit(s, { who: foe, space: target.space, card: d }, { who, space: from, card: a }, took);
    for (const c of cleaves) afterHit(s, { who, space: from, card: a }, c, c.dealt);
    // (Stage N: Undying may leave either at 1 Health.)
    const dDown = d.currentHealth <= 0 && defeat(s, foe, target.space, who);
    const aDown = a.currentHealth <= 0 && defeat(s, who, from, foe);
    const cleaveDowns = cleaves.filter((c) => s.players[foe].row[c.space]?.uid === c.card.uid && c.card.currentHealth <= 0 && defeat(s, foe, c.space, who)).length;
    if (s.phase === 'gameOver') return;
    // 12.1 Overrun (stage B2): when its attack defeats the creature it attacked, the damage left over (what it dealt beyond
    // that creature's Health, after Armour) goes to the enemy Warlord, with Renown as for any Warlord damage. Siege doesn't
    // add to it (this was an attack on a creature). It applies even if the attacker falls in the trade (reading 74).
    const over = dDown && hasKeyword(a, 'overrun') ? Math.max(0, hit - Math.max(0, healthBefore)) : 0;
    if (over > 0) {
      s.players[foe].warlordDamage += over;
      emit(s, 'overrun', { who, from, uid: a.uid, target, amount: over, src: { name: a.name, ability: 'Overrun', uid: a.uid } });
      log(s, `${a.name}'s Overrun carries ${over} on into ${NAME[foe]}'s Warlord.`);
      gainRenown(s, who, over * RULES.perWarlordDamage, 'warlord', `${a.name}'s Overrun`);
      progressQuests(s, who, 'warlordDamage', over);
      if (s.phase === 'gameOver') return;
    }
    // 12.2 Triumph (stage B1): just after its attack defeats a creature, once for each creature it defeats (Cleave's too).
    for (let i = 0; i < (dDown ? 1 : 0) + cleaveDowns; i++) if (!aDown) queueTrigger(s, who, from, a, 'triumph');
    // 12.1 Riposte X: after the attack resolves, if the target is still on the battlefield (Spent or not),
    // it deals X damage to the attacker (if that is still there). Armour applies.
    const rip = keywordAmount(d, 'riposte');
    if (!dDown && rip > 0 && s.players[who].row[from]?.uid === a.uid) {
      const dealt = damageCard(s, who, from, rip);
      emit(s, 'riposte', { who: foe, space: target.space, amount: dealt, src: { name: d.name, ability: 'Riposte', uid: d.uid } });
      log(s, `${d.name}'s Riposte deals ${dealt} to ${a.name}.`);
      afterHit(s, { who: foe, space: target.space, card: d }, { who, space: from, card: a }, dealt);
      if (a.currentHealth <= 0) { defeat(s, who, from, foe); if (s.phase === 'gameOver') return; }
    }
    if (!dDown && hit > 0) queueTrigger(s, foe, target.space, d, 'defend', { attacker: { who, space: from, uid: a.uid } });
  },

  // An Adapt resolves (or fizzles if its target is gone); the card is discarded.
  action(s, { who, card, target, exerted }) {
    s.players[who].discard.push(card);
    // (Stage NC3-2: Dispel's React: it does nothing.)
    if (pendingCancelled(s, { who, card })) return;
    if (gone(s, target)) return fizzle(s, who, card.name, 'its target is gone');
    // (Stage B2, reading 75: a target that has gained Shroud since it was chosen can't be targeted now.)
    if (shrouded(s, who, target)) return fizzle(s, who, card.name, 'its target has Shroud');
    // (Stage NC3-2: a target beside an enemy Hushwing now, reading 75's way.)
    if (hushedBy(s, who, target)) return fizzle(s, who, card.name, 'its target is beside a Hushwing');
    log(s, `${card.name} (Adapt) resolves.`);
    runEffect(s, { who, name: card.name, kind: 'adapt', target, spec: card.modes.adapt.target }, modeOps(card.modes.adapt, exerted));
  },
};
function resolveAttack(s, pending) { return RESOLVE.attackBody(s, pending); }
// A chosen target is gone if its card has left that space (even if another card now stands there). The Warlord never is.
const gone = (s, t) => !t.none && !t.area && !t.warlord && !t.released && s.players[t.who].row[t.space]?.uid !== t.uid;

// 12.2 On Attack (stage N): the attacker's On Attack triggers resolve now, before damage, one level deep like any
// trigger. Its target: the creature attacked (or the enemy Warlord).
function onAttack(s, pending, a) {
  const { who, from, target } = pending;
  const foe = opponentOf(who);
  for (const tr of triggersOfCard(a)) {
    if (tr.on !== 'attack' || (tr.prime && !a.primeSummon)) continue;
    if (s.players[who].row[from]?.uid !== a.uid || s.phase === 'gameOver') return;
    // (Stage B1: "another enemy creature in its target's Location" was chosen with the Attack action.)
    const t = tr.target === 'otherEnemyThere' ? pending.aux ?? { none: true } : target.kind === 'warlord' ? { who: foe, warlord: true } : { who: foe, space: target.space, uid: pending.targetUid };
    emit(s, 'trigger', { who, space: from, uid: a.uid, point: 'attack', depth: 0 });
    s.triggerDepth = 1;
    try {
      runEffect(s, { who, name: a.name, kind: 'trigger', src: { who, space: from, uid: a.uid }, target: t, pending, point: 'attack' }, tr.ops);
    } finally { delete s.triggerDepth; }
  }
  // Stage NC3-3 (the Grappling Hook, rule 10 of docs/84): its holder's On Attack pulls its target across from it.
  if (target.kind === 'creature' && heldOps(a).some((o) => o.op === 'pullTarget') && s.players[who].row[from]?.uid === a.uid) hookPull(s, pending, a);
}
// The target moves on its side to the empty space across from the holder (reading 174: for a 2-lane holder, the nearer of
// two, the left one if as near); already across from it, or with no such space, or if it can't move, nothing happens.
function hookPull(s, pending, a) {
  const foe = opponentOf(pending.who);
  const space = pending.target.space;
  const d = s.players[foe].row[space];
  if (!d || d.uid !== pending.targetUid || !canMove(s, foe, space)) return;
  const across = lanesOfCard(pending.from, a);
  if (lanesOfCard(space, d).some((l) => across.includes(l))) return;
  const starts = anyStarts(s, foe, space).filter((to) => lanesOfCard(to, d).some((l) => across.includes(l))).sort((x, y) => Math.abs(x - space) - Math.abs(y - space) || x - y);
  if (!starts.length) { emit(s, 'hookMissed', { who: pending.who, from: pending.from, uid: a.uid, target: { who: foe, space } }); return; }
  emit(s, 'hookThrown', { who: pending.who, from: pending.from, uid: a.uid, name: a.held.name, target: { who: foe, space, uid: d.uid }, to: starts[0] });
  moveCreature(s, foe, space, starts[0], 'pull', { who: pending.who, name: a.held.name, pending });
  pending.hooked = true;
}
// 12.1 Venom and Chill (stage N): after `by` deals damage (> 0) to `to`: Venom on `by` makes `to` Spent; Chill on `to`
// makes `by` Frozen (stage N2, docs/35): Spent, and it stays Spent at the next Dawn, then thaws. (Combat damage,
// Riposte, and a creature's own trigger effects.) Frozen again while Frozen, it still skips just one Dawn.
function afterHit(s, by, to, dealt) {
  if (!(dealt > 0) || !by.card || !to.card) return;
  const live = (x) => s.players[x.who].row[x.space]?.uid === x.card.uid;
  if (hasKeyword(by.card, 'venom') && live(to)) {
    to.card.spent = true;
    emit(s, 'venom', { who: to.who, space: to.space, uid: to.card.uid, by: by.card.uid, src: { name: by.card.name, ability: 'Venom', uid: by.card.uid } });
    log(s, `${by.card.name}'s Venom makes ${to.card.name} Spent.`);
  }
  if (hasKeyword(to.card, 'chill') && live(by)) {
    by.card.spent = true;
    by.card.frozen = true;
    emit(s, 'chill', { who: by.who, space: by.space, uid: by.card.uid, by: to.card.uid, src: { name: to.card.name, ability: 'Chill', uid: to.card.uid } });
    log(s, `${to.card.name}'s Chill freezes ${by.card.name}: it stays Spent through the next Dawn.`);
  }
  // 12.1 Drain (stage B1): damage it deals to a creature heals it by the same amount, at the same moment, so it can keep
  // it standing in a trade. Hester's Prime (rule 2 of docs/45): it also removes that much damage from her Warlord.
  if (hasKeyword(by.card, 'drain') && live(by)) {
    const c = by.card;
    const before = c.currentHealth;
    if (healBlocked(s, by.who, by.space)) emitHealBlocked(s, by.who, by.space, 'Drain');
    else c.currentHealth = Math.min(c.health, c.currentHealth + dealt);
    syncFrenzy(s, by.who, by.space);
    const wl = c.drainWarlord ? Math.min(dealt, s.players[by.who].warlordDamage) : 0;
    if (wl) s.players[by.who].warlordDamage -= wl;
    emit(s, 'drain', { who: by.who, space: by.space, uid: c.uid, from: { who: to.who, space: to.space, uid: to.card.uid }, healed: c.currentHealth - before, warlord: wl, src: { name: c.name, ability: 'Drain', uid: c.uid } });
    // (Stage BP1b, Hester's Prime, docs/61: each time Drain heals it, you gain that much Renown.)
    if (c.drainRenown && c.currentHealth > before) gainRenown(s, by.who, c.currentHealth - before, 'drain', `${c.name}'s Drain`);
    log(s, `${c.name}'s Drain heals it ${c.currentHealth - before}${wl ? ` and its Warlord ${wl}` : ''}.`);
  }
}

// 8.2: pending Strats resolve in the order played: the owner's at the start of their next turn, or
// all of them at Dusk if the Battle Phase ends first. Each may open a React window; the rest wait.
// Returns true when every due Strat has resolved.
export function resolveStrats(s, owner, at) {
  for (;;) {
    if (s.phase === 'gameOver') return true;
    const x = s.strats.find((y) => !owner || y.owner === owner);
    if (!x) return true;
    s.strats = s.strats.filter((y) => y !== x);
    // (Only in a view's look-ahead, never in a match: a Strat whose card is unknown can't be resolved, so it's set aside.)
    if (x.card.cardType === 'Hidden') continue;
    const foe = opponentOf(x.owner);
    const pending = { type: 'strat', who: x.owner, strat: x, owner, at };
    s.reactWindow = { reactor: foe, pending };
    if (reactOptions(s, foe).length) {
      emit(s, 'reactWindow', { reactor: foe, action: 'strat' });
      log(s, `${NAME[x.owner]}'s Strat ${x.card.name} is resolving: ${NAME[foe]} may React.`);
      return false;
    }
    s.reactWindow = null;
    resolveStratNow(s, x);
    drainTriggers(s);
    // (Stage NC3-1: a Strat that asks for a choice of space, Shoulder Charge's, is chosen before the next one resolves.)
    if (waitOnPick(s, { type: 'resumeStrats', owner, at })) return false;
  }
}
// Stage NC3-1: if a choice of space (or card) is waiting, what's left (resume) waits for it. Returns whether it waits.
function waitOnPick(s, resume) {
  if (!s.choices?.some((c) => c.type === 'pick')) return false;
  s.choices[s.choices.length - 1].resume ??= resume;
  return true;
}
// Stage NC3-2 (Dispel's React, rule 6 of docs/80): an Adapt or Strat that does nothing: discarded, unresolved.
function pendingCancelled(s, { who, card, strat }) {
  const c = strat ?? card;
  if (!c.cancelled) return false;
  delete c.cancelled;
  const name = strat ? strat.card.name : card.name;
  emit(s, 'spellCancelled', { src: { name: c.cancelledBy ?? 'Dispel', ability: 'React' }, who, name, uid: strat?.uid ?? card.uid, strat: !!strat, by: c.cancelledBy ?? 'Dispel' });
  log(s, `${NAME[who]}'s ${strat ? 'Strat ' : ''}${name} does nothing.`);
  return true;
}
function resolveStratNow(s, x) {
  if (s.phase === 'gameOver') return;
  resolveStratBody(s, x);
  // (Stage NC4, rule 1 of docs/90, reading 191: a Strat counts once it has resolved (or done nothing), at its owner's turn.)
  queueActionTriggers(s, x.owner);
}
// Stage NC4 (Torva, rule 1 of docs/90): "Each time you play an Action": every creature of that player with the trigger.
function queueActionTriggers(s, who) {
  if (s.phase === 'gameOver') return;
  for (const { card, space } of creaturesOf(s, who)) if (triggersOfCard(card).some((t) => t.on === 'action')) queueTrigger(s, who, space, card, 'action');
}
function resolveStratBody(s, x) {
  if (x.cancelled) { const { cancelled, ...card } = x.card; s.players[x.owner].discard.push(card); pendingCancelled(s, { who: x.owner, strat: x }); return; }
  s.players[x.owner].discard.push(x.card);
  if (gone(s, x.target)) return fizzle(s, x.owner, `${NAME[x.owner]}'s Strat ${x.card.name}`, 'its target is gone');
  if (shrouded(s, x.owner, x.target)) return fizzle(s, x.owner, `${NAME[x.owner]}'s Strat ${x.card.name}`, 'its target has Shroud');
  if (hushedBy(s, x.owner, x.target)) return fizzle(s, x.owner, `${NAME[x.owner]}'s Strat ${x.card.name}`, 'its target is beside a Hushwing');
  log(s, `${NAME[x.owner]}'s Strat resolves: ${x.card.name}.`);
  emit(s, 'stratResolved', { who: x.owner, uid: x.uid, name: x.card.name });
  runEffect(s, { who: x.owner, name: x.card.name, kind: 'strat', target: x.target, spec: x.card.modes.strat.target }, modeOps(x.card.modes.strat, x.exerted));
}
// Stage B1: a mode's ops, or its "Exerted:" ones when it was played Exerted ("Draw 3 cards instead").
const modeOps = (m, exerted) => (exerted && m.exerted ? m.exerted.ops : m.ops);

// --- Effects (12) ----------------------------------------------------------------------------------------

// Runs a list of plain ops for a player. ctx: { who, name, kind, target (the chosen card or none),
// src (the card whose trigger it is: { who, space, uid }), pending (the action a React answers), trig }.
export function runEffect(s, ctx, ops, opts = {}) {
  return withSrc(effectSrc(ctx), () => runEffectBody(s, ctx, ops, opts));
}
function runEffectBody(s, ctx, ops, { resume = false } = {}) {
  // (Stage N: the chosen card's creatures are found once per effect, so "Make each of your Spent creatures in a
  // Location Active. +1 Attack until Dusk to them." gives the Attack to the ones made Active. Stage NC3-1: an effect
  // resumed after a choice keeps them: "Push each enemy creature in a Location 1 lane. 1 damage to each of them.")
  if (!resume) ctx = { ...ctx, chosen: null };
  for (let oi = 0; oi < ops.length; oi++) {
    const o = ops[oi];
    if (s.phase === 'gameOver') return;
    const p = s.players[ctx.who];
    const n = o.amount ?? 0;
    // Stage NC3-1 (docs/77): moving, pushing, pulling and Hone ask for a choice where there is one (reading 130); the rest
    // of the effect waits for it. "One of your creatures" chosen as it resolves (to: 'pickOwn') too.
    if (CHOICE_OPS.has(o.op) || o.to === 'pickOwn') {
      const rest = ops.slice(oi + 1);
      if (o.to === 'pickOwn') {
        const then = [{ ...o, to: 'picked' }, ...rest];
        if (!advanceOp(s, ctx, { op: 'pickOwn' }, { n: 0 }, then)) runEffect(s, ctx, then, { resume: true });
        return;
      }
      if (advanceOp(s, ctx, o, startState(s, ctx, o), rest)) return;
      continue;
    }
    if (o.op === 'nextPrime') {
      p.nextPrime = s.round;
      emit(s, 'nextPrime', { who: ctx.who, name: ctx.name });
      log(s, `${NAME[ctx.who]}'s next creature summoned this Round counts as summoned at its Prime.`);
      continue;
    }
    if (o.op === 'renownCut') {
      const foe = opponentOf(ctx.who);
      s.players[foe].renownCut = (s.players[foe].renownCut ?? 0) + n;
      s.players[foe].renownCutBy = ctx.name;
      emit(s, 'renownCutSet', { who: foe, by: ctx.who, amount: n, name: ctx.name });
      log(s, `${ctx.name}: at the next Dusk ${NAME[foe]} gains ${n} less Renown from dominance.`);
      continue;
    }
    if (o.op === 'mightDouble') {
      const t = ctx.target;
      if (t?.area) {
        const key = locationKey(s, t.space);
        (p.banners ??= []).push({ key, ties: !!o.ties, round: s.round });
        emit(s, 'banners', { who: ctx.who, name: ctx.name, key, space: t.space, ties: !!o.ties });
        log(s, `${ctx.name}: ${NAME[ctx.who]}'s creatures' Might counts double in ${targetName(s, t)} this Dusk${o.ties ? ', and ties there go to them' : ''}.`);
      }
      continue;
    }
    // Stage B3 (Foresee N, rule 1 of docs/49): its player looks at the top N cards of their Draw Pile (fewer if that's all
    // there is) and arranges them, as a choice of their own; the rest of this effect waits for it (reading 89).
    if (o.op === 'foresee') {
      const k = Math.min(n, p.drawPile.length);
      if (k > 0) {
        const { pending, ...keep } = ctx;
        (s.choices ??= []).push({ type: 'foresee', who: ctx.who, n: k, name: ctx.name, uids: p.drawPile.slice(0, k).map((c) => c.uid), cards: structuredClone(p.drawPile.slice(0, k)), rest: ops.slice(oi + 1), ctx: { ...keep, chosen: null } });
        emit(s, 'foresee', { who: ctx.who, n: k, name: ctx.name });
        log(s, `${NAME[ctx.who]} Foresees ${k}.`);
        return;
      }
      continue;
    }
    // Stage B3 (Sanctuary's React, rule 2 of docs/51): the attack happens, but your creature takes no damage from it.
    if (o.op === 'noDamage') {
      if (ctx.pending?.type === 'attack') { ctx.pending.noDamage = true; emit(s, 'noDamage', { who: ctx.who, name: ctx.name, space: ctx.pending.target.space }); }
      continue;
    }
    // Stage B3 (rule 2 of docs/49): the chosen creature card(s) come back from the Released Pile to the hand, at this Round's
    // Level. With none there (or gone), nothing happens.
    if (o.op === 'recall') {
      const t = ctx.target;
      for (const uid of t?.released ?? []) {
        const pile = s.players[t.who].released;
        const i = pile.findIndex((c) => c.uid === uid);
        if (i < 0) continue;
        const [c] = pile.splice(i, 1);
        const back = cardAtRound(c.id, s.round, c.uid);
        s.players[t.who].hand.push(back);
        emit(s, 'recalled', { who: t.who, uid, name: back.name, by: ctx.name });
        log(s, `${back.name} returns from ${NAME[t.who]}'s Released Pile to their hand.`);
      }
      continue;
    }
    if (PLAYER_OPS.includes(o.op)) {
      if (o.op === 'draw') draw(s, ctx.who, n, { name: ctx.name, kind: ctx.kind });
      if (o.op === 'energy') { p.baseEnergy += n; emit(s, 'energy', { who: ctx.who, amount: n, name: ctx.name, kind: ctx.kind }); }
      if (o.op === 'reduce' && ctx.pending?.type === 'attack') ctx.pending.reduce = (ctx.pending.reduce ?? 0) + n;
      if (o.op === 'gold') gainGold(s, ctx.who, n, ctx.name);
      // (Stage BP1b: gain Renown, as the Campaign Orders of docs/65 do.)
      if (o.op === 'renown') gainRenown(s, ctx.who, n, 'effect', ctx.name);
      // Stage N: Glass Veil's React ("the attack does nothing"); an On Attack's extra damage when its condition holds.
      if (o.op === 'cancel' && ctx.pending?.type === 'attack') ctx.pending.cancelled = true;
      // Stage NC3-2: Dispel's React ("the Adapt or Strat being played does nothing"); Brewmaster's Stout's recovery.
      if (o.op === 'cancelSpell' && (ctx.pending?.type === 'action' || ctx.pending?.type === 'strat')) {
        ctx.pending.cancelled = true;
        emit(s, 'spellDispelled', { who: ctx.who, name: ctx.name, target: ctx.pending.type === 'strat' ? ctx.pending.strat.card.name : ctx.pending.card.name, strat: ctx.pending.type === 'strat' });
      }
      if (o.op === 'recoverExhaust') recoverExhaust(s, ctx.who, n, ctx.name);
      // Stage NC4 (Rusk, rule 2 of docs/90, reading 192): the enemy loses up to N Gold, never below 0.
      if (o.op === 'goldLoss') {
        const foe = opponentOf(ctx.who);
        const lost = Math.min(n, s.players[foe].gold);
        s.players[foe].gold -= lost;
        emit(s, 'goldLost', { who: foe, by: ctx.who, amount: lost, name: ctx.name });
        log(s, `${ctx.name}: ${NAME[foe]} loses ${lost} Gold.`);
      }
      // Stage NC4 (A Good Bargain's Favour): the next Item bought this Round costs less.
      if (o.op === 'nextItemDiscount') {
        p.nextItemDiscount = { amount: (p.nextItemDiscount?.round === s.round ? p.nextItemDiscount.amount : 0) + n, round: s.round };
        emit(s, 'itemDiscountSet', { who: ctx.who, amount: n, name: ctx.name });
        log(s, `${ctx.name}: ${NAME[ctx.who]}'s next Item this Round costs ${n} less Gold.`);
      }
      // Stage NC4 (Landslide, rule 6 of docs/90, reading 197): both sides take their damage at once; the defeats resolve
      // together after it, the enemy's first.
      if (o.op === 'landslide' && ctx.target?.area) {
        const foe = opponentOf(ctx.who);
        const lanes = lanesHere(s, ctx.target.space);
        const at = (side) => [...new Set(lanes.map((l) => occupantAt(s, side, l)?.space).filter((x) => x != null))];
        const theirs = at(foe).map((space) => ({ who: foe, space, uid: s.players[foe].row[space].uid, dealt: damageCard(s, foe, space, o.enemy) }));
        const mine = o.own ? at(ctx.who).map((space) => ({ who: ctx.who, space, uid: s.players[ctx.who].row[space].uid, dealt: damageCard(s, ctx.who, space, o.own) })) : [];
        emit(s, 'landslide', { who: ctx.who, name: ctx.name, space: ctx.target.space, lanes, enemy: theirs, own: mine, ownSpared: !o.own });
        if (theirs.length) emit(s, 'effect', { who: ctx.who, name: ctx.name, kind: ctx.kind, op: 'damage', amount: o.enemy, targets: theirs });
        if (mine.length) emit(s, 'effect', { who: ctx.who, name: ctx.name, kind: ctx.kind, op: 'damage', amount: o.own, targets: mine });
        log(s, `${ctx.name}: ${o.enemy} damage to each enemy creature there${o.own ? `, ${o.own} to each of ${NAME[ctx.who]}'s` : ''}.`);
        for (const t of [...theirs, ...mine]) if (s.players[t.who].row[t.space]?.uid === t.uid && s.players[t.who].row[t.space].currentHealth <= 0) defeat(s, t.who, t.space, ctx.who);
      }
      // Stage NC3-3: Shatter's React (the attacker becomes Frozen once the attack has resolved); Intercepted Letter.
      if (o.op === 'freezeAfter' && ctx.pending?.type === 'attack') { ctx.pending.freezeAfter = ctx.name; emit(s, 'freezeAfterSet', { who: ctx.who, name: ctx.name, attacker: { who: ctx.pending.who, space: ctx.pending.from } }); }
      // Stage NC3-4 (Victors' Feast, rule 9 of docs/87, reading 185): a draw waiting for the next Dusk, after dominance.
      if (o.op === 'feastDraw') {
        (p.feasts ??= []).push({ amount: n, name: ctx.name });
        emit(s, 'feastSet', { who: ctx.who, name: ctx.name, amount: n });
        log(s, `${ctx.name}: at the next Dusk ${NAME[ctx.who]} draws ${n} for each Location they dominate.`);
      }
      if (o.op === 'seeHand') {
        const foe = opponentOf(ctx.who);
        p.peek = { round: s.round, cards: structuredClone(s.players[foe].hand), by: ctx.name };
        emit(s, 'handSeen', { who: ctx.who, of: foe, n: s.players[foe].hand.length, name: ctx.name });
        log(s, `${ctx.name}: ${NAME[ctx.who]} looks at ${NAME[foe]}'s hand.`);
      }
      if (o.op === 'attackBonus' && ctx.pending?.type === 'attack' && attackCondition(s, ctx.pending, o.when)) {
        ctx.pending.bonus = (ctx.pending.bonus ?? 0) + n;
        emit(s, 'attackBonus', { who: ctx.who, space: ctx.src?.space ?? null, amount: n, name: ctx.name, ...(o.when === 'targetFrozen' && ctx.pending.target ? { frozenTarget: { who: ctx.pending.target.who, space: ctx.pending.target.space } } : {}) });
        log(s, `${ctx.name} deals +${n} damage with this attack.`);
      }
      continue;
    }
    // Stage N: damage to the enemy Warlord (Tilda's Prime): 1 Renown per point to the dealer, as for an attack.
    if (o.op === 'damage' && (o.to ?? 'chosen') === 'chosen' && ctx.target?.warlord) {
      const foe = ctx.target.who;
      s.players[foe].warlordDamage += n;
      emit(s, 'effect', { who: ctx.who, name: ctx.name, kind: ctx.kind, op: o.op, amount: n, targets: [{ who: foe, warlord: true, dealt: n }] });
      log(s, `${ctx.name} deals ${n} damage to ${NAME[foe]}'s Warlord.`);
      gainRenown(s, ctx.who, n * RULES.perWarlordDamage, 'warlord', ctx.name);
      if (n > 0) progressQuests(s, ctx.who, 'warlordDamage', n);
      continue;
    }
    // Stage NC3-2 (docs/80): Close Ranks, and the ops that act on a placed Location.
    if (o.op === 'redirect') {
      const pd = ctx.pending;
      const t = ctx.target;
      if (pd?.type === 'attack' && pd.target.kind === 'warlord' && t && !t.none && s.players[t.who].row[t.space]?.uid === t.uid) {
        pd.target = { kind: 'creature', space: t.space };
        pd.targetUid = t.uid;
        pd.redirected = ctx.name;
        emit(s, 'redirected', { who: ctx.who, name: ctx.name, space: t.space, uid: t.uid, attacker: { who: pd.who, space: pd.from } });
        log(s, `${ctx.name}: the attack on ${NAME[ctx.who]}'s Warlord hits ${s.players[t.who].row[t.space].name} instead.`);
      }
      continue;
    }
    if (o.op === 'shutWarlord') {
      const until = o.area || s.phase !== 'dusk' ? s.round : s.round + 1;
      const lanes = o.area ? (ctx.target?.area ? lanesHere(s, ctx.target.space) : null) : null;
      if (o.area && !lanes) continue;
      (p.warlordShut ??= []).push({ name: ctx.name, untilRound: until, ...(lanes ? { lanes } : {}) });
      emit(s, 'warlordShut', { who: ctx.who, name: ctx.name, lanes });
      log(s, `${ctx.name}: ${o.area ? `until Dusk, enemy creatures in ${targetName(s, ctx.target)}` : 'until the next Dusk, enemy creatures'} can't attack ${NAME[ctx.who]}'s Warlord.`);
      continue;
    }
    if (o.op === 'removeLocation' || o.op === 'extendLocation') {
      const t = ctx.target;
      const l = t?.area ? s.locations.find((x) => x.uid === t.loc) ?? locationAt(s, t.space) : null;
      if (!l || l.legendaryUid || l.roundsLeft == null) { fizzle(s, ctx.who, ctx.name, 'its Location is gone'); continue; }
      if (o.op === 'extendLocation') {
        l.roundsLeft += n;
        emit(s, 'locationExtended', { who: ctx.who, uid: l.uid, name: l.name, amount: n, roundsLeft: l.roundsLeft, by: ctx.name });
        log(s, `${ctx.name}: ${l.name} lasts ${n} more Rounds (${l.roundsLeft} left).`);
        continue;
      }
      // (Rule 9 of docs/80: its lanes are the Wilds at once; creatures stay where they are. It goes to its owner's Discard Pile.)
      s.locations = s.locations.filter((x) => x !== l);
      s.players[l.owner].discard.push(l.card);
      emit(s, 'locationRemoved', { uid: l.uid, name: l.name, razed: true, by: ctx.name });
      log(s, `${ctx.name} removes ${l.name}: its lanes are the Wilds again.`);
      syncBonuses(s);
      continue;
    }
    const targets = effectTargets(s, ctx, o);
    // (Stage NC4, the Gloamsprite Monarch: "the target and each enemy creature beside it".)
    if (o.beside && targets.length) { const t = targets[0]; for (const x of besideOf(s, t.who, t.space, s.players[t.who].row[t.space])) targets.push({ who: t.who, space: x.space }); }
    const src = ctx.src && s.players[ctx.src.who].row[ctx.src.space]?.uid === ctx.src.uid ? { ...ctx.src, card: s.players[ctx.src.who].row[ctx.src.space] } : null;
    if (o.op === 'damage') {
      const hits = targets.map((t) => ({ ...t, dealt: damageCard(s, t.who, t.space, n) }));
      // (Reported for the presenter, before the defeats it causes.)
      if (hits.length) emit(s, 'effect', { who: ctx.who, name: ctx.name, kind: ctx.kind, op: o.op, amount: n, targets: hits });
      // (A creature's own trigger damage counts for Venom and Chill.)
      if (src) for (const t of hits) afterHit(s, src, { who: t.who, space: t.space, card: s.players[t.who].row[t.space] }, t.dealt);
      for (const t of hits) if (t.dealt > 0 && s.players[t.who].row[t.space]?.currentHealth <= 0) defeat(s, t.who, t.space, ctx.who);
      continue;
    }
    const blockedNow = new Set(o.op === 'heal' || o.op === 'fullHeal' ? targets.filter((t) => healBlocked(s, t.who, t.space)).map((t) => `${t.who}:${t.space}`) : []);
    for (const t of targets) {
      const c = s.players[t.who].row[t.space];
      switch (o.op) {
        // (Stage B2, The Weeping Mere: creatures there can't be healed, except the Mere-Queen herself.)
        case 'heal': if (healBlocked(s, t.who, t.space)) { emitHealBlocked(s, t.who, t.space, ctx.name); break; } c.currentHealth = Math.min(c.health, c.currentHealth + n); break;
        case 'fullHeal': if (healBlocked(s, t.who, t.space)) { emitHealBlocked(s, t.who, t.space, ctx.name); break; } c.currentHealth = c.health; break;
        // (Stage B2: Attack never goes below 0, the Mere-Queen's −1 Attack for good included.)
        case 'attack': c.attack += Math.max(n, -c.attack); break;
        case 'health': c.health += n; c.currentHealth += n; break;
        // Stage NC3-3 (Tamber): "+1 Attack and +1 Health for good".
        case 'stats': { c.attack += Math.max(o.attack ?? 0, -c.attack); const h = o.health ?? 0; c.health += h; c.currentHealth += h; break; }
        // Stage NC3-3 (Shatter, rule 4 of docs/84): defeated as usual (Undying and On Defeat apply). The Adapt's target must
        // still be Frozen as it resolves.
        case 'destroy':
          if (ctx.spec === 'enemyFrozen' && !c.frozen) { fizzle(s, ctx.who, ctx.name, 'its target is no longer Frozen'); break; }
          emit(s, 'shattered', { who: t.who, space: t.space, uid: c.uid, name: c.name, by: ctx.name, byWho: ctx.who });
          log(s, `${ctx.name} shatters ${c.name}.`);
          defeat(s, t.who, t.space, ctx.who);
          break;
        case 'tempAttack': {
          // (Attack never goes below 0; Dusk gives back only what was taken.)
          const d = Math.max(n, -c.attack);
          c.attack += d;
          // (Stage B1: the Gloamtide's "Prime: the −2 Attack is for good".)
          if (!ctx.forGood) c.tempAttack += d;
          break;
        }
        // Stage B1: a keyword for good (a lasting amount adds to a printed one); being given Veiled veils it again.
        case 'keyword':
          c.permKw = { ...(c.permKw ?? {}), [o.keyword]: typeof o.amount === 'number' ? (typeof c.permKw?.[o.keyword] === 'number' ? c.permKw[o.keyword] : 0) + o.amount : true };
          if (o.keyword === 'veiled') delete c.unveiled;
          break;
        // Stage B3: Nessa's "loses Shield and Ward until Dusk" (rule 3 of docs/49); Sanctuary's "a Ward until Dusk".
        case 'stripGuard': c.guardless = true; emit(s, 'guardStripped', { who: t.who, space: t.space, uid: c.uid, by: ctx.name }); break;
        case 'tempGuard': c.tempGuard = o.guard; break;
        // Stage B2 (Smoke and Mirrors): Veiled by stage B1's rules: it can't be attacked until it next attacks (reading c).
        case 'veil':
          c.permKw = { ...(c.permKw ?? {}), veiled: true };
          delete c.unveiled;
          break;
        case 'freeze':
          c.spent = true; c.frozen = true;
          emit(s, 'frozen', { who: t.who, space: t.space, uid: c.uid, by: ctx.name });
          break;
        case 'tempHealth': c.health += n; c.currentHealth += n; c.tempHealth += n; break;
        // Stage NC3-1 (Manoeuvre's Strat): "+1 Attack and +1 Health until Dusk".
        case 'tempStats': { const d = Math.max(o.attack ?? 0, -c.attack); c.attack += d; c.tempAttack += d; const h = o.health ?? 0; c.health += h; c.currentHealth += h; c.tempHealth += h; break; }
        case 'tempKeyword':
          c.tempKw = { ...(c.tempKw ?? {}), [o.keyword]: (typeof c.tempKw?.[o.keyword] === 'number' ? c.tempKw[o.keyword] : 0) + (o.amount ?? 0) || true };
          if (o.keyword === 'veiled') delete c.unveiled;
          break;
        case 'activate':
          c.spent = false;
          // (Stage N2: making a Frozen creature Active thaws it.)
          if (c.frozen) { delete c.frozen; emit(s, 'thaw', { who: t.who, space: t.space, uid: c.uid, by: 'effect' }); log(s, `${c.name} thaws.`); }
          break;
        case 'spend': c.spent = true; break;
        case 'returnHand': returnToHand(s, t.who, t.space); break;
        // Stage NC3-2 (Dispel, rule 7 of docs/80): it loses its abilities, until the next Dusk or for good.
        case 'silence': silence(c, o.until === 'thisDusk' ? 'dusk' : o.until); emit(s, 'silenced', { who: t.who, space: t.space, uid: c.uid, name: c.name, until: o.until, by: ctx.name }); log(s, `${c.name} loses its abilities ${o.until === 'ever' ? 'for good' : o.until === 'thisDusk' ? 'until Dusk' : 'until the next Dusk'}.`); break;
        // Stage NC3-4 (Grave Pact, Updraft, Viper's Kiss): keywords and stats together, until Dusk or for good. A granted
        // Undying is fresh (rule 3 of docs/87, reading 179).
        case 'grant': {
          const dusk = o.until === 'dusk';
          for (const [k, v] of Object.entries(o.keywords ?? {})) {
            if (dusk) c.tempKw = { ...(c.tempKw ?? {}), [k]: v };
            else c.permKw = { ...(c.permKw ?? {}), [k]: v };
            if (k === 'undying') delete c.undyingUsed;
            if (k === 'veiled') delete c.unveiled;
          }
          const a = Math.max(o.attack ?? 0, -c.attack);
          c.attack += a;
          const h = o.health ?? 0;
          c.health += h; c.currentHealth += h;
          if (dusk) { c.tempAttack += a; c.tempHealth += h; }
          // (Stage NC4: a guard, until Dusk, for good (Living Stone), or until the next Dusk (Orra, rule 7 of docs/90, reading
          // 196: given at Dusk, it lasts through the coming Round); Orra's +1 Health for good beside it.)
          if (o.guard) {
            if (dusk) c.tempGuard = o.guard;
            else if (o.until === 'nextDusk') c.nextDuskGuard = { guard: o.guard, untilRound: s.phase === 'dusk' ? s.round + 1 : s.round };
            else c.permGuard = o.guard;
          }
          if (o.healthGood) { c.health += o.healthGood; c.currentHealth += o.healthGood; }
          break;
        }
        // Stage NC4 (Runeburst's Adapt, rule 5 of docs/90, reading 195): its attacks are Arcane for good; a Held Item that sets
        // the attack kind wins while it's held.
        case 'arcaneKind':
          c.permKind = 'Arcane';
          if (!heldOps(c).some((x) => x.op === 'attackKind')) c.attackKind = 'Arcane';
          break;
        // Stage NC3-4 (Last Rites, rule 8 of docs/87, reading 184): a trigger of its own, for good ("loses its abilities"
        // removes it).
        case 'gainTrigger': c.triggers = [...triggersOfCard(c), structuredClone(o.trigger)]; break;
        default: throw new Error(`Unknown op ${o.op}`);
      }
      if (s.players[t.who].row[t.space] === c) syncFrenzy(s, t.who, t.space);
    }
    // (Stage B2: a creature The Weeping Mere kept from healing isn't reported as healed; its healBlocked event says so.)
    if (o.op === 'destroy') continue;
    // (Stage NC4, Hexfire's Strat: Health lost for good can defeat a creature, after the effect is reported.)
    const fallen = o.op === 'grant' && (o.health ?? 0) < 0 ? targets.filter((t) => s.players[t.who].row[t.space]?.currentHealth <= 0) : [];
    const shown = o.op === 'heal' || o.op === 'fullHeal' ? targets.filter((t) => !blockedNow.has(`${t.who}:${t.space}`)) : targets;
    emit(s, 'effect', { who: ctx.who, name: ctx.name, kind: ctx.kind, op: o.op === 'tempAttack' && ctx.forGood ? 'attack' : o.op, amount: n, targets: shown, ...(o.keyword ? { keyword: o.keyword } : {}), ...(o.op === 'grant' ? { keywords: Object.keys(o.keywords ?? {}), attack: o.attack ?? 0, health: o.health ?? 0, until: o.until } : {}), ...(o.guard ? { guard: o.guard } : {}), ...(o.op === 'stats' ? { attack: o.attack ?? 0, health: o.health ?? 0 } : {}), ...(o.op === 'grant' && o.until !== 'dusk' && o.until !== 'good' ? { untilNext: true } : {}), ...(o.healthGood ? { healthGood: o.healthGood } : {}), ...(o.beside ? { beside: true } : {}) });
    for (const t of fallen) if (s.players[t.who].row[t.space]?.currentHealth <= 0) defeat(s, t.who, t.space, ctx.who);
    if (o.op === 'grant' && o.guard) syncBonuses(s);
  }
}
// An On Attack's condition (stage N): its target is Spent; it attacks the enemy Warlord.
function attackCondition(s, pending, when) {
  if (when === 'targetWarlord') return pending.target.kind === 'warlord';
  // (Stage NC3-1, Sarrow: its target has no creature beside it, on its side, as Inspire counts "beside"; never the Warlord.)
  if (when === 'targetAlone') {
    const foe = opponentOf(pending.who);
    const d = pending.target.kind === 'creature' ? s.players[foe].row[pending.target.space] : null;
    return !!d && d.uid === pending.targetUid && besideOf(s, foe, pending.target.space, d).length === 0;
  }
  // (Stage NC3-3, the Deadeye: its target is Frozen.)
  if (when === 'targetFrozen') {
    const d = pending.target.kind === 'creature' ? s.players[opponentOf(pending.who)].row[pending.target.space] : null;
    return !!d && d.uid === pending.targetUid && !!d.frozen;
  }
  if (when === 'targetSpent') {
    const d = pending.target.kind === 'creature' ? s.players[opponentOf(pending.who)].row[pending.target.space] : null;
    return !!d && d.uid === pending.targetUid && d.spent;
  }
  throw new Error(`Unknown attack condition ${when}`);
}
function effectTargets(s, ctx, o) {
  const foe = opponentOf(ctx.who);
  const live = (list) => list.filter((t) => s.players[t.who].row[t.space]);
  // (Stage N: an op may name a group: "each of your other Fighters".)
  const grouped = (list) => (o.filter ? list.filter((t) => meetsCondition(s.players[t.who].row[t.space], o.filter)) : list);
  const each = (side) => creaturesOf(s, side).map(({ space }) => ({ who: side, space }));
  switch (o.to ?? 'chosen') {
    case 'chosen': {
      if (ctx.chosen) return ctx.chosen.filter((t) => s.players[t.who].row[t.space]?.uid === t.uid);
      let list = [];
      if (ctx.target?.area && ctx.spec === 'anyLocation') {
        // (Stage B2, Eruption: every creature there, on both sides; the player's own first.)
        list = [ctx.who, opponentOf(ctx.who)].flatMap((side) => lanesHere(s, ctx.target.space).filter((l) => s.players[side].row[l]).map((l) => ({ who: side, space: l })));
      } else if (ctx.target?.area) {
        const spentOnly = ctx.spec === 'ownSpentLocation';
        // (Stage NC3-3, Shatter's Strat: the enemy creatures Frozen there as it resolves.)
        const frozenOnly = ctx.spec === 'enemyFrozenLocation';
        list = lanesHere(s, ctx.target.space).filter((l) => s.players[ctx.target.who].row[l] && (!spentOnly || s.players[ctx.target.who].row[l].spent) && (!frozenOnly || s.players[ctx.target.who].row[l].frozen)).map((l) => ({ who: ctx.target.who, space: l }));
      } else if (ctx.target && !ctx.target.none && !ctx.target.warlord && !gone(s, ctx.target)) list = [{ who: ctx.target.who, space: ctx.target.space }];
      ctx.chosen = list.map((t) => ({ ...t, uid: s.players[t.who].row[t.space].uid }));
      return list;
    }
    case 'eachOwnOther': return grouped(each(ctx.who).filter((t) => !(ctx.src && s.players[t.who].row[t.space]?.uid === ctx.src.uid)));
    // The other enemy creatures in the chosen creature's (or the attack target's) Location, even if it has gone.
    case 'eachOtherEnemyThere': {
      const t = ctx.target;
      if (!t || t.none || t.warlord || t.area) return [];
      return lanesHere(s, t.space).filter((l) => s.players[t.who].row[l] && s.players[t.who].row[l].uid !== t.uid).map((l) => ({ who: t.who, space: l }));
    }
    // Stage B1 (Blood Pact's Strat): your creatures in the chosen creature's Location, even if it has gone.
    case 'eachOwnThere': {
      const t = ctx.target;
      if (!t || t.none || t.warlord) return [];
      return lanesHere(s, t.space).filter((l) => s.players[ctx.who].row[l]).map((l) => ({ who: ctx.who, space: l }));
    }
    // "In its Location": the lanes of the Location it stands (or stood) in.
    case 'eachEnemyHere': return ctx.src ? lanesHere(s, ctx.src.space).filter((l) => s.players[foe].row[l]).map((l) => ({ who: foe, space: l })) : [];
    case 'eachOwnHere': return ctx.src ? lanesHere(s, ctx.src.space).filter((l) => s.players[ctx.who].row[l]).map((l) => ({ who: ctx.who, space: l })) : [];
    // On Defeat: the enemy in the lane it stood in (nothing if that space is empty).
    // (Stage B3: for a 2-lane creature, the enemy across from its first lane, or else its second: reading 95.)
    case 'acrossEnemy': {
      if (!ctx.src) return [];
      const me = s.players[ctx.src.who].row[ctx.src.space];
      const o = (me ? lanesOfCard(ctx.src.space, me) : [ctx.src.space]).map((l) => occupantAt(s, foe, l)).find(Boolean);
      return o ? [{ who: foe, space: o.space }] : [];
    }
    // Stage B2 (Vix): each enemy creature across from it, in any lane it stands in.
    case 'eachEnemyAcross': {
      if (!ctx.src) return [];
      const me = s.players[ctx.src.who].row[ctx.src.space];
      const lanes = me ? lanesOfCard(ctx.src.space, me) : [ctx.src.space];
      return [...new Set(lanes.map((l) => occupantAt(s, foe, l)?.space).filter((x) => x != null))].map((space) => ({ who: foe, space }));
    }
    // Stage B2 (Eruption's Favour): each enemy creature in the chosen Location.
    case 'eachEnemyThere': return ctx.target?.area ? lanesHere(s, ctx.target.space).filter((l) => s.players[foe].row[l]).map((l) => ({ who: foe, space: l })) : [];
    case 'self': return ctx.src && s.players[ctx.src.who].row[ctx.src.space]?.uid === ctx.src.uid ? [ctx.src] : [];
    case 'eachEnemy': return each(foe);
    // (Stage B3: "each of your Rangers".)
    case 'eachOwn': return grouped(each(ctx.who));
    // Stage B3: Oriel's Rally: the creature whose summoning set it off.
    case 'rallied': { const r = ctx.trig?.rallied; return r && s.players[r.who].row[r.space]?.uid === r.uid ? [{ who: r.who, space: r.space }] : []; }
    // Stage B3: Aveline's On Dawn: its owner's creatures beside it, as Inspire defines "beside" (stage B1).
    case 'eachBeside': { const me = ctx.src ? s.players[ctx.src.who].row[ctx.src.space] : null; return me ? besideOf(s, ctx.src.who, ctx.src.space, me).map((x) => ({ who: ctx.src.who, space: x.space })) : []; }
    // Stage B3: Volley's React, Quill's Prime: the creatures beside the chosen one, on its side.
    case 'besideChosen': { const t = ctx.target; if (!t || t.none || t.area || t.warlord || t.released) return []; return besideOf(s, t.who, t.space, s.players[t.who].row[t.space] ?? { width: 1 }).map((x) => ({ who: t.who, space: x.space })); }
    // Stage NC3-1: one of your creatures, chosen as the effect resolved (Shoulder Charge's Adapt).
    // Stage NC3-3 (Shatter's Strat): the enemy creatures in the chosen Location that weren't chosen (Frozen) before.
    case 'otherEnemyInArea': {
      const t = ctx.target;
      if (!t?.area) return [];
      const skip = new Set((ctx.chosen ?? []).map((x) => x.uid));
      return lanesHere(s, t.space).filter((l) => s.players[foe].row[l] && !skip.has(s.players[foe].row[l].uid)).map((l) => ({ who: foe, space: l }));
    }
    // Stage NC4 (docs/90): Pip's (a creature of yours holding an Item: the first from the left, reading 193), Orra's (another
    // creature of yours in its Location: the first from the left with no Shield, else the first, reading 194; or each), and
    // the Gloamsprite's (the creature it attacks).
    case 'ownHolding': { const o2 = creaturesOf(s, ctx.who).find(({ card }) => card.held); return o2 ? [{ who: ctx.who, space: o2.space }] : []; }
    case 'eachOwnHolding': return creaturesOf(s, ctx.who).filter(({ card }) => card.held).map(({ space }) => ({ who: ctx.who, space }));
    case 'otherOwnHere': case 'eachOwnOtherHere': {
      if (!ctx.src || locationKey(s, ctx.src.space) === 'wilds') return [];
      const key = locationKey(s, ctx.src.space);
      const list = creaturesOf(s, ctx.who).filter(({ card, space }) => card.uid !== ctx.src.uid && locationKey(s, space) === key);
      if ((o.to ?? 'chosen') === 'eachOwnOtherHere') return list.map(({ space }) => ({ who: ctx.who, space }));
      const pick = list.find(({ card }) => !hasGuard(card, 'Shield')) ?? list[0];
      return pick ? [{ who: ctx.who, space: pick.space }] : [];
    }
    case 'attackTarget': { const t = ctx.target; return t && !t.none && !t.warlord && !t.area && s.players[t.who].row[t.space]?.uid === t.uid ? [{ who: t.who, space: t.space }] : []; }
    case 'picked': { const t = ctx.picked; return t && s.players[t.who].row[t.space]?.uid === t.uid ? [{ who: t.who, space: t.space }] : []; }
    case 'attacker': {
      const pd = ctx.pending;
      return pd?.type === 'attack' && s.players[pd.who].row[pd.from]?.uid === pd.attackerUid ? live([{ who: pd.who, space: pd.from }]) : [];
    }
    case 'attacked': {
      const pd = ctx.pending;
      return pd?.type === 'attack' && pd.target.kind === 'creature' && s.players[ctx.who].row[pd.target.space]?.uid === pd.targetUid ? [{ who: ctx.who, space: pd.target.space }] : [];
    }
    default: throw new Error(`Unknown effect target ${o.to}`);
  }
}

// --- Stage NC3-1: moving, pushing, pulling and Hone (docs/77, rulebook 12) -----------------------------------------

const CHOICE_OPS = new Set(['move', 'moveOwn', 'push', 'pull', 'hone', 'createToken', 'cancelStrat', 'takeItem', 'enemyRelease', 'readySpent']);
// Where a creature stands now (it may have moved): its space on its side, or null.
export const spaceOfUid = (s, who, uid) => { const i = s.players[who].row.findIndex((c) => c?.uid === uid); return i < 0 ? null : i; };
// "Enemy creatures across from it can't move" (the Strangleroot): the creature rooting this one, or null.
export function rootedBy(s, who, space) {
  const c = s.players[who].row[space];
  if (!c) return null;
  for (const l of lanesOfCard(space, c)) { const o = occupantAt(s, opponentOf(who), l); if (o?.card.rootsAcross) return o; }
  return null;
}
export const canMove = (s, who, space) => !!s.players[who].row[space] && !rootedBy(s, who, space);
// Whether a creature could stand with its first lane at `start` (rule 1 of docs/77): every lane empty (its own count as
// empty), a Monster never split across Locations (reading 132), and a Legendary's own Location able to go with it.
export function fitsAt(s, who, space, start) {
  const c = s.players[who].row[space];
  if (!c || start === space) return false;
  const w = c.width ?? 1;
  if (start < 0 || start + w > RULES.lanes) return false;
  const lanes = lanesOfCard(start, c);
  if (!lanes.every((l) => { const o = occupantAt(s, who, l); return !o || o.space === space; })) return false;
  if (w > 1 && !s.lastBattle && new Set(lanes.map((l) => locationAt(s, l)?.legendaryUid === c.uid ? 'own' : locationKey(s, l))).size !== 1) return false;
  const own = s.locations.find((l) => l.legendaryUid === c.uid);
  if (own) {
    if (lanes.some((l) => { const x = locationAt(s, l); return x && x !== own; })) return false;
    const inside = new Set(lanes);
    for (const { card: o, space: sp } of allCreatures(s)) {
      if (o.uid === c.uid) continue;
      const its = lanesOfCard(sp, o);
      if (its.length > 1 && its.some((l) => inside.has(l)) && !its.every((l) => inside.has(l))) return false;
    }
  }
  return true;
}
// A move "beside it" (Nimble, Manoeuvre's React) and a push: 1 lane over (reading 131); a move "to any empty space".
export const besideStarts = (s, who, space) => [space - 1, space + 1].filter((st) => fitsAt(s, who, space, st));
export const anyStarts = (s, who, space) => allLanes().filter((st) => fitsAt(s, who, space, st));

function startState(s, ctx, o) {
  if (o.op === 'push' || o.op === 'move') return { i: 0, queue: effectTargets(s, ctx, o).map((t) => ({ who: t.who, uid: s.players[t.who].row[t.space].uid })) };
  return { n: 0, done: [] };
}
// The next choice an op asks for: { who (the chooser), kind, optional, options: [{ key, ... }] }, or null when it's done.
// (Options are never empty: a creature with nowhere to go is passed over.)
function nextStep(s, ctx, o, st) {
  const foe = opponentOf(ctx.who);
  const moveOpt = (who, uid, from, to) => ({ key: `${who}:${from}>${to}`, who, uid, from, to });
  switch (o.op) {
    case 'push': case 'move': {
      while (st.i < st.queue.length) {
        const q = st.queue[st.i];
        const space = spaceOfUid(s, q.who, q.uid);
        const starts = space == null || !canMove(s, q.who, space) ? [] : o.op === 'push' || o.where === 'beside' ? besideStarts(s, q.who, space) : anyStarts(s, q.who, space);
        if (!starts.length) { st.i += 1; continue; }
        return { who: o.nimble ? q.who : ctx.who, kind: o.nimble ? 'nimble' : o.op, optional: !!o.nimble, subject: { who: q.who, uid: q.uid, space }, options: starts.map((to) => moveOpt(q.who, q.uid, space, to)) };
      }
      return null;
    }
    case 'moveOwn': {
      if (st.n >= (o.count ?? 1)) return null;
      const options = creaturesOf(s, ctx.who).filter(({ card, space }) => !st.done.includes(card.uid) && canMove(s, ctx.who, space)).flatMap(({ card, space }) => anyStarts(s, ctx.who, space).map((to) => moveOpt(ctx.who, card.uid, space, to)));
      return options.length ? { who: ctx.who, kind: 'moveOwn', optional: true, options } : null;
    }
    case 'pull': {
      if (st.n >= (o.count ?? 1) || !ctx.src) return null;
      const at = spaceOfUid(s, ctx.src.who, ctx.src.uid);
      if (at == null) return null;
      const across = lanesOfCard(at, s.players[ctx.src.who].row[at]);
      const options = creaturesOf(s, foe).filter(({ card, space }) => !st.done.includes(card.uid) && canMove(s, foe, space) && !lanesOfCard(space, card).some((l) => across.includes(l)))
        .flatMap(({ card, space }) => anyStarts(s, foe, space).filter((to) => lanesOfCard(to, card).some((l) => across.includes(l))).map((to) => moveOpt(foe, card.uid, space, to)));
      return options.length ? { who: ctx.who, kind: 'pull', optional: (o.count ?? 1) > 1, options } : null;
    }
    case 'hone': {
      if (st.n >= (o.count ?? 1)) return null;
      const options = s.players[ctx.who].hand.filter((c) => !st.done.includes(c.uid)).flatMap((c) => honeLevels(c, o.amount).map((level) => ({ key: `${c.uid}@${level}`, uid: c.uid, from: c.level, level })));
      return options.length ? { who: ctx.who, kind: 'hone', optional: (o.count ?? 1) > 1, amount: o.amount, options } : null;
    }
    // Stage NC3-2 (docs/80): where a token goes (every space at once for "each empty space beside it"); which enemy Strat
    // waiting to resolve does nothing (the Hushwing Elder's player chooses: they see its target, not its card).
    case 'createToken': {
      if (st.n >= (o.each ? 1 : o.count ?? 1)) return null;
      const lanes = tokenSpaces(s, ctx, o);
      if (!lanes.length) return null;
      return { who: ctx.who, kind: 'token', optional: false, token: o.token, options: o.each ? [{ key: 'tok:all', lanes }] : lanes.map((lane) => ({ key: `tok:${lane}`, lane })) };
    }
    case 'cancelStrat': {
      if (st.n >= 1) return null;
      const options = s.strats.filter((x) => x.owner === foe).map((x) => ({ key: `strat:${x.uid}`, uid: x.uid, target: x.target }));
      return options.length ? { who: ctx.who, kind: 'cancelStrat', optional: false, options } : null;
    }
    // Stage NC3-3 (Light Fingers, rule 6 of docs/84): which of your creatures with no Item takes the one taken.
    case 'takeItem': {
      if (st.n >= 1) return null;
      const t = ctx.target;
      const from = t && !t.none && !t.area ? s.players[t.who].row[t.space] : null;
      if (!from || from.uid !== t.uid || !from.held) return null;
      const options = creaturesOf(s, ctx.who).filter(({ card }) => !card.held).map(({ card, space }) => ({ key: `hold:${space}`, who: ctx.who, uid: card.uid, space }));
      return options.length ? { who: ctx.who, kind: 'takeItem', optional: false, options } : null;
    }
    // Stage NC3-4 (Hex of Forgetting, rule 7 of docs/87, reading 183): the enemy chooses a card from their hand to Release;
    // with the Favour, its player sees that hand and chooses (the hand is in the options, which only the chooser sees).
    // A Campaign reward can't leave the hand (8.4).
    case 'enemyRelease': {
      if (st.n >= 1) return null;
      const options = s.players[foe].hand.filter((c) => !c.reward).map((c) => ({ key: `rel:${c.uid}`, uid: c.uid, ...(o.youChoose ? { card: structuredClone(c) } : {}) }));
      return options.length ? { who: o.youChoose ? ctx.who : foe, kind: o.youChoose ? 'hexChoose' : 'enemyRelease', optional: false, options } : null;
    }
    // Stage NC4 (Forced March): up to N of your Spent creatures, one at a time; you may stop.
    case 'readySpent': {
      if (st.n >= (o.count ?? 1)) return null;
      const options = creaturesOf(s, ctx.who).filter(({ card }) => card.spent && !st.done.includes(card.uid)).map(({ card, space }) => ({ key: `ready:${space}`, who: ctx.who, uid: card.uid, space }));
      return options.length ? { who: ctx.who, kind: 'readySpent', optional: true, options } : null;
    }
    case 'pickOwn': {
      if (st.n >= 1) return null;
      const options = creaturesOf(s, ctx.who).map(({ card, space }) => ({ key: `${ctx.who}:${space}`, who: ctx.who, uid: card.uid, space }));
      return options.length ? { who: ctx.who, kind: 'pickOwn', optional: false, options } : null;
    }
    default: throw new Error(`Unknown choice op ${o.op}`);
  }
}
// Runs an op's steps: a step with one possible outcome (and no "up to") happens at once; otherwise the player is asked
// (s.choices) and the rest of the effect waits. Returns whether it's waiting.
function advanceOp(s, ctx, o, st, rest) {
  for (;;) {
    if (s.phase === 'gameOver' || st.stop) return false;
    const step = nextStep(s, ctx, o, st);
    if (!step) return false;
    if (step.options.length === 1 && !step.optional) { applyPick(s, { ctx, op: o, state: st }, step.options[0]); continue; }
    (s.choices ??= []).push({ type: 'pick', who: step.who, kind: step.kind, name: ctx.name, optional: step.optional, options: step.options, ...(step.subject ? { subject: step.subject } : {}), ...(step.amount ? { amount: step.amount } : {}), count: o.count ?? 1, made: st.n ?? 0, op: o, state: st, rest, ctx });
    emit(s, 'pickChoice', { who: step.who, kind: step.kind, name: ctx.name });
    return true;
  }
}
function applyPick(s, c, opt) {
  const { op: o, state: st, ctx } = c;
  switch (o.op) {
    case 'push': case 'move':
      moveCreature(s, opt.who, opt.from, opt.to, o.nimble ? 'nimble' : o.op, ctx);
      st.i += 1;
      break;
    case 'moveOwn': case 'pull':
      moveCreature(s, opt.who, opt.from, opt.to, o.op === 'pull' ? 'pull' : 'move', ctx);
      st.n += 1; st.done.push(opt.uid);
      break;
    case 'hone':
      honeCard(s, ctx.who, opt.uid, opt.level, ctx);
      st.n += 1; st.done.push(opt.uid);
      break;
    case 'pickOwn':
      ctx.picked = { who: opt.who, space: spaceOfUid(s, opt.who, opt.uid), uid: opt.uid };
      st.n = 1;
      break;
    case 'readySpent': {
      st.n += 1; st.done.push(opt.uid);
      const space = spaceOfUid(s, opt.who, opt.uid);
      const c = space == null ? null : s.players[opt.who].row[space];
      if (!c) break;
      c.spent = false;
      if (c.frozen) { delete c.frozen; emit(s, 'thaw', { who: opt.who, space, uid: c.uid, by: 'effect' }); }
      if (o.attack) { const d = Math.max(o.attack, -c.attack); c.attack += d; c.tempAttack += d; }
      emit(s, 'effect', { who: ctx.who, name: ctx.name, kind: ctx.kind, op: 'activate', amount: 0, targets: [{ who: opt.who, space }] });
      if (o.attack) emit(s, 'effect', { who: ctx.who, name: ctx.name, kind: ctx.kind, op: 'tempAttack', amount: o.attack, targets: [{ who: opt.who, space }] });
      log(s, `${ctx.name}: ${c.name} is made Active${o.attack ? ` and gets +${o.attack} Attack until Dusk` : ''}.`);
      syncFrenzy(s, opt.who, space);
      break;
    }
    case 'takeItem': {
      st.n = 1;
      const t = ctx.target;
      const from = s.players[t.who].row[t.space];
      const to = s.players[opt.who].row[spaceOfUid(s, opt.who, opt.uid)];
      if (!from?.held || !to || to.held) break;
      const item = from.held;
      from.held = null;
      to.held = item;
      // (Reading 170: the holders' attack kinds follow the Item: the Hoarfrost Wand's.)
      restoreAttackKind(from);
      for (const x of item.ops) if (x.op === 'attackKind') to.attackKind = x.kind;
      emit(s, 'itemTaken', { who: ctx.who, name: item.name, item: item.id, by: ctx.name, from: { who: t.who, space: t.space, uid: from.uid }, to: { who: opt.who, space: spaceOfUid(s, opt.who, opt.uid), uid: to.uid } });
      log(s, `${ctx.name}: ${NAME[ctx.who]}'s ${to.name} now holds ${item.name}, taken from ${from.name}.`);
      syncBonuses(s);
      break;
    }
    case 'createToken':
      for (const lane of opt.lanes ?? [opt.lane]) createToken(s, ctx.who, lane, o, ctx.name);
      st.n += 1;
      break;
    case 'enemyRelease': {
      st.n = 1;
      const foe = opponentOf(ctx.who);
      const fp = s.players[foe];
      const i = fp.hand.findIndex((c) => c.uid === opt.uid);
      if (i < 0) break;
      const [card] = fp.hand.splice(i, 1);
      fp.released.push(card);
      emit(s, 'enemyReleased', { who: foe, by: ctx.who, name: ctx.name, uid: card.uid, card: structuredClone(card), chosenBy: o.youChoose ? ctx.who : foe });
      log(s, `${ctx.name}: ${NAME[foe]} Releases ${card.name} from their hand${o.youChoose ? ` (${NAME[ctx.who]} chose it)` : ''}.`);
      // (It counts as Released by its owner: Ysra's Release lines count it for them.)
      onReleased(s, foe, [card]);
      break;
    }
    case 'cancelStrat': {
      const x = s.strats.find((y) => y.uid === opt.uid);
      st.n = 1;
      if (!x) break;
      // (Rule 6 of docs/80: discarded unresolved, with no React window.)
      s.strats = s.strats.filter((y) => y !== x);
      s.players[x.owner].discard.push(x.card);
      queueActionTriggers(s, x.owner);
      emit(s, 'stratCancelled', { who: x.owner, uid: x.uid, name: x.card.name, by: ctx.name, byWho: ctx.who });
      log(s, `${ctx.name}: ${NAME[x.owner]}'s Strat ${x.card.name} does nothing.`);
      break;
    }
    default: throw new Error(`Unknown choice op ${o.op}`);
  }
}
// After a choice (Foresee's or a pick) and the rest of its effect: what was waiting for it.
function afterChoice(s, c) {
  if (s.phase === 'gameOver') return;
  if (c.resume) {
    drainTriggers(s);
    if (s.choices?.length) { s.choices[s.choices.length - 1].resume ??= c.resume; return; }
    resolvePending(s, c.resume);
    return;
  }
  if (c.type !== 'pick' || s.choices?.length) return;
  drainTriggers(s);
  offerNimble(s);
  if (s.choices?.length || s.phase === 'gameOver') return;
  if (s.deferredEnd) { const d = s.deferredEnd; delete s.deferredEnd; endTurn(s, d.who, d.passed); }
}
// 12.1 Nimble (stage NC3-1): after its attack resolves, if it's still on the battlefield (and can move), its player may move
// it to an empty space beside it.
function offerNimble(s) {
  const n = s.nimble;
  if (!n) return;
  delete s.nimble;
  if (s.phase === 'gameOver') return;
  const space = spaceOfUid(s, n.who, n.uid);
  const card = space == null ? null : s.players[n.who].row[space];
  if (!card || !hasKeyword(card, 'nimble')) return;
  const ctx = { who: n.who, name: card.name, kind: 'keyword', src: { who: n.who, space, uid: card.uid } };
  advanceOp(s, ctx, { op: 'move', where: 'beside', nimble: true }, { i: 0, queue: [{ who: n.who, uid: card.uid }] }, []);
}
// A creature moves (rule 1 of docs/77): it keeps its damage, state, Items and effects; nothing triggers On Summon. Whatever
// had chosen it follows it (reading 133); a Legendary's own Location goes with it.
function moveCreature(s, who, from, to, how, ctx = null) {
  const p = s.players[who];
  const c = p.row[from];
  p.row[from] = null;
  p.row[to] = c;
  const own = s.locations.find((l) => l.legendaryUid === c.uid);
  if (own) own.start = to;
  followMove(s, who, c.uid, to, ctx);
  emit(s, 'moved', { who, from, to, uid: c.uid, name: c.name, how, width: c.width ?? 1, by: ctx?.name ?? null, byWho: ctx?.who ?? null, ...(own ? { location: own.uid } : {}) });
  log(s, `${NAME[who]}'s ${c.name} ${how === 'push' ? 'is pushed' : how === 'pull' ? 'is pulled' : 'moves'} from ${laneWords(from, c)} to ${laneWords(to, c)}.`);
  syncBonuses(s);
}
function followMove(s, who, uid, to, ctx) {
  const fix = (r) => { if (r && r.who === who && r.uid === uid && r.space != null) r.space = to; };
  const fixPending = (pd) => {
    if (!pd || pd.type !== 'attack') return;
    if (pd.who === who && pd.attackerUid === uid) pd.from = to;
    if (pd.target?.kind === 'creature' && pd.who !== who && pd.targetUid === uid) pd.target = { ...pd.target, space: to };
    fix(pd.aux);
  };
  const fixCtx = (x) => { if (!x) return; fix(x.target); fix(x.src); fix(x.picked); fix(x.trig?.rallied); for (const t of x.chosen ?? []) fix(t); fixPending(x.pending); };
  fixCtx(ctx);
  fixPending(s.reactWindow?.pending);
  for (const c of s.choices ?? []) { fixCtx(c.ctx); fixPending(c.resume); if (c.subject) fix(c.subject); }
  for (const t of s.triggers) { if (t.who === who && t.uid === uid && t.space != null) t.space = to; fix(t.ctx?.target); }
  for (const x of s.strats) fix(x.target);
  for (const w of s.wounds ?? []) if (w.who === who && w.uid === uid) w.space = to;
}
// Hone (rule 5 of docs/77): the card in hand takes the new Level this Round, its form, cost and stage with it.
function honeCard(s, who, uid, level, ctx) {
  const p = s.players[who];
  const i = p.hand.findIndex((c) => c.uid === uid);
  if (i < 0) return;
  const before = p.hand[i];
  const after = honedCard(before, level);
  if (after.honed) after.honed.round = s.round;
  p.hand[i] = after;
  emit(s, 'honed', { who, uid, from: before.level, to: level, name: after.name, stage: after.stage, prime: after.stage === 'prime', by: ctx?.name ?? null });
  log(s, `${NAME[who]} Hones a card in their hand (${ctx?.name ?? 'Hone'}).`);
}

// One instance of damage. 12.1 Armour X: it takes X less (minimum 0); Armour from every source adds up.
function damageCard(s, side, space, n) {
  const c = s.players[side].row[space];
  if (!c || n <= 0) return 0;
  const armour = keywordAmount(c, 'armour');
  const dealt = Math.max(0, n - armour);
  if (armour && dealt < n) emit(s, 'armour', { who: side, space, prevented: n - dealt, src: { name: c.name, ability: 'Armour', uid: c.uid } });
  c.currentHealth -= dealt;
  syncFrenzy(s, side, space);
  // 12.2 On Wounded (stage B1): noted now, queued once the damage has settled (drainTriggers), if it survived.
  if (dealt > 0 && triggersOfCard(c).some((tr) => tr.on === 'wounded')) (s.wounds ??= []).push({ who: side, space, uid: c.uid, depth: s.triggerDepth ?? 0 });
  return dealt;
}
// Stage B2 (rule 2 of docs/47): a creature in a Location whose passive says "can't be healed" (The Weeping Mere) isn't
// healed by anything: heals, Regrow, Drain, a Location's Dawn heal. Like every Legendary's Location, it doesn't affect
// its own Legendary.
export function healBlocked(s, who, space) {
  const c = s.players[who].row[space];
  const l = locationAt(s, space);
  return !!c && !!l && l.legendaryUid !== c.uid && passiveOps(l).some((o) => o.op === 'noHeal');
}
function emitHealBlocked(s, who, space, by) {
  const c = s.players[who].row[space];
  if (!c || c.currentHealth >= c.health) return;
  emit(s, 'healBlocked', { who, space, uid: c.uid, by, location: locationAt(s, space)?.uid ?? null });
  log(s, `${c.name} can't be healed here.`);
}
// 12.1 Frenzy (stage N): while damaged (below its full Health), it has +2 Attack.
export const FRENZY_ATTACK = 2;
function syncFrenzy(s, side, space) {
  const c = s.players[side].row[space];
  if (!c) return;
  const want = hasKeyword(c, 'frenzy') && c.currentHealth > 0 && c.currentHealth < c.health ? FRENZY_ATTACK : 0;
  const had = c.frenzyAttack ?? 0;
  if (want === had) return;
  c.attack += want - had;
  c.frenzyAttack = want;
  emit(s, 'frenzy', { who: side, space, uid: c.uid, on: want > 0 });
}

// --- Stage NC3-2 (docs/80): tokens, abilities lost, Exhaust recovered --------------------------------------------

// The empty spaces a token may go to: beside its creator (the next space on either side: up to 2), or any on its side.
function tokenSpaces(s, ctx, o) {
  // (Stage NC3-3, Muster's React: beside your creature being attacked.)
  if (o.where === 'besideChosen') {
    const t = ctx.target;
    const at = t && t.uid ? spaceOfUid(s, t.who, t.uid) : null;
    return at == null ? [] : besideLanes(s, t.who, at, s.players[t.who].row[at]);
  }
  if (o.where !== 'beside') return emptySpaces(s, ctx.who);
  const at = ctx.src ? spaceOfUid(s, ctx.src.who, ctx.src.uid) : null;
  if (at == null) return [];
  const me = s.players[ctx.src.who].row[at];
  return [at - 1, at + (me.width ?? 1)].filter((l) => laneFree(s, ctx.src.who, l));
}
// Rulebook 7.4: a token is put into an empty space on its creator's side. It arrives like a summoned creature (Spent), but
// it isn't summoned: no On Summon, Rally, Prime Renown or Quest count.
function createToken(s, who, lane, o, by) {
  if (!laneFree(s, who, lane)) return;
  s.tokensMade = (s.tokensMade ?? 0) + 1;
  const base = tokenCard(o.token, `tok-${s.tokensMade}`);
  // (Stage NC3-4: Vesna's Thralls have her form's stats, and the Deathcaller's Undying.)
  if (o.attack != null) base.attack = o.attack;
  if (o.health != null) base.health = o.health;
  if (o.keywords) base.keywords = { ...base.keywords, ...o.keywords };
  const card = onBoard(s, base);
  if (o.dusk) card.duskRemove = true;
  s.players[who].row[lane] = card;
  emit(s, 'tokenCreated', { ...(SRC ? {} : { src: { name: by } }), who, space: lane, uid: card.uid, token: o.token, name: card.name, by, dusk: !!o.dusk });
  log(s, `${by} creates a ${card.name} in ${NAME[who]}'s lane ${lane + 1}${o.dusk ? ' (removed at Dusk)' : ''}.`);
  syncBonuses(s);
}
// A token leaves the match: never to the Released Pile or a hand (its Held Item goes back to the Market's pool).
function removeToken(s, who, space, why) {
  const c = s.players[who].row[space];
  s.players[who].row[space] = null;
  if (c.held) toPool(s, c.held);
  emit(s, 'tokenRemoved', { who, space, uid: c.uid, name: c.name, why });
  log(s, `${NAME[who]}'s ${c.name} leaves the match.`);
}
// Rule 7 of docs/80: "loses its abilities": its keywords, triggers and passive text (a form's standing lines and "Prime:"
// abilities), and what it had gained, until the next Dusk (kept to come back then) or for good. Its stats, Held Item and
// guard stay; abilities it gains later work.
const ABILITY_KEYS = ['keywords', 'primeKeywords', 'trigger', 'triggers', 'chooseBoth', 'inspireHealth', 'drainWarlord', 'drainRenown', 'forGood', 'summonDamage', 'summonDraw', 'alsoDamage', 'recallCount', 'besideToo', 'protectWarlord', 'mightDouble', 'rootsAcross', 'itemDiscount', 'exhaustAttack', 'hushBeside', 'lastBattle', 'permKw', 'releaseAttack', 'releaseDraw', 'feedOnDefeat', 'thrallOnDefeat', 'territorial', 'besideAura'];
const EMPTY_ABILITIES = { keywords: {}, primeKeywords: [], trigger: null, triggers: [], chooseBoth: false };
function silence(c, until) {
  if (c.silenced?.until === 'ever') return;
  if (c.silenced) { if (until === 'ever') c.silenced = { until, kwWas: c.silenced.kwWas ?? {} }; return; }
  const backup = {};
  for (const k of ABILITY_KEYS) if (c[k] !== undefined) { backup[k] = c[k]; delete c[k]; }
  Object.assign(c, structuredClone(EMPTY_ABILITIES));
  delete c.tempKw; delete c.lbKw;
  // (kwWas: the keywords it had, for the interface's greyed line.)
  c.silenced = until === 'ever' ? { until, kwWas: backup.keywords ?? {} } : { until, backup, kwWas: backup.keywords ?? {} };
}
function unsilence(c) {
  const b = c.silenced?.backup;
  if (!b) return;
  const gained = c.permKw;
  for (const k of ABILITY_KEYS) delete c[k];
  Object.assign(c, b);
  if (gained) c.permKw = { ...(b.permKw ?? {}), ...gained };
  delete c.silenced;
}
// Rule 10 of docs/80: recovering an Exhausted point recovers the one at the latest Recovery Position.
function recoverExhaust(s, who, n, by) {
  const p = s.players[who];
  for (let i = 0; i < n && p.exhaust.length; i++) {
    const last = p.exhaust.reduce((a, b) => (b.position > a.position ? b : a));
    p.exhaust = p.exhaust.filter((x) => x !== last);
    emit(s, 'exhaustRecovered', { who, position: last.position, by });
    log(s, `${by}: ${NAME[who]} recovers an Exhausted point.`);
  }
}

// 8.1: a card at 0 Health is defeated: to its owner's Released Pile; its opponent gains 2 Renown and
// 1 Gold, whatever caused it, unless its owner's own effect defeated it. A Held Item is lost.
// Returns whether it was defeated (stage N: 12.1 Undying leaves it at 1 Health the first time, once per creature).
function defeat(s, who, space, by) {
  const card = s.players[who].row[space];
  if (!card) return false;
  if (hasKeyword(card, 'undying') && !card.undyingUsed) {
    card.undyingUsed = true;
    card.currentHealth = 1;
    syncFrenzy(s, who, space);
    emit(s, 'undying', { who, space, uid: card.uid, name: card.name, src: { name: card.name, ability: 'Undying', uid: card.uid } });
    log(s, `${NAME[who]}'s ${card.name} is Undying: it stands again at 1 Health.`);
    return false;
  }
  // (Stage NC3-3: the Location it stood in, for the Ravener, before a Legendary's own Location goes with it.)
  const where = s.lastBattle ? 'lastBattle' : locationAt(s, space)?.uid ?? null;
  s.players[who].row[space] = null;
  if (card.held) { toPool(s, card.held); log(s, `${card.held.name} goes back to the Market's pool.`); }
  const { held, ...plain } = card;
  feedRaveners(s, who, space, card, where);
  // (Stage NC3-2, rule 1 of docs/80: a token leaves the match; it never goes to the Released Pile.)
  if (!card.token) s.players[who].released.push(plain);
  emit(s, 'defeated', { who, space, uid: card.uid, name: card.name, by, ...(card.token ? { token: true } : {}) });
  log(s, `${NAME[who]}'s ${card.name} was defeated.`);
  removeOwnLocation(s, card.uid);
  queueTrigger(s, who, space, card, 'defeat', { by });
  // Stage B3 (The Hollow Hills): when a creature here is defeated, its owner draws.
  const hill = locationAt(s, space);
  const dd = passiveOps(hill).filter((o) => o.op === 'defeatDraw').reduce((k, o) => k + o.amount, 0);
  if (dd) draw(s, who, dd, { name: hill.name, kind: 'passive' });
  queueThralls(s, who, space, card);
  // (Stage NC3-3, the Cursed Crown, reading 171: its giver gains its Renown, whoever defeated the creature.)
  const crown = (held?.ops ?? []).find((o) => o.op === 'defeatRenown');
  if (crown && held.givenBy) {
    emit(s, 'crownFalls', { src: { name: held.name, ability: 'Item' }, who: held.givenBy, of: who, space, uid: card.uid, name: held.name, amount: crown.amount });
    gainRenown(s, held.givenBy, crown.amount, 'crown', `${held.name} (${card.name} defeated)`);
    if (s.phase === 'gameOver') return true;
  }
  if (by === who) return true;
  gainGold(s, by, RULES.goldPerDefeat, `defeating ${card.name}`);
  gainRenown(s, by, RULES.perDefeat, 'defeat', `defeating ${card.name}`);
  progressQuests(s, by, 'defeat');
  return true;
}
// An Item goes back to the Market's pool as it was bought (the Cursed Crown forgets its giver).
function toPool(s, item) {
  const { givenBy, ...plain } = item;
  s.market.pool.push(plain);
}
// A creature's attack kind without a Held Item's (the Hoarfrost Wand's), when it loses the Item.
function restoreAttackKind(c) {
  // (Stage NC4: Runeburst's Arcane for good comes back once the Item's kind is gone.)
  if (c.permKind) { c.attackKind = c.permKind; return; }
  try { c.attackKind = c.token ? cardDef(c.id).attackKind : c.campaignCreature ? c.attackKind : cardDef(c.id).attackKind; } catch { /* a test fixture */ }
}
// Stage NC3-3 (the Ravener, rule 3 of docs/84, reading 166): whenever another creature in its Location is defeated, on either
// side, tokens included, each Ravener there still standing grows for good. In the Wilds it counts nothing.
function feedRaveners(s, who, space, card, where) {
  if (!where) return;
  for (const o of allCreatures(s)) {
    const f = o.card.feedOnDefeat;
    if (!f || o.card.uid === card.uid || o.card.currentHealth <= 0 || locationKey(s, o.space) !== where) continue;
    const a = f.attack ?? 0;
    const h = f.health ?? 0;
    o.card.attack += a;
    o.card.health += h; o.card.currentHealth += h;
    syncFrenzy(s, o.who, o.space);
    emit(s, 'ravenerFeeds', { who: o.who, space: o.space, uid: o.card.uid, name: o.card.name, attack: a, health: h, from: { who, space, uid: card.uid } });
    log(s, `${o.card.name} feeds on ${card.name}'s fall: ${a ? `+${a} Attack` : ''}${a && h ? ' and ' : ''}${h ? `+${h} Health` : ''}.`);
  }
}
// Stage NC3-4 (Vesna, rules 1–2 of docs/87, readings 176–178): each Vesna of its owner standing when another creature of
// theirs is defeated (tokens included) makes a Thrall in its space, after its On Defeat, once each Round. A 2-lane creature's
// Thrall takes the lane nearer that Vesna (the left one if both are as near).
function queueThralls(s, who, space, card) {
  for (const v of creaturesOf(s, who)) {
    const t = v.card.thrallOnDefeat;
    if (!t || v.card.uid === card.uid || v.card.currentHealth <= 0 || v.card.thrallRound === s.round) continue;
    const lanes = lanesOfCard(space, card);
    const lane = lanes.reduce((b, l) => (Math.abs(l - v.space) < Math.abs(b - v.space) ? l : b), lanes[0]);
    s.triggers.push({ who, space: v.space, uid: v.card.uid, trig: null, card: null, point: 'thrall', ctx: { lane, stats: t, fell: card.name }, depth: s.triggerDepth ?? 0 });
  }
}
function raiseThrall(s, t) {
  const v = s.players[t.who].row[t.space];
  if (v?.uid !== t.uid || v.thrallRound === s.round) return;
  const { lane, stats } = t.ctx;
  // (No room: nothing, and the Round's one is still there.)
  if (!laneFree(s, t.who, lane)) return;
  v.thrallRound = s.round;
  emit(s, 'thrallRises', { src: { name: v.name, ability: 'a Thrall rises', uid: v.uid }, who: t.who, space: t.space, uid: v.uid, name: v.name, lane, fell: t.ctx.fell, undying: !!stats.undying });
  withSrc({ name: v.name, ability: 'a Thrall rises', uid: v.uid }, () => createToken(s, t.who, lane, { token: 'thrall', attack: stats.attack, health: stats.health, ...(stats.undying ? { keywords: { undying: true } } : {}) }, v.name));
}

// Stage NC3-3 (Ysra, rule 1 of docs/84, readings 163–164): each card its player Releases gives each of their creatures with
// the line +N Attack for good; the Oracle also draws, the first time each Round.
function onReleased(s, who, cards) {
  if (!cards.length) return;
  for (const { card, space } of creaturesOf(s, who)) {
    const n = card.releaseAttack ?? 0;
    if (!n) continue;
    const gain = n * cards.length;
    card.attack += gain;
    syncFrenzy(s, who, space);
    emit(s, 'releaseGain', { who, space, uid: card.uid, name: card.name, amount: gain, cards: cards.length });
    log(s, `${card.name} gets +${gain} Attack for good (${cards.length} ${cards.length === 1 ? 'card' : 'cards'} Released).`);
    if (card.releaseDraw && card.releaseDrawRound !== s.round) {
      card.releaseDrawRound = s.round;
      emit(s, 'releaseDraw', { who, space, uid: card.uid, name: card.name });
      draw(s, who, card.releaseDraw, { name: card.name, kind: 'release' });
    }
  }
}

// Return to hand: the same card goes back to its owner's hand at this Round's Level; damage and
// anything gained are lost; a Held Item goes to the Market's pool.
function returnToHand(s, who, space) {
  const c = s.players[who].row[space];
  if (!c || c.campaignCreature) return;
  // (Stage NC3-2: an effect that would return a token to hand removes it.)
  if (c.token) return removeToken(s, who, space, 'returned');
  s.players[who].row[space] = null;
  if (c.held) toPool(s, c.held);
  s.players[who].hand.push(cardAtRound(c.id, s.round, c.uid));
  emit(s, 'returned', { who, space, uid: c.uid, name: c.name });
  log(s, `${NAME[who]}'s ${c.name} returns to their hand.`);
  removeOwnLocation(s, c.uid);
}

// --- Triggers (12) ----------------------------------------------------------------------------------------

// A card's trigger waits in a queue and resolves after the action that caused it, in the order queued.
// A trigger's own effects can queue more, one level deeper; chains stop at MAX_CHAIN levels.
// (Stage N: a card may have several triggers; `only` queues just that one.)
function queueTrigger(s, who, space, card, point, ctx = {}, only = null) {
  for (const trig of only ? [only] : triggersOfCard(card)) {
    if (!trig || trig.on !== point) continue;
    if (trig.prime && !card.primeSummon) continue;   // stage P: "Prime:" works only if summoned at the Prime Level
    if (trig.exerted && !card.exertedPlay) continue;  // stage B1: "Exerted:" works only if Exert paid for it
    s.triggers.push({ who, space, uid: card.uid, trig, card: point === 'defeat' ? structuredClone(card) : null, point, ctx, depth: s.triggerDepth ?? 0 });
  }
}
// A trigger's ops (stage N: a choose-one On Summon runs the chosen mode, or every mode with "Prime: Choose both"), each
// with its own target spec.
function triggerParts(trig, ctx, card) {
  if (!trig.choose) return [{ spec: trig.target, ops: trig.ops }];
  if (ctx.mode === 'both' && card?.chooseBoth) return trig.choose.map((m) => ({ spec: m.target, ops: m.ops }));
  const m = trig.choose[Number(ctx.mode)];
  return m ? [{ spec: m.target, ops: m.ops }] : [];
}
export function drainTriggers(s) {
  if (s.draining) return;
  s.draining = true;
  try {
    for (;;) {
      flushWounds(s);
      if (!s.triggers.length || s.phase === 'gameOver') break;
      const depth = Math.min(...s.triggers.map((t) => t.depth));
      const t = s.triggers.find((x) => x.depth === depth);
      s.triggers = s.triggers.filter((x) => x !== t);
      if (t.depth >= MAX_CHAIN) {
        emit(s, 'chainStopped', { who: t.who });
        log(s, 'A chain of triggers stops here.');
        continue;
      }
      if (t.point === 'thrall') { raiseThrall(s, t); continue; }
      const live = s.players[t.who].row[t.space];
      const live2 = t.space == null ? null : live;
      const card = t.point === 'defeat' || t.point === 'retain' ? t.card : live2?.uid === t.uid ? live2 : null;
      if (!card) continue;
      s.triggerDepth = t.depth + 1;
      emit(s, 'trigger', { who: t.who, space: t.space, uid: t.uid, point: t.point, depth: t.depth, ...(t.ctx.mode != null ? { mode: t.ctx.mode } : {}) });
      for (const part of triggerParts(t.trig, t.ctx, card)) {
        if (s.phase === 'gameOver') break;
        // (The chosen target belongs to the mode that asks for one.)
        const target = part.spec && part.spec !== 'none' ? t.ctx.target ?? null : null;
        // (Stage B2, Grizzik's Prime: "the On Summon deals N damage instead".)
        let ops = card.summonDamage && t.point === 'summon' && !t.trig.prime ? part.ops.map((o) => (o.op === 'damage' ? { ...o, amount: card.summonDamage } : o)) : part.ops;
        // (Stage B3: Posy's "draw 2 cards instead", Kestra's "it also takes 2 damage", Quill's "it also hits each enemy
        // creature beside that one".)
        if (t.point === 'summon' && !t.trig.prime) {
          if (card.summonDraw) ops = ops.map((o) => (o.op === 'draw' ? { ...o, amount: card.summonDraw } : o));
          if (card.alsoDamage) ops = [...ops, { op: 'damage', amount: card.alsoDamage }];
          if (card.besideToo) { const dm = ops.find((o) => o.op === 'damage' && (o.to ?? 'chosen') === 'chosen'); if (dm) ops = [...ops, { op: 'damage', amount: dm.amount, to: 'besideChosen' }]; }
        }
        runEffect(s, { who: t.who, name: card.name, kind: 'trigger', src: { who: t.who, space: t.space, uid: t.uid }, trig: t.ctx, target, spec: part.spec, point: t.point, forGood: !!card.forGood && t.point === 'summon' }, ops);
      }
      s.triggerDepth = 0;
    }
  } finally {
    s.draining = false;
    delete s.triggerDepth;
    if (s.wounds && !s.wounds.length) delete s.wounds;
  }
}
// 12.2 On Wounded, 12.3 (stage B1, reading e): the creatures damaged in one moment that survived, the active player's
// first (the player whose turn it is, or with initiative), then left to right; each queued at the depth it was hurt at.
function flushWounds(s) {
  if (!s.wounds?.length) return;
  const first = s.turn ?? s.initiative;
  const list = s.wounds.sort((a, b) => a.depth - b.depth || (a.who === first ? 0 : 1) - (b.who === first ? 0 : 1) || a.space - b.space);
  s.wounds = [];
  for (const w of list) {
    const card = s.players[w.who].row[w.space];
    if (card?.uid !== w.uid || card.currentHealth <= 0) continue;
    const keep = s.triggerDepth;
    s.triggerDepth = w.depth;
    queueTrigger(s, w.who, w.space, card, 'wounded');
    s.triggerDepth = keep;
    if (keep === undefined) delete s.triggerDepth;
  }
}

// --- Items, Gold and the Market (10) ----------------------------------------------------------------------

function useItem(s, who, item, target) {
  const t = lockTarget(s, target);
  emit(s, 'itemUsed', { who, uid: item.uid, name: item.name, kind: item.kind, target: t });
  if (item.kind === 'Held') {
    // (Stage NC3-3, the Cursed Crown: an enemy creature holds it; its giver is remembered for its Renown.)
    const c = s.players[t.who].row[t.space];
    c.held = item.giveToEnemy ? { ...item, givenBy: who } : item;
    // Stage B3 (Hoarfrost Wand, rule 4 of docs/49): while held, its holder's attacks are of that kind.
    for (const o of item.ops) if (o.op === 'attackKind') c.attackKind = o.kind;
    log(s, `${NAME[t.who]}'s ${c.name} now holds ${item.name}${item.giveToEnemy ? ` (given by ${NAME[who]})` : ''}.`);
    syncBonuses(s);
    return;
  }
  log(s, `${NAME[who]} used ${item.name}.`);
  runEffect(s, { who, name: item.name, kind: 'item', target: t, spec: item.target }, item.ops);
  s.market.pool.push(item);
}

export function stockMarket(s, why, not = null) {
  const pool = s.market.pool;
  const choices = pool.filter((c) => c.id !== not);
  const from = choices.length ? choices : pool;
  s.market.soldOut = null;
  if (!from.length) { s.market.onSale = null; s.market.stock = 0; return; }
  // (Stage U: every Item has an equal chance to come up, however many copies of it the pool holds.)
  const ids = [...new Set(from.map((c) => c.id))];
  const id = ids[Math.floor(nextRandom(s) * ids.length)];
  const pick = from.find((c) => c.id === id);
  s.market.pool = pool.filter((c) => c !== pick);
  s.market.onSale = pick;
  s.market.stock = pick.stock;
  s.market.full = pick.stock;
  emit(s, 'marketStocked', { src: { name: 'the Market', rule: true }, uid: pick.uid, name: pick.name, stock: pick.stock, why });
  if (why !== 'start') log(s, `The Market now sells ${pick.name} (${pick.price} Gold) for ${pick.stock} turns.`);
}
// Each Battle Phase turn uses 1 Stock. Sold out: nothing counts down until the buyer has finished
// their next turn; then a random Item arrives with full Stock.
function marketTurn(s, who) {
  const m = s.market;
  if (m.soldOut) {
    if (m.soldOut.by !== who) return;
    if (!m.soldOut.armed) { m.soldOut.armed = true; return; }
    stockMarket(s, 'restock');
    return;
  }
  if (!m.onSale) return;
  m.stock -= 1;
  if (m.stock > 0) return;
  const c = m.onSale;
  m.pool.push(c);
  m.onSale = null;
  // (Stage X2: a presentation event, so the Item can be seen leaving: no rule reads it.)
  emit(s, 'marketStockOut', { src: { name: 'the Market', rule: true }, uid: c.uid, name: c.name });
  log(s, `${c.name} leaves the Market (its Stock ran out).`);
  stockMarket(s, 'stock', c.id);
}
function gainGold(s, who, n, source) {
  s.players[who].gold += n;
  emit(s, 'gold', { who, amount: n, source });
}

// --- Campaigns, Quests and Campaign Creatures (8.4) ------------------------------------------------------

function progressQuests(s, who, kind, n = 1) {
  for (const q of s.players[who].quests) {
    if (q.complete || q.quest.kind !== kind || s.phase === 'gameOver') continue;
    q.progress += n;
    emit(s, 'questProgress', { src: { name: q.name, ability: 'Quest', uid: q.uid }, who, uid: q.uid, progress: q.progress, need: q.quest.need });
    if (q.progress >= q.quest.need) completeQuest(s, who, q);
  }
}
function progressRealms(s, who, realm) {
  if (!realm) return;
  for (const q of s.players[who].quests) {
    if (q.complete || q.quest.kind !== 'realms' || s.phase === 'gameOver') continue;
    q.realms = q.realms ?? [];
    if (q.realms.includes(realm)) continue;
    q.realms.push(realm);
    q.progress = q.realms.length;
    emit(s, 'questProgress', { src: { name: q.name, ability: 'Quest', uid: q.uid }, who, uid: q.uid, progress: q.progress, need: q.quest.need, realm });
    if (q.progress >= q.quest.need) completeQuest(s, who, q);
  }
}
function completeQuest(s, who, q) {
  const p = s.players[who];
  q.complete = true;
  q.completedRound = s.round;
  emit(s, 'questComplete', { src: { name: q.name, ability: 'Quest', uid: q.uid }, who, uid: q.uid, name: q.name });
  log(s, `${NAME[who]}'s Quest for ${q.name} is complete!`);
  // 1. The Campaign card is taken at once from wherever it is and leaves the deck for good.
  for (const pile of ['drawPile', 'hand', 'discard']) {
    if (p[pile].some((c) => c.uid === q.cardUid)) { p[pile] = p[pile].filter((c) => c.uid !== q.cardUid); emit(s, 'campaignTaken', { src: { name: q.name, ability: 'Campaign', uid: q.uid }, who, uid: q.cardUid, from: pile }); }
  }
  // 2. (Stage U, rule 6, decided by Elliott, 29 November 2026.) Its Campaign Creature card is put straight into its
  // player's hand: it costs nothing to play (the Summon action, whenever they choose), has permanent Retain (it stays
  // through every Dusk and never reduces the Dawn draw), can't leave the hand any other way, and both players see it.
  const lc = { ...campaignCreatureOf(cardDef(q.id), `lc-${q.uid}`), reward: true, campaignId: q.id };
  p.hand.push(lc);
  emit(s, 'campaignReward', { src: { name: q.name, ability: 'Campaign', uid: q.uid }, who, uid: lc.uid, name: lc.name, campaign: q.name, quest: q.uid });
  log(s, `${lc.name} joins ${who === 'p1' ? 'Player 1' : 'Player 2'}'s hand, to be summoned for free.`);
  // 3. +2 Renown.
  gainRenown(s, who, RULES.perQuest, 'quest', `${q.name}'s Quest`);
}
// --- Location passives and Held Items --------------------------------------------------------------------

// Stat bonuses from a card's Location passive and its Held Item, kept in step with the board after every
// action. Losing a Health bonus never defeats a card: at least 1 Health is left.
export function wantedBonus(s, space, card, who = null) {
  const l = locationAt(s, space);
  const ops = [...(l?.legendaryUid && l.legendaryUid === card?.uid ? [] : passiveOps(l)), ...heldOps(card)];
  // (Stage NC3-2: Heirloom Blade's "In the Last Battle, +3 Attack instead".)
  const sum = (kind) => ops.filter((o) => o.op === kind).reduce((n, o) => n + (s.lastBattle && o.lastBattle ? o.lastBattle : o.amount), 0)
    // (Stage NC4, The Silver Market: "Creatures here holding an Item get +1 Attack".)
    + (kind === 'attack' && card?.held ? ops.filter((o) => o.op === 'holdingAttack').reduce((n, o) => n + o.amount, 0) : 0);
  const ins = who ? inspiredBy(s, who, space, card) : { attack: 0, health: 0 };
  // (Stage NC3-2, Ketta: +1 Attack for each of your Exhausted points, counted now (rule 3 of docs/80); in the Last Battle, +2.)
  const own = who && card ? (card.exhaustAttack ? s.players[who].exhaust.length : 0) + (s.lastBattle ? card.lastBattle?.attack ?? 0 : 0) : 0;
  return { attack: sum('attack') + ins.attack + own, health: sum('health') + ins.health };
}
// 12.1 Inspire X (stage B1): the creatures beside an Inspiring creature on its side have +X Attack (Brakka's Prime: and
// +1 Health). What a creature gets from the creatures beside it.
export function inspiredBy(s, who, space, card) {
  let attack = 0;
  let health = 0;
  for (const o of besideOf(s, who, space, card)) {
    const x = keywordAmount(o.card, 'inspire');
    if (x <= 0) continue;
    attack += x;
    health += o.card.inspireHealth ?? 0;
  }
  return { attack, health };
}
// Stage NC4 (the Bastion Golem, rule 4 of docs/90, reading 195): what a creature gets from its player's Golems beside it, as
// Inspire counts "beside": +Health and (from the Golem on) Shield, while the Golem is on the field.
export function auraOf(s, who, space, card) {
  let health = 0;
  let guard = null;
  for (const o of besideOf(s, who, space, card)) {
    const a = o.card.besideAura;
    if (!a) continue;
    health += a.health ?? 0;
    if (a.guard) guard = a.guard;
  }
  return { health, guard };
}
export function syncBonuses(s) {
  syncBonusesOnce(s);
  // (Reading 195: a creature whose Health falls to 0 as an aura leaves it is defeated, by its own player's effect.)
  for (let i = 0; i < 8; i++) {
    const down = allCreatures(s).filter(({ card }) => card.auraDown);
    if (!down.length || s.phase === 'gameOver') break;
    for (const { who, space, card } of down) {
      delete card.auraDown;
      if (s.players[who].row[space] !== card || card.currentHealth > 0) continue;
      withSrc({ name: 'Bastion Golem', ability: 'aura ends' }, () => {
        emit(s, 'auraLost', { who, space, uid: card.uid, name: card.name });
        log(s, `${card.name} loses the Health a Bastion Golem gave it.`);
        defeat(s, who, space, who);
      });
    }
    syncBonusesOnce(s);
  }
}
function syncBonusesOnce(s) {
  for (const { card, space, who } of allCreatures(s)) {
    // (Stage NC4: the Bastion Golem's aura: its Health comes and goes with it, a loss taken from the creature's Health left.)
    const aura = auraOf(s, who, space, card);
    const ad = aura.health - (card.auraHealth ?? 0);
    if (ad) {
      card.health += ad; card.currentHealth += ad;
      if (aura.health) card.auraHealth = aura.health; else delete card.auraHealth;
      if (ad < 0 && card.currentHealth <= 0) card.auraDown = true;
    }
    if (aura.guard) card.auraGuard = aura.guard; else delete card.auraGuard;
    const kw = Object.fromEntries(passiveOps(locationAt(s, space)?.legendaryUid === card.uid ? null : locationAt(s, space)).filter((o) => o.op === 'keyword').map((o) => [o.keyword, o.amount ?? true]));
    if (Object.keys(kw).length) card.locKw = kw; else delete card.locKw;
    // (Stage NC3-2, rule 4 of docs/80: "In the Last Battle, it has Cleave": while the Last Battle is on.)
    if (s.lastBattle && card.lastBattle?.keywords) card.lbKw = { ...card.lastBattle.keywords }; else delete card.lbKw;
    if (lanesOfCard(space, card).some((l) => passiveOps(locationAt(s, l)).some((o) => o.op === 'arcaneAttacks'))) card.locKind = 'Arcane'; else delete card.locKind;
    const want = wantedBonus(s, space, card, who);
    // (Stage R: Attack can't go below 0; a creature gets back only what it lost.)
    const base = card.attack - card.bonusAttack;
    const atk = Math.max(want.attack, -Math.max(0, base));
    card.attack = base + atk;
    card.bonusAttack = atk;
    // (Stage N, Stormbreak Crags: a passive never takes Health below 1.)
    const hb = Math.max(want.health, 1 - (card.health - card.bonusHealth));
    const d = hb - card.bonusHealth;
    if (d) {
      card.health += d;
      card.currentHealth = d > 0 ? card.currentHealth + d : Math.max(1, Math.min(card.currentHealth, card.health));
      card.bonusHealth = hb;
    }
  }
  for (const { who, space } of allCreatures(s)) syncFrenzy(s, who, space);
}

// Stage BP2: placing a Location costs no Energy (9), unless a balance-tool variant says otherwise.
const locationCost = (s) => s.variant?.locationCost ?? 0;

// --- Renown and winning (1, 2) ------------------------------------------------------------------------------

export function gainRenown(s, who, base, kind, source) {
  if (base <= 0 || s.phase === 'gameOver') return;
  const p = s.players[who];
  let amount = boosted(s, base);
  // Stage NC3-1 (Whispered Slander, docs/77 rule 9, reading 141): the next Dusk's dominance Renown is cut, after the Last
  // Battle's increase, never below 0.
  if ((kind === 'dominance' || kind === 'lastBattle') && p.renownCut > 0) {
    const cut = Math.min(p.renownCut, amount);
    amount -= cut;
    p.renownCut -= cut;
    emit(s, 'renownCut', { who, amount: cut, source });
    log(s, `${NAME[who]} gains ${cut} less Renown for ${source}${p.renownCutBy ? ` (${p.renownCutBy})` : ''}.`);
    if (amount <= 0) return;
  }
  p.renown += amount;
  p.renownLog.push({ round: s.round, amount, base, kind, source });
  emit(s, 'renown', { who, amount, total: p.renown, kind, source });
  log(s, `${NAME[who]}: +${amount} Renown (${source}), now ${p.renown}.`);
  if (p.renown >= RULES.win) endMatch(s, who, 'renown');
}
function endMatch(s, winner, how) {
  s.phase = 'gameOver';
  s.turn = null;
  s.reactWindow = null;
  s.winner = winner;
  s.result = { winner, how, round: s.round };
  emit(s, 'gameOver', { winner, how });
  log(s, winner ? `${NAME[winner]} wins (${how}).` : `The match is a draw (${how}).`);
}

// 1: out of creatures: neither player has a Character or Monster left in play, in hand or in their
// Draw Pile (or Discard Pile, which reshuffles into it). A Campaign reward in hand counts (stage U, reading g).
// Unknown (hidden) cards count.
const creatureCard = (c) => isCreature(c) || c.cardType === 'Hidden';
export const hasCreaturesLeft = (s, who) => {
  const p = s.players[who];
  return p.row.some(Boolean) || [...p.hand, ...p.drawPile, ...p.discard].some(creatureCard);
};
function checkOutOfCreatures(s) {
  if (PLAYERS.some((w) => hasCreaturesLeft(s, w))) return;
  const [a, b] = PLAYERS.map((w) => s.players[w]);
  let winner = a.renown > b.renown ? 'p1' : b.renown > a.renown ? 'p2' : null;
  if (!winner) winner = a.warlordDamage < b.warlordDamage ? 'p1' : b.warlordDamage < a.warlordDamage ? 'p2' : null;
  endMatch(s, winner, 'out of creatures');
}

// --- Turns and phases (5) ----------------------------------------------------------------------------------

// A turn action has finished: its triggers resolve, then the turn passes.
function finishTurn(s, who) {
  drainTriggers(s);
  offerNimble(s);
  endTurn(s, who, false);
}
function endTurn(s, who, passed) {
  if (s.phase === 'gameOver') return;
  drainTriggers(s);
  if (s.phase === 'gameOver') return;
  // (Stage NC3-1: a choice of space waiting, a push, a pull or Nimble's move, is made before the turn passes.)
  if (s.choices?.some((c) => c.type === 'pick')) { s.deferredEnd = { who, passed }; return; }
  marketTurn(s, who);
  s.turnCount += 1;
  s.passesInARow = passed ? s.passesInARow + 1 : 0;
  if (s.passesInARow >= 2) return dusk(s);
  s.turn = opponentOf(who);
  // Pending Strats resolve at the start of their owner's next turn.
  if (s.strats.some((x) => x.owner === s.turn)) resolveStrats(s, s.turn, 'turn');
}

function beginBattle(s) {
  s.phase = 'battle';
  s.turn = s.initiative;
  s.passesInARow = 0;
  emit(s, 'battlePhase', { round: s.round, initiative: s.initiative });
  log(s, `Round ${s.round} · Battle Phase. ${NAME[s.initiative]} has initiative.`);
}

// 5.1: Dawn, in the rulebook's order.
function dawn(s, round) { return withSrc({ name: 'Dawn', rule: true }, () => dawnBody(s, round)); }
function dawnBody(s, round) {
  s.round = round;
  s.phase = 'dawn';
  s.actionsThisRound = 0;
  for (const w of PLAYERS) s.players[w].acted = false;   // (5.2, stage PT1: no opening Pass)
  if (round > 1) s.initiative = opponentOf(s.initiative);
  emit(s, 'dawn', { round });
  log(s, `Round ${round} · Dawn.`);
  // 1. The Last Battle may begin.
  if (!s.lastBattle && (round >= RULES.lastBattleRound || PLAYERS.some((w) => s.players[w].renown >= RULES.lastBattleRenown))) beginLastBattle(s, round);
  for (const who of PLAYERS) {
    const p = s.players[who];
    refreshEnergy(p, round);                                               // 2–3
    for (const { card, space } of creaturesOf(s, who)) {                   // 4
      // (Stage N2: a Frozen creature stays Spent this once, then thaws.)
      if (card.frozen) { delete card.frozen; card.spent = true; emit(s, 'thaw', { who, space, uid: card.uid, by: 'dawn' }); log(s, `${card.name} stays Spent this Round, then thaws.`); }
      else card.spent = false;
    }
    gainGold(s, who, RULES.goldPerDawn, 'Dawn');                           // 5
    for (const { card, space } of creaturesOf(s, who)) {                   // 6
      const n = passiveOps(locationAt(s, space)).filter((o) => o.op === 'dawnHeal').reduce((k, o) => k + o.amount, 0);
      const blocked = healBlocked(s, who, space);
      if (n && !blocked) {
        const before = card.currentHealth;
        card.currentHealth = Math.min(card.health, card.currentHealth + n);
        syncFrenzy(s, who, space);
        // (Stage X2: a presentation event, so the Location's passive can be seen acting: no rule reads it.)
        const l = locationAt(s, space);
        if (card.currentHealth > before) emit(s, 'effect', { who: l.owner, name: l.name, kind: 'passive', op: 'heal', amount: card.currentHealth - before, targets: [{ who, space }], location: l.uid });
      }
      // 12.1 Regrow X (stage B1): at each Dawn, at the healing step, it heals X.
      const r = keywordAmount(card, 'regrow');
      if (r > 0 && card.currentHealth < card.health && blocked) emitHealBlocked(s, who, space, 'Regrow');
      else if (r > 0 && card.currentHealth < card.health) {
        const before = card.currentHealth;
        card.currentHealth = Math.min(card.health, card.currentHealth + r);
        syncFrenzy(s, who, space);
        emit(s, 'regrow', { who, space, uid: card.uid, amount: card.currentHealth - before, src: { name: card.name, ability: 'Regrow', uid: card.uid } });
        log(s, `${card.name} Regrows ${card.currentHealth - before}.`);
      }
      // Stage NC3-4 (Heartwood Seed, reading 188): "At Dawn: its holder gets +1 Attack and +1 Health for good", after Regrow.
      for (const g of heldOps(card).filter((o) => o.op === 'dawnGrow')) {
        card.attack += g.attack ?? 0;
        card.health += g.health ?? 0; card.currentHealth += g.health ?? 0;
        syncFrenzy(s, who, space);
        emit(s, 'heartwoodGrows', { who, space, uid: card.uid, name: card.name, item: card.held.name, attack: g.attack ?? 0, health: g.health ?? 0 });
        log(s, `${card.held.name}: ${card.name} gets +${g.attack ?? 0} Attack and +${g.health ?? 0} Health for good.`);
      }
      // Stage NC4 (Merchant's Ledger): "At Dawn: You gain 1 Gold", its holder's player, at the healing step.
      for (const g of heldOps(card).filter((o) => o.op === 'dawnGold')) {
        emit(s, 'ledgerGold', { who, space, uid: card.uid, item: card.held.name, amount: g.amount });
        gainGold(s, who, g.amount, card.held.name);
      }
    }
  }
  // 6 (stage N): On Dawn triggers resolve at the healing step, the player with initiative first, then left to right.
  for (const who of [s.initiative, opponentOf(s.initiative)]) for (const { card, space } of creaturesOf(s, who)) queueTrigger(s, who, space, card, 'dawn');
  drainTriggers(s);
  if (s.phase === 'gameOver') return;
  // (Stage NC3-3, The Watchtower: the player who dominated it at the last Dusk draws.)
  for (const l of s.locations) {
    const n = passiveOps(l).filter((o) => o.op === 'dominatedDraw').reduce((k, o) => k + o.amount, 0);
    if (!n || !l.dominatedBy) continue;
    emit(s, 'watchtowerDraw', { who: l.dominatedBy, uid: l.uid, name: l.name, amount: n });
    log(s, `${l.name}: ${NAME[l.dominatedBy]} dominated it at the last Dusk and draws ${n}.`);
    draw(s, l.dominatedBy, n, { name: l.name, kind: 'passive' });
  }
  for (const who of PLAYERS) {
    const p = s.players[who];
    for (const pile of ['hand', 'drawPile', 'discard']) {                  // 7
      // (Stage U, reading b: a Campaign reward keeps its Campaign's Level.)
      p[pile] = p[pile].map((c) => (isCreature(c) && !c.reward ? cardAtRound(c.id, round, c.uid) : c));
    }
    for (const c of p.hand) delete c.retained;
    draw(s, who, Math.max(0, RULES.handDraw - p.retainedNext));            // 8
    p.retainedNext = 0;
  }
  dawnAfterArrivals(s);
}
function dawnAfterArrivals(s) {
  const round = s.round;
  syncBonuses(s);
  if (round === 1) {
    s.phase = 'mulligan';
    log(s, 'Each player may mulligan once.');
  } else beginBattle(s);
}

// Draw n cards. An empty Draw Pile is refilled by shuffling in the Discard Pile; if both are empty, stop.
// (The cards drawn are reported for the presenter, with what drew them.)
function draw(s, who, n, by = {}) {
  const p = s.players[who];
  const drawn = [];
  try {
    for (let i = 0; i < n; i++) {
      if (!p.drawPile.length) {
        if (!p.discard.length) return;
        p.drawPile = shuffle(s, p.discard.map((c) => (isCreature(c) ? cardAtRound(c.id, s.round, c.uid) : c)));
        p.discard = [];
        emit(s, 'reshuffled', { who });
        log(s, `${NAME[who]} shuffled their Discard Pile into a new Draw Pile.`);
      }
      const c = p.drawPile.shift();
      p.hand.push(c);
      drawn.push(c.uid);
    }
  } finally {
    if (drawn.length) emit(s, 'drew', { who, uids: drawn, ...by });
  }
}

// 5.3: Dusk, in the rulebook's order.
function dusk(s) { return withSrc({ name: 'Dusk', rule: true }, () => duskBody(s)); }
function duskBody(s) {
  s.phase = 'dusk';
  s.turn = null;
  emit(s, 'dusk', { round: s.round });
  log(s, `Round ${s.round} · Dusk.`);
  if (!resolveStrats(s, null, 'dusk')) return;   // 1 (a React window pauses Dusk)
  duskAfterStrats(s);
}
function duskAfterStrats(s) { return withSrc({ name: 'Dusk', rule: true }, () => duskAfterStratsBody(s)); }
function duskAfterStratsBody(s) {
  if (s.phase === 'gameOver') return;
  // 1b (stage N): On Dusk triggers and Location Dusk passives (The Drowned Reach), before dominance.
  duskEffects(s);
  if (s.phase === 'gameOver') return;
  // 2. Dominance.
  const dominated = { p1: 0, p2: 0 };
  for (const l of [...s.locations]) {
    const d = dominantOf(s, l);
    // (Stage NC3-3, The Watchtower, reading 173: who dominated it this Dusk, unless it was placed this Round.)
    if (passiveOps(l).some((o) => o.op === 'dominatedDraw')) l.dominatedBy = d && l.placedRound !== s.round ? d : null;
    if (!d) continue;
    dominated[d] += 1;
    emit(s, 'dominance', { who: d, uid: l.uid });
    gainRenown(s, d, dominanceRenown(l.width) + (s.variant?.dominanceDelta ?? 0), 'dominance', `dominating ${l.name}`);
    if (s.phase === 'gameOver') return;
  }
  if (s.lastBattle) {
    const d = lastBattleDominant(s);
    emit(s, 'lastBattleDominance', { who: d });
    if (d) {
      dominated[d] += 1;
      gainRenown(s, d, RULES.perLastBattleDominance, 'lastBattle', 'dominating the Last Battle');
      if (s.phase === 'gameOver') return;
    }
  }
  // 2b (stage B1): Conquest triggers, after dominance is scored: the creatures of each player who dominated the Location
  // they stand in (the Last Battle counts as one), the player with initiative first, then left to right.
  queueConquests(s);
  // 3. Quest progress from dominance.
  for (const who of PLAYERS) if (dominated[who]) progressQuests(s, who, 'dominate', dominated[who]);
  drainTriggers(s);
  if (s.phase === 'gameOver') return;
  // 3b (stage NC3-4): Territorial, then Victors' Feast, after dominance (rules 6 and 9 of docs/87).
  territorial(s);
  feastDraws(s, dominated);
  if (s.phase === 'gameOver') return;
  duskAfterArrivals(s);
}
// Stage NC3-4 (the Tor Giant, rule 6 of docs/87, reading 182): at Dusk, after dominance, a Tor Giant with no other creature
// of its player in its Location (tokens count) grows for good. In the Wilds it has no Location, so it doesn't grow. The
// player with initiative first, then left to right.
function territorial(s) {
  for (const who of [s.initiative, opponentOf(s.initiative)]) {
    for (const { card, space } of creaturesOf(s, who)) {
      const t = card.territorial;
      if (!t || card.currentHealth <= 0) continue;
      const key = locationKey(s, space);
      if (key === 'wilds') continue;
      if (creaturesOf(s, who).some((o) => o.card.uid !== card.uid && locationKey(s, o.space) === key)) continue;
      const a = t.attack ?? 0;
      const h = t.health ?? 0;
      card.attack += a;
      card.health += h; card.currentHealth += h;
      syncFrenzy(s, who, space);
      emit(s, 'territorial', { who, space, uid: card.uid, name: card.name, attack: a, health: h });
      log(s, `${card.name} holds its ground alone: ${a ? `+${a} Attack and ` : ''}+${h} Health for good.`);
    }
  }
}
// Stage NC3-4 (Victors' Feast, rule 9 of docs/87, reading 185): the draws waiting for this Dusk, 1 for each Location (or
// the Last Battle) the player dominated; the cards drawn stay in hand through this Dusk's discard (not Retained).
function feastDraws(s, dominated) {
  for (const who of [s.initiative, opponentOf(s.initiative)]) {
    const p = s.players[who];
    const list = p.feasts ?? [];
    delete p.feasts;
    for (const f of list) {
      const n = f.amount * (dominated[who] ?? 0);
      emit(s, 'feast', { who, name: f.name, locations: dominated[who] ?? 0, amount: n });
      log(s, `${f.name}: ${NAME[who]} dominated ${dominated[who] ?? 0} and draws ${n}.`);
      if (!n) continue;
      const before = new Set(p.hand.map((c) => c.uid));
      draw(s, who, n, { name: f.name, kind: 'event' });
      for (const c of p.hand) if (!before.has(c.uid)) c.feastKeep = true;
    }
  }
}
function queueConquests(s) {
  const rule = (who, space) => {
    if (s.lastBattle) return lastBattleDominant(s) === who;
    const l = locationAt(s, space);
    return !!l && dominantOf(s, l) === who;
  };
  for (const who of [s.initiative, opponentOf(s.initiative)]) {
    for (const { card, space } of creaturesOf(s, who)) if (triggersOfCard(card).some((t) => t.on === 'conquest') && rule(who, space)) queueTrigger(s, who, space, card, 'conquest');
  }
}
// Stage N: what happens at Dusk before dominance, in a fixed order: the player with initiative first, then the other;
// each player's in lane order, left to right (a creature by the lane it stands in, a Location by its first lane). Each
// resolves fully, with what it causes, before the next. A Location's passive is its owner's.
export function duskOrder(s) {
  const out = [];
  for (const who of [s.initiative, opponentOf(s.initiative)]) {
    const mine = [
      ...creaturesOf(s, who).filter(({ card }) => triggersOfCard(card).some((t) => t.on === 'dusk' && !(t.prime && !card.primeSummon))).map(({ card, space }) => ({ kind: 'creature', who, lane: space, uid: card.uid })),
      ...s.locations.filter((l) => l.owner === who && passiveOps(l).some((o) => o.op === 'duskDamage')).map((l) => ({ kind: 'location', who, lane: l.start, uid: l.uid })),
    ].sort((a, b) => a.lane - b.lane || (a.kind === 'creature' ? -1 : 1));
    out.push(...mine);
  }
  return out;
}
function duskEffects(s) {
  for (const x of duskOrder(s)) {
    if (s.phase === 'gameOver') return;
    if (x.kind === 'creature') {
      const card = s.players[x.who].row[x.lane];
      if (card?.uid !== x.uid) continue;
      queueTrigger(s, x.who, x.lane, card, 'dusk');
      drainTriggers(s);
      continue;
    }
    const l = s.locations.find((y) => y.uid === x.uid);
    if (!l) continue;
    // 9 (stage N): "At Dusk, each creature here takes N damage", both sides; a Legendary's own Location spares it.
    const n = passiveOps(l).filter((o) => o.op === 'duskDamage').reduce((k, o) => k + o.amount, 0);
    const hits = PLAYERS.flatMap((side) => lanesOf(l).map((lane) => ({ who: side, space: lane, card: s.players[side].row[lane] })))
      .filter((t) => t.card && t.card.uid !== l.legendaryUid).map((t) => ({ who: t.who, space: t.space, dealt: damageCard(s, t.who, t.space, n) }));
    emit(s, 'effect', { who: l.owner, name: l.name, kind: 'passive', op: 'damage', amount: n, targets: hits, location: l.uid });
    log(s, `${l.name}: each creature there takes ${n} damage.`);
    for (const t of hits) if (t.dealt > 0 && s.players[t.who].row[t.space]?.currentHealth <= 0) defeat(s, t.who, t.space, l.owner);
    drainTriggers(s);
  }
}
function duskAfterArrivals(s) {
  // 4. Location durations count down; expired Locations go to their owners' Discard Piles. A Legendary's own
  // Location has no countdown (7.2).
  for (const l of [...s.locations]) {
    if (l.roundsLeft == null) continue;
    l.roundsLeft -= 1;
    // (Stage X2: a presentation event, so the countdown can be seen: no rule reads it.)
    if (l.roundsLeft > 0) { emit(s, 'locationTick', { uid: l.uid, name: l.name, roundsLeft: l.roundsLeft }); continue; }
    s.locations = s.locations.filter((x) => x !== l);
    s.players[l.owner].discard.push(l.card);
    emit(s, 'locationRemoved', { uid: l.uid, name: l.name });
    log(s, `${l.name} expires: its lanes are the Wilds again.`);
  }
  syncBonuses(s);
  // 5. "Until Dusk" effects end.
  for (const { card } of allCreatures(s)) {
    card.attack -= card.tempAttack;
    card.tempAttack = 0;
    if (card.tempHealth) {
      card.health -= card.tempHealth;
      card.currentHealth = Math.max(1, Math.min(card.currentHealth, card.health));
      card.tempHealth = 0;
    }
    delete card.tempKw;
    // (Stage NC3-2: Dispel's "until the next Dusk".)
    if (card.silenced?.until === 'dusk') unsilence(card);
    // (Stage B3: a guard lost or gained until Dusk.)
    delete card.guardless;
    delete card.tempGuard;
    // (Stage NC4, Orra: "until the next Dusk" ends at the Dusk it names.)
    if (card.nextDuskGuard && card.nextDuskGuard.untilRound <= s.round) delete card.nextDuskGuard;
  }
  // (Stage NC3-1: Raise the Banners lasts this Dusk; a Renown cut not used this Dusk is lost.)
  for (const who of PLAYERS) { delete s.players[who].banners; delete s.players[who].renownCut; delete s.players[who].renownCutBy; }
  // (Stage NC3-2: Close Ranks' shut Warlord ends at its Dusk; tokens "removed at Dusk" (Militia) leave the match, after
  // dominance is scored.)
  for (const who of PLAYERS) {
    const p = s.players[who];
    if (p.warlordShut) { p.warlordShut = p.warlordShut.filter((x) => x.untilRound > s.round); if (!p.warlordShut.length) delete p.warlordShut; }
    for (const { card, space } of creaturesOf(s, who)) if (card.duskRemove) removeToken(s, who, space, 'dusk');
  }
  syncBonuses(s);
  // (Stage NC3-3 fix: a Health minus held back by the floor of 1 (Stormbreak Crags on a 1-Health creature) is given back
  // as the "until Dusk" Health ends; a creature is never left above its Health by that.)
  for (const { card } of allCreatures(s)) card.currentHealth = Math.min(card.currentHealth, card.health);
  // 6. Each player discards their hand, except Retained cards.
  for (const who of PLAYERS) {
    const p = s.players[who];
    // (Stage NC3-3, reading 172: a look at the enemy's hand ends at Dusk at the latest.)
    if (p.peek) { delete p.peek; emit(s, 'handUnseen', { who }); }
    // (Stage U, reading d: a Campaign reward stays, and never reduces the next draw.)
    const kept = p.hand.filter((c) => c.retained || c.reward || c.feastKeep);
    p.discard.push(...p.hand.filter((c) => !c.retained && !c.reward && !c.feastKeep));
    p.hand = kept;
    // Stage P: a Patient card doesn't reduce the next draw. (Stage NC3-4: nor does a card the Feast drew, unless Retained.)
    p.retainedNext = kept.filter((c) => c.retained && !c.reward && !hasKeyword(c, 'patient')).length;
    for (const c of kept) delete c.feastKeep;
  }
  checkOutOfCreatures(s);
  if (s.phase === 'gameOver') return;
  dawn(s, s.round + 1);
}

// 11: the Last Battle begins: every placed Location is removed; it covers all 8 lanes until the end. A Legendary's own
// Location is removed too (it leaves the match); the Legendary stays 2 lanes wide.
function beginLastBattle(s, round) {
  const reason = round >= RULES.lastBattleRound ? `Round ${RULES.lastBattleRound}` : `${RULES.lastBattleRenown}+ Renown`;
  for (const l of s.locations) if (!l.legendaryUid) s.players[l.owner].discard.push(l.card);
  s.locations = [];
  s.lastBattle = { startedRound: round, reason };
  syncBonuses(s);
  emit(s, 'lastBattle', { round, reason });
  log(s, `The Last Battle begins (${reason}).`);
}

// 8.3: a Favour condition: { cardType }, { class }, { race }, { kind }, { realm } or { series }.
export function meetsCondition(card, cond) {
  if (cond.cardType && card.cardType !== cond.cardType) return false;
  // (Stage NC3-1: a group may be one of several, Bright Omens' "a Bard or Seer".)
  if (cond.class && ![cond.class].flat().includes(card.traits?.class)) return false;
  if (cond.race && card.traits?.race !== cond.race) return false;
  if (cond.kind && card.traits?.kind !== cond.kind) return false;
  // (Stage U: a Realm, which Characters and Monsters share.)
  if (cond.realm && card.traits?.realm !== cond.realm) return false;
  if (cond.series && card.series !== cond.series) return false;
  return true;
}

// Stage WY1 (docs/96 part 2): where an event comes from. While an effect, an attack, a keyword or the Dawn and Dusk steps
// run, SRC names their source ({ name, ability }: the card, Location or Item, and the ability or keyword; or a phase of
// the Round), and every event emitted then carries it as `src` unless it names its own. It's never stored in the state
// and no rule reads it: the interface shows it (labels, the This Round list) and src/engine/sources.js reads it.
let SRC = null;
function withSrc(src, fn) {
  const prev = SRC;
  SRC = src;
  try { return fn(); } finally { SRC = prev; }
}
const ABILITY_WORDS = { summon: 'On Summon', defeat: 'On Defeat', retain: 'On Retain', rally: 'Rally', attack: 'On Attack', defend: 'when attacked', dawn: 'On Dawn', dusk: 'On Dusk', triumph: 'Triumph', wounded: 'On Wounded', conquest: 'Conquest', action: 'each time you play an Action' };
const KIND_WORDS = { adapt: 'Adapt', react: 'React', strat: 'Strat', event: 'Event', release: 'Event', item: 'Item', passive: 'Location', location: 'Location', order: 'Campaign Order' };
function effectSrc(ctx) {
  const ability = ctx.kind === 'trigger' ? ABILITY_WORDS[ctx.point] ?? null : KIND_WORDS[ctx.kind] ?? null;
  return { name: ctx.name, ...(ability ? { ability } : {}), ...(ctx.src?.uid ? { uid: ctx.src.uid } : {}) };
}
function emit(s, type, data = {}) {
  const e = { type, ...data };
  if (!e.src && SRC) e.src = SRC;
  s.events.push(e);
  return e;
}
function log(s, line) { s.log.push(line); }

export { energyLeft, levelFor };
