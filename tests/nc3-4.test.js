// Stage NC3-4 (docs/87, docs/89): Batch 3, set 4. Vesna's Thralls, Skreel's On Wounded, the Cinderwasp's splitting, the Tor
// Giant's Territorial, Grave Pact's and Updraft's three modes, Hex of Forgetting, Last Rites, Victors' Feast, the Heartwood
// Seed, Viper's Kiss and The Riven Spire; the 12 cards' and two tokens' data, rarity and prices; and the AI with them.
import { test, run, assert, blank, put, give, act, endPhase, legalActions } from './helpers.js';
import { readFileSync } from 'node:fs';
import { defineCards, cardDef, cardAtRound } from '../src/engine/cards.js';
import { CARDS, TOKENS } from '../src/data/cards.js';
import { createGame, drainTriggers, attackTargets } from '../src/engine/game.js';
import { viewFor } from '../src/engine/view.js';
import { maxCopiesOf } from '../src/engine/decks.js';
import { TOKEN_KEYWORDS } from '../src/engine/wording.js';
import { chooseAction, pickChoice } from '../src/ai/ai.js';
import { makeRng } from '../src/engine/random.js';
import { audit, TOLERANCE } from '../tools/balance-audit.mjs';

defineCards(CARDS);

export const NEW = ['gravebind-necromancer', 'brinepact-warlock', 'cinderwasp-brood', 'tor-giant', 'grave-pact', 'updraft', 'hex-of-forgetting', 'last-rites', 'victors-feast', 'heartwood-seed', 'vipers-kiss', 'the-riven-spire'];
const decline = (s) => { while (s.reactWindow && !s.choices?.length) s = act(s, { type: 'decline', who: s.reactWindow.reactor }); return s; };
const pick = (s, key, who = s.choices[0].who) => act(s, { type: 'pick', who, key });
const keys = (s) => s.choices?.[0]?.options.map((o) => o.key) ?? [];
const findAct = (s, who, type, f) => legalActions(s, who, type).find(f);
const place = (s, who, id, start) => { s.turn = who; const uid = give(s, who, id); return act(s, { type: 'placeLocation', who, uid, start }); };
const attack = (s, from, target, who = 'p1') => { s.turn = who; return act(s, { type: 'attack', who, from, target }); };
const at = (s, who, space) => s.players[who].row[space];
const stock = (s, who, n = 8) => { for (let i = 0; i < n; i++) s.players[who].drawPile.unshift(cardAtRound('x-steady', 1, `${who}dp${i}-${Math.random()}`)); };

// --- The data ------------------------------------------------------------------------------------------------------
test('the 12 cards and 2 tokens match docs/87: rarities, copy limits, stats, text; every card has a rarity', () => {
  const R = JSON.parse(readFileSync('docs/balance/rarity.json', 'utf8'));
  const want = { 'gravebind-necromancer': 'Epic', 'brinepact-warlock': 'Rare', 'cinderwasp-brood': 'Rare', 'tor-giant': 'Common', 'grave-pact': 'Epic', updraft: 'Common',
    'hex-of-forgetting': 'Rare', 'last-rites': 'Common', 'victors-feast': 'Rare', 'heartwood-seed': 'Rare', 'vipers-kiss': 'Common', 'the-riven-spire': 'Rare' };
  for (const id of NEW) {
    assert.equal(cardDef(id).rarity, want[id], id);
    assert.equal(R[id], want[id], id);
    assert.equal(maxCopiesOf(id), { Common: 3, Rare: 2, Epic: 1 }[want[id]], id);
  }
  assert.ok(CARDS.every((c) => c.rarity), 'every card has a rarity');
  const lv = (id) => cardDef(id).forms.flatMap((f) => Object.entries(f.levels).map(([l, e]) => `${f.id} ${l}: ${e.attack}/${e.health} c${e.cost}`));
  assert.deepEqual(lv('gravebind-necromancer'), ['gravebind-acolyte 1: 1/2 c1', 'gravebind-acolyte 2: 1/2 c1', 'gravebind-necromancer 3: 2/2 c2', 'gravebind-necromancer 4: 2/4 c3', 'gravebind-deathcaller 5: 3/5 c4', 'gravebind-deathcaller 6: 3/3 c4']);
  assert.deepEqual(lv('brinepact-warlock'), ['brinepact-initiate 1: 1/2 c1', 'brinepact-initiate 2: 1/2 c1', 'brinepact-warlock 3: 1/3 c2', 'brinepact-warlock 4: 2/6 c3', 'brinepact-hexlord 5: 2/3 c3', 'brinepact-hexlord 6: 3/4 c4']);
  assert.deepEqual(lv('cinderwasp-brood'), ['cinderwasp-brood 2: 1/2 c1', 'cinderwasp-brood 3: 2/3 c2', 'cinderwasp-swarm 4: 2/2 c2', 'cinderwasp-swarm 5: 4/4 c3', 'cinderwasp-hive 6: 2/3 c4', 'cinderwasp-hive 7: 3/4 c5']);
  assert.deepEqual(lv('tor-giant'), ['tor-giant-youngling 2: 2/3 c1', 'tor-giant-youngling 3: 3/4 c2', 'tor-giant 4: 3/4 c2', 'tor-giant 5: 5/6 c3', 'tor-giant-elder 6: 4/5 c4', 'tor-giant-elder 7: 5/6 c5']);
  const d = (id) => cardDef(id);
  const card = (id) => [d(id).series, d(id).speed, d(id).attackKind, d(id).guard, d(id).prime, d(id).traits.realm];
  assert.deepEqual(card('gravebind-necromancer'), ['Light', 'Slow', 'Arcane', null, 5, 'The Frostmarch']);
  assert.deepEqual(card('brinepact-warlock'), ['Light', 'Steady', 'Arcane', null, 4, 'The Sunken Coast']);
  assert.deepEqual(card('cinderwasp-brood'), ['Mid', 'Swift', 'Martial', null, 5, 'The Emberwastes']);
  assert.deepEqual(card('tor-giant'), ['Mid', 'Slow', 'Martial', 'Shield', 5, 'The Crownlands']);
  assert.deepEqual([d('gravebind-necromancer').traits.class, d('gravebind-necromancer').traits.race, d('brinepact-warlock').traits.class, d('brinepact-warlock').traits.race], ['Necromancer', 'Human', 'Warlock', 'Goblin']);
  assert.deepEqual([d('cinderwasp-brood').traits.kind, d('tor-giant').traits.kind, d('grave-pact').traits.class, d('updraft').traits.class], ['Swarm', 'Giant', 'Necromancer', 'Druid']);
  assert.deepEqual([d('heartwood-seed').price, d('heartwood-seed').kind, d('vipers-kiss').price, d('vipers-kiss').kind, d('the-riven-spire').width, d('the-riven-spire').rounds], [2, 'Held', 1, 'Consumed', 2, 4]);
  assert.deepEqual(Object.fromEntries(['grave-pact', 'updraft'].map((id) => [id, Object.values(d(id).modes).map((m) => m.cost)])), { 'grave-pact': [1, 2, 3], updraft: [1, 1, 3] });
  // The text, word for word, from docs/87's tables (the generated wording; docs/cards.json is checked by wording.test).
  const doc = readFileSync('docs/87-batch3-set4.md', 'utf8').replace(/\*\*/g, '');
  const plain = (t) => t.replace(/\*\*/g, '');
  for (const id of ['grave-pact', 'updraft']) for (const m of Object.values(d(id).modes)) assert.ok(doc.includes(plain(m.text)), `${id}: ${m.text}`);
  for (const id of ['hex-of-forgetting', 'last-rites', 'victors-feast', 'heartwood-seed', 'vipers-kiss']) assert.ok(doc.includes(plain(d(id).text)), `${id}: ${d(id).text}`);
  for (const id of ['gravebind-necromancer', 'brinepact-warlock', 'cinderwasp-brood', 'tor-giant']) for (const f of d(id).forms) for (const l of f.text) assert.ok(doc.includes(plain(l).replace(/\.$/, '')), `${f.id}: ${l}`);
  // The tokens: 1/1, no guard; the Thrall Slow, Martial, Undead; the Cinderwasp Swift, Martial, Venom, Swarm.
  const tk = Object.fromEntries(TOKENS.map((t) => [t.id, [t.attack, t.health, t.speed, t.attackKind, t.guard, Object.values(t.traits)[0], Object.keys(t.keywords ?? {}).join()]]));
  assert.deepEqual(tk.thrall, [1, 1, 'Slow', 'Martial', null, 'Undead', '']);
  assert.deepEqual(tk.cinderwasp, [1, 1, 'Swift', 'Martial', null, 'Swarm', 'venom']);
  assert.deepEqual(TOKEN_KEYWORDS.cinderwasp, Object.keys(TOKENS.find((t) => t.id === 'cinderwasp').keywords));
  for (const t of ['thrall', 'cinderwasp']) assert.equal(maxCopiesOf(t), 0, `${t} is never in a deck`);
});

// --- Vesna ----------------------------------------------------------------------------------------------------------
test('Vesna: another creature of hers defeated leaves a 1/1 Thrall in its space; once each Round; tokens count; resets at Dawn', () => {
  let s = blank(1, { round: 3 });
  const v = put(s, 'p1', 0, 'gravebind-necromancer', { level: 1, spent: true });
  put(s, 'p1', 3, 'x-steady', { health: 1, spent: true });
  put(s, 'p1', 5, 'x-steady', { health: 1, spent: true });
  put(s, 'p2', 3, 'x-swift');
  put(s, 'p2', 5, 'x-swift');
  s = decline(attack(s, 3, { kind: 'creature', space: 3 }, 'p2'));
  const t = at(s, 'p1', 3);
  assert.ok(t?.token && t.id === 'thrall', 'a Thrall where it fell');
  assert.deepEqual([t.attack, t.health, t.spent], [1, 1, true]);
  assert.equal(at(s, 'p1', 0).thrallRound, s.round);
  assert.ok(s.events.some((e) => e.type === 'thrallRises' && e.lane === 3));
  // Once each Round.
  s = decline(attack(s, 5, { kind: 'creature', space: 5 }, 'p2'));
  assert.equal(at(s, 'p1', 5), null, 'no second Thrall this Round');
  // Next Round: the Thrall (a token) falls, and a new one rises.
  s = endPhase(s);
  assert.equal(s.round, 4);
  at(s, 'p2', 3).spent = false;
  const old = at(s, 'p1', 3).uid;
  s = decline(attack(s, 3, { kind: 'creature', space: 3 }, 'p2'));
  assert.ok(at(s, 'p1', 3)?.id === 'thrall' && at(s, 'p1', 3).uid !== old, 'a token counts, and the Round\'s one is back');
  assert.equal(v.uid, at(s, 'p1', 0).uid);
});

test('Vesna: not for herself; each form\'s Thrall (2/1; the Prime\'s with Undying); a Monster\'s lane nearer her; no room uses nothing up', () => {
  // Herself: nothing.
  let s = blank(1, { round: 3 });
  put(s, 'p1', 3, 'gravebind-necromancer', { level: 1, health: 1, spent: true });
  put(s, 'p2', 3, 'x-swift');
  s = decline(attack(s, 3, { kind: 'creature', space: 3 }, 'p2'));
  assert.equal(at(s, 'p1', 3), null);
  // The Necromancer's 2/1; the Deathcaller's 2/1 with Undying, which saves it once.
  for (const [level, undying] of [[3, false], [5, true]]) {
    let t = blank(1, { round: 3 });
    put(t, 'p1', 0, 'gravebind-necromancer', { level, spent: true });
    put(t, 'p1', 3, 'x-steady', { health: 1, spent: true });
    put(t, 'p2', 3, 'x-swift');
    t = decline(attack(t, 3, { kind: 'creature', space: 3 }, 'p2'));
    const th = at(t, 'p1', 3);
    assert.deepEqual([th.id, th.attack, th.health, !!th.keywords.undying], ['thrall', 2, 1, undying], `Level ${level}`);
    if (undying) {
      put(t, 'p2', 4, 'x-swift');
      t = decline(attack(t, 4, { kind: 'creature', space: 3 }, 'p2'));
      assert.equal(at(t, 'p1', 3)?.currentHealth, 1, 'the Prime Thrall\'s Undying');
      assert.ok(t.events.some((e) => e.type === 'undying'));
    }
  }
  // A 2-lane Monster: the lane nearer Vesna.
  for (const [vesna, lane] of [[7, 5], [0, 4]]) {
    let m = blank(1, { round: 4 });
    put(m, 'p1', vesna, 'gravebind-necromancer', { level: 1, spent: true });
    put(m, 'p1', 4, 'cinderwasp-brood', { level: 3, health: 1, spent: true });
    put(m, 'p2', 4, 'x-swift');
    m = decline(attack(m, 4, { kind: 'creature', space: 4 }, 'p2'));
    assert.equal(at(m, 'p1', lane)?.id, 'thrall', `Vesna at ${vesna}: lane ${lane}`);
  }
  // No room (another effect filled the space first): nothing, and the Round's one is still there.
  const n = blank(1, { round: 3 });
  const v = put(n, 'p1', 0, 'gravebind-necromancer', { level: 1, spent: true });
  put(n, 'p1', 3, 'x-steady', { spent: true });
  n.triggers.push({ who: 'p1', space: 0, uid: v.uid, trig: null, card: null, point: 'thrall', ctx: { lane: 3, stats: { attack: 1, health: 1 }, fell: 'X' }, depth: 0 });
  drainTriggers(n);
  assert.equal(at(n, 'p1', 3).id, 'x-steady');
  assert.equal(at(n, 'p1', 0).thrallRound, undefined);
});

// --- Skreel ---------------------------------------------------------------------------------------------------------
test('Skreel: each wound he survives draws 1 and (the Warlock) +1 Attack for good: two hits, twice; the Hexlord\'s Frenzy', () => {
  let s = blank(1, { round: 3 });
  stock(s, 'p1');
  const sk = put(s, 'p1', 2, 'brinepact-warlock', { level: 3, health: 9, spent: true });
  const a0 = sk.attack;
  const h0 = s.players.p1.hand.length;
  put(s, 'p2', 2, 'x-swift');
  put(s, 'p2', 4, 'x-swift');
  s = decline(attack(s, 2, { kind: 'creature', space: 2 }, 'p2'));
  s = decline(attack(s, 4, { kind: 'creature', space: 2 }, 'p2'));
  assert.equal(s.players.p1.hand.length, h0 + 2, 'two draws');
  assert.equal(at(s, 'p1', 2).attack, a0 + 2, '+1 Attack for good, twice');
  // The Initiate draws only; the Hexlord's Frenzy adds +2 while damaged.
  let i = blank(1, { round: 3 });
  stock(i, 'p1');
  put(i, 'p1', 2, 'brinepact-warlock', { level: 1, health: 9, spent: true });
  put(i, 'p2', 2, 'x-swift');
  i = decline(attack(i, 2, { kind: 'creature', space: 2 }, 'p2'));
  assert.equal(at(i, 'p1', 2).attack, 1);
  let x = blank(1, { round: 3 });
  stock(x, 'p1');
  put(x, 'p1', 2, 'brinepact-warlock', { level: 5, health: 9, spent: true });
  put(x, 'p2', 2, 'x-swift');
  x = decline(attack(x, 2, { kind: 'creature', space: 2 }, 'p2'));
  assert.equal(at(x, 'p1', 2).attack, 2 + 1 + 2, '2, +1 for good, +2 Frenzy');
});

// --- The Cinderwasp -------------------------------------------------------------------------------------------------
test('the Cinderwasp: a wound sends a 1/1 Cinderwasp with Venom beside the Monster: its player picks of two; one space; none; the Hive fills each', () => {
  const setup = (level, fill = []) => {
    const s = blank(1, { round: 4 });
    put(s, 'p1', 2, 'cinderwasp-brood', { level, health: 9, spent: true });
    for (const l of fill) put(s, 'p1', l, 'x-steady', { spent: true });
    put(s, 'p2', 2, 'x-swift');
    return decline(attack(s, 2, { kind: 'creature', space: 2 }, 'p2'));
  };
  // Two empty spaces (beyond each end of the 2-lane Monster): its player picks.
  let s = setup(2);
  assert.equal(s.choices?.[0]?.who, 'p1');
  assert.deepEqual(keys(s), ['tok:1', 'tok:4']);
  s = decline(pick(s, 'tok:4'));
  const w = at(s, 'p1', 4);
  assert.deepEqual([w.id, w.attack, w.health, !!w.keywords.venom, w.speed], ['cinderwasp', 1, 1, true, 'Swift']);
  // One empty space: at once.
  const one = setup(2, [1]);
  assert.ok(!one.choices?.length);
  assert.equal(at(one, 'p1', 4)?.id, 'cinderwasp');
  // None: nothing.
  const none = setup(2, [1, 4]);
  assert.ok(!none.choices?.length);
  assert.ok(!none.events.some((e) => e.type === 'tokenCreated'));
  // The Hive: one in each empty space.
  const hive = setup(6);
  assert.deepEqual([at(hive, 'p1', 1)?.id, at(hive, 'p1', 4)?.id], ['cinderwasp', 'cinderwasp']);
  // A Cinderwasp's Venom: the creature it damages becomes Spent.
  let v = blank(1, { round: 4 });
  put(v, 'p1', 4, 'cinderwasp-brood', { level: 2 });
  Object.assign(at(v, 'p1', 4), { id: 'cinderwasp', token: true, width: 1, keywords: { venom: true } });
  put(v, 'p2', 4, 'x-steady', { health: 9 });
  v = decline(attack(v, 4, { kind: 'creature', space: 4 }));
  assert.ok(at(v, 'p2', 4).spent);
});

// --- The Tor Giant --------------------------------------------------------------------------------------------------
test('the Tor Giant: Territorial at Dusk, alone in its Location (+1 Health; +1/+1; +2/+2); not with another of yours there, a token too; not in the Wilds', () => {
  const run = (level, other = null, loc = true) => {
    let s = blank(1, { round: 4 });
    if (loc) s = place(s, 'p1', 'the-hollow-hills', 0);
    const g = put(s, 'p1', 0, 'tor-giant', { level, spent: true });
    put(s, 'p2', 1, 'x-steady', { spent: true });   // (an enemy there doesn't matter)
    if (other) { const o = put(s, 'p1', 3, 'x-steady', { spent: true }); if (other === 'token') Object.assign(o, { token: true, id: 'militia', duskRemove: true }); }
    const before = [g.attack, g.health];
    s = endPhase(s);
    const after = at(s, 'p1', 0);
    return [after.attack - before[0], after.health - before[1], s.events.some((e) => e.type === 'territorial')];
  };
  assert.deepEqual(run(2), [0, 1, true]);
  assert.deepEqual(run(4), [1, 1, true]);
  assert.deepEqual(run(6), [2, 2, true]);
  assert.deepEqual(run(4, 'creature'), [0, 0, false]);
  assert.deepEqual(run(4, 'token'), [0, 0, false], 'a token of yours there counts, a Militia removed at Dusk too');
  assert.deepEqual(run(4, null, false), [0, 0, false], 'the Wilds: no Location');
});

// --- Grave Pact and Updraft ------------------------------------------------------------------------------------------
test('Grave Pact: React (Undying and +1 Health until Dusk), Adapt (fresh Undying, +2 Health for good, again after it was used), Strat (each in a Location)', () => {
  let s = blank(1, { round: 3 });
  s.players.p1.baseEnergy = 9;
  put(s, 'p1', 3, 'x-steady', { attack: 1, health: 2, spent: true });
  const gp = give(s, 'p1', 'grave-pact');
  put(s, 'p2', 3, 'x-swift', { attack: 5 });
  s = attack(s, 3, { kind: 'creature', space: 3 }, 'p2');
  assert.equal(s.reactWindow?.reactor, 'p1');
  s = act(s, findAct(s, 'p1', 'react', (a) => a.uid === gp));
  s = decline(s);
  assert.equal(at(s, 'p1', 3)?.currentHealth, 1, 'saved by its Undying');
  assert.ok(at(s, 'p1', 3).undyingUsed);
  s = endPhase(s);
  assert.equal(at(s, 'p1', 3).health, 2, 'the +1 Health ends at Dusk');
  assert.ok(!at(s, 'p1', 3).tempKw?.undying, 'the Undying too');
  // Adapt: a fresh Undying for a creature that used one, +2 Health for good.
  let a = structuredClone(s);
  a.turn = 'p1';
  a.players.p1.baseEnergy = 9;
  const gp2 = give(a, 'p1', 'grave-pact');
  a = decline(act(a, findAct(a, 'p1', 'action', (x) => x.uid === gp2 && x.mode === 'adapt' && x.target.space === 3)));
  const c = at(a, 'p1', 3);
  assert.ok(!c.undyingUsed && c.permKw?.undying);
  assert.equal(c.health, 4);
  put(a, 'p2', 5, 'x-swift', { attack: 9 });
  a = decline(attack(a, 5, { kind: 'creature', space: 3 }, 'p2'));
  assert.equal(at(a, 'p1', 3)?.currentHealth, 1, 'Undying again');
  // Strat: each creature of yours in a Location, at Dusk.
  let t = blank(1, { round: 4 });
  t = place(t, 'p1', 'the-hollow-hills', 0);
  t.players.p1.baseEnergy = 9;
  put(t, 'p1', 0, 'x-steady', { attack: 1, health: 2, spent: true });
  put(t, 'p1', 2, 'x-steady', { attack: 1, health: 2, spent: true });
  put(t, 'p1', 5, 'x-steady', { attack: 1, health: 2, spent: true });
  const gp3 = give(t, 'p1', 'grave-pact');
  t.turn = 'p1';
  t = decline(act(t, findAct(t, 'p1', 'action', (x) => x.uid === gp3 && x.mode === 'strat' && x.target.space === 0)));
  t = endPhase(t);
  for (const l of [0, 2]) assert.deepEqual([at(t, 'p1', l).attack, at(t, 'p1', l).health, !!at(t, 'p1', l).permKw?.undying], [2, 3, true], `lane ${l}`);
  assert.deepEqual([at(t, 'p1', 5).attack, at(t, 'p1', 5).health], [1, 2], 'not outside it');
});

test('Updraft: React (Soaring, +2 Health until Dusk), Adapt (Soaring, +1 Attack for good), Strat (each of yours)', () => {
  let s = blank(1, { round: 3 });
  s.players.p1.baseEnergy = 9;
  put(s, 'p1', 3, 'x-steady', { attack: 1, health: 2, spent: true });
  const up = give(s, 'p1', 'updraft');
  put(s, 'p2', 3, 'x-swift', { attack: 3 });
  s = attack(s, 3, { kind: 'creature', space: 3 }, 'p2');
  s = decline(act(s, findAct(s, 'p1', 'react', (a) => a.uid === up)));
  assert.equal(at(s, 'p1', 3)?.currentHealth, 1, '+2 Health saved it');
  assert.ok(at(s, 'p1', 3).tempKw?.soaring);
  s = endPhase(s);
  assert.ok(!at(s, 'p1', 3).tempKw?.soaring);
  let a = blank(1, { round: 3 });
  a.players.p1.baseEnergy = 9;
  put(a, 'p1', 3, 'x-steady', { attack: 1, health: 2, spent: true });
  put(a, 'p1', 6, 'x-steady', { attack: 1, health: 2, spent: true });
  const u1 = give(a, 'p1', 'updraft');
  a = decline(act(a, findAct(a, 'p1', 'action', (x) => x.uid === u1 && x.mode === 'adapt' && x.target.space === 3)));
  assert.deepEqual([at(a, 'p1', 3).attack, !!at(a, 'p1', 3).permKw?.soaring], [2, true]);
  a.turn = 'p1';
  const u2 = give(a, 'p1', 'updraft');
  a = decline(act(a, findAct(a, 'p1', 'action', (x) => x.uid === u2 && x.mode === 'strat')));
  a = endPhase(a);
  assert.deepEqual([at(a, 'p1', 3).attack, at(a, 'p1', 6).attack, !!at(a, 'p1', 6).permKw?.soaring], [3, 2, true]);
});

// --- Hex of Forgetting --------------------------------------------------------------------------------------------------
test('Hex of Forgetting: the enemy chooses a card to Release (the choice is theirs alone); an empty hand: nothing; Ysra counts it for them', () => {
  const setup = (foeCards) => {
    const s = blank(1, { round: 3 });
    const hex = give(s, 'p1', 'hex-of-forgetting');
    give(s, 'p1', 'x-steady');
    for (const id of foeCards) give(s, 'p2', id);
    return { s, hex };
  };
  let { s, hex } = setup(['x-steady', 'x-swift']);
  const y = put(s, 'p2', 4, 'tidemark-seer', { level: 3, spent: true });
  const y0 = y.attack;
  s = act(s, findAct(s, 'p1', 'event', (a) => a.uid === hex));
  assert.equal(s.choices?.[0]?.who, 'p2', 'the enemy chooses');
  assert.equal(s.choices[0].kind, 'enemyRelease');
  assert.ok(!viewFor(s, 'p1').choices[0].options, 'p1 doesn\'t see the choice\'s cards');
  const uid = s.choices[0].options[1].uid;
  s = pick(s, s.choices[0].options[1].key);
  assert.ok(s.players.p2.released.some((c) => c.uid === uid));
  assert.equal(s.players.p2.hand.length, 1);
  assert.equal(at(s, 'p2', 4).attack, y0 + 1, 'Ysra counts the card Released for its owner');
  // An empty hand: nothing.
  let e = setup([]).s;
  e = act(e, findAct(e, 'p1', 'event', (a) => a.uid === e.players.p1.hand.find((c) => c.id === 'hex-of-forgetting').uid));
  assert.ok(!e.choices?.length);
  assert.ok(!e.events.some((x) => x.type === 'enemyReleased'));
});

test('Hex of Forgetting\'s Favour (a Warlock): its player sees the enemy\'s hand only while choosing, and chooses', () => {
  const s0 = blank(1, { round: 3 });
  const hex = give(s0, 'p1', 'hex-of-forgetting');
  const wl = give(s0, 'p1', 'brinepact-warlock');
  give(s0, 'p2', 'x-steady');
  give(s0, 'p2', 'firebolt');
  let s = act(s0, findAct(s0, 'p1', 'event', (a) => a.uid === hex && a.release.includes(wl)));
  assert.equal(s.choices[0].who, 'p1');
  assert.equal(s.choices[0].kind, 'hexChoose');
  assert.deepEqual(viewFor(s, 'p1').choices[0].options.map((o) => o.card.id).sort(), ['firebolt', 'x-steady']);
  assert.ok(!viewFor(s, 'p2').choices[0].options, 'the enemy doesn\'t see the options');
  const fb = s.choices[0].options.find((o) => o.card.id === 'firebolt');
  s = pick(s, fb.key);
  assert.deepEqual(s.players.p2.hand.map((c) => c.id), ['x-steady']);
  assert.ok(s.players.p2.released.some((c) => c.id === 'firebolt'));
  assert.ok(!s.choices?.length, 'the look ends with the choice');
});

// --- Last Rites ------------------------------------------------------------------------------------------------------
test('Last Rites: "On Defeat: Draw 2 cards" for good (the Favour +1 Health); lost to "loses its abilities"; never a token', () => {
  let s = blank(1, { round: 3 });
  stock(s, 'p1');
  put(s, 'p1', 3, 'x-steady', { health: 1, spent: true });
  const tok = put(s, 'p1', 5, 'x-steady', { spent: true });
  Object.assign(tok, { token: true, id: 'militia' });
  const lr = give(s, 'p1', 'last-rites');
  give(s, 'p1', 'x-steady');
  assert.ok(!legalActions(s, 'p1', 'event').some((a) => a.uid === lr && a.target?.space === 5), 'not a token');
  s = act(s, findAct(s, 'p1', 'event', (a) => a.uid === lr && a.target?.space === 3));
  const h0 = s.players.p1.hand.length;
  put(s, 'p2', 3, 'x-swift');
  s = decline(attack(s, 3, { kind: 'creature', space: 3 }, 'p2'));
  assert.equal(at(s, 'p1', 3), null);
  assert.equal(s.players.p1.hand.length, h0 + 2, 'draws 2 on defeat');
  // The Favour (a Cleric): and +1 Health for good.
  let f = blank(1, { round: 3 });
  put(f, 'p1', 3, 'x-steady', { health: 2, spent: true });
  const lr2 = give(f, 'p1', 'last-rites');
  const cl = give(f, 'p1', 'x-shield');   // (a Cleric)
  f = act(f, findAct(f, 'p1', 'event', (a) => a.uid === lr2 && a.release.includes(cl) && a.target?.space === 3));
  assert.equal(at(f, 'p1', 3).health, 3);
  // Lost to "loses its abilities" (Dispel's Adapt).
  let d = blank(1, { round: 3 });
  stock(d, 'p1');
  put(d, 'p1', 3, 'x-steady', { health: 1, spent: true });
  const lr3 = give(d, 'p1', 'last-rites');
  give(d, 'p1', 'x-steady');
  d = act(d, findAct(d, 'p1', 'event', (a) => a.uid === lr3));
  d.turn = 'p2';
  d.players.p2.baseEnergy = 9;
  const dp = give(d, 'p2', 'dispel');
  d = decline(act(d, findAct(d, 'p2', 'action', (a) => a.uid === dp && a.mode === 'adapt' && a.target?.space === 3)));
  const h1 = d.players.p1.hand.length;
  put(d, 'p2', 3, 'x-swift');
  d = decline(attack(d, 3, { kind: 'creature', space: 3 }, 'p2'));
  assert.equal(at(d, 'p1', 3), null);
  assert.equal(d.players.p1.hand.length, h1, 'no draw: it lost the gained On Defeat');
});

// --- Victors' Feast --------------------------------------------------------------------------------------------------
test('Victors\' Feast: at the next Dusk, after dominance, draw 1 for each Location dominated (the Last Battle too); kept through that Dusk', () => {
  const run = (lastBattle) => {
    let s = blank(1, { round: 4 });
    stock(s, 'p1', 20);
    if (lastBattle) s.lastBattle = { startedRound: 4, reason: 'test' };
    else { s = place(s, 'p1', 'the-hollow-hills', 0); s = place(s, 'p2', 'the-watchtower', 5); }
    put(s, 'p1', 1, 'x-steady', { spent: true });
    if (!lastBattle) put(s, 'p1', 6, 'x-steady', { spent: true });
    s.turn = 'p1';
    const vf = give(s, 'p1', 'victors-feast');
    give(s, 'p1', 'x-steady');
    s = act(s, findAct(s, 'p1', 'event', (a) => a.uid === vf));
    s = endPhase(s);
    const e = s.events.find((x) => x.type === 'feast');
    return [e.locations, e.amount, s.players.p1.hand.length];
  };
  const [n, k, hand] = run(false);
  assert.deepEqual([n, k], [2, 2]);
  assert.equal(hand, 7 + 2, 'the 2 drawn at Dusk stay through its discard, and don\'t cut the Dawn draw');
  assert.deepEqual(run(true).slice(0, 2), [1, 1], 'the Last Battle counts as one');
});

// --- Heartwood Seed and Viper's Kiss ---------------------------------------------------------------------------------
test('Heartwood Seed: Regrow 1, then +1/+1 for good at each Dawn; Viper\'s Kiss: Venom and +1 Attack until Dusk', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 2, 'x-steady', { attack: 2, health: 5, currentHealth: 3, spent: true });
  s.players.p1.gold = 9;
  const hs = give(s, 'p1', 'heartwood-seed');
  s = act(s, findAct(s, 'p1', 'buyItem', (a) => a.uid === hs && a.target?.space === 2));
  s = endPhase(s);
  const c = at(s, 'p1', 2);
  assert.deepEqual([c.attack, c.health, c.currentHealth], [3, 6, 5], 'Regrow 1 (3→4), then +1/+1');
  assert.ok(s.events.some((e) => e.type === 'heartwoodGrows'));
  let v = blank(1, { round: 3 });
  put(v, 'p1', 2, 'x-steady', { attack: 2, health: 5, spent: true });
  v.players.p1.gold = 9;
  const vk = give(v, 'p1', 'vipers-kiss');
  v = act(v, findAct(v, 'p1', 'buyItem', (a) => a.uid === vk && a.target?.space === 2));
  assert.deepEqual([at(v, 'p1', 2).attack, !!at(v, 'p1', 2).tempKw?.venom], [3, true]);
  v = endPhase(v);
  assert.deepEqual([at(v, 'p1', 2).attack, !!at(v, 'p1', 2).tempKw?.venom], [2, false]);
});

// --- The Riven Spire ------------------------------------------------------------------------------------------------
test('The Riven Spire: attacks there are Arcane: a Martial attack ignores a Shield there and is guarded by a Ward; its guard unchanged', () => {
  const targets = (guardId, spire) => {
    let s = blank(1, { round: 3 });
    if (spire) s = place(s, 'p2', 'the-riven-spire', 2);
    else s = place(s, 'p2', 'the-watchtower', 2);
    put(s, 'p1', 2, 'x-swift');
    put(s, 'p2', 2, guardId, { spent: true });
    put(s, 'p2', 3, 'x-steady', { spent: true });
    return attackTargets(s, 'p1', 2).map((t) => (t.kind === 'creature' ? t.space : 'W'));
  };
  assert.ok(!targets('x-shield', false).includes(3), 'a Shield guards against a Martial attack elsewhere');
  assert.ok(targets('x-shield', true).includes(3), 'not in the Spire');
  assert.ok(targets('x-ward', false).includes(3), 'a Ward doesn\'t guard against Martial elsewhere');
  assert.ok(!targets('x-ward', true).includes(3), 'in the Spire it does');
  // Its own attack kind and guard are unchanged; it leaves the Spire, its attacks are its own again.
  let s = blank(1, { round: 3 });
  s = place(s, 'p1', 'the-riven-spire', 2);
  const g = put(s, 'p1', 2, 'tor-giant', { level: 4 });
  assert.equal(at(s, 'p1', 2).locKind, 'Arcane');
  assert.equal(g.attackKind, 'Martial');
  assert.equal(g.guard, 'Shield');
});

// --- Prices -----------------------------------------------------------------------------------------------------------
test('the audit prices every new card; every new line is within ±0.5 VP', () => {
  const A = audit();
  assert.deepEqual(A.unpriced, {});
  const lines = [...A.creatures.filter((c) => NEW.includes(c.id)).map((c) => [`${c.form} L${c.level}`, c.diff]),
    ...A.others.filter((o) => NEW.includes(o.id)).flatMap((o) => (o.modes ? o.modes.map((m) => [`${o.id} ${m.mode}`, m.diff]) : [[o.id, o.diff]]))];
  assert.equal(lines.length, 24 + 6 + 6);
  assert.deepEqual(lines.filter(([, d]) => Math.abs(d) > TOLERANCE), []);
  // docs/87 section 2's value/budget for the other cards.
  const o = Object.fromEntries(A.others.filter((x) => NEW.includes(x.id)).map((x) => [x.id, x.modes ? x.modes.map((m) => `${m.value}/${m.budget}`).join(' ') : `${x.value}/${x.budget}`]));
  assert.deepEqual(o, { 'grave-pact': '1.5/1.5 4/4 6/6', updraft: '1.5/1.5 2/2 6/6', 'hex-of-forgetting': '2/2.5', 'last-rites': '3/2.5', 'victors-feast': '3/2.5', 'heartwood-seed': '3.2/3', 'vipers-kiss': '1.25/1.5', 'the-riven-spire': '4/4' });
});

// --- The AI -----------------------------------------------------------------------------------------------------------
test('the AI plays matches with every new card through applyAction, and answers their choices', () => {
  const deck = [...NEW.flatMap((id) => Array(maxCopiesOf(id)).fill(id))];
  const fill = CARDS.filter((c) => (c.cardType === 'Character' || c.cardType === 'Monster') && c.series !== 'Legendary' && !NEW.includes(c.id)).map((c) => c.id);
  const full = [...deck];
  for (let i = 0; full.length < 40; i++) if (full.filter((x) => x === fill[i % fill.length]).length < maxCopiesOf(fill[i % fill.length])) full.push(fill[i % fill.length]);
  const played = new Set();
  const seen = new Set();
  for (let seed = 1; seed <= 6; seed++) {
    let s = createGame(seed, { decks: { p1: full, p2: full } });
    const rng = makeRng(seed);
    for (let n = 0; n < 3000 && s.phase !== 'gameOver'; n++) {
      const who = s.choices?.length ? s.choices[0].who : s.phase === 'mulligan' ? ['p1', 'p2'].find((w) => !s.players[w].mulliganed) : s.reactWindow ? s.reactWindow.reactor : s.turn;
      const a = s.choices?.[0]?.type === 'pick' ? pickChoice(s, who) : chooseAction(s, who, rng);
      if (a.uid) { const c = [...s.players[who].hand].find((x) => x.uid === a.uid); if (c) played.add(c.id); }
      if (a.from === 'market' && s.market.onSale) played.add(s.market.onSale.id);
      s = act(s, a);
      for (const e of s.events) seen.add(e.type);
    }
  }
  const missing = NEW.filter((id) => !played.has(id));
  assert.ok(missing.length <= 2, `not played: ${missing.join(', ')}`);
  assert.ok(seen.has('tokenCreated'), 'tokens made in play');
});

test('the AI: keeps Vesna back while its others trade; lets Skreel and the Cinderwasp take hits they survive; saves Grave Pact for a creature about to fall', () => {
  // Vesna and a fighter both Ready, each across an enemy that would trade with it: the fighter attacks, Vesna stays.
  let s = blank(1, { round: 4 });
  put(s, 'p1', 1, 'gravebind-necromancer', { level: 3 });
  put(s, 'p1', 4, 'x-swift', { attack: 3, health: 3, currentHealth: 3 });
  put(s, 'p2', 1, 'x-steady', { attack: 2, health: 2, currentHealth: 2, spent: true });
  put(s, 'p2', 4, 'x-steady', { attack: 3, health: 3, currentHealth: 3, spent: true });
  const a = chooseAction(s, 'p1', makeRng(1));
  assert.equal(a.type, 'attack');
  assert.equal(a.from, 4, 'the fighter trades; Vesna stays back');
  // Skreel and the Cinderwasp attacked by what they survive: no React spent on them.
  for (const [id, level] of [['brinepact-warlock', 3], ['cinderwasp-brood', 3]]) {
    let r = blank(1, { round: 4, turn: 'p2' });
    r.players.p1.baseEnergy = 5;
    put(r, 'p1', 2, id, { level, health: 4, currentHealth: 4, spent: true });
    give(r, 'p1', 'grave-pact');
    give(r, 'p1', 'updraft');
    for (let i = 0; i < 4; i++) r.players.p1.drawPile.unshift(cardAtRound('x-steady', 1, `dp${i}`));
    put(r, 'p2', 2, 'x-swift', { attack: 2 });
    r = attack(r, 2, { kind: 'creature', space: 2 }, 'p2');
    assert.equal(r.reactWindow?.reactor, 'p1');
    assert.equal(chooseAction(r, 'p1', makeRng(1)).type, 'decline', `${id}: takes the hit`);
  }
  // Grave Pact's React: held when the hit isn't lethal; played when it is.
  for (const [hit, react] of [[2, false], [6, true]]) {
    let r = blank(1, { round: 4, turn: 'p2' });
    r.players.p1.baseEnergy = 5;
    put(r, 'p1', 2, 'x-steady', { attack: 4, health: 5, currentHealth: 5, spent: true });
    const gp = give(r, 'p1', 'grave-pact');
    put(r, 'p2', 2, 'x-swift', { attack: hit });
    r = attack(r, 2, { kind: 'creature', space: 2 }, 'p2');
    const c = chooseAction(r, 'p1', makeRng(1));
    assert.equal(c.type === 'react' && c.uid === gp, react, `a hit of ${hit}`);
  }
});

test('the AI: leaves the Tor Giant alone in a Location; Hex when the enemy holds few cards; a Shield out of The Riven Spire, a Ward into it', () => {
  // The Tor Giant alone in the Hollow Hills: another creature is summoned outside it.
  let s = blank(1, { round: 4 });
  s = place(s, 'p1', 'the-hollow-hills', 0);
  s.turn = 'p1';
  s.players.p1.baseEnergy = 3;
  put(s, 'p1', 0, 'tor-giant', { level: 4, spent: true });
  const x = give(s, 'p1', 'x-steady');
  const a = chooseAction(s, 'p1', makeRng(1));
  assert.equal(a.type, 'summon');
  assert.equal(a.uid, x);
  assert.ok(a.space > 3, `summoned at ${a.space}, outside the Tor Giant's Location`);
  // Hex: when the enemy holds one card, yes; seven, no.
  for (const [n, want] of [[1, true], [7, false]]) {
    const h = blank(1, { round: 4 });
    h.players.p1.baseEnergy = 0;
    h.players.p1.exertMax = 0;
    const hex = give(h, 'p1', 'hex-of-forgetting');
    give(h, 'p1', 'x-steady');
    give(h, 'p1', 'x-steady');
    for (let i = 0; i < n; i++) give(h, 'p2', 'x-steady');
    const b = chooseAction(h, 'p1', makeRng(1));
    assert.equal(b.type === 'event' && b.uid === hex, want, `${n} cards in the enemy's hand`);
  }
  // The Riven Spire at 2-3: a Shield is summoned outside it; a Ward into it.
  for (const [id, inside] of [['x-shield', false], ['x-ward', true]]) {
    let r = blank(1, { round: 4 });
    r = place(r, 'p2', 'the-riven-spire', 2);
    r.turn = 'p1';
    r.players.p1.baseEnergy = 3;
    // (p1 already holds the Spire, so where it stands doesn't change who dominates: only its guard does.)
    put(r, 'p1', 3, 'x-steady', { attack: 9, spent: true });
    put(r, 'p2', 6, 'x-steady', { spent: true });
    put(r, 'p2', 2, 'x-steady', { spent: true });
    const u = give(r, 'p1', id);
    const c = chooseAction(r, 'p1', makeRng(1));
    assert.equal(c.uid, u);
    assert.equal([2, 3].includes(c.space), inside, `${id} at ${c.space}`);
  }
});

run('nc3-4');
