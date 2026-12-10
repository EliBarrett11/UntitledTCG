// Stage WY1 (docs/96 part 1): what an attack would do, before the player confirms it. Pure: no DOM.
//
// The forecast plays the real attack (applyAction) on a copy of the game as the attacking player sees it (viewFor):
// the enemy's hand and both Draw Piles are unknown cards, and the enemy's face-down Strats are left out. So no enemy
// React can be chosen and no enemy Strat fires in the forecast; the panel says "The enemy may React." when they could.
// Nothing hidden is read, and the forecast tells nothing the attacking player couldn't work out from the table.
import { applyAction, legalActions, opponentOf, attackKindOf, guardsOf, hasKeyword, keywordAmount, locationAt, bonusParts } from './game.js';
import { viewFor } from './view.js';
import { sourceOf, sourceLabel } from './sources.js';
import { GLOSSARY } from './glossary.js';

const termFor = (ability) => {
  if (!ability) return null;
  const k = ability === 'On Attack' ? 'onAttack' : ability === 'Item' ? 'held' : ability === 'aura' ? 'beside' : ability[0].toLowerCase() + ability.slice(1).replace(/\s+(\w)/g, (_, c) => c.toUpperCase());
  return GLOSSARY[k] ? k : null;
};
const sameTarget = (a, t) => a.target?.kind === t.kind && a.target?.space === t.space;

// The view the forecast plays in: the attacker's, without the enemy's Strats.
function forecastView(s, who) {
  const v = structuredClone(viewFor(s, who));
  v.strats = v.strats.filter((x) => x.owner === who);
  v.events = [];
  return v;
}

// Can the enemy answer this attack with something hidden: a card in hand (a React) or a face-down Strat?
export function enemyMayReact(s, who) {
  const foe = opponentOf(who);
  return s.players[foe].hand.some((c) => !c.reward || c.modes?.react) || s.strats.some((x) => x.owner === foe);
}

// forecastAttack(s, who, from, target) -> the outcome, or null if that attack isn't legal now.
export function forecastAttack(s, who, from, target, aux = undefined) {
  const v = forecastView(s, who);
  const options = legalActions(v, who, 'attack').filter((a) => a.from === from && sameTarget(a, target));
  if (!options.length) return null;
  const action = (aux !== undefined && options.find((a) => JSON.stringify(a.aux ?? null) === JSON.stringify(aux))) || options[0];
  const run = (rng) => applyAction({ ...v, rng }, action);
  const next = run(0);
  const foe = opponentOf(who);
  const a = v.players[who].row[from];
  const d = target.kind === 'creature' ? v.players[foe].row[target.space] : null;
  const ev = next.events;
  const atk = ev.find((e) => e.type === 'attack' && e.who === who && e.from === from);
  const out = {
    who, from, target, attacker: a.name, targetName: d ? d.name : 'the enemy Warlord', warlord: !d,
    dealt: atk ? atk.amount : null, back: atk?.back ?? 0, riposte: 0,
    renown: 0, gold: 0, applies: [], choice: null, mayReact: enemyMayReact(s, who), varies: false, fizzles: null,
  };
  const fiz = ev.find((e) => e.type === 'fizzled');
  if (fiz && !atk) out.fizzles = fiz.why ?? 'it fizzles';
  // A choice before the blow ("then you choose…"): the forecast stops there.
  const pick = next.choices?.find((c) => c.who === who);
  const what = (c) => (c.ctx?.kind === 'keyword' ? `you may move ${c.name} (Nimble)` : `you choose for ${c.name ?? 'an effect'}`);
  if (pick && !atk) out.choice = what(pick);
  else if (pick) out.after = what(pick);
  for (const e of ev) {
    if (e.type === 'riposte' && e.who === foe) out.riposte += e.amount;
    if (e.type === 'renown' && e.who === who) out.renown += e.amount;
    if (e.type === 'gold' && e.who === who) out.gold += e.amount;
  }
  const fate = (side, space, card) => {
    if (!card) return null;
    const now = next.players[side].row[space];
    const defeated = ev.some((e) => e.type === 'defeated' && e.uid === card.uid) && now?.uid !== card.uid;
    if (defeated) return { state: 'defeated' };
    const n = next.players[side].row.find((c) => c?.uid === card.uid);
    if (!n) return { state: 'gone' };
    return n.currentHealth < card.currentHealth ? { state: 'survives', health: n.currentHealth } : { state: 'unharmed', health: n.currentHealth };
  };
  if (atk || out.choice == null) {
    out.targetFate = d ? fate(foe, target.space, d) : { state: 'warlord', damage: atk?.amount ?? 0 };
    out.attackerFate = fate(who, from, a);
  }
  out.applies = appliesLines(v, next, who, from, target, a, d);
  // (Chance: if the attack draws on the random-number state, a second run with another one may differ.)
  const other = run(987654321);
  const key = (x) => JSON.stringify([x.events.filter((e) => ['attack', 'defeated', 'renown', 'riposte', 'effect'].includes(e.type)).map((e) => [e.type, e.uid ?? null, e.amount ?? null]),
    ...['p1', 'p2'].map((w) => x.players[w].row.map((c) => (c ? [c.uid, c.attack, c.currentHealth] : null)))]);
  out.varies = key(other) !== key(next);
  return out;
}

// The "applies" lines: one short line each, by name, with the glossary entry it links to.
function appliesLines(v, next, who, from, target, a, d) {
  const lines = [];
  const add = (text, term) => { if (text && !lines.some((l) => l.text === text)) lines.push({ text, term }); };
  const foe = opponentOf(who);
  const kind = attackKindOf(a);
  // The attack kind, and a Location that changes it (The Riven Spire).
  if (a.locKind && a.locKind !== a.attackKind) add(`${locationAt(v, from)?.name ?? 'Its Location'}: attacks are ${a.locKind}`, 'location');
  // A guard against this kind of attack on the target's side, in the target's Location: it doesn't guard itself.
  if (d) {
    const guard = kind === 'Martial' ? 'Shield' : 'Ward';
    if (guardsOf(d).includes(guard)) add(`${guard}: guards the others here from ${kind} attacks, not ${d.name} itself`, guard.toLowerCase());
    if (hasKeyword(a, 'soaring') && guardsOf(d).includes('Shield')) add("Soaring: Shields can't guard against it", 'soaring');
  }
  // Standing bonuses on the attacker's Attack and the target's Health (auras, Locations, Items, Inspire).
  for (const p of bonusParts(v, who, from, a)) if (p.attack) add(`${p.src.name}: ${p.attack > 0 ? '+' : ''}${p.attack} Attack`, termFor(p.src.ability));
  if (d) for (const p of bonusParts(v, foe, target.space, d)) if (p.health) add(`${p.src.name}: ${p.health > 0 ? '+' : ''}${p.health} Health`, termFor(p.src.ability));
  if (!d && keywordAmount(a, 'siege')) add(`Siege ${keywordAmount(a, 'siege')}: +${keywordAmount(a, 'siege')} damage to the Warlord`, 'siege');
  if (d && keywordAmount(d, 'armour')) add(`Armour ${keywordAmount(d, 'armour')}: ${d.name} takes ${keywordAmount(d, 'armour')} less`, 'armour');
  if (d && keywordAmount(d, 'riposte')) add(`Riposte ${keywordAmount(d, 'riposte')}: ${d.name} hits back after, if it survives`, 'riposte');
  // What the attack itself set off, as its events name it (On Attack, Venom, Chill, Drain, Cleave, Overrun...).
  for (const e of next.events) {
    const src = sourceOf(e);
    if (!src || src.ability === 'attack' || src.rule || ['attack', 'renown', 'gold', 'defeated', 'riposte', 'armour', 'bonus', 'questProgress', 'trigger'].includes(e.type)) continue;
    add(sourceLabel(e), termFor(src.ability));
  }
  return lines;
}

// Words for the panel: the outcome lines and the notes under them.
export function forecastWords(f) {
  const lines = [];
  if (f.fizzles) return { lines: [`The attack fizzles: ${f.fizzles}.`], notes: f.mayReact ? ['The enemy may React.'] : [] };
  if (f.choice) lines.push(`Then ${f.choice}…`);
  if (f.dealt != null) {
    if (f.warlord) lines.push(`${f.dealt} damage to the enemy Warlord`);
    else lines.push(`${f.dealt} damage to ${f.targetName}`);
    if (f.back) lines.push(`${f.back} damage back to ${f.attacker} (hit back)`);
    if (f.riposte) lines.push(`${f.riposte} damage back to ${f.attacker} (Riposte)`);
    const t = f.targetFate;
    if (t?.state === 'defeated') lines.push(`${f.targetName}: defeated`);
    else if (t?.state === 'survives') lines.push(`${f.targetName}: survives on ${t.health} Health`);
    else if (t?.state === 'unharmed') lines.push(`${f.targetName}: unharmed`);
    const at = f.attackerFate;
    if (at?.state === 'defeated') lines.push(`${f.attacker}: defeated`);
    else if (at?.state === 'survives') lines.push(`${f.attacker}: survives on ${at.health} Health`);
    if (f.renown) lines.push(`+${f.renown} Renown`);
    if (f.gold) lines.push(`+${f.gold} Gold`);
  }
  const notes = [];
  if (f.after) notes.push(`Then ${f.after}.`);
  if (f.mayReact) notes.push('The enemy may React.');
  if (f.varies) notes.push('Part of this is left to chance.');
  return { lines, notes };
}
