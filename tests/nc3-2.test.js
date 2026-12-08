// Stage NC3-2 (docs/80, docs/82): Batch 3, set 2. Tokens (Saplings and Militia), Grimble's Item discount, Ketta's Exhaust
// Attack and Last Battle bonus, the Hushwing's protection from enemy spells and the Elder's Strat cancel, Dispel's three
// modes, Close Ranks' three modes, Raze, Stand Fast, Undying from The Barrow Mounds, Brewmaster's Stout and the Heirloom
// Blade; the 12 cards' data, rarity and prices; and the AI with them.
import { test, run, assert, blank, put, give, act, endPhase, legalActions } from './helpers.js';
import { readFileSync } from 'node:fs';
import { defineCards, cardDef, cardAtRound, tokenDef } from '../src/engine/cards.js';
import { CARDS, TOKENS } from '../src/data/cards.js';
import { attackTargets, priceOf, spellTargets, hasKeyword, createGame, syncBonuses } from '../src/engine/game.js';
import { maxCopiesOf } from '../src/engine/decks.js';
import { chooseAction, pickChoice } from '../src/ai/ai.js';
import { makeRng } from '../src/engine/random.js';
import { audit, TOLERANCE } from '../tools/balance-audit.mjs';

defineCards(CARDS);

const NEW = ['bramblewick-druid', 'ashpot-alchemist', 'emberforge-berserker', 'hushwing', 'close-ranks', 'dispel', 'raze', 'call-the-militia', 'stand-fast', 'brewmasters-stout', 'heirloom-blade', 'the-barrow-mounds'];
const decline = (s) => { while (s.reactWindow && !s.choices?.length) s = act(s, { type: 'decline', who: s.reactWindow.reactor }); return s; };
const pick = (s, key, who = s.choices[0].who) => act(s, { type: 'pick', who, key });
const keys = (s) => s.choices?.[0]?.options.map((o) => o.key) ?? [];
const findAct = (s, who, type, f) => legalActions(s, who, type).find(f);
const summon = (s, who, uid, space, extra = {}) => act(s, findAct(s, who, 'summon', (a) => a.uid === uid && a.space === space && !!a.exert === !!extra.exert));
const place = (s, who, id, start) => { s.turn = who; const uid = give(s, who, id); return act(s, { type: 'placeLocation', who, uid, start }); };
// (The state as the engine leaves it after any action: bonuses brought up to date.)
const synced = (s) => { const t = structuredClone(s); syncBonuses(t); return t; };
const tokensOf = (s, who) => s.players[who].row.filter((c) => c?.token);

test('the 12 cards and 2 tokens: rarities, copy limits and stats from docs/80; the tokens never in a deck', () => {
  const R = JSON.parse(readFileSync('docs/balance/rarity.json', 'utf8'));
  const want = { 'bramblewick-druid': 'Rare', 'ashpot-alchemist': 'Rare', 'emberforge-berserker': 'Epic', hushwing: 'Epic', 'close-ranks': 'Rare', dispel: 'Epic', raze: 'Rare',
    'call-the-militia': 'Common', 'stand-fast': 'Common', 'brewmasters-stout': 'Common', 'heirloom-blade': 'Rare', 'the-barrow-mounds': 'Epic' };
  for (const id of NEW) {
    assert.equal(cardDef(id).rarity, want[id], id);
    assert.equal(R[id], want[id], id);
    assert.equal(maxCopiesOf(id), { Common: 3, Rare: 2, Epic: 1 }[want[id]], id);
  }
  const at = (id, lv) => cardAtRound(id, lv - ({ Light: 0, Mid: 1 }[cardDef(id).series]), 'x');
  const st = (id, lv) => { const c = at(id, lv); return [c.name, c.attack, c.health, c.cost]; };
  assert.deepEqual(st('bramblewick-druid', 4), ['Bryony, the Bramblewick Druid', 2, 2, 3]);
  assert.deepEqual(st('bramblewick-druid', 6), ['Bryony, the Bramblewick Grovemother', 2, 3, 5]);
  assert.deepEqual(st('ashpot-alchemist', 4), ['Grimble, the Ashpot Alchemist', 4, 2, 3]);
  assert.deepEqual(st('emberforge-berserker', 7), ['Ketta, the Emberforge Ragelord', 4, 4, 5]);
  assert.deepEqual(st('hushwing', 5), ['Hushwing', 6, 4, 3]);
  assert.deepEqual([cardDef('hushwing').guard, cardDef('hushwing').speed, cardDef('bramblewick-druid').speed, cardDef('emberforge-berserker').speed], ['Ward', 'Swift', 'Slow', 'Steady']);
  assert.deepEqual([cardDef('the-barrow-mounds').width, cardDef('the-barrow-mounds').rounds], [2, 4]);
  assert.deepEqual(TOKENS.slice(0, 2).map((t) => [t.id, t.attack, t.health, t.speed]), [['sapling', 1, 1, 'Slow'], ['militia', 1, 1, 'Steady']]);   // (stage NC3-4: and the Thrall and Cinderwasp)
  assert.equal(tokenDef('sapling').traits.kind, 'Verdant');
  assert.deepEqual(tokenDef('militia').traits, { class: 'Fighter', race: 'Human' });
  assert.ok(!CARDS.some((c) => c.token), 'no token is a deck card');
  assert.ok(CARDS.every((c) => c.rarity), 'every card has a rarity');
});

test('Bryony: a Sapling beside her (the player picks the side); "each empty space beside it" is up to 2; not summoned', () => {
  let s = blank(1, { round: 1 });
  const g = give(s, 'p1', 'bramblewick-druid');
  s = summon(s, 'p1', g, 3);
  assert.equal(s.choices[0].kind, 'token');
  assert.deepEqual(keys(s).sort(), ['tok:2', 'tok:4']);
  s = pick(s, 'tok:4');
  const sap = s.players.p1.row[4];
  assert.deepEqual([sap.id, sap.token, sap.attack, sap.health, sap.spent], ['sapling', true, 1, 1, true]);
  // (Not summoned: no summoned event, no Prime Renown, no Realm counted for it.)
  assert.ok(!s.events.some((e) => e.type === 'summoned' && e.uid === sap.uid));
  assert.ok(s.events.some((e) => e.type === 'tokenCreated' && e.uid === sap.uid));
  // The Druid (Level 3): both sides at once; at the edge, the one there is; boxed in, none.
  let t = blank(1, { round: 3 });
  t = summon(t, 'p1', give(t, 'p1', 'bramblewick-druid'), 3);
  assert.ok(!t.choices?.length);
  assert.deepEqual(tokensOf(t, 'p1').length, 2);
  assert.equal(t.players.p1.row[2].id, 'sapling');
  let e = blank(1, { round: 3 });
  put(e, 'p1', 1, 'x-steady');
  e = summon(e, 'p1', give(e, 'p1', 'bramblewick-druid'), 0);
  assert.equal(tokensOf(e, 'p1').length, 0);
  // A Rally doesn't hear a token arrive.
  let r = blank(1, { round: 3 });
  put(r, 'p1', 6, 'stonewatch-bulwark', { level: 4 });
  r = summon(r, 'p1', give(r, 'p1', 'bramblewick-druid'), 3);
  assert.ok(!r.events.some((x) => x.type === 'trigger' && x.point === 'rally'));
});

test('the Grovemother makes a Sapling at Dusk; tokens defeated or returned leave the match', () => {
  let s = blank(1, { round: 5 });
  put(s, 'p1', 3, 'bramblewick-druid', { level: 5, spent: true });
  put(s, 'p1', 2, 'x-steady', { spent: true });
  s = endPhase(s);
  assert.equal(s.players.p1.row[4]?.id, 'sapling');
  // Defeated: not in the Released Pile; its defeater gains as for any creature.
  let d = blank(1, { round: 3 });
  d = summon(d, 'p1', give(d, 'p1', 'bramblewick-druid'), 3);
  d.turn = 'p2';
  const fb = give(d, 'p2', 'firebolt');
  const renown = d.players.p2.renown;
  d = decline(act(d, findAct(d, 'p2', 'action', (a) => a.uid === fb && a.mode === 'adapt' && a.target.space === 2)));
  assert.equal(d.players.p1.row[2], null);
  assert.ok(!d.players.p1.released.some((c) => c.token));
  assert.ok(d.players.p2.renown > renown);
  // Returned to hand: removed instead.
  d.turn = 'p2';
  const st = give(d, 'p2', 'spring-tide');
  give(d, 'p2', 'x-steady');
  d = act(d, findAct(d, 'p2', 'event', (a) => a.uid === st && a.target.space === 4));
  assert.equal(d.players.p1.row[4], null);
  assert.ok(!d.players.p1.hand.some((c) => c.token));
});

test('Call the Militia: two Militia (three with a Fighter), removed at Dusk after dominance is scored', () => {
  let s = blank(1, { round: 2 });
  const cm = give(s, 'p1', 'call-the-militia');
  give(s, 'p1', 'x-steady');
  s = act(s, findAct(s, 'p1', 'event', (a) => a.uid === cm));
  assert.equal(s.choices[0].kind, 'token');
  s = pick(s, 'tok:0');
  s = pick(s, 'tok:1');
  assert.equal(tokensOf(s, 'p1').length, 2);
  assert.ok(tokensOf(s, 'p1').every((c) => c.id === 'militia' && c.duskRemove));
  s = endPhase(s);
  assert.equal(tokensOf(s, 'p1').length, 0);
  let f = blank(1, { round: 2 });
  const cm2 = give(f, 'p1', 'call-the-militia');
  const ftr = give(f, 'p1', 'emberforge-berserker');
  f = act(f, findAct(f, 'p1', 'event', (a) => a.uid === cm2 && a.release.includes(ftr)));
  for (let i = 0; i < 3; i++) f = pick(f, keys(f)[0]);
  assert.equal(tokensOf(f, 'p1').length, 3);
});

test('Grimble: Items cost 1 less Gold, never below 1, and two such effects stack', () => {
  const s = blank(1, { round: 3 });
  const flask = cardAtRound('flask-of-wildfire', 3, 'f');
  const stout = cardAtRound('brewmasters-stout', 3, 'b');
  assert.equal(priceOf(s, flask, 'hand', 'p1'), 2);
  put(s, 'p1', 0, 'ashpot-alchemist', { level: 3 });
  assert.equal(priceOf(s, flask, 'hand', 'p1'), 1);
  assert.equal(priceOf(s, stout, 'hand', 'p1'), 1);
  assert.equal(priceOf(s, flask, 'hand', 'p2'), 2);
  const wand = cardAtRound('hoarfrost-wand', 3, 'w');
  put(s, 'p1', 2, 'ashpot-alchemist', { level: 5 });
  assert.equal(priceOf(s, wand, 'hand', 'p1'), wand.price - 2);
  // The Brewer (Level 1) has no discount; buying pays the discounted price.
  let b = blank(1, { round: 3 });
  put(b, 'p1', 0, 'ashpot-alchemist', { level: 3 });
  b.players.p1.gold = 1;
  b.players.p2.row[0] = null;
  put(b, 'p2', 4, 'x-steady');
  const fu = give(b, 'p1', 'flask-of-wildfire');
  b = act(b, findAct(b, 'p1', 'buyItem', (a) => a.uid === fu));
  assert.equal(b.players.p1.gold, 0);
});

test('Ketta: +1 Attack for each Exhausted point, counted live; in the Last Battle, Cleave and +2 Attack', () => {
  const s = blank(1, { round: 4 });
  const k = put(s, 'p1', 2, 'emberforge-berserker', { level: 4 });
  assert.equal(k.attack, 3);
  let t = structuredClone(s);
  t.players.p1.exhaust = [{ position: 1, spentRound: 4, recoversRound: 6 }, { position: 2, spentRound: 4, recoversRound: 7 }];
  t = synced(t);
  assert.equal(t.players.p1.row[2].attack, 5);
  const stout = give(t, 'p1', 'brewmasters-stout');
  t.turn = 'p1';
  t.players.p1.gold = 5;
  t = act(t, findAct(t, 'p1', 'buyItem', (a) => a.uid === stout && a.target.space === 2));
  // (Stout: the point at the latest Recovery Position recovers; +1 Health.)
  assert.deepEqual(t.players.p1.exhaust.map((x) => x.position), [1]);
  assert.deepEqual([t.players.p1.row[2].attack, t.players.p1.row[2].health], [4, 3]);
  // The Ragelord in the Last Battle.
  const r = blank(1, { round: 6 });
  const rl = put(r, 'p1', 2, 'emberforge-berserker', { level: 6 });
  assert.equal(rl.attack, 4);
  assert.ok(!hasKeyword(rl, 'cleave'));
  let lb = structuredClone(r);
  lb.lastBattle = { startedRound: 6, reason: 'test' };
  lb = synced(lb);
  assert.equal(lb.players.p1.row[2].attack, 6);
  assert.ok(hasKeyword(lb.players.p1.row[2], 'cleave'));
  // Exerted: On Summon: +2 Attack to it.
  let e = blank(1, { round: 1 });
  e.players.p1.exertMax = 1;
  e = summon(e, 'p1', give(e, 'p1', 'emberforge-berserker'), 0, { exert: true });
  assert.equal(e.players.p1.row[0].attack, 4);
});

test('the Heirloom Blade: +1 Attack, +3 in the Last Battle instead', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 0, 'x-steady');
  const base = s.players.p1.row[0].attack;
  s.players.p1.gold = 2;
  const hb = give(s, 'p1', 'heirloom-blade');
  s = act(s, findAct(s, 'p1', 'buyItem', (a) => a.uid === hb));
  assert.equal(s.players.p1.row[0].attack, base + 1);
  s.lastBattle = { startedRound: 3, reason: 'test' };
  s = synced(s);
  assert.equal(s.players.p1.row[0].attack, base + 3);
});

test('the Hushwing: enemy Actions and Events can\'t target the creatures beside it; Items still can; it itself can be', () => {
  let s = blank(1, { round: 4 });
  put(s, 'p2', 2, 'hushwing', { level: 4 });
  put(s, 'p2', 4, 'x-steady');
  put(s, 'p2', 7, 'x-steady');
  put(s, 'p1', 0, 'x-steady');
  const sp = (kind) => spellTargets(s, 'p1', 'enemy', kind).map((t) => t.space).sort();
  assert.deepEqual(sp('spell'), [2, 7]);
  assert.deepEqual(sp('item'), [2, 4, 7]);
  const fb = give(s, 'p1', 'firebolt');
  assert.ok(!legalActions(s, 'p1', 'action').some((a) => a.uid === fb && a.target.space === 4));
  s.players.p1.gold = 5;
  const fl = give(s, 'p1', 'flask-of-wildfire');
  assert.ok(legalActions(s, 'p1', 'buyItem').some((a) => a.uid === fl && a.target.space === 4));
  // The Owlet (Level 2-3) doesn't protect; its own player's spells still reach them.
  const o = blank(1, { round: 2 });
  put(o, 'p2', 2, 'hushwing', { level: 2 });
  put(o, 'p2', 4, 'x-steady');
  assert.deepEqual(spellTargets(o, 'p1', 'enemy').map((t) => t.space).sort(), [2, 4]);
  assert.deepEqual(spellTargets(s, 'p2', 'own').map((t) => t.space).sort(), [2, 4, 7]);
});

test('the Hushwing Elder: an enemy Strat waiting to resolve does nothing (no React window); its player chooses which', () => {
  let s = blank(1, { round: 6 });
  put(s, 'p1', 0, 'x-steady');
  put(s, 'p2', 6, 'x-steady');
  s.turn = 'p2';
  const fb = give(s, 'p2', 'firebolt');
  s = act(s, findAct(s, 'p2', 'action', (a) => a.uid === fb && a.mode === 'strat'));
  const fb2 = give(s, 'p2', 'firebolt');
  s.turn = 'p2';
  s = act(s, findAct(s, 'p2', 'action', (a) => a.uid === fb2 && a.mode === 'strat'));
  assert.equal(s.strats.length, 2);
  s.turn = 'p1';
  give(s, 'p1', 'dispel');
  s = summon(s, 'p1', give(s, 'p1', 'hushwing'), 3);
  assert.equal(s.choices[0].kind, 'cancelStrat');
  assert.equal(keys(s).length, 2);
  s = pick(s, keys(s)[1]);
  // (One does nothing, with no React window; the other resolves at the start of p2's turn, as usual.)
  assert.equal(s.events.filter((e) => e.type === 'stratCancelled').length, 1);
  assert.ok(s.strats.length === 1 || s.events.filter((e) => e.type === 'stratResolved').length === 1 || s.reactWindow?.pending.type === 'strat');
  assert.equal(s.players.p2.discard.filter((c) => c.id === 'firebolt').length >= 1, true);
});

test('Dispel: its React stops an Adapt or a Strat; its Adapt takes abilities until the next Dusk; its Strat for good, draw 1', () => {
  // React against an Adapt.
  let s = blank(1, { round: 4 });
  put(s, 'p1', 0, 'x-steady');
  const v = put(s, 'p2', 3, 'x-steady');
  const fb = give(s, 'p1', 'firebolt');
  const dp = give(s, 'p2', 'dispel');
  s = act(s, findAct(s, 'p1', 'action', (a) => a.uid === fb && a.mode === 'adapt' && a.target.space === 3));
  assert.ok(s.reactWindow);
  s = act(s, findAct(s, 'p2', 'react', (a) => a.uid === dp));
  assert.equal(s.players.p2.row[3].currentHealth, v.currentHealth);
  assert.ok(s.events.some((e) => e.type === 'spellCancelled'));
  assert.ok(s.players.p1.discard.some((c) => c.uid === fb));
  // React against a Strat as it resolves.
  let t = blank(1, { round: 4 });
  put(t, 'p1', 0, 'x-steady', { spent: true });
  const w = put(t, 'p2', 3, 'x-steady', { spent: true });
  const sb = give(t, 'p1', 'firebolt');
  t = act(t, findAct(t, 'p1', 'action', (a) => a.uid === sb && a.mode === 'strat' && a.target.space === 3));
  const dp2 = give(t, 'p2', 'dispel');
  t = act(t, { type: 'pass', who: 'p2' });
  assert.equal(t.reactWindow?.pending.type, 'strat');
  assert.ok(legalActions(t, 'p2', 'react').some((a) => a.uid === dp2));
  t = act(t, findAct(t, 'p2', 'react', (a) => a.uid === dp2));
  assert.equal(t.players.p2.row[3].currentHealth, w.currentHealth);
  // Adapt: each enemy creature in a Location loses its abilities until the next Dusk.
  let a = blank(1, { round: 4 });
  put(a, 'p1', 0, 'x-steady', { spent: true });
  const ket = put(a, 'p2', 3, 'emberforge-berserker', { level: 4, spent: true });
  a.players.p2.exhaust = [{ position: 1, spentRound: 4, recoversRound: 9 }];
  a = synced(a);
  assert.equal(a.players.p2.row[3].attack, ket.attack + 1);
  const da = give(a, 'p1', 'dispel');
  a = decline(act(a, findAct(a, 'p1', 'action', (x) => x.uid === da && x.mode === 'adapt' && x.target.space === 3)));
  const k = a.players.p2.row[3];
  assert.ok(k.silenced);
  assert.ok(!hasKeyword(k, 'frenzy'));
  assert.equal(k.attack, ket.attack);
  a = endPhase(a);
  assert.ok(!a.players.p2.row[3].silenced);
  assert.ok(hasKeyword(a.players.p2.row[3], 'frenzy'));
  // Strat: for good, and draw 1; a keyword gained later works.
  let g = blank(1, { round: 4 });
  put(g, 'p1', 0, 'x-steady', { spent: true });
  put(g, 'p2', 3, 'hushwing', { level: 2, spent: true });
  const ds = give(g, 'p1', 'dispel');
  g = act(g, findAct(g, 'p1', 'action', (x) => x.uid === ds && x.mode === 'strat' && x.target.space === 3));
  const hand = g.players.p1.hand.length;
  g = decline(act(g, { type: 'pass', who: 'p2' }));
  assert.ok(g.players.p2.row[3].silenced);
  assert.ok(!hasKeyword(g.players.p2.row[3], 'veiled'));
  assert.equal(g.players.p2.row[3].guard, 'Ward', 'it keeps its guard');
  assert.equal(g.players.p1.hand.length, hand + 1);
  g = endPhase(g);
  assert.ok(g.players.p2.row[3].silenced);
  g.players.p2.row[3].tempKw = { armour: 1 };
  assert.ok(hasKeyword(g.players.p2.row[3], 'armour'));
});

test('Close Ranks: its React redirects an attack on your Warlord to your creature there; not without one; Adapt and Strat shut the Warlord', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 3, 'x-steady');
  const cr = give(s, 'p2', 'close-ranks');
  s = act(s, { type: 'attack', who: 'p1', from: 3, target: { kind: 'warlord' } });
  // (No creature of p2's in the attacker's Location: no React window.)
  assert.ok(!s.reactWindow);
  let t = blank(1, { round: 3 });
  put(t, 'p1', 3, 'x-steady');
  const def = put(t, 'p2', 3, 'x-steady', { spent: true });
  give(t, 'p2', 'close-ranks');
  t = act(t, { type: 'attack', who: 'p1', from: 3, target: { kind: 'warlord' } });
  assert.ok(t.reactWindow);
  const r = legalActions(t, 'p2', 'react').find((a) => cardDef(t.players.p2.hand.find((c) => c.uid === a.uid).id).id === 'close-ranks');
  assert.deepEqual(r.target, { who: 'p2', space: 3 });
  const wd = t.players.p2.warlordDamage;
  t = act(t, r);
  assert.equal(t.players.p2.warlordDamage, wd);
  assert.ok((t.players.p2.row[3]?.currentHealth ?? 0) < def.currentHealth);
  // Adapt: enemy creatures in that Location can't attack the Warlord until Dusk; elsewhere they can.
  let a = blank(1, { round: 3 });
  put(a, 'p2', 3, 'x-steady', { spent: true });
  put(a, 'p2', 6, 'x-steady', { spent: true });
  put(a, 'p1', 0, 'x-steady', { spent: true });
  a = place(a, 'p1', 'the-barrow-mounds', 2);
  a.turn = 'p1';
  const ca = give(a, 'p1', 'close-ranks');
  a = decline(act(a, findAct(a, 'p1', 'action', (x) => x.uid === ca && x.mode === 'adapt' && x.target.space === 2)));
  assert.ok(!attackTargets(a, 'p2', 3).some((x) => x.kind === 'warlord'));
  assert.ok(attackTargets(a, 'p2', 6).some((x) => x.kind === 'warlord'));
  a = endPhase(a);
  assert.ok(attackTargets(a, 'p2', 3).some((x) => x.kind === 'warlord'));
  // Strat: until the next Dusk, none can.
  let g = blank(1, { round: 3 });
  put(g, 'p2', 6, 'x-steady', { spent: true });
  put(g, 'p1', 0, 'x-steady', { spent: true });
  const cs = give(g, 'p1', 'close-ranks');
  g = act(g, findAct(g, 'p1', 'action', (x) => x.uid === cs && x.mode === 'strat'));
  g = decline(act(g, { type: 'pass', who: 'p2' }));
  assert.ok(!attackTargets(g, 'p2', 6).some((x) => x.kind === 'warlord'));
  g = endPhase(g);
  assert.ok(attackTargets(g, 'p2', 6).some((x) => x.kind === 'warlord'));
  void cr;
});

test('Raze removes a placed Location (its lanes the Wilds; creatures stay); Stand Fast adds Rounds; never a Legendary\'s', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p2', 3, 'x-steady');
  s = place(s, 'p2', 'the-barrow-mounds', 2);
  s.turn = 'p1';
  const sf = give(s, 'p1', 'stand-fast');
  const dw = give(s, 'p1', 'emberforge-berserker');
  s = act(s, findAct(s, 'p1', 'event', (a) => a.uid === sf && a.release.includes(dw)));
  assert.equal(s.locations[0].roundsLeft, 7);
  s.turn = 'p1';
  const rz = give(s, 'p1', 'raze');
  give(s, 'p1', 'x-steady');
  const renown = s.players.p1.renown;
  s = act(s, findAct(s, 'p1', 'event', (a) => a.uid === rz));
  assert.equal(s.locations.length, 0);
  assert.equal(s.players.p2.row[3]?.id, 'x-steady');
  assert.ok(s.players.p2.discard.some((c) => c.id === 'the-barrow-mounds'));
  assert.equal(s.players.p1.renown, renown);
  // No placed Location: nothing to target.
  const n = blank(1, { round: 3 });
  give(n, 'p1', 'raze');
  give(n, 'p1', 'x-steady');
  assert.ok(!legalActions(n, 'p1', 'event').some((a) => n.players.p1.hand.find((c) => c.uid === a.uid).id === 'raze'));
});

test('The Barrow Mounds: creatures there have Undying, once per creature (one that used it elsewhere doesn\'t get it again)', () => {
  let s = blank(1, { round: 3 });
  s = place(s, 'p1', 'the-barrow-mounds', 2);
  put(s, 'p2', 2, 'x-steady', { spent: true });
  const used = put(s, 'p2', 3, 'x-steady', { undyingUsed: true, spent: true, health: 2 });
  s.turn = 'p1';
  const fb = give(s, 'p1', 'firebolt');
  s = decline(act(s, findAct(s, 'p1', 'action', (a) => a.uid === fb && a.mode === 'strat' && a.target.space === 2)));
  s = decline(act(s, { type: 'pass', who: 'p2' }));
  assert.equal(s.players.p2.row[2]?.currentHealth, 1);
  s.turn = 'p1';
  const fb2 = give(s, 'p1', 'firebolt');
  s = decline(act(s, findAct(s, 'p1', 'action', (a) => a.uid === fb2 && a.mode === 'adapt' && a.target.space === 3)));
  assert.equal(s.players.p2.row[3], null, `${used.name} had used its Undying`);
});

test('the audit prices every new card; lines outside ±0.5 VP: the Ragelord and Dispel\'s Adapt (reported, not changed)', () => {
  const A = audit();
  assert.deepEqual(A.unpriced, {});
  const lines = [...A.creatures.filter((c) => NEW.includes(c.id)).map((c) => [`${c.form} L${c.level}`, c.diff]),
    ...A.others.filter((o) => NEW.includes(o.id)).flatMap((o) => (o.modes ? o.modes.map((m) => [`${o.id} ${m.mode}`, m.diff]) : [[o.id, o.diff]]))];
  assert.equal(lines.length, 24 + 6 + 6);
  assert.deepEqual(lines.filter(([, d]) => Math.abs(d) > TOLERANCE), [['emberforge-ragelord L6', 0.95], ['emberforge-ragelord L7', 0.95], ['dispel adapt', -1]]);
});

test('the AI plays a match with every new card through applyAction, and answers token and Strat choices', () => {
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

await run('nc3-2');
