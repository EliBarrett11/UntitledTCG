// Card wording, built from structured effects by fixed templates (never hand-typed in code).
// tools/buildcards.mjs uses these to generate src/data/cards.js; tests/wording.test.js checks the result
// against the approved text in docs/cards.json, word for word. Pure: no DOM.
//
// The templates:
//   - a keyword line: its name, then X if it has one ("Ambush", "Armour 1", "Riposte 2");
//   - a trigger line: the trigger in bold, a colon, then one sentence ("**On Summon:** 1 damage to an enemy creature.");
//     a Prime trigger starts "Prime:" ("**Prime: On Summon:** Draw 2 cards.");
//   - an effect: one sentence per op, starting with a capital and ending with a full stop;
//   - "creature" means a Character or Monster; temporary changes say "until Dusk".
import { KEYWORDS, TRIGGERS, PRIME_PREFIX, EXERTED_PREFIX } from './abilities.js';

// Who an op acts on, by its `to` and (for the chosen card) the card's target spec.
const CHOSEN = {
  enemy: 'an enemy creature',
  own: 'one of your creatures',
  ownNoHeld: 'one of your creatures',
  enemyLocation: 'each enemy creature in a Location',
  ownLocation: 'each of your creatures in a Location',
  // Stage N.
  attacker: 'the attacker',
  attacked: 'your creature being attacked',
  ownSpent: 'one of your Spent creatures',
  ownSpentLocation: 'each of your Spent creatures in a Location',
  enemyUpTo4: 'an enemy creature of Level 4 or less',
  otherEnemy: 'another enemy creature',
  enemyOrWarlord: 'an enemy creature or the enemy Warlord',
  // Stage B1.
  acrossEnemy: 'an enemy creature across from it',
  otherEnemyThere: "another enemy creature in its target's Location",
  // Stage B2 (Eruption).
  anyLocation: 'each creature in a Location',
  // Stage B3.
  ownReleasedCreature: 'a creature card from your Released Pile',
  ownReleasedCharacter: 'a Character card from your Released Pile',
  enemyUpTo3: 'an enemy creature of Level 3 or less',
  enemyUpTo5: 'an enemy creature of Level 5 or less',
  // Stage BP1b (Glass Veil's Strat).
  enemyUpTo6: 'an enemy creature of Level 6 or less',
  // Stage NC3-2 (docs/80).
  pendingSpell: 'the Adapt or Strat being played',
  ownInAttackerLocation: "one of your creatures in the attacker's Location",
  placedLocation: "a placed Location (not a Legendary's)",
  countdownLocation: 'a placed Location',
  // Stage NC3-3 (docs/84).
  enemyFrozen: 'an enemy creature that is Frozen',
  enemyFrozenLocation: 'each Frozen enemy creature in a Location',
  attackedWithRoom: 'your creature being attacked',
  enemyHolding: 'an enemy creature holding an Item',
  // Stage NC3-4 (docs/87, Last Rites: not a token).
  ownNoToken: 'a creature of yours',
};
// (Stage N: the chosen card named again in the same effect is "it", or "them" for a Location's creatures.)
const AREA_SPECS = new Set(['enemyLocation', 'ownLocation', 'ownSpentLocation', 'anyLocation', 'enemyFrozenLocation']);
const OWN_SPECS = new Set(['own', 'ownNoToken', 'ownNoHeld', 'attacked', 'attackedWithRoom', 'ownSpent', 'ownSpentLocation', 'ownLocation']);
// The words for a chosen target (for a card face's "Target" line).
export const chosenTargetWords = (spec) => CHOSEN[spec] ?? null;
const TO = {
  self: 'it',
  eachEnemy: 'each enemy creature',
  eachOwn: 'each of your creatures',
  eachEnemyHere: 'each enemy creature in its Location',
  eachOwnHere: 'each of your creatures in its Location',
  acrossEnemy: 'the enemy across from it',
  attacker: 'the attacker',
  attacked: 'your creature being attacked',
  eachOwnOther: 'each of your other creatures',
  eachOtherEnemyThere: 'each other enemy creature in its Location',
  // Stage B1 (Blood Pact's Strat: the chosen creature's Location).
  eachOwnThere: 'each of your creatures in its Location',
  // Stage B2: Vix's On Wounded; Eruption's Favour (the chosen Location).
  eachEnemyAcross: 'each enemy creature across from it',
  eachEnemyThere: 'each enemy creature in a Location',
  // Stage B3: Oriel's Rally, Aveline's On Dawn, Quill's Prime and Volley's React.
  rallied: 'that creature',
  eachBeside: 'each creature beside it',
  besideChosen: 'each enemy creature beside it',
  // Stage NC3-1 (Shoulder Charge's Adapt: chosen as it resolves).
  pickOwn: 'one of your creatures',
  // Stage NC3-3 (Shatter's Strat: the enemy creatures in the chosen Location it didn't defeat).
  otherEnemyInArea: 'each other enemy creature there',
  // Stage NC4 (docs/90): Pip's, Orra's and the Gloamsprite's.
  ownHolding: 'a creature of yours holding an Item',
  eachOwnHolding: 'each creature of yours holding an Item',
  otherOwnHere: 'another creature of yours in its Location',
  eachOwnOtherHere: 'each other creature of yours in its Location',
  attackTarget: 'the target',
};
// A group's name in the plural ("Fighters", "Orcs"), for "each of your other Fighters".
const groupName = (filter) => Object.values(filter ?? {})[0] ?? null;
const plurals = (word) => (['Tideborn'].includes(word) ? word : `${word}${/s$/.test(word) ? '' : 's'}`);
// ctx: { named: the chosen target was named earlier in this effect, point: the trigger's point }
const who = (o, spec, ctx = {}) => {
  const to = o.to ?? 'chosen';
  if (to === 'chosen') {
    if (!CHOSEN[spec]) throw new Error(`No wording for a chosen target "${spec}"`);
    // (Stage NC3-1: after a push, the creatures pushed may have left the Location: "each of them".)
    if (ctx.named) return AREA_SPECS.has(spec) ? (ctx.moved ? 'each of them' : 'them') : 'it';
    return CHOSEN[spec];
  }
  if (!TO[to]) throw new Error(`No wording for target "${to}"`);
  if (to === 'eachOwnOther' && o.filter) return `each of your other ${plurals(groupName(o.filter))}`;
  if (to === 'eachOwn' && o.filter) return `each of your ${plurals(groupName(o.filter))}`;
  // (On Attack: the other enemies in its target's Location.)
  if (to === 'eachOtherEnemyThere' && ctx.point === 'attack') return "each other enemy creature in its target's Location";
  return TO[to];
};
// Stage NC3-2: the tokens' names (docs/80), and counts in words ("Create two 1/1 Militia").
const TOKEN_NAMES = { sapling: 'Sapling', militia: 'Militia', thrall: 'Thrall', cinderwasp: 'Cinderwasp' };
// Stage NC3-4 (docs/87): a token's keywords, named after it ("a 1/1 Cinderwasp with Venom"); tests/nc3-4.test.js checks
// them against the token data.
export const TOKEN_KEYWORDS = { cinderwasp: ['venom'] };
// Stage NC3-4 (Grave Pact, Updraft, Viper's Kiss): who "gets" a grant.
const GRANT_WHO = { attacked: 'the creature being attacked', own: 'a creature of yours', ownNoToken: 'a creature of yours', ownLocation: 'each creature of yours in a Location', enemy: 'an enemy creature', attacker: 'the attacker' };
const GRANT_TO = { eachOwn: 'each creature of yours', self: 'it', eachEnemy: 'each enemy creature', attacker: 'the attacker', ownHolding: TO.ownHolding, eachOwnHolding: TO.eachOwnHolding, otherOwnHere: TO.otherOwnHere, eachOwnOtherHere: TO.eachOwnOtherHere };
// Stage NC4: how long a grant lasts.
const UNTIL = { dusk: 'until Dusk', nextDusk: 'until the next Dusk', good: 'for good' };
// "Undying, +1 Attack and +1 Health": a list with "and" before the last.
const andList = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const NUMBER_WORDS = { 2: 'two', 3: 'three', 4: 'four' };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const sentence = (s) => `${s.charAt(0).toUpperCase()}${s.slice(1)}.`;
// A signed amount ("+2", "−2"), with a true minus sign.
const signed = (n) => (n < 0 ? `\u2212${-n}` : `+${n}`);
const WHEN = {
  targetSpent: 'if its target is Spent',
  targetWarlord: 'if it attacks the enemy Warlord',
  // Stage NC3-1 (Sarrow).
  targetAlone: 'if its target has no creature beside it',
  // Stage NC3-3 (the Deadeye).
  targetFrozen: 'if its target is Frozen',
};

// One op as a clause (no capital, no full stop).
export function opClause(o, spec = 'none', ctx = {}) {
  const n = o.amount;
  const w = () => who(o, spec, ctx);
  switch (o.op) {
    case 'damage': return `${n} damage to ${w()}`;
    case 'heal': return `heal ${n} to ${w()}`;
    case 'draw': return `draw ${plural(n, 'card')}`;
    case 'gold': return `gain ${n} Gold`;
    case 'renown': return `gain ${n} Renown`;
    case 'energy': return `gain ${n} Energy this Round`;
    case 'attack': return `${signed(n)} Attack to ${w()}`;
    // (Stage NC3-3: "+1 Health to it for good", Tamber's Sentry, where docs/84 says so.)
    case 'health': return `${signed(n)} Health to ${w()}${o.forGood ? ' for good' : ''}`;
    // Stage NC3-3 (Tamber): "+1 Attack and +1 Health to it for good"; to others, "… for good to each of your creatures …".
    case 'stats': return (o.to ?? 'chosen') === 'self' ? `${signed(o.attack)} Attack and ${signed(o.health)} Health to it for good` : `${signed(o.attack)} Attack and ${signed(o.health)} Health for good to ${w()}`;
    case 'tempAttack': return `${signed(n)} Attack until Dusk to ${w()}`;
    case 'tempHealth': return `${signed(n)} Health until Dusk to ${w()}`;
    case 'activate': return `make ${w()} Active`;
    case 'spend': return `make ${w()} Spent`;
    case 'returnHand': {
      const mine = (o.to ?? 'chosen') === 'chosen' ? OWN_SPECS.has(spec) : o.to === 'attacked';
      return `return ${w()} to ${mine ? 'your' : "its owner's"} hand`;
    }
    case 'reduce': return `the attack deals ${n} less damage`;
    // Stage N.
    case 'tempKeyword': return `${keywordLine(o.keyword, n)} until Dusk to ${w()}`;
    case 'fullHeal': return `fully heal ${w()}`;
    // Stage B1: a lasting keyword ("Regrow 1 for good to it"); Frozen (The Long Winter).
    case 'keyword': return `${keywordLine(o.keyword, n)} for good to ${w()}`;
    case 'freeze': return `make ${w()} Frozen`;
    // Stage B2 (Smoke and Mirrors).
    case 'veil': return `make ${w()} Veiled`;
    // Stage B3.
    case 'foresee': return `Foresee ${n}`;
    case 'recall': return `return ${w()} to your hand`;
    case 'stripGuard': return `${w()} loses Shield and Ward until Dusk`;
    case 'noDamage': return `${w()} takes no damage from this attack`;
    case 'tempGuard': return `a ${o.guard} until Dusk to ${w()}`;
    case 'cancel': return 'the attack does nothing';
    case 'attackBonus': {
      if (!WHEN[o.when]) throw new Error(`No wording for an attack bonus "${o.when}"`);
      return `${WHEN[o.when]}, it deals +${n} damage`;
    }
    // Stage NC3-1 (docs/77): moving, pushing, pulling, Hone, and the dominance effects.
    case 'move': return o.where === 'beside' ? `${w()} moves to an empty space beside it` : `move ${w()} to any empty space on your side`;
    case 'moveOwn': return `move up to ${o.count} of your creatures to empty spaces on your side`;
    case 'push': return `push ${w()} 1 lane`;
    case 'pull': return (o.count ?? 1) > 1 ? `pull up to ${o.count} enemy creatures to empty spaces across from it` : 'pull an enemy creature to an empty space across from it';
    case 'hone': return `Hone ${n}${(o.count ?? 1) > 1 ? ` to up to ${o.count} cards` : o.hand ? ' to a card' : ''}${o.hand ? ' in your hand' : ''}`;
    case 'nextPrime': return 'the next creature you summon this Round counts as summoned at its Prime';
    case 'renownCut': return `at the next Dusk, the enemy gains ${n} less Renown from dominance`;
    case 'mightDouble': return `this Dusk, your creatures' Might counts double in a Location${o.ties ? ', and ties there go to you' : ''}`;
    case 'tempStats': return `${signed(o.attack)} Attack and ${signed(o.health)} Health until Dusk to ${w()}`;
    // Stage NC3-2 (docs/80): tokens, answers to spells, Close Ranks, Locations changed and removed, Exhaust recovered.
    case 'createToken': {
      const name = TOKEN_NAMES[o.token];
      if (!name) throw new Error(`No wording for a token "${o.token}"`);
      const count = o.count ?? 1;
      const where = o.where === 'beside' ? (o.each ? 'in each empty space beside it' : 'in an empty space beside it') : `in ${count > 1 ? 'empty spaces' : 'an empty space'} on your side`;
      // (Stage NC3-3, Muster: beside your creature being attacked; "…; it's removed at Dusk" joined, or ". They stay.")
      const at = o.where === 'besideChosen' ? `beside ${who({ to: 'chosen' }, spec, {})}` : where;
      const gone = o.dusk ? (o.joined ? `; ${count > 1 ? "they're" : "it's"} removed at Dusk` : `. ${count > 1 ? "They're" : "It's"} removed at Dusk`) : o.stay ? `. ${count > 1 ? 'They stay' : 'It stays'}` : '';
      const kw = (TOKEN_KEYWORDS[o.token] ?? []).map((k) => keywordLine(k));
      return `create ${o.each || count === 1 ? 'a' : NUMBER_WORDS[count]} 1/1 ${name}${kw.length ? ` with ${andList(kw)}` : ''} ${at}${gone}`;
    }
    case 'cancelStrat': return 'an enemy Strat waiting to resolve does nothing';
    case 'cancelSpell': return `${CHOSEN.pendingSpell} does nothing`;
    // (Stage NC4: "until Dusk" (thisDusk) reads as the Gloamsprite's and Hexfire's; it ends at this Round's Dusk, as Dispel's.)
    case 'silence': {
      const when = o.until === 'ever' ? 'for good' : o.until === 'thisDusk' ? 'until Dusk' : 'until the next Dusk';
      return o.beside ? `${w()} and each enemy creature beside it lose their abilities ${when}` : `${w()} loses its abilities ${when}`;
    }
    case 'redirect': return `the attack on your Warlord hits ${w()} instead`;
    case 'shutWarlord': return o.area ? "until Dusk, enemy creatures in a Location can't attack your Warlord" : "until the next Dusk, enemy creatures can't attack your Warlord";
    case 'removeLocation': return `remove ${w()}`;
    case 'extendLocation': return `${w()} lasts ${plural(n, 'more Round')}`;
    case 'recoverExhaust': return `recover ${n} Exhausted ${n === 1 ? 'point' : 'points'}`;
    // Stage NC3-3 (docs/84): Shatter, Light Fingers and Intercepted Letter.
    case 'freezeAfter': return `${w()} becomes Frozen after this attack`;
    case 'destroy': return `defeat ${w()}`;
    case 'takeItem': return 'take an Item an enemy creature holds; one of your creatures now holds it';
    case 'seeHand': return "look at the enemy's hand";
    // Stage NC3-4 (docs/87): keywords and stats given together; the enemy Releasing a card; a trigger gained; the Feast.
    case 'grant': {
      const to = o.to ?? 'chosen';
      const subject = to === 'chosen' ? (ctx.named ? 'it' : GRANT_WHO[spec]) : GRANT_TO[to];
      if (!subject) throw new Error(`No wording for a grant to "${to === 'chosen' ? spec : to}"`);
      // (Stage NC4: a guard first, "Shield, +1 Attack and +2 Health"; Orra's "Shield until the next Dusk and +1 Health for good".)
      const parts = [...(o.guard ? [o.guard] : []), ...Object.entries(o.keywords ?? {}).map(([k, v]) => keywordLine(k, v)), ...(o.attack ? [`${signed(o.attack)} Attack`] : []), ...(o.health ? [`${signed(o.health)} Health`] : [])];
      if (!UNTIL[o.until]) throw new Error(`No wording for a grant until "${o.until}"`);
      return `${subject} gets ${andList(parts)} ${UNTIL[o.until]}${o.healthGood ? ` and ${signed(o.healthGood)} Health for good` : ''}`;
    }
    case 'enemyRelease': return o.youChoose ? 'the enemy Releases a card from their hand; you see their hand and choose it' : 'the enemy Releases a card from their hand, of their choice';
    case 'gainTrigger': return `${w()} gains "${triggerLine(o.trigger).replace(/\.$/, '')}" for good`;
    case 'feastDraw': return `at the next Dusk, after dominance, draw ${plural(n, 'card')} for each Location you dominate`;
    // Stage NC4 (docs/90): Gold lost, attacks made Arcane, an Item's discount, Spent creatures made Active, Landslide.
    case 'goldLoss': return `the enemy loses ${n} Gold`;
    case 'arcaneKind': return 'its attacks are Arcane';
    case 'nextItemDiscount': return `the next Item you buy this Round costs ${n} less Gold`;
    case 'readySpent': return `make up to ${o.count} of your Spent creatures Active${o.attack ? `. Each gets ${signed(o.attack)} Attack until Dusk` : ''}`;
    case 'landslide': return `${o.enemy} damage to each enemy creature in a Location${o.own ? `, and ${o.own} damage to each of your creatures there` : '; your creatures there take none'}`;
    default: throw new Error(`No wording for op "${o.op}"`);
  }
}

// An effect: one sentence per op. (point: the trigger it belongs to, if any.)
export function effectText(ops, spec = 'none', point = null) {
  let named = false;
  let moved = false;
  const out = [];
  for (const o of ops) {
    // (Stage NC3-4, Skreel: "Draw 1 card, and it gets +1 Attack for good": an op joined to the sentence before.)
    if (o.and && out.length) {
      // (Stage NC4: "…, and you gain 1 Gold", "…, and you Foresee 1"; and (and: 'verb') the same subject's next verb: "loses
      // its abilities until Dusk and gets −2 Attack for good", "gets Veiled until Dusk and moves to an empty space beside it".)
      const c = opClause(o, spec, { named: true, point, moved });
      if (o.and === 'verb') { out[out.length - 1] = `${out[out.length - 1].replace(/\.$/, '')} and ${c.replace(/^it /, '')}.`; continue; }
      const x = o.op === 'attack' && o.to === 'self' ? `it gets ${signed(o.amount)} Attack for good` : o.op === 'gold' ? `you ${c}` : o.op === 'foresee' ? `you ${c}` : opClause(o, spec, { named, point, moved });
      out[out.length - 1] = `${out[out.length - 1].replace(/\.$/, '')}, and ${x}.`;
      continue;
    }
    // (Stage NC4, Scrying Pool: "Foresee 3, then draw 1 card.")
    if (o.then && out.length) { out[out.length - 1] = `${out[out.length - 1].replace(/\.$/, '')}, then ${opClause(o, spec, { named, point, moved })}.`; continue; }
    const line = sentence(opClause(o, spec, { named, point, moved }));
    if ((o.to ?? 'chosen') === 'chosen' && !['draw', 'gold', 'energy', 'reduce', 'cancel', 'attackBonus', 'foresee', 'noDamage', 'hone', 'nextPrime', 'renownCut', 'moveOwn', 'pull', 'mightDouble', 'createToken', 'cancelStrat', 'cancelSpell', 'shutWarlord', 'recoverExhaust', 'takeItem', 'seeHand', 'enemyRelease', 'feastDraw', 'goldLoss', 'nextItemDiscount', 'readySpent', 'landslide'].includes(o.op)) named = true;
    if (o.op === 'push' || o.op === 'move') moved = true;
    out.push(line);
  }
  return out.join(' ');
}

export function keywordLine(key, amount) {
  const k = KEYWORDS[key];
  if (!k) throw new Error(`Keyword "${key}" isn't approved`);
  return k.hasAmount ? `${k.name} ${amount}` : k.name;
}
// A trigger's bold name: "On Summon", "Rally (Fighter)", "On Summon, choose one".
function triggerName(trigger) {
  const t = TRIGGERS[trigger.on];
  if (!t) throw new Error(`Trigger "${trigger.on}" isn't approved`);
  if (trigger.on === 'rally') {
    if (!groupName(trigger.group)) throw new Error('A Rally trigger names its group');
    return `${t.name} (${groupName(trigger.group)})`;
  }
  return trigger.choose ? `${t.name}, choose one` : t.name;
}
// "+2 Attack until Dusk to one of your creatures; or draw 1 card."
const chooseText = (modes, point) => sentence(modes.map((m) => m.ops.map((o) => opClause(o, m.target, { point })).join(' and ')).join('; or '));
export function triggerLine(trigger, prime = false) {
  // "Prime:" before the trigger's name when it works only if summoned at the Prime Level; (stage B1) "Exerted:" when it
  // works only if Exert was spent to play the card.
  const body = trigger.choose ? chooseText(trigger.choose, trigger.on) : effectText(trigger.ops, trigger.target, trigger.on);
  return `**${trigger.prime || prime ? `${PRIME_PREFIX}: ` : ''}${trigger.exerted ? `${EXERTED_PREFIX}: ` : ''}${triggerName(trigger)}:** ${body}`;
}
// Stage B1: an Action mode's effect, with its "Exerted:" alternative ("Draw 2 cards. **Exerted:** Draw 3 cards instead.").
export function modeText(mode) {
  const base = effectText(mode.ops, mode.target);
  if (!mode.exerted) return base;
  return `${base} **${EXERTED_PREFIX}:** ${effectText(mode.exerted.ops, mode.target).replace(/\.$/, '')} instead.`;
}
// Stage B1: the "Prime:" abilities that aren't keywords or triggers, as lines.
function primeExtras(prime, trigger, standing = {}) {
  const out = [];
  if (prime?.drainWarlord) out.push(`**${PRIME_PREFIX}:** Drain also heals your Warlord.`);
  if (prime?.inspireHealth) out.push(standing?.inspireHealth ? `**${PRIME_PREFIX}:** ${signed(prime.inspireHealth)} Health instead.` : `**${PRIME_PREFIX}:** The creatures beside it also have ${signed(prime.inspireHealth)} Health.`);
  // (Stage BP1b, Hester: Drain turns into Renown.)
  if (prime?.drainRenown) out.push(`**${PRIME_PREFIX}:** Each time Drain heals it, you gain that much Renown.`);
  // Stage B2 (Grizzik): its On Summon deals N damage instead.
  if (prime?.summonDamage) {
    if (!trigger?.ops?.some((x) => x.op === 'damage')) throw new Error('"Prime: the On Summon deals N damage instead" needs an On Summon that deals damage');
    out.push(`**${PRIME_PREFIX}:** The On Summon deals ${prime.summonDamage} damage instead.`);
  }
  // Stage B3: Posy's "draw 2 cards instead", Kestra's "it also takes 2 damage", Mott's "return two instead", Quill's
  // "it also hits each enemy creature beside that one".
  if (prime?.summonDraw) out.push(`**${PRIME_PREFIX}:** The On Summon draws ${prime.summonDraw} cards instead.`);
  if (prime?.alsoDamage) out.push(`**${PRIME_PREFIX}:** It also takes ${prime.alsoDamage} damage.`);
  if (prime?.recallCount) out.push(`**${PRIME_PREFIX}:** The On Summon returns ${prime.recallCount === 2 ? 'two' : prime.recallCount} instead.`);
  if (prime?.besideToo) out.push(`**${PRIME_PREFIX}:** It also hits each enemy creature beside that one.`);
  if (prime?.forGood) {
    const o = trigger?.ops?.find((x) => x.op === 'tempAttack');
    if (!o) throw new Error('"Prime: … is for good" needs an until-Dusk Attack change');
    out.push(`**${PRIME_PREFIX}:** The ${signed(o.amount)} Attack is for good.`);
  }
  return out;
}
// Stage NC3-1: a form's standing lines: Warlord protection, Might counted double, "can't move" across from it.
export function standingLines(standing = {}) {
  const out = [];
  if (standing?.protectWarlord) out.push(`Enemy creatures within ${plural(standing.protectWarlord, 'lane')} of it can't attack your Warlord.`);
  if (standing?.mightDouble) out.push('Its Might counts double at Dusk.');
  if (standing?.rootsAcross) out.push("Enemy creatures across from it can't move.");
  // Stage NC3-3 (docs/84): Ysra's Release lines and the Ravener's hunger.
  if (standing?.releaseAttack) out.push(`Each time you Release a card, it gets ${signed(standing.releaseAttack)} Attack for good${standing.releaseDraw ? `; the first time each Round, you also draw ${plural(standing.releaseDraw, 'card')}` : ''}.`);
  if (standing?.feedOnDefeat) {
    const f = standing.feedOnDefeat;
    out.push(`Whenever another creature in its Location is defeated, it gets ${[f.attack ? `${signed(f.attack)} Attack` : null, f.health ? `${signed(f.health)} Health` : null].filter(Boolean).join(' and ')} for good.`);
  }
  // Stage NC3-4 (docs/87): Vesna's Thralls and the Tor Giant's Territorial.
  if (standing?.thrallOnDefeat) {
    const t = standing.thrallOnDefeat;
    out.push(`Whenever another creature of yours is defeated, create a ${t.attack}/${t.health} Thrall${t.undying ? ' with Undying' : ''} in its space. Once each Round.`);
  }
  if (standing?.territorial) {
    const t = standing.territorial;
    out.push(`**Territorial:** At Dusk, if no other creature of yours is in its Location, it gets ${[t.attack ? `${signed(t.attack)} Attack` : null, t.health ? `${signed(t.health)} Health` : null].filter(Boolean).join(' and ')} for good.`);
  }
  return out;
}
// Stage NC3-2 (docs/80): the standing lines that come before a creature's triggers (Grimble's discount, Ketta's Exhaust
// Attack, the Hushwing's protection), and the Last Battle line after them (Ketta's Ragelord).
export function leadingLines(standing = {}) {
  const out = [];
  if (standing?.itemDiscount) out.push(`Your Items cost ${standing.itemDiscount} less Gold (never below 1).`);
  if (standing?.exhaustAttack) out.push('It has +1 Attack for each of your Exhausted points.');
  if (standing?.hushBeside) out.push("Enemy Actions and Events can't target the creatures beside it.");
  // Stage NC4 (the Bastion Golem): an aura on its player's creatures beside it.
  if (standing?.besideAura) { const a = standing.besideAura; out.push(`Creatures of yours beside it have ${andList([...(a.guard ? [a.guard] : []), ...(a.health ? [`${signed(a.health)} Health`] : [])])}.`); }
  return out;
}
export function lastBattleLine(lb) {
  if (!lb) return [];
  const parts = [...Object.entries(lb.keywords ?? {}).map(([k, v]) => keywordLine(k, v)), ...(lb.attack ? [`${signed(lb.attack)} Attack`] : [])];
  return [`In the Last Battle, it has ${parts.join(' and ')}.`];
}
// A creature form's lines at a Level: its keywords, then its trigger (a Level may change the trigger), then its
// "Prime:" abilities (stage N): Prime keywords ("**Prime:** Ambush"), a Prime trigger, and "**Prime:** Choose both".
export function creatureLines(keywords = {}, trigger = null, prime = null, trigger2 = null, standing = {}) {
  return [
    ...Object.entries(keywords).map(([k, v]) => keywordLine(k, v)),
    // (Stage BP1b, Brakka: a standing bonus to the creatures beside it.)
    ...(standing?.inspireHealth ? [`The creatures beside it also have ${signed(standing.inspireHealth)} Health.`] : []),
    ...leadingLines(standing),
    ...(trigger ? [triggerLine(trigger)] : []),
    // (Stage B3: a second trigger of its own: Bramwell's On Summon and Triumph.)
    ...(trigger2 ? [triggerLine(trigger2)] : []),
    ...Object.entries(prime?.keywords ?? {}).map(([k, v]) => `**${PRIME_PREFIX}:** ${keywordLine(k, v)}`),
    ...(prime?.trigger ? [triggerLine(prime.trigger, true)] : []),
    // (Stage NC3-1: Ghazra's and the Strangleroot's standing lines, after its triggers.)
    ...standingLines(standing),
    ...lastBattleLine(standing?.lastBattle),
    ...(prime?.chooseBoth ? [`**${PRIME_PREFIX}:** Choose both`] : []),
    ...primeExtras(prime, trigger, standing),
  ];
}

// A Held Item's effect, a Location's passive.
export function heldText(ops, { enemy = false } = {}) {
  // (Stage NC3-3, the Cursed Crown: an Item given to an enemy creature: "You give it to an enemy creature: −2 Attack. …")
  return (enemy ? 'You give it to an enemy creature: ' : '') + ops.map((o) => {
    if (o.op === 'attack' && o.amount < 0) return `${signed(o.amount)} Attack.`;
    if (o.op === 'defeatRenown') return `When that creature is defeated, you gain ${o.amount} Renown.`;
    if (o.op === 'pullTarget') return '**On Attack:** Pull its target to the empty space across from it.';
    // (Stage NC3-2, Heirloom Blade: "In the Last Battle, +3 Attack instead.")
    if (o.op === 'attack') return `+${o.amount} Attack.${o.lastBattle ? ` In the Last Battle, +${o.lastBattle} Attack instead.` : ''}`;
    if (o.op === 'health') return `+${o.amount} Health.`;
    if (o.op === 'guard') return `Its holder has a ${o.guard}.`;
    if (o.op === 'keyword') return `${keywordLine(o.keyword, o.amount)}.`;
    // Stage B3 (Hoarfrost Wand, rule 4 of docs/49).
    if (o.op === 'attackKind') return `Its holder's attacks are ${o.kind}.`;
    // Stage NC3-4 (Heartwood Seed).
    if (o.op === 'dawnGrow') return `**At Dawn:** its holder gets ${signed(o.attack)} Attack and ${signed(o.health)} Health for good.`;
    // Stage NC4 (Merchant's Ledger).
    if (o.op === 'dawnGold') return `**At Dawn:** You gain ${o.amount} Gold.`;
    throw new Error(`No wording for a Held op "${o.op}"`);
  }).join(' ');
}
export function passiveText(ops) {
  // (Stage BP1b: what creatures here have, stats and keywords together, is one sentence: "Creatures here have +1 Attack and
  // Riposte 1." A Health loss notes that it never goes below 1.)
  const have = [];
  let neg = false;
  const out = [];
  for (const o of ops) {
    if (o.op === 'attack') have.push(`${signed(o.amount)} Attack`);
    else if (o.op === 'health') { have.push(`${signed(o.amount)} Health`); if (o.amount < 0) neg = true; }
    else if (o.op === 'keyword') have.push(keywordLine(o.keyword, o.amount));
  }
  const list = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  let haveDone = false;
  for (const o of ops) {
    if (['attack', 'health', 'keyword'].includes(o.op)) {
      if (!haveDone) { out.push(`Creatures here have ${list(have)}${neg ? ' (never below 1 Health)' : ''}.`); haveDone = true; }
    } else if (o.op === 'dawnHeal') out.push(`At Dawn, heal ${o.amount} to each creature here.`);
    else if (o.op === 'duskDamage') out.push(`At Dusk, each creature here takes ${o.amount} damage.`);
    // Stage B2 (The Weeping Mere, rule 2 of docs/47).
    else if (o.op === 'noHeal') out.push("Creatures here can't be healed.");
    // Stage B3 (The Hollow Hills).
    else if (o.op === 'defeatDraw') out.push(`When a creature here is defeated, its owner draws ${plural(o.amount, 'card')}.`);
    // Stage NC3-3 (The Watchtower).
    // Stage NC3-4 (The Riven Spire).
    else if (o.op === 'arcaneAttacks') out.push('Attacks here are Arcane.');
    // Stage NC4 (The Silver Market).
    else if (o.op === 'holdingAttack') out.push(`Creatures here holding an Item get ${signed(o.amount)} Attack.`);
    else if (o.op === 'dominatedDraw') out.push(`At Dawn, the player who dominated it at the last Dusk draws ${plural(o.amount, 'card')}.`);
    else throw new Error(`No wording for a passive op "${o.op}"`);
  }
  return out.join(' ');
}
export function questText(q) {
  if (q.kind === 'dominate') return `Dominate at Dusk ${plural(q.need, 'time').replace(/^1 times$/, '1 time')}.`;
  if (q.kind === 'defeat') return `Defeat ${q.need} enemy ${q.need === 1 ? 'creature' : 'creatures'}.`;
  if (q.kind === 'warlordDamage') return `Deal ${q.need} damage to the enemy Warlord.`;
  if (q.kind === 'itemsBought') return `Buy ${plural(q.need, 'Item')} from the Market.`;
  // Stage B1 (rule 1 of docs/45): "Summon N creatures at their Prime."
  if (q.kind === 'primeSummons') return `Summon ${q.need} ${q.need === 1 ? 'creature' : 'creatures'} at ${q.need === 1 ? 'its' : 'their'} Prime.`;
  // Stage B2 (rule 1 of docs/47): "Place N Locations."
  if (q.kind === 'placeLocations') return `Place ${plural(q.need, 'Location')}.`;
  // Stage B3 (rule 1 of docs/51): "Summon creatures from N different Realms."
  if (q.kind === 'realms') return `Summon creatures from ${q.need} different Realms.`;
  throw new Error(`No wording for a Quest "${q.kind}"`);
}
