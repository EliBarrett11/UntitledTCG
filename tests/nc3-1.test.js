// Stage NC3-1 (docs/77, docs/79): Batch 3, set 1. Position and Levels: moving, push, pull, "can't move", Nimble, Hone,
// "counts as summoned at its Prime", Might counted double (and ties), Warlord protection, the Renown cut, Sarrow's
// bonus against a lone target; the 12 cards' data, rarity and prices; the AI with them; and what the other player sees.
import { test, run, assert, blank, put, give, act, endPhase, legalActions } from './helpers.js';
import { readFileSync } from 'node:fs';
import { defineCards, cardDef, cardAtRound, honeLevels, honeable } from '../src/engine/cards.js';
import { CARDS, FIRST_DECK } from '../src/data/cards.js';
import { boosted, attackTargets, mightIn, mightOf, dominantIn, protections, protectedLanes, actor, createGame, hasKeyword, canMove } from '../src/engine/game.js';
import { maxCopiesOf } from '../src/engine/decks.js';
import { RULES } from '../src/engine/rules.js';
import { viewFor } from '../src/engine/view.js';
import { chooseAction, pickChoice } from '../src/ai/ai.js';
import { makeRng } from '../src/engine/random.js';
import { audit, TOLERANCE } from '../tools/balance-audit.mjs';

defineCards(CARDS);

const NEW = ['brushfang-huntress', 'moonreed-songweaver', 'warbanner-champion', 'strangleroot', 'manoeuvre', 'shoulder-charge', 'bright-omens', 'whispered-slander', 'raise-the-banners', 'drillmasters-whistle', 'fleetfoot-boots', 'the-drovers-road'];
const WARLORD = { kind: 'warlord' };
const decline = (s) => { while (s.reactWindow && !s.choices?.length) s = act(s, { type: 'decline', who: s.reactWindow.reactor }); return s; };
const pick = (s, key, who = s.choices[0].who) => act(s, { type: 'pick', who, key });
const keys = (s) => s.choices?.[0]?.options.map((o) => o.key) ?? [];
const uidAt = (s, who, space) => s.players[who].row[space]?.uid;
const findAct = (s, who, type, f) => legalActions(s, who, type).find(f);

test('the 12 cards: in the pool with their rarity and copy limit, Wildkin and Verdant among the traits', () => {
  const R = JSON.parse(readFileSync('docs/balance/rarity.json', 'utf8'));
  const want = { 'brushfang-huntress': 'Rare', 'moonreed-songweaver': 'Epic', 'warbanner-champion': 'Epic', strangleroot: 'Rare', manoeuvre: 'Rare', 'shoulder-charge': 'Common',
    'bright-omens': 'Rare', 'whispered-slander': 'Rare', 'raise-the-banners': 'Rare', 'drillmasters-whistle': 'Common', 'fleetfoot-boots': 'Common', 'the-drovers-road': 'Common' };
  for (const id of NEW) {
    assert.equal(cardDef(id).rarity, want[id], id);
    assert.equal(R[id], want[id], id);
    assert.equal(maxCopiesOf(id), { Common: 3, Rare: 2, Epic: 1 }[want[id]], id);
  }
  assert.equal(cardDef('brushfang-huntress').traits.race, 'Wildkin');
  assert.equal(cardDef('strangleroot').traits.kind, 'Verdant');
  assert.equal(cardDef('mossback-ancient').traits.kind, 'Verdant');
  assert.ok(CARDS.every((d) => d.traits?.kind !== 'Treant' && d.campaignCreature?.traits?.kind !== 'Treant'), 'no Treant kind left (a form may still be named one)');
  // Stats from docs/77 section 1 (a sample per series).
  const at = (id, lv) => cardAtRound(id, lv - ({ Light: 0, Mid: 1, Heavy: 2 }[cardDef(id).series]), 'x');
  assert.deepEqual([at('brushfang-huntress', 4).name, at('brushfang-huntress', 4).attack, at('brushfang-huntress', 4).health, at('brushfang-huntress', 4).cost], ['Sarrow, the Brushfang Huntress', 5, 3, 3]);
  assert.deepEqual([at('warbanner-champion', 6).protectWarlord, at('warbanner-champion', 2).protectWarlord, !!at('warbanner-champion', 4).mightDouble, !!at('warbanner-champion', 2).mightDouble], [2, 1, true, false]);
  assert.deepEqual([at('strangleroot', 7).cost, at('strangleroot', 7).attack, at('strangleroot', 7).health], [5, 5, 7]);
  assert.equal(cardDef('the-drovers-road').width, 4);
});

test('push 1 lane: the pusher picks the side; with neither side empty it stays; a Monster moves 1 lane over (2 spaces)', () => {
  let s = blank(1, { round: 2 });
  put(s, 'p1', 0, 'x-steady');
  put(s, 'p2', 3, 'x-steady');
  const sc = give(s, 'p1', 'shoulder-charge');
  s = act(s, findAct(s, 'p1', 'action', (a) => a.uid === sc && a.mode === 'adapt' && a.target.space === 3));
  s = decline(s);
  assert.equal(s.choices[0].kind, 'push');
  assert.deepEqual(keys(s).sort(), ['p2:3>2', 'p2:3>4']);
  assert.equal(actor(s), 'p1');
  s = pick(s, 'p2:3>4');
  assert.equal(s.players.p2.row[3], null);
  assert.ok(s.players.p2.row[4]);
  // (Its +1 Attack goes to the only creature of yours: no choice.)
  assert.equal(s.players.p1.row[0].tempAttack, 1);
  // Boxed in: no move, no choice.
  let t = blank(1, { round: 2 });
  put(t, 'p1', 0, 'x-steady');
  for (const sp of [2, 3, 4]) put(t, 'p2', sp, 'x-steady');
  const sc2 = give(t, 'p1', 'shoulder-charge');
  const mid = uidAt(t, 'p2', 3);
  t = decline(act(t, findAct(t, 'p1', 'action', (a) => a.uid === sc2 && a.mode === 'adapt' && a.target.space === 3)));
  assert.ok(!t.choices?.length);
  assert.equal(uidAt(t, 'p2', 3), mid);
  // A Monster at lanes 3–4: pushed to lanes 2–3 or 4–5.
  let m = blank(1, { round: 2 });
  put(m, 'p1', 0, 'x-steady');
  put(m, 'p2', 3, 'strangleroot');
  const sc3 = give(m, 'p1', 'shoulder-charge');
  m = decline(act(m, findAct(m, 'p1', 'action', (a) => a.uid === sc3 && a.mode === 'adapt' && a.target.space === 3)));
  assert.deepEqual(keys(m).sort(), ['p2:3>2', 'p2:3>4']);
  m = pick(m, 'p2:3>2');
  assert.equal(m.players.p2.row[2]?.id, 'strangleroot');
  assert.equal(m.players.p2.row[3], null);
});

test('the push On Summon (the Apex) and Shoulder Charge\'s React push the attacker, whose attack still lands', () => {
  let s = blank(1, { round: 5 });
  put(s, 'p2', 2, 'x-steady');
  s = act(s, { type: 'summon', who: 'p1', uid: give(s, 'p1', 'brushfang-huntress'), space: 2 });
  s = decline(s);
  assert.equal(s.choices[0].kind, 'push');
  s = pick(s, 'p2:2>1');
  assert.ok(s.players.p2.row[1] && !s.players.p2.row[2]);
  // React: push the attacker; the attack isn't stopped.
  let r = blank(1, { round: 2, turn: 'p2' });
  put(r, 'p1', 4, 'x-steady');
  put(r, 'p2', 4, 'x-swift');
  give(r, 'p1', 'shoulder-charge');
  r = act(r, { type: 'attack', who: 'p2', from: 4, target: { kind: 'creature', space: 4 } });
  r = act(r, legalActions(r, 'p1', 'react')[0]);
  assert.equal(r.choices[0].kind, 'push');
  r = pick(r, 'p2:4>5');
  r = decline(r);
  assert.ok(r.players.p2.row[5]);
  assert.equal(r.players.p1.row[4].currentHealth, 5 - 3, 'the attack still landed');
});

test('pull: an enemy to the empty space across from it (a Monster to either of its lanes); none possible, nothing happens; up to 2 one at a time', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p2', 5, 'x-steady');
  s = decline(act(s, { type: 'summon', who: 'p1', uid: give(s, 'p1', 'strangleroot'), space: 0 }));
  assert.equal(s.choices[0].kind, 'pull');
  assert.deepEqual(keys(s).sort(), ['p2:5>0', 'p2:5>1']);
  s = pick(s, 'p2:5>1');
  assert.ok(s.players.p2.row[1] && !s.players.p2.row[5]);
  // Both spaces across are full: nothing.
  let t = blank(1, { round: 1 });
  put(t, 'p2', 0, 'x-steady'); put(t, 'p2', 1, 'x-steady'); put(t, 'p2', 6, 'x-steady');
  t = decline(act(t, { type: 'summon', who: 'p1', uid: give(t, 'p1', 'strangleroot'), space: 0 }));
  assert.ok(!t.choices?.length);
  assert.ok(t.players.p2.row[6]);
  // The Ancient (L7): up to 2, one at a time; may stop after the first.
  let u = blank(1, { round: 5 });
  put(u, 'p2', 4, 'x-steady'); put(u, 'p2', 6, 'x-steady');
  u = decline(act(u, { type: 'summon', who: 'p1', uid: give(u, 'p1', 'strangleroot'), space: 0 }));
  assert.equal(u.choices[0].optional, true);
  u = pick(u, 'p2:4>0');
  assert.deepEqual(keys(u).sort(), ['p2:6>1']);
  u = pick(u, 'skip');
  assert.ok(u.players.p2.row[0] && u.players.p2.row[6] && !u.choices?.length);
});

test('"can\'t move": the creature across from the Strangleroot (L5+) can\'t be pushed or pulled, by anyone', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 0, 'strangleroot', { level: 5 });
  put(s, 'p2', 1, 'x-steady');
  put(s, 'p2', 3, 'x-steady');
  assert.equal(canMove(s, 'p2', 1), false);
  assert.equal(canMove(s, 'p2', 3), true);
  const sc = give(s, 'p1', 'shoulder-charge');
  const before = uidAt(s, 'p2', 1);
  s = decline(act(s, findAct(s, 'p1', 'action', (a) => a.uid === sc && a.mode === 'adapt' && a.target.space === 1)));
  assert.ok(!s.choices?.length);
  assert.equal(uidAt(s, 'p2', 1), before);
  // The Sapling (L3) doesn't root.
  let t = blank(1, { round: 1 });
  put(t, 'p1', 0, 'strangleroot', { level: 3 });
  put(t, 'p2', 1, 'x-steady');
  assert.equal(canMove(t, 'p2', 1), true);
});

test('moving: Manoeuvre\'s React steps aside and the attack does nothing; its Adapt moves anywhere and readies; its Strat moves up to 3', () => {
  let s = blank(1, { round: 2, turn: 'p2' });
  put(s, 'p1', 4, 'x-steady');
  put(s, 'p2', 4, 'x-swift');
  give(s, 'p1', 'manoeuvre');
  s = act(s, { type: 'attack', who: 'p2', from: 4, target: { kind: 'creature', space: 4 } });
  s = act(s, legalActions(s, 'p1', 'react')[0]);
  assert.equal(s.choices[0].kind, 'move');
  assert.deepEqual(keys(s).sort(), ['p1:4>3', 'p1:4>5']);
  s = decline(pick(s, 'p1:4>3'));
  assert.equal(s.players.p1.row[3].currentHealth, 5, 'no damage');
  // Adapt: any empty space; Active; +2 Attack.
  let a = blank(1, { round: 2 });
  put(a, 'p1', 0, 'x-steady', { spent: true });
  const mv = give(a, 'p1', 'manoeuvre');
  a = decline(act(a, findAct(a, 'p1', 'action', (x) => x.uid === mv && x.mode === 'adapt')));
  assert.equal(keys(a).length, 7);
  a = pick(a, 'p1:0>6');
  assert.equal(a.players.p1.row[6].spent, false);
  assert.equal(a.players.p1.row[6].tempAttack, 2);
  // Strat: up to 3, then +1/+1 to each.
  let t = blank(1, { round: 3 });
  for (const sp of [0, 1]) put(t, 'p1', sp, 'x-steady');
  const st = give(t, 'p1', 'manoeuvre');
  t = act(t, findAct(t, 'p1', 'action', (x) => x.uid === st && x.mode === 'strat'));
  t.players.p2.acted = true;
  t = act(t, { type: 'pass', who: 'p2' });
  // (A sealed Strat resolves as its owner's next turn begins: its picks are asked then, one creature at a time.)
  assert.equal(t.choices?.[0]?.kind, 'moveOwn');
  assert.equal(t.choices[0].optional, true);
  t = pick(t, t.choices[0].options.find((o) => o.from === 0 && o.to === 5).key);
  t = pick(t, 'skip');
  assert.equal(t.choices?.length ?? 0, 0);
  assert.ok(t.players.p1.row[5] && t.players.p1.row[1]);
  assert.deepEqual([t.players.p1.row[5].tempAttack, t.players.p1.row[1].tempAttack], [1, 1]);
});

test('Nimble: after its attack, its player may step it to an empty space beside it, or stay', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 3, 'brushfang-huntress', { level: 1 });
  put(s, 'p2', 3, 'x-steady');
  s = decline(act(s, { type: 'attack', who: 'p1', from: 3, target: { kind: 'creature', space: 3 } }));
  assert.equal(s.choices[0].kind, 'nimble');
  assert.equal(s.choices[0].optional, true);
  assert.deepEqual(keys(s).sort(), ['p1:3>2', 'p1:3>4']);
  s = pick(s, 'p1:3>2');
  assert.ok(s.players.p1.row[2] && !s.players.p1.row[3]);
  assert.equal(s.turn, 'p2', 'the turn ends after the step');
  // Stay.
  let t = blank(1, { round: 1 });
  put(t, 'p1', 3, 'brushfang-huntress', { level: 1 });
  t = decline(act(t, { type: 'attack', who: 'p1', from: 3, target: WARLORD }));
  t = pick(t, 'skip');
  assert.ok(t.players.p1.row[3]);
  // From the Boots and from The Drovers' Road.
  assert.ok(hasKeyword({ ...cardAtRound('fleetfoot-boots', 1, 'x') }, 'nimble') || cardDef('fleetfoot-boots').ops.some((o) => o.keyword === 'nimble'));
  assert.ok(cardDef('the-drovers-road').passive.ops.some((o) => o.keyword === 'nimble'));
});

test('Hone: to its Prime early; a Waning card back to its Prime; never outside its series\' Levels; gone at Dawn', () => {
  const sarrow = (round) => cardAtRound('brushfang-huntress', round, 'h');
  assert.deepEqual(honeLevels(sarrow(2), 2), [4]);           // (Level 0 isn't a Level)
  assert.deepEqual(honeLevels(sarrow(5), 1).sort(), [4, 6]);
  assert.deepEqual(honeLevels(sarrow(6), 1), [5]);           // (Level 7 isn't one of a Light series')
  assert.ok(!honeable(cardAtRound('the-ashen-wyrm', 3, 'w')), 'a Legendary has one Level');
  // Drillmaster's Whistle (Hone 2): Level 2 to 4, its Prime.
  let s = blank(1, { round: 2 });
  s.players.p1.gold = 5;
  const h = give(s, 'p1', 'brushfang-huntress');
  const w = give(s, 'p1', 'drillmasters-whistle');
  s = decline(act(s, findAct(s, 'p1', 'buyItem', (a) => a.uid === w)));
  if (s.choices?.length) s = pick(s, `${h}@4`);
  const card = s.players.p1.hand.find((c) => c.uid === h);
  assert.deepEqual([card.level, card.stage, card.name, card.cost, card.honed?.base], [4, 'prime', 'Sarrow, the Brushfang Huntress', 3, 2]);
  // Summoned at its honed Prime: the Prime summon's +1 Renown.
  const r0 = s.players.p1.renown;
  s.turn = 'p1';   // (buying the Item was p1's action: the test gives the turn back)
  s = decline(act(s, { type: 'summon', who: 'p1', uid: h, space: 0 }));
  assert.equal(s.players.p1.renown - r0, 1);
  // Lioren (Hone 1 On Summon), Round 5: a Waning card held back at its Prime; at Dawn it takes the Round's Level again.
  let t = blank(1, { round: 5 });
  const x = give(t, 'p1', 'brushfang-huntress');
  t = decline(act(t, { type: 'summon', who: 'p1', uid: give(t, 'p1', 'moonreed-songweaver'), space: 0 }));
  assert.equal(t.choices[0].kind, 'hone');
  t = pick(t, `${x}@4`);
  if (t.choices?.length) t = pick(t, 'skip');
  assert.equal(t.players.p1.hand.find((c) => c.uid === x).stage, 'prime');
  t.turn = 'p1';
  t = act(t, { type: 'retain', who: 'p1', uid: x });
  t = endPhase(t);
  const after = t.players.p1.hand.find((c) => c.uid === x);
  assert.ok(after, 'Retained into Round 6');
  assert.deepEqual([after.level, after.honed], [6, undefined]);
});

test('"counts as summoned at its Prime" (the Loremaster): +1 Renown and its Prime lines, at its own Level\'s stats', () => {
  let s = blank(1, { round: 5 });
  const g = give(s, 'p1', 'warbanner-champion');   // (Round 5: Level 6, Waning)
  s = decline(act(s, { type: 'summon', who: 'p1', uid: give(s, 'p1', 'moonreed-songweaver'), space: 0 }));
  while (s.choices?.length) s = pick(s, 'skip');
  assert.equal(s.players.p1.nextPrime, 5);
  const r0 = s.players.p1.renown;
  s.turn = 'p1';
  s = decline(act(s, { type: 'summon', who: 'p1', uid: g, space: 3 }));
  const c = s.players.p1.row[3];
  assert.equal(s.players.p1.renown - r0, 1);
  assert.equal(c.countsAsPrime, true);
  assert.deepEqual([c.level, c.attack, c.health], [6, 2, 2]);
  assert.equal(s.players.p1.nextPrime, undefined, 'only the next one');
});

test('Might counted double at Dusk (Ghazra\'s Champion); Raise the Banners in a Location, and its Favour\'s ties', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 0, 'warbanner-champion', { level: 4 });
  put(s, 'p2', 0, 'x-steady');
  assert.equal(mightIn(s, [0], 'p1'), 2 * mightOf(s.players.p1.row[0]));
  const plain = blank(1, { round: 3 });
  put(plain, 'p1', 0, 'warbanner-champion', { level: 2 });
  assert.equal(mightIn(plain, [0], 'p1'), mightOf(plain.players.p1.row[0]), 'the Bodyguard\'s counts once');
  // Raise the Banners: place a Location, then double your side there.
  let t = blank(1, { round: 3 });
  const loc = give(t, 'p1', 'the-drovers-road');
  t = act(t, legalActions(t, 'p1', 'placeLocation').find((a) => a.uid === loc && a.start === 0));
  t = decline(t); t.turn = 'p1';
  put(t, 'p1', 1, 'x-steady');
  put(t, 'p2', 1, 'x-steady'); put(t, 'p2', 2, 'x-shield');
  const lanes = [0, 1, 2, 3];
  const before = mightIn(t, lanes, 'p1');
  const ev = give(t, 'p1', 'raise-the-banners');
  const rel = give(t, 'p1', 'x-steady');
  t = decline(act(t, findAct(t, 'p1', 'event', (a) => a.uid === ev && a.release.includes(rel))));
  assert.equal(mightIn(t, lanes, 'p1'), 2 * before);
  // Ties go to you with the Favour (a Fighter Released): equal Might there.
  let u = blank(1, { round: 3 });
  const l2 = give(u, 'p1', 'the-drovers-road');
  u = decline(act(u, legalActions(u, 'p1', 'placeLocation').find((a) => a.uid === l2 && a.start === 0))); u.turn = 'p1';
  put(u, 'p1', 1, 'x-steady'); put(u, 'p2', 1, 'x-steady'); put(u, 'p2', 2, 'x-steady');
  const e2 = give(u, 'p1', 'raise-the-banners');
  const fighter = give(u, 'p1', 'x-slow');
  u = decline(act(u, findAct(u, 'p1', 'event', (a) => a.uid === e2 && a.release.includes(fighter))));
  assert.equal(mightIn(u, lanes, 'p1'), mightIn(u, lanes, 'p2'), 'a tie');
  assert.equal(dominantIn(u, lanes), 'p1');
  // Gone after Dusk.
  u = endPhase(u);
  assert.ok(!u.players.p1.banners?.length);
});

test('Warlord protection: an enemy within 1 lane (the Bodyguard) or 2 (the Sworn Shield) can\'t attack the Warlord; legalActions refuses it', () => {
  for (const [level, reach] of [[2, 1], [6, 2]]) {
    const s = blank(1, { round: 6 });
    put(s, 'p2', 3, 'warbanner-champion', { level });
    for (let lane = 0; lane < 8; lane++) {
      const t = structuredClone(s);
      if (t.players.p2.row[lane]) continue;
      put(t, 'p1', lane, 'x-swift-arcane');   // (Arcane: her Shield doesn't guard against it)
      const blocked = Math.abs(lane - 3) <= reach;
      assert.equal(attackTargets(t, 'p1', lane).some((x) => x.kind === 'warlord'), !blocked, `L${level}, lane ${lane}`);
      assert.equal(legalActions(t, 'p1', 'attack').some((a) => a.from === lane && a.target.kind === 'warlord'), !blocked);
      if (blocked) assert.equal(protections(t, 'p1', lane).find((p) => p.target.kind === 'warlord').by[0].name, 'Ghazra');
    }
    assert.deepEqual(protectedLanes(s, 'p2'), Array.from({ length: 2 * reach + 1 }, (_, i) => 3 - reach + i));
  }
  // Spent, it still protects.
  const sp = blank(1, { round: 1 });
  put(sp, 'p2', 3, 'warbanner-champion', { level: 2, spent: true });
  put(sp, 'p1', 3, 'x-swift-arcane');
  assert.ok(!attackTargets(sp, 'p1', 3).some((x) => x.kind === 'warlord'));
});

test('the Renown cut: the next Dusk\'s dominance Renown less N, never below 0, after the Last Battle\'s increase', () => {
  let s = blank(1, { round: 3 });
  const loc = give(s, 'p2', 'the-drovers-road');
  s.turn = 'p2';
  s = decline(act(s, legalActions(s, 'p2', 'placeLocation').find((a) => a.uid === loc && a.start === 0)));
  put(s, 'p2', 1, 'x-steady', { spent: true });
  s.turn = 'p1';
  const ev = give(s, 'p1', 'whispered-slander');
  const rel = give(s, 'p1', 'x-steady');
  s = decline(act(s, findAct(s, 'p1', 'event', (a) => a.uid === ev && a.release.includes(rel))));
  assert.equal(s.players.p2.renownCut, 3);
  const r0 = s.players.p2.renown;
  s = endPhase(s);
  const dom = s.players.p2.renownLog.filter((r) => r.kind === 'dominance').reduce((n, r) => n + r.amount, 0);
  assert.equal(s.players.p2.renown - r0 - (s.players.p2.renownLog.filter((r) => r.kind !== 'dominance' && r.round === 3).reduce((n, r) => n + r.amount, 0)), dom);
  assert.ok(s.log.some((l) => /gains \d less Renown for .* \(Whispered Slander\)/.test(l)), 'the cut, named');
  assert.equal(s.players.p2.renownCut, undefined, 'only the next Dusk');
  // In the Last Battle: the +50% first, then the cut.
  let t = blank(1, { round: 6 });
  t.lastBattle = { startedRound: 6, reason: 'test' };
  put(t, 'p2', 1, 'x-steady', { spent: true });
  t.players.p2.renownCut = 4;
  const before = t.players.p2.renown;
  t = endPhase(t);
  // (5 for dominating the Last Battle, +50% is 8, less 4 is 4.)
  assert.deepEqual(t.players.p2.renownLog.filter((r) => r.kind === 'lastBattle').map((r) => r.amount), [boosted(t, RULES.perLastBattleDominance) - 4]);
  assert.equal(t.players.p2.renown - before, 4);
  assert.ok(t.log.some((l) => /gains 4 less Renown/.test(l)));
});

test('Sarrow\'s bonus: +2 (+3 for the Apex) damage when its target has no creature beside it', () => {
  const hit = (neighbour) => {
    let s = blank(1, { round: 3 });
    put(s, 'p1', 3, 'brushfang-huntress', { level: 3 });
    put(s, 'p2', 3, 'x-slow');
    if (neighbour) put(s, 'p2', 4, 'x-steady');
    s = decline(act(s, { type: 'attack', who: 'p1', from: 3, target: { kind: 'creature', space: 3 } }));
    return 6 - s.players.p2.row[3].currentHealth;
  };
  assert.equal(hit(false), 2 + 2);
  assert.equal(hit(true), 2);
});

test('the AI: answers its own picks by looking ahead, keeps to legal moves, and plays the new cards in matches', () => {
  // A pull that brings the lone enemy across from it.
  let s = blank(1, { round: 1 });
  put(s, 'p2', 5, 'x-steady');
  s = decline(act(s, { type: 'summon', who: 'p1', uid: give(s, 'p1', 'strangleroot'), space: 0 }));
  const a = pickChoice(s, 'p1');
  assert.ok(a && keys(s).includes(a.key));
  // Matches with decks full of the new cards: no crash, the new effects happen.
  const deck = [...FIRST_DECK.slice(0, 22), ...NEW.flatMap((id) => Array(Math.min(maxCopiesOf(id), 2)).fill(id))].slice(0, 40);
  const seen = new Set();
  for (const seed of [11, 12, 13]) {
    let g = createGame(seed, { decks: { p1: deck, p2: deck } });
    const rng = makeRng(seed);
    for (let i = 0; i < 5000 && g.phase !== 'gameOver'; i++) {
      const w = actor(g);
      const m = chooseAction(g, w, rng);
      assert.ok(legalActions(g, w).length === 0 || m, 'it always has a move');
      g = act(g, m);
      for (const e of g.events) seen.add(e.type);
    }
    assert.equal(g.phase, 'gameOver');
  }
  for (const t of ['moved', 'honed']) assert.ok(seen.has(t), `${t} happened`);
});

test('the other player sees that a choice is being made, not its options; a foe\'s Hone hides which card', () => {
  let s = blank(1, { round: 2 });
  put(s, 'p1', 0, 'x-steady');
  put(s, 'p2', 3, 'x-steady');
  const sc = give(s, 'p1', 'shoulder-charge');
  s = decline(act(s, findAct(s, 'p1', 'action', (a) => a.uid === sc && a.mode === 'adapt' && a.target.space === 3)));
  const v = viewFor(s, 'p2');
  assert.deepEqual(Object.keys(v.choices[0]).sort(), ['kind', 'name', 'type', 'who']);
  assert.ok(viewFor(s, 'p1').choices[0].options.length === 2);
  let t = blank(1, { round: 2 });
  t.players.p1.gold = 5;
  give(t, 'p1', 'brushfang-huntress');
  const w = give(t, 'p1', 'drillmasters-whistle');
  t = decline(act(t, findAct(t, 'p1', 'buyItem', (a) => a.uid === w)));
  if (t.choices?.length) t = pick(t, t.choices[0].options[0].key);
  const ev = viewFor(t, 'p2').events.find((e) => e.type === 'honed');
  assert.deepEqual(ev && { uid: ev.uid }, { uid: null });
});

test('the audit prices every new card; lines outside ±0.5 VP: only Shoulder Charge\'s Strat (reported, not changed)', () => {
  const A = audit();
  assert.deepEqual(A.unpriced, {});
  const lines = [...A.creatures.filter((c) => NEW.includes(c.id)).map((c) => [`${c.id} L${c.level}`, c.diff]),
    ...A.others.filter((o) => NEW.includes(o.id)).flatMap((o) => (o.modes ? o.modes.map((m) => [`${o.id} ${m.mode}`, m.diff]) : [[o.id, o.diff]]))];
  assert.equal(lines.length, 24 + 6 + 6);
  assert.deepEqual(lines.filter(([, d]) => Math.abs(d) > TOLERANCE), [['shoulder-charge strat', -0.75]]);
});

run('nc3-1');
