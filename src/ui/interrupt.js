// Stage PT1, part 1: when a React changes what was done. Before a React resolves, the state still holds the action it
// answered (reactWindow.pending). Playing that state on with "let it happen" instead gives what would have happened
// without the React; comparing that with what did happen gives the plain words for the interrupt beat's banner and the
// Chronicle: "Your attack: 4 → 2 damage (Parry)", "Attack cancelled: Glass Veil returned the creature to hand",
// "No damage: Sanctuary". Presentation only: it reads states and events, and changes nothing.
import { applyAction } from '../engine/game.js';
import { foes } from './text.js';

const short = (n) => String(n ?? '').split(',')[0];
// All damage dealt to each creature or Warlord by the answered action: { 'p2:3': n, 'p2:warlord': n }.
function damageOf(events, pending, cardName) {
  const out = {};
  const add = (k, n) => { out[k] = (out[k] ?? 0) + (n ?? 0); };
  for (const e of events) {
    if (pending.type === 'attack' && e.type === 'attack' && e.who === pending.who && e.from === pending.from) {
      const foe = pending.who === 'p1' ? 'p2' : 'p1';
      add(e.target?.kind === 'creature' ? `${foe}:${e.target.space}` : `${foe}:warlord`, e.amount);
    }
    if (pending.type !== 'attack' && e.type === 'effect' && e.op === 'damage' && e.name === cardName) {
      for (const t of e.targets ?? []) add(t.warlord ? `${t.who}:warlord` : `${t.who}:${t.space}`, t.dealt ?? e.amount);
    }
  }
  return out;
}
const total = (m) => Object.values(m).reduce((a, b) => a + b, 0);
const defeatedUids = (events) => new Set(events.filter((e) => e.type === 'defeated').map((e) => e.uid));

// What a React changed. prev: the state with the React window open; events: the React action's events; viewer: whose
// words these are ('p1' sees "Your"). Returns null when it can't be worked out (an online view without the hidden cards).
export function interruptOf(prev, events, viewer) {
  const w = prev?.reactWindow;
  const r = events.find((e) => e.type === 'react');
  if (!w?.pending || !r) return null;
  const pending = w.pending;
  const poss = pending.who === viewer ? 'Your' : foes();
  const reactor = r.who;
  const name = r.name;
  const cardName = pending.type === 'strat' ? pending.strat?.card?.name : pending.type === 'attack' ? null : prev.players[pending.who].hand.find((c) => c.uid === pending.uid)?.name;
  const attacker = pending.type === 'attack' ? prev.players[pending.who].row[pending.from] : null;
  const what = pending.type === 'attack' ? 'attack' : short(cardName ?? 'card');
  let alt;
  try { alt = applyAction(prev, { type: 'decline', who: reactor }); } catch { return { reactor, name, what, lines: [`${poss} ${what} was answered by ${name}`], expected: null, actual: null, pending }; }
  const altEv = alt.events ?? [];
  const before = damageOf(altEv, pending, cardName);
  const after = damageOf(events, pending, cardName);
  const lines = [];
  const returned = events.find((e) => e.type === 'returned' && e.who === reactor);
  const noDamage = events.find((e) => e.type === 'noDamage');
  const attackHappened = pending.type !== 'attack' || events.some((e) => e.type === 'attack' && e.who === pending.who && e.from === pending.from);
  if (pending.type === 'attack' && !attackHappened) {
    lines.push(returned ? `Attack cancelled: ${name} returned the creature to hand` : `Attack cancelled: ${name}`);
  } else if (noDamage) {
    lines.push(`No damage: ${name}`);
  } else if (total(before) !== total(after)) {
    lines.push(`${poss} ${what}: ${total(before)} → ${total(after)} damage (${name})`);
  }
  // Who was expected to fall, and who falls now.
  const dB = defeatedUids(altEv);
  const dA = defeatedUids(events);
  const nameOf = (uid) => { for (const p of Object.values(prev.players)) { const c = p.row.find((x) => x?.uid === uid); if (c) return short(c.name); } return 'a creature'; };
  const back = new Set(events.filter((e) => e.type === 'returned').map((e) => e.uid ?? prev.players[e.who]?.row[e.space]?.uid));
  for (const uid of dB) if (!dA.has(uid) && !back.has(uid)) lines.push(`${nameOf(uid)} survives`);
  for (const uid of dA) if (!dB.has(uid)) lines.push(`${nameOf(uid)} is defeated`);
  // The React's own damage (Volley, Chain Lightning): what it dealt, and to whom.
  for (const e of events) if (e.type === 'effect' && e.op === 'damage' && e.name === name) for (const t of e.targets ?? []) lines.push(`${name}: ${t.dealt ?? e.amount} damage to ${t.warlord ? 'the Warlord' : nameOf(prev.players[t.who].row[t.space]?.uid)}`);
  if (!lines.length) lines.push(`${poss} ${what} was answered by ${name}`);
  // Where to show the banner: the answered action's target (an attack's), or the attacker.
  const at = pending.type === 'attack' ? (pending.target?.kind === 'creature' ? { who: reactor, space: pending.target.space } : { who: reactor, warlord: true }) : pending.target && pending.target.space != null ? { who: pending.target.who, space: pending.target.space } : null;
  return { reactor, name, what, poss, lines, expected: total(before), actual: total(after), at, pending, attacker: attacker ? { who: pending.who, space: pending.from } : null };
}
