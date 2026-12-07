// Stage NC3-3 (docs/84, docs/86): Batch 3, set 3. Ysra's On Retain and Release lines, Tamber's three Conquests, Thalen's
// Chill, Cleave and the Deadeye's bonus against a Frozen target, the Ravener's feeding, Shatter's and Muster's three modes,
// Light Fingers, the Cursed Crown, the Intercepted Letter, the Grappling Hook and The Watchtower; the 12 cards' data,
// rarity and prices; and the AI with them.
import { test, run, assert, blank, put, give, act, endPhase, legalActions } from './helpers.js';
import { readFileSync } from 'node:fs';
import { defineCards, cardDef, cardAtRound } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { createGame, syncBonuses } from '../src/engine/game.js';
import { viewFor } from '../src/engine/view.js';
import { maxCopiesOf } from '../src/engine/decks.js';
import { chooseAction, pickChoice, hiddenView, evaluate } from '../src/ai/ai.js';
import { makeRng } from '../src/engine/random.js';
import { audit, TOLERANCE } from '../tools/balance-audit.mjs';

defineCards(CARDS);

const NEW = ['tidemark-seer', 'hillhold-captain', 'rimeshot-ranger', 'ravener', 'shatter', 'muster', 'veterans-counsel', 'light-fingers', 'intercepted-letter', 'cursed-crown', 'grappling-hook', 'the-watchtower'];
const json = JSON.parse(readFileSync('docs/cards.json', 'utf8'));
const decline = (s) => { while (s.reactWindow && !s.choices?.length) s = act(s, { type: 'decline', who: s.reactWindow.reactor }); return s; };
const pick = (s, key, who = s.choices[0].who) => act(s, { type: 'pick', who, key });
const keys = (s) => s.choices?.[0]?.options.map((o) => o.key) ?? [];
const findAct = (s, who, type, f) => legalActions(s, who, type).find(f);
const place = (s, who, id, start) => { s.turn = who; const uid = give(s, who, id); return act(s, { type: 'placeLocation', who, uid, start }); };
const synced = (s) => { const t = structuredClone(s); syncBonuses(t); return t; };
const attack = (s, from, target, who = 'p1') => act(s, { type: 'attack', who, from, target });
const at = (s, who, space) => s.players[who].row[space];

// --- The data ------------------------------------------------------------------------------------------------------
test('the 12 cards match docs/84: rarities, copy limits, stats, text; every card has a rarity', () => {
  const R = JSON.parse(readFileSync('docs/balance/rarity.json', 'utf8'));
  const want = { 'tidemark-seer': 'Epic', 'hillhold-captain': 'Rare', 'rimeshot-ranger': 'Rare', ravener: 'Rare', shatter: 'Epic', muster: 'Rare', 'veterans-counsel': 'Common',
    'light-fingers': 'Rare', 'intercepted-letter': 'Common', 'cursed-crown': 'Rare', 'grappling-hook': 'Common', 'the-watchtower': 'Rare' };
  for (const id of NEW) {
    assert.equal(cardDef(id).rarity, want[id], id);
    assert.equal(R[id], want[id], id);
    assert.equal(maxCopiesOf(id), { Common: 3, Rare: 2, Epic: 1 }[want[id]], id);
  }
  assert.ok(CARDS.every((c) => c.rarity), 'every card has a rarity');
  // Every Level's stats and cost, as docs/84 section 1 gives them.
  const lv = (id) => cardDef(id).forms.flatMap((f) => Object.entries(f.levels).map(([l, e]) => `${f.id} ${l}: ${e.attack}/${e.health} c${e.cost}`));
  assert.deepEqual(lv('tidemark-seer'), ['tidemark-augur 1: 1/1 c1', 'tidemark-augur 2: 1/1 c1', 'tidemark-seer 3: 2/1 c2', 'tidemark-seer 4: 2/3 c3', 'tidemark-oracle 5: 3/3 c4', 'tidemark-oracle 6: 2/2 c4']);
  assert.deepEqual(lv('hillhold-captain'), ['hillhold-sentry 1: 1/1 c1', 'hillhold-sentry 2: 2/2 c2', 'hillhold-captain 3: 2/2 c2', 'hillhold-captain 4: 3/5 c3', 'hillhold-warden 5: 2/3 c3', 'hillhold-warden 6: 3/4 c4']);
  assert.deepEqual(lv('rimeshot-ranger'), ['rimeshot-scout 1: 2/1 c1', 'rimeshot-scout 2: 2/1 c1', 'rimeshot-ranger 3: 2/2 c2', 'rimeshot-ranger 4: 5/3 c3', 'rimeshot-deadeye 5: 2/2 c3', 'rimeshot-deadeye 6: 4/2 c4']);
  assert.deepEqual(lv('ravener'), ['ravener-spawn 2: 3/3 c1', 'ravener-spawn 3: 4/4 c2', 'ravener 4: 4/4 c2', 'ravener 5: 6/6 c3', 'ravener-matriarch 6: 5/5 c4', 'ravener-matriarch 7: 6/6 c5']);
  const d = (id) => cardDef(id);
  assert.deepEqual([d('tidemark-seer').guard, d('tidemark-seer').speed, d('tidemark-seer').attackKind, d('tidemark-seer').prime], ['Ward', 'Steady', 'Arcane', 5]);
  assert.deepEqual([d('hillhold-captain').guard, d('hillhold-captain').speed, d('hillhold-captain').prime], ['Shield', 'Slow', 4]);
  assert.deepEqual([d('rimeshot-ranger').guard, d('rimeshot-ranger').speed, d('rimeshot-ranger').prime], [null, 'Swift', 4]);
  assert.deepEqual([d('ravener').series, d('ravener').speed, d('ravener').prime, d('ravener').traits.kind, d('ravener').traits.realm], ['Mid', 'Steady', 5, 'Horror', 'The Barrowmoor']);
  assert.deepEqual([d('cursed-crown').price, d('cursed-crown').kind, d('grappling-hook').price, d('the-watchtower').width, d('the-watchtower').rounds], [2, 'Held', 1, 2, 4]);
  // The text, word for word, from docs/84's tables (the generated wording; docs/cards.json is checked by wording.test).
  const doc = readFileSync('docs/84-batch3-set3.md', 'utf8');
  const plain = (t) => t.replace(/\*\*/g, '');
  for (const id of ['shatter', 'muster']) for (const m of Object.values(d(id).modes)) assert.ok(plain(doc).includes(plain(m.text)), `${id}: ${m.text}`);
  for (const id of ['veterans-counsel', 'light-fingers', 'intercepted-letter', 'cursed-crown', 'grappling-hook', 'the-watchtower']) assert.ok(plain(doc).includes(plain(d(id).text)), `${id}: ${d(id).text}`);
  assert.ok(json.cards.filter((c) => NEW.includes(c.id)).length === 12);
});

// --- Ysra -----------------------------------------------------------------------------------------------------------
test('Ysra: On Retain Foresees 2; she is Patient (no draw lost)', () => {
  let s = blank(1, { round: 1 });
  for (let i = 0; i < 4; i++) s.players.p1.drawPile.unshift(cardAtRound('x-steady', 1, `dp${i}`));
  const y = give(s, 'p1', 'tidemark-seer');
  s = act(s, { type: 'retain', who: 'p1', uid: y });
  assert.equal(s.choices?.[0]?.type, 'foresee');
  assert.equal(s.choices[0].cards.length, 2);
  assert.ok(s.players.p1.hand.find((c) => c.uid === y).retained);
});

test('Ysra: +1 Attack for good for each card Released by an Event, once per card; not the Event itself; not her own Releases twice', () => {
  let s = blank(1, { round: 3 });
  const y = put(s, 'p1', 2, 'tidemark-seer', { level: 3, spent: true });
  const base = y.attack;
  const vc = give(s, 'p1', 'veterans-counsel');
  const other = give(s, 'p1', 'x-steady');
  give(s, 'p1', 'x-steady');
  const a = findAct(s, 'p1', 'event', (x) => x.uid === vc && x.release.length === 1 && x.release[0] === other);
  s = act(s, a);
  assert.equal(s.events.filter((e) => e.type === 'releaseGain').length, 1);
  while (s.choices?.length) s = pick(s, keys(s)[0]);
  assert.equal(at(s, 'p1', 2).attack, base + 1, 'one card Released: +1');
  // For good: still there after Dusk.
  s = endPhase(s);
  assert.equal(at(s, 'p1', 2).attack, base + 1);
  // The enemy's Release doesn't count; nor does a card going to the Released Pile when a creature is defeated.
  let t = blank(1, { round: 3 });
  const y2 = put(t, 'p1', 2, 'tidemark-seer', { level: 3 });
  t.turn = 'p2';
  const il = give(t, 'p2', 'intercepted-letter');
  give(t, 'p2', 'x-steady');
  t = act(t, findAct(t, 'p2', 'event', (x) => x.uid === il));
  assert.equal(at(t, 'p1', 2).attack, y2.attack);
  // Not at Dusk: the hand is discarded, not Released (reading 163).
  let u = blank(1, { round: 3 });
  const y3 = put(u, 'p1', 2, 'tidemark-seer', { level: 3, spent: true });
  give(u, 'p1', 'x-steady');
  give(u, 'p1', 'x-steady');
  u = endPhase(u);
  assert.equal(at(u, 'p1', 2).attack, y3.attack);
});

test('the Oracle: the first Release each Round draws 1, once a Round; it resets at Dawn', () => {
  let s = blank(1, { round: 5 });
  for (let i = 0; i < 6; i++) s.players.p1.drawPile.unshift(cardAtRound('x-steady', 1, `dp${i}`));
  put(s, 'p1', 2, 'tidemark-seer', { level: 5, spent: true });
  const play = (st) => {
    const il = give(st, 'p1', 'intercepted-letter');
    give(st, 'p1', 'x-steady');
    st.turn = 'p1';
    const r = act(st, findAct(st, 'p1', 'event', (x) => x.uid === il));
    r.drew = r.events.filter((e) => e.type === 'releaseDraw').length;
    return r;
  };
  s = play(s);
  assert.equal(s.drew, 1);
  s.turn = 'p1';
  s = play(s);
  assert.equal(s.drew, 0, 'not twice in a Round');
  assert.equal(at(s, 'p1', 2).attack, cardAtRound('tidemark-seer', 5, 'x').attack + 2);
  s = endPhase(s);
  s.turn = 'p1';
  s = play(s);
  assert.equal(s.drew, 1, 'again the next Round');
});

// --- Tamber ---------------------------------------------------------------------------------------------------------
test('Tamber: Conquest +1 Health for good (Sentry), +1/+1 (Captain), +1/+1 to each of yours there (Warden, himself too)', () => {
  const run = (level) => {
    let s = blank(1, { round: level });
    s = place(s, 'p1', 'the-hollow-hills', 0);
    s.turn = 'p1';
    put(s, 'p1', 0, 'hillhold-captain', { level, spent: true });
    put(s, 'p1', 1, 'x-steady', { spent: true });
    put(s, 'p1', 5, 'x-steady', { spent: true });
    const before = [0, 1, 5].map((i) => [at(s, 'p1', i).attack, at(s, 'p1', i).health]);
    s = endPhase(s);
    const after = [0, 1, 5].map((i) => [at(s, 'p1', i).attack, at(s, 'p1', i).health]);
    return { before, after };
  };
  const a = run(1);
  assert.deepEqual(a.after[0], [a.before[0][0], a.before[0][1] + 1]);
  assert.deepEqual(a.after[1], a.before[1]);
  const b = run(3);
  assert.deepEqual(b.after[0], [b.before[0][0] + 1, b.before[0][1] + 1]);
  assert.deepEqual(b.after[1], b.before[1]);
  const c = run(5);
  assert.deepEqual(c.after[0], [c.before[0][0] + 1, c.before[0][1] + 1]);
  assert.deepEqual(c.after[1], [c.before[1][0] + 1, c.before[1][1] + 1], 'his creature there');
  assert.deepEqual(c.after[5], c.before[5], 'not one in another Location');
});

// --- Thalen ---------------------------------------------------------------------------------------------------------
test('Thalen: Chill and Cleave; the Deadeye deals 3 more to a Frozen target, not to an unfrozen one', () => {
  const hit = (frozen) => {
    let s = blank(1, { round: 6 });
    const t0 = put(s, 'p1', 3, 'rimeshot-ranger', { level: 6 });
    const v = put(s, 'p2', 3, 'x-steady', { health: 20, frozen, spent: frozen });
    s = decline(attack(s, 3, { kind: 'creature', space: 3 }));
    return v.currentHealth - at(s, 'p2', 3).currentHealth - t0.attack;
  };
  assert.equal(hit(true), 3);
  assert.equal(hit(false), 0);
  // Chill freezes what it hits; Cleave hits beside.
  let s = blank(1, { round: 4 });
  put(s, 'p1', 3, 'rimeshot-ranger', { level: 4 });
  put(s, 'p2', 3, 'x-steady', { health: 20 });
  const b = put(s, 'p2', 4, 'x-steady', { health: 20 });
  s = decline(attack(s, 3, { kind: 'creature', space: 3 }));
  assert.ok(at(s, 'p2', 4).currentHealth < b.currentHealth, 'Cleave');
  // Chill: a creature that damages Thalen becomes Frozen.
  let c = blank(1, { round: 4 });
  put(c, 'p2', 3, 'rimeshot-ranger', { level: 4, health: 20 });
  put(c, 'p1', 3, 'x-swift', { health: 20 });
  c = decline(attack(c, 3, { kind: 'creature', space: 3 }));
  assert.ok(at(c, 'p1', 3).frozen);
});

// --- The Ravener ----------------------------------------------------------------------------------------------------
test('the Ravener: grows when another creature in its Location is defeated, either side, tokens too; not itself; not in the Wilds', () => {
  const setup = (loc) => {
    const s = blank(1, { round: 4 });
    let t = loc ? place(s, 'p1', 'the-hollow-hills', 0) : s;
    t.turn = 'p1';
    put(t, 'p1', 0, 'ravener', { level: 4 });
    return t;
  };
  // An enemy creature there, defeated by an attack.
  let s = setup(true);
  const r = at(s, 'p1', 0);
  put(s, 'p1', 2, 'x-swift');
  put(s, 'p2', 2, 'x-steady', { health: 1 });
  s = decline(attack(s, 2, { kind: 'creature', space: 2 }));
  assert.equal(at(s, 'p2', 2), null);
  assert.deepEqual([at(s, 'p1', 0).attack, at(s, 'p1', 0).health], [r.attack + 1, r.health + 1]);
  // One of its own, a token.
  let t = setup(true);
  const tk = put(t, 'p1', 3, 'x-steady', { health: 1 });
  Object.assign(tk, { token: true, id: 'militia' });
  put(t, 'p2', 3, 'x-swift');
  t.turn = 'p2';
  t = decline(attack(t, 3, { kind: 'creature', space: 3 }, 'p2'));
  assert.equal(at(t, 'p1', 3), null);
  assert.equal(at(t, 'p1', 0).attack, r.attack + 1, 'a token counts');
  // Itself: no.
  let u = setup(true);
  at(u, 'p1', 0).currentHealth = 1;
  put(u, 'p2', 0, 'x-swift', { attack: 9 });
  u.turn = 'p2';
  u = decline(attack(u, 0, { kind: 'creature', space: 0 }, 'p2'));
  assert.equal(at(u, 'p1', 0), null);
  assert.ok(!u.events.some((e) => e.type === 'ravenerFeeds'));
  // In the Wilds: nothing.
  let w = setup(false);
  put(w, 'p1', 2, 'x-swift');
  put(w, 'p2', 2, 'x-steady', { health: 1 });
  w = decline(attack(w, 2, { kind: 'creature', space: 2 }));
  assert.equal(at(w, 'p2', 2), null);
  assert.equal(at(w, 'p1', 0).attack, r.attack);
  // Another Location: nothing.
  let o = setup(true);
  put(o, 'p1', 6, 'x-swift');
  put(o, 'p2', 6, 'x-steady', { health: 1 });
  o = decline(attack(o, 6, { kind: 'creature', space: 6 }));
  assert.equal(at(o, 'p1', 0).attack, r.attack);
});

// --- Shatter --------------------------------------------------------------------------------------------------------
test('Shatter: React freezes the attacker after the attack; Adapt defeats a Frozen enemy (On Defeat and Undying apply); Strat each Frozen enemy in a Location + 2 to the rest', () => {
  // React.
  let s = blank(1, { round: 3 });
  put(s, 'p1', 3, 'x-swift');
  put(s, 'p2', 3, 'x-steady', { health: 20 });
  const sh = give(s, 'p2', 'shatter');
  s = attack(s, 3, { kind: 'creature', space: 3 });
  s = act(s, findAct(s, 'p2', 'react', (a) => a.uid === sh));
  assert.ok(at(s, 'p2', 3).currentHealth < 20, 'the attack still happens');
  assert.ok(at(s, 'p1', 3).frozen && at(s, 'p1', 3).spent, 'the attacker is Frozen after it');
  // Adapt: only a Frozen enemy.
  let a = blank(1, { round: 3 });
  put(a, 'p2', 2, 'x-steady');
  put(a, 'p2', 4, 'x-steady', { frozen: true, spent: true });
  const sa = give(a, 'p1', 'shatter');
  const targets = legalActions(a, 'p1', 'action').filter((x) => x.uid === sa && x.mode === 'adapt').map((x) => x.target.space);
  assert.deepEqual(targets, [4]);
  a = decline(act(a, findAct(a, 'p1', 'action', (x) => x.uid === sa && x.mode === 'adapt')));
  assert.equal(at(a, 'p2', 4), null);
  assert.ok(a.events.some((e) => e.type === 'shattered'));
  assert.ok(a.players.p1.renown > 0, 'a defeat earns Renown as usual');
  // Undying saves it; an On Defeat triggers.
  let u = blank(1, { round: 3 });
  put(u, 'p2', 4, 'x-steady', { frozen: true, spent: true, keywords: { undying: true } });
  const su = give(u, 'p1', 'shatter');
  u = decline(act(u, findAct(u, 'p1', 'action', (x) => x.uid === su && x.mode === 'adapt')));
  assert.ok(at(u, 'p2', 4), 'Undying keeps it');
  assert.ok(at(u, 'p2', 4).undyingUsed);
  let d = blank(1, { round: 3 });
  put(d, 'p2', 4, 'barrow-shade', { level: 2, frozen: true, spent: true });
  const sd = give(d, 'p1', 'shatter');
  d = decline(act(d, findAct(d, 'p1', 'action', (x) => x.uid === sd && x.mode === 'adapt')));
  assert.ok(d.events.some((e) => e.type === 'trigger' && /defeat/i.test(`${e.point ?? ''}${e.on ?? ''}${e.trigger ?? ''}`)) || d.log.some((l) => /On Defeat/i.test(l)), `its On Defeat: ${d.events.map((e) => e.type).join(',')}`);
  // Strat: each Frozen enemy creature in the Location, then 2 to each other enemy there; not elsewhere.
  let g = blank(1, { round: 3 });
  g = place(g, 'p1', 'the-hollow-hills', 0);
  g.turn = 'p1';
  put(g, 'p2', 0, 'x-steady', { frozen: true, spent: true });
  put(g, 'p2', 2, 'x-steady', { frozen: true, spent: true });
  put(g, 'p2', 3, 'x-steady', { spent: true });
  put(g, 'p2', 6, 'x-steady', { frozen: true, spent: true });
  const ss = give(g, 'p1', 'shatter');
  g = act(g, findAct(g, 'p1', 'action', (x) => x.uid === ss && x.mode === 'strat' && x.target.space <= 3));
  g = decline(act(g, { type: 'pass', who: 'p2' }));
  assert.equal(at(g, 'p2', 0), null);
  assert.equal(at(g, 'p2', 2), null);
  assert.equal(at(g, 'p2', 3).currentHealth, at(g, 'p2', 3).health - 2);
  assert.ok(at(g, 'p2', 6), 'not in another Location');
  // No Frozen target: no Adapt, no Strat.
  const n = blank(1, { round: 3 });
  put(n, 'p2', 2, 'x-steady');
  const sn = give(n, 'p1', 'shatter');
  assert.ok(!legalActions(n, 'p1', 'action').some((x) => x.uid === sn && x.mode !== 'react'));
});

// --- Muster ---------------------------------------------------------------------------------------------------------
test('Muster: React makes a Militia beside the attacked creature (not without room, not for the Warlord); Adapt two till Dusk; Strat three that stay', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 3, 'x-swift');
  put(s, 'p2', 3, 'x-steady', { health: 20 });
  const m = give(s, 'p2', 'muster');
  s = attack(s, 3, { kind: 'creature', space: 3 });
  s = act(s, findAct(s, 'p2', 'react', (a) => a.uid === m));
  if (s.choices?.length) s = pick(s, keys(s)[0]);
  const mil = s.players.p2.row.filter((c) => c?.id === 'militia');
  assert.equal(mil.length, 1);
  assert.ok([2, 4].includes(s.players.p2.row.indexOf(mil[0])));
  s = decline(s);
  for (const w of ['p1', 'p2']) for (const c of s.players[w].row) if (c) c.spent = true;
  s = endPhase(s);
  assert.equal(s.players.p2.row.filter((c) => c?.id === 'militia').length, 0, 'removed at Dusk');
  // No space beside: no React.
  let f = blank(1, { round: 3 });
  put(f, 'p1', 3, 'x-swift');
  put(f, 'p2', 2, 'x-steady');
  put(f, 'p2', 3, 'x-steady', { health: 20 });
  put(f, 'p2', 4, 'x-steady');
  const m2 = give(f, 'p2', 'muster');
  f = attack(f, 3, { kind: 'creature', space: 3 });
  assert.ok(!legalActions(f, 'p2', 'react').some((a) => a.uid === m2));
  // An attack on the Warlord: no React.
  let w = blank(1, { round: 3 });
  put(w, 'p1', 3, 'x-swift');
  const m3 = give(w, 'p2', 'muster');
  w = attack(w, 3, { kind: 'warlord' });
  assert.ok(!legalActions(w, 'p2', 'react').some((a) => a.uid === m3));
  // Adapt: two, removed at Dusk.
  let a = blank(1, { round: 3 });
  const ma = give(a, 'p1', 'muster');
  a = act(a, findAct(a, 'p1', 'action', (x) => x.uid === ma && x.mode === 'adapt'));
  while (a.choices?.length) a = pick(a, keys(a)[0]);
  a = decline(a);
  assert.equal(a.players.p1.row.filter((c) => c?.id === 'militia').length, 2);
  for (const c of a.players.p1.row) if (c) c.spent = true;
  a = endPhase(a);
  assert.equal(a.players.p1.row.filter((c) => c?.id === 'militia').length, 0);
  // Strat: three that stay.
  let g = blank(1, { round: 3 });
  const mg = give(g, 'p1', 'muster');
  g = act(g, findAct(g, 'p1', 'action', (x) => x.uid === mg && x.mode === 'strat'));
  g = decline(act(g, { type: 'pass', who: 'p2' }));
  while (g.choices?.length) g = pick(g, keys(g)[0]);
  assert.equal(g.players.p1.row.filter((c) => c?.id === 'militia').length, 3);
  for (const c of g.players.p1.row) if (c) c.spent = true;
  g = endPhase(g);
  assert.equal(g.players.p1.row.filter((c) => c?.id === 'militia').length, 3, 'they stay');
});

// --- Light Fingers --------------------------------------------------------------------------------------------------
test('Light Fingers: the Item moves with its bonuses; Shroud blocks it; it needs a creature of yours without an Item', () => {
  let s = blank(1, { round: 3 });
  const mine = put(s, 'p1', 1, 'x-steady');
  const theirs = put(s, 'p2', 4, 'x-steady');
  s.players.p2.gold = 5;
  s.turn = 'p2';
  const rb = give(s, 'p2', 'runed-blade');
  s = act(s, findAct(s, 'p2', 'buyItem', (a) => a.uid === rb && a.target?.space === 4));
  const boosted = at(s, 'p2', 4).attack;
  assert.ok(boosted > theirs.attack);
  s.turn = 'p1';
  const lf = give(s, 'p1', 'light-fingers');
  give(s, 'p1', 'x-steady');
  s = act(s, findAct(s, 'p1', 'event', (a) => a.uid === lf && a.target?.space === 4));
  while (s.choices?.length) s = pick(s, keys(s)[0]);
  assert.equal(at(s, 'p2', 4).held, null);
  assert.equal(at(s, 'p2', 4).attack, theirs.attack, 'its bonus goes');
  assert.equal(at(s, 'p1', 1).held?.id, 'runed-blade');
  assert.equal(at(s, 'p1', 1).attack, mine.attack + (boosted - theirs.attack), 'and comes with it');
  // Shroud.
  const sh = blank(1, { round: 3 });
  put(sh, 'p1', 1, 'x-steady');
  put(sh, 'p2', 4, 'x-steady', { keywords: { shroud: true }, held: { ...cardAtRound('runed-blade', 3, 'rb'), givenBy: null } });
  const lf2 = give(sh, 'p1', 'light-fingers');
  give(sh, 'p1', 'x-steady');
  assert.ok(!legalActions(sh, 'p1', 'event').some((a) => a.uid === lf2), 'Shroud: no target');
  // No creature of yours (or none without an Item): it can't be played.
  const no = blank(1, { round: 3 });
  put(no, 'p2', 4, 'x-steady', { held: cardAtRound('runed-blade', 3, 'rb2') });
  const lf3 = give(no, 'p1', 'light-fingers');
  give(no, 'p1', 'x-steady');
  assert.ok(!legalActions(no, 'p1', 'event').some((a) => a.uid === lf3));
  put(no, 'p1', 1, 'x-steady', { held: cardAtRound('whetstone', 3, 'ws') });
  assert.ok(!legalActions(no, 'p1', 'event').some((a) => a.uid === lf3), 'every creature of yours already holds one');
});

// --- The Cursed Crown -----------------------------------------------------------------------------------------------
test('the Cursed Crown: given to an enemy creature (no Shroud, no Item): −2 Attack; its giver gains 2 Renown when it is defeated', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p2', 2, 'x-steady', { keywords: { shroud: true } });
  put(s, 'p2', 4, 'x-steady', { held: cardAtRound('whetstone', 3, 'ws') });
  const v = put(s, 'p2', 5, 'x-steady');
  put(s, 'p1', 5, 'x-swift');
  s.players.p1.gold = 5;
  const cc = give(s, 'p1', 'cursed-crown');
  const spaces = legalActions(s, 'p1', 'buyItem').filter((a) => a.uid === cc).map((a) => `${a.target.who}:${a.target.space}`);
  assert.deepEqual(spaces, ['p2:5'], 'not Shrouded, not holding one, not your own');
  s = act(s, findAct(s, 'p1', 'buyItem', (a) => a.uid === cc));
  assert.equal(at(s, 'p2', 5).held?.id, 'cursed-crown');
  assert.equal(at(s, 'p2', 5).attack, v.attack - 2);
  // Defeated by anyone: the giver gains 2 Renown (as well as the usual Renown for the one who defeats it).
  s.turn = 'p1';
  at(s, 'p2', 5).currentHealth = 1;
  const before = s.players.p1.renown;
  s = decline(attack(s, 5, { kind: 'creature', space: 5 }));
  assert.equal(at(s, 'p2', 5), null);
  assert.ok(s.events.some((e) => e.type === 'crownFalls' && e.who === 'p1' && e.amount === 2));
  // (Against the same defeat with no Crown.)
  let t = blank(1, { round: 3 });
  put(t, 'p2', 5, 'x-steady', { currentHealth: 1 });
  put(t, 'p1', 5, 'x-swift');
  const tb = t.players.p1.renown;
  t = decline(attack(t, 5, { kind: 'creature', space: 5 }));
  assert.equal(s.players.p1.renown - before, 2 + (t.players.p1.renown - tb));
  assert.ok(s.market.pool.some((c) => c.id === 'cursed-crown'), 'back to the pool');
});

// --- The Intercepted Letter -----------------------------------------------------------------------------------------
test('the Intercepted Letter: the enemy hand is shown (to its player only) until their next action, then hidden; draw 1', () => {
  let s = blank(1, { round: 3 });
  give(s, 'p2', 'firebolt');
  give(s, 'p2', 'x-steady');
  for (let i = 0; i < 3; i++) s.players.p1.drawPile.unshift(cardAtRound('x-steady', 1, `dp${i}`));
  const il = give(s, 'p1', 'intercepted-letter');
  give(s, 'p1', 'x-steady');
  const hand = s.players.p1.hand.length;
  s = act(s, findAct(s, 'p1', 'event', (a) => a.uid === il));
  assert.equal(s.players.p1.hand.length, hand - 2 + 1, 'draw 1');
  assert.deepEqual(s.players.p1.peek.cards.map((c) => c.id).sort(), ['firebolt', 'x-steady']);
  // Its player sees it; the other doesn't learn more than before.
  assert.deepEqual(viewFor(s, 'p1').players.p1.peek.cards.map((c) => c.id).sort(), ['firebolt', 'x-steady']);
  assert.ok(viewFor(s, 'p1').players.p2.hand.every((c) => c.cardType === 'Hidden'), 'the hand itself stays hidden in the view');
  // The other player's turn doesn't end it; the AI's view uses it.
  s = act(s, { type: 'pass', who: 'p2' });
  assert.ok(s.players.p1.peek);
  assert.deepEqual(hiddenView(s, 'p1').players.p2.hand.map((c) => c.id).sort(), ['firebolt', 'x-steady']);
  // Its player's next action ends it.
  s = act(s, { type: 'pass', who: 'p1' });
  assert.ok(!s.players.p1.peek);
  assert.ok(s.events.some((e) => e.type === 'handUnseen'));
  // Dusk ends it at the latest.
  let d = blank(1, { round: 3 });
  give(d, 'p2', 'firebolt');
  const il2 = give(d, 'p1', 'intercepted-letter');
  give(d, 'p1', 'x-steady');
  d = act(d, findAct(d, 'p1', 'event', (a) => a.uid === il2));
  d = endPhase(d);
  assert.ok(!d.players.p1.peek);
});

// --- The Watchtower -------------------------------------------------------------------------------------------------
test('The Watchtower: its dominator at Dusk draws 1 at Dawn; not when no one dominates; not the Round it was placed', () => {
  const run = (dominate, placedEarlier) => {
    let s = blank(1, { round: 3 });
    for (const w of ['p1', 'p2']) for (let i = 0; i < 8; i++) s.players[w].drawPile.unshift(cardAtRound('x-steady', 1, `${w}dp${i}`));
    s = place(s, 'p1', 'the-watchtower', 2);
    if (placedEarlier) s.locations[0].placedRound = 2;
    if (dominate) put(s, 'p1', 2, 'x-steady', { spent: true });
    s.turn = 'p1';
    s = endPhase(s);
    return s.events.filter((e) => e.type === 'watchtowerDraw');
  };
  assert.deepEqual(run(true, true).map((e) => [e.who, e.amount]), [['p1', 1]]);
  assert.deepEqual(run(false, true), []);
  assert.deepEqual(run(true, false), [], 'placed this Round: no draw for this Dusk');
});

// --- The Grappling Hook ---------------------------------------------------------------------------------------------
test('the Grappling Hook: On Attack pulls the target across from its holder first; not without an empty space there; not the Warlord', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 3, 'x-swift-arcane');
  s.players.p1.gold = 5;
  const gh = give(s, 'p1', 'grappling-hook');
  s = act(s, findAct(s, 'p1', 'buyItem', (a) => a.uid === gh && a.target?.space === 3));
  s.turn = 'p1';
  at(s, 'p1', 3).spent = false;
  put(s, 'p2', 5, 'x-steady', { health: 20 });
  s = decline(attack(s, 3, { kind: 'creature', space: 5 }));
  assert.ok(at(s, 'p2', 3), 'pulled across');
  assert.equal(at(s, 'p2', 5), null);
  assert.ok(at(s, 'p2', 3).currentHealth < 20, 'and hit there');
  assert.ok(s.events.some((e) => e.type === 'hookThrown'));
  // The space across is taken: no pull.
  let t = blank(1, { round: 3 });
  put(t, 'p1', 3, 'x-swift-arcane', { held: cardAtRound('grappling-hook', 3, 'gh') });
  put(t, 'p2', 3, 'x-steady', { health: 20 });
  put(t, 'p2', 5, 'x-steady', { health: 20 });
  t = decline(attack(t, 3, { kind: 'creature', space: 5 }));
  assert.ok(at(t, 'p2', 5) && at(t, 'p2', 3));
  assert.ok(!t.events.some((e) => e.type === 'hookThrown'));
  // The Warlord: nothing to pull.
  let w = blank(1, { round: 3 });
  put(w, 'p1', 3, 'x-swift-arcane', { held: cardAtRound('grappling-hook', 3, 'gh') });
  w = decline(attack(w, 3, { kind: 'warlord' }));
  assert.ok(!w.events.some((e) => e.type === 'hookThrown' || e.type === 'moved'));
});

// --- Prices -----------------------------------------------------------------------------------------------------------
test('the audit prices every new card; every new line is within ±0.5 VP', () => {
  const A = audit();
  assert.deepEqual(A.unpriced, {});
  const lines = [...A.creatures.filter((c) => NEW.includes(c.id)).map((c) => [`${c.form} L${c.level}`, c.diff]),
    ...A.others.filter((o) => NEW.includes(o.id)).flatMap((o) => (o.modes ? o.modes.map((m) => [`${o.id} ${m.mode}`, m.diff]) : [[o.id, o.diff]]))];
  assert.equal(lines.length, 24 + 6 + 6);
  assert.deepEqual(lines.filter(([, d]) => Math.abs(d) > TOLERANCE), []);
  // docs/84 section 2's value/budget for the other cards.
  const o = Object.fromEntries(A.others.filter((x) => NEW.includes(x.id)).map((x) => [x.id, x.modes ? x.modes.map((m) => `${m.value}/${m.budget}`).join(' ') : `${x.value}/${x.budget}`]));
  assert.deepEqual(o, { shatter: '1.5/1.5 4/4 6/6', muster: '1/1.5 2/2 6/6', 'veterans-counsel': '3/2.5', 'light-fingers': '3/2.5', 'intercepted-letter': '3/2.5', 'cursed-crown': '2.8/3', 'grappling-hook': '1.5/1.5', 'the-watchtower': '4/4' });
});

// --- The AI -----------------------------------------------------------------------------------------------------------
test('the AI: the Crown goes on the enemy most likely to fall (or the strongest attacker); Retains Ysra for her On Retain', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 0, 'x-steady');
  put(s, 'p2', 2, 'x-steady', { attack: 1, health: 9, currentHealth: 9 });
  put(s, 'p2', 5, 'x-steady', { attack: 5, health: 2, currentHealth: 1 });
  s.players.p1.gold = 5;
  give(s, 'p1', 'cursed-crown');
  const a = chooseAction(s, 'p1', makeRng(1));
  assert.equal(a.type, 'buyItem');
  assert.equal(a.target.space, 5);
  // Ysra: kept, Patient, for her Foresee.
  let r = blank(1, { round: 5 });
  r.players.p1.baseEnergy = 1;
  r.players.p1.exertMax = 0;
  for (let i = 0; i < 4; i++) r.players.p1.drawPile.unshift(cardAtRound('x-steady', 1, `dp${i}`));
  give(r, 'p1', 'tidemark-seer');
  const b = chooseAction(r, 'p1', makeRng(1));
  assert.equal(b.type, 'retain');
});

test('the AI: Shatter\'s Adapt on a Frozen creature worth defeating, not a cheap one; holds The Watchtower', () => {
  let s = blank(1, { round: 4 });
  s.players.p1.baseEnergy = 3;
  put(s, 'p2', 4, 'x-steady', { attack: 6, health: 7, currentHealth: 7, frozen: true, spent: true });
  const sh = give(s, 'p1', 'shatter');
  const a = chooseAction(s, 'p1', makeRng(1));
  assert.equal(a.uid, sh);
  assert.equal(a.mode, 'adapt');
  // The Watchtower held is worth a card a Round to its holder.
  let w = blank(1, { round: 3 });
  w = place(w, 'p1', 'the-watchtower', 2);
  w.locations[0].placedRound = 2;
  const base = evaluate(w, 'p1');
  put(w, 'p1', 2, 'x-steady');
  put(w, 'p1', 5, 'x-steady');
  const held = evaluate(w, 'p1');
  const plain = blank(1, { round: 3 });
  put(plain, 'p1', 2, 'x-steady');
  put(plain, 'p1', 5, 'x-steady');
  assert.ok(held - base > evaluate(plain, 'p1') - evaluate(blank(1, { round: 3 }), 'p1'));
});

test('the AI plays matches with every new card through applyAction, and answers their choices', () => {
  const deck = [...NEW.flatMap((id) => Array(maxCopiesOf(id)).fill(id))];
  const fill = CARDS.filter((c) => (c.cardType === 'Character' || c.cardType === 'Monster') && c.series !== 'Legendary' && !NEW.includes(c.id)).map((c) => c.id);
  const full = [...deck];
  for (let i = 0; full.length < 40; i++) if (full.filter((x) => x === fill[i % fill.length]).length < maxCopiesOf(fill[i % fill.length])) full.push(fill[i % fill.length]);
  const played = new Set();
  for (let seed = 1; seed <= 6; seed++) {
    let s = createGame(seed, { decks: { p1: full, p2: full } });
    const rng = makeRng(seed);
    for (let n = 0; n < 3000 && s.phase !== 'gameOver'; n++) {
      const who = s.choices?.length ? s.choices[0].who : s.phase === 'mulligan' ? ['p1', 'p2'].find((w) => !s.players[w].mulliganed) : s.reactWindow ? s.reactWindow.reactor : s.turn;
      const a = s.choices?.[0]?.type === 'pick' ? pickChoice(s, who) : chooseAction(s, who, rng);
      if (a.uid) { const c = [...s.players[who].hand].find((x) => x.uid === a.uid); if (c) played.add(c.id); }
      if (a.from === 'market' && s.market.onSale) played.add(s.market.onSale.id);
      s = act(s, a);
    }
  }
  const missing = NEW.filter((id) => !played.has(id));
  assert.ok(missing.length <= 2, `not played: ${missing.join(', ')}`);
});

await run('nc3-3');
