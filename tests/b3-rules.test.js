// Stage B3: New Cards Batch 2, sets 3 and 4 (docs/49, docs/51, docs/57; the rules in docs/01-rulebook.md sections 8.4,
// 10 and 12, and the readings from stage B3). Foresee, returning from the Released Pile, losing guards, the Wand's attack
// kind, the Realms Quest, Sanctuary, heal fully, Spring Tide, and the cards, played through applyAction.
import { test, run, assert, blank, put, give, act, endPhase, legalActions } from './helpers.js';
import { defineCards, cardDef, cardAtRound, campaignCreatureOf, gameItems } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { syncBonuses, attackTargets, guardsOf, actor, createGame, keywordAmount, hasKeyword } from '../src/engine/game.js';
import { viewFor } from '../src/engine/view.js';
import { validate, generateText, approvedText } from '../tools/buildcards.mjs';
import { readFileSync } from 'node:fs';

defineCards(CARDS);
const json = JSON.parse(readFileSync('docs/cards.json', 'utf8'));
const at = (space) => ({ kind: 'creature', space });
const attack = (s, who, from, target) => act(s, { type: 'attack', who, from, target });
const summon = (s, who, id, space, extra = {}) => act(s, { type: 'summon', who, uid: give(s, who, id), space, ...extra });
const placeAt = (s, id, start, owner = 'p1') => {
  const card = cardAtRound(id === 'plain' ? 'ironroot-pass' : id, s.round, `loc-card-${id}-${start}`);
  s.locations.push({ uid: `loc-${id}-${start}`, owner, card, name: card.name, start, width: card.width, roundsLeft: card.rounds, passive: id === 'plain' ? { ops: [] } : card.passive });
  syncBonuses(s);
};
const pile = (s, who, ids) => { s.players[who].drawPile = ids.map((id, i) => cardAtRound(id, s.round, `pile-${i}`)); return s.players[who].drawPile.map((c) => c.uid); };
const NEW = ['tealeaf-diviner', 'hoarfrost-mage', 'dustrunner-raider', 'reedsong-cantor', 'lichlamp-mourner', 'deepdelver-sapper', 'rimebound-barrow-knight', 'bramblehog', 'stormcrest-drake', 'foresight', 'frost-lance', 'harvest-festival', 'hoarfrost-wand', 'scroll-of-recall', 'the-hollow-hills',
  'thornpact-hexblade', 'starglass-arcanist', 'hedgewarden-tracker', 'dawnlight-priestess', 'ironhorn-engineer', 'boulderback-hurler', 'fathomless-stalker', 'brassbound-sentinel', 'volley', 'sanctuary', 'spring-tide', 'stampede', 'whetstone', 'the-thundering-plains', 'the-realms-united'];

// --- The cards ---------------------------------------------------------------------------------------------------
test('the 30 cards and Aelinor: valid, worded from their data; 120 deck cards; 14 Items in the Market', () => {
  assert.deepEqual(validate(json), []);
  for (const id of NEW) assert.deepEqual(generateText(json.cards.find((x) => x.id === id)), approvedText(json.cards.find((x) => x.id === id)), id);
  assert.equal(CARDS.filter((d) => !d.legendaryOf).length, 192);   // (stage NC3-1: Batch 3, set 1's 12 since; NC3-2: set 2's 12; NC3-3: set 3's 12; NC3-4: set 4's 12; NC4: Batch 4's 24)
  assert.equal(gameItems(['firebolt']).length, 26);   // (stage NC3-1: the Whistle and the Boots; NC3-2: the Stout and the Blade; NC3-3: the Crown and the Hook; NC3-4: the Seed and the Kiss; NC4: the Ledger, Charm, Rapier and Pellet)
  const a = campaignCreatureOf(cardDef('the-realms-united'), 'a');
  assert.deepEqual([a.name, a.level, a.attack, a.health, a.guard, keywordAmount(a, 'inspire'), a.traits.realm], ['Aelinor, Voice of the Realms', 8, 5, 5, 'Ward', 2, 'The Crownlands']);
  assert.deepEqual([cardDef('hoarfrost-wand').rarity, cardDef('hoarfrost-wand').price, cardDef('scroll-of-recall').rarity, cardDef('whetstone').rarity], ['Epic', 4, 'Epic', 'Common']);
});

// --- Foresee -----------------------------------------------------------------------------------------------------
test('Foresee N (Posy): a choice through legalActions: any to the bottom, the rest on top, in any order; then the draw', () => {
  let s = blank(1, { round: 3 });   // Posy: Light, Level 3 in Round 3 (the Diviner): Foresee 3, then draw 1
  const [a, b, c, d] = pile(s, 'p1', ['firebolt', 'parry', 'oathsworn-recruit', 'mending-prayer']);
  s = summon(s, 'p1', 'tealeaf-diviner', 0);
  assert.equal(actor(s), 'p1', 'its player chooses before anything else');
  const opts = legalActions(s, 'p1');
  assert.equal(opts.length, 24, '3 cards: 6 orders × 4 ways to split');
  assert.ok(opts.every((x) => x.type === 'foresee'));
  // The other player sees only that a Foresee is being chosen, and how many.
  const v = viewFor(s, 'p2');
  assert.deepEqual(Object.keys(v.choices[0]).sort(), ['n', 'name', 'type', 'who']);
  s = act(s, { type: 'foresee', who: 'p1', top: [c], bottom: [a, b] });
  assert.ok(s.players.p1.hand.some((x) => x.uid === c), 'then draw 1: the card put on top');
  assert.deepEqual(s.players.p1.drawPile.map((x) => x.uid), [d, a, b]);
  assert.ok(!s.choices);
});

test('Foresee: a card seen that left the Draw Pile before the choice is left out, never put back as nothing (stage BP1a fix)', () => {
  let s = blank(1, { round: 3 });
  const [a, b, c, d] = pile(s, 'p1', ['firebolt', 'parry', 'oathsworn-recruit', 'mending-prayer']);
  s = summon(s, 'p1', 'tealeaf-diviner', 0);
  // (As when the attack a React Foresee answered goes on and something draws one of the cards seen.)
  s = structuredClone(s);
  const gone = s.players.p1.drawPile.findIndex((x) => x.uid === b);
  s.players.p1.hand.push(...s.players.p1.drawPile.splice(gone, 1));
  s = act(s, { type: 'foresee', who: 'p1', top: [c, b], bottom: [a] });
  assert.ok(s.players.p1.drawPile.every(Boolean), 'no empty place in the Draw Pile');
  assert.deepEqual(s.players.p1.drawPile.map((x) => x.uid), [d, a], 'c drawn by the Foresee\'s own draw; d, then a at the bottom');
  assert.ok(s.players.p1.hand.some((x) => x.uid === b) && s.players.p1.hand.some((x) => x.uid === c));
});

test('Foresee with fewer cards looks at what is there; with none it does nothing (reading 90); Foresight\'s Adapt', () => {
  let s = blank(1, { round: 1 });
  pile(s, 'p1', ['firebolt']);
  s = summon(s, 'p1', 'tealeaf-diviner', 0);   // Level 1: Foresee 2
  assert.equal(legalActions(s, 'p1').length, 2, 'one card: top or bottom');
  let t = blank(1, { round: 1 });
  t.players.p1.drawPile = [];
  t = summon(t, 'p1', 'tealeaf-diviner', 0);
  assert.ok(!t.choices, 'nothing to look at');
  let u = blank(1, { round: 1 });
  const [x, y, z, w] = pile(u, 'p1', ['firebolt', 'parry', 'oathsworn-recruit', 'mending-prayer']);
  const fs = give(u, 'p1', 'foresight');
  give(u, 'p2', 'x-react-enemy');
  u = act(u, legalActions(u, 'p1', 'action').find((q) => q.uid === fs && q.mode === 'adapt'));
  if (u.reactWindow) u = act(u, { type: 'decline', who: 'p2' });
  u = act(u, { type: 'foresee', who: 'p1', top: [y], bottom: [x] });
  assert.deepEqual(u.players.p1.hand.slice(-2).map((q) => q.uid), [y, z], 'Foresee 2 (BP1), then draw 2');
  assert.deepEqual(u.players.p1.drawPile.map((q) => q.uid), [w, x]);
});

// --- Returning from the Released Pile ----------------------------------------------------------------------------
test('Return from the Released Pile: chosen with the Summon; it comes back at this Round\'s Level; Mott\'s Mourner a Character only', () => {
  let s = blank(1, { round: 3 });   // Mott: Mid, Level 4 in Round 3 (the Mourner)
  s.players.p1.released = [cardAtRound('oathsworn-recruit', 1, 'rel-g'), cardAtRound('gloomfang-wolf', 1, 'rel-w'), cardAtRound('firebolt', 1, 'rel-f')];
  const uid = give(s, 'p1', 'lichlamp-mourner');
  const opts = legalActions(s, 'p1', 'summon').filter((a) => a.uid === uid && a.space === 0);
  assert.deepEqual(opts.map((a) => a.target.released.join()), ['rel-g'], 'a Character only');
  s = act(s, opts[0]);
  const back = s.players.p1.hand.find((c) => c.uid === 'rel-g');
  assert.equal(back.level, cardAtRound('oathsworn-recruit', 3, 'x').level, 'at this Round\'s Level');
  assert.ok(!s.players.p1.released.some((c) => c.uid === 'rel-g'));
  // With none there, nothing happens: it still arrives.
  let t = blank(1, { round: 3 });
  t = summon(t, 'p1', 'lichlamp-mourner', 0, { target: { none: true } });
  assert.ok(t.players.p1.row[0]);
});

test('Mott\'s Prime returns two (reading 92); a Campaign Creature can\'t come back; the Scroll of Recall needs a card there', () => {
  let s = blank(1, { round: 6 });   // Level 7: the Gravelord at his Prime
  s.players.p1.released = [cardAtRound('oathsworn-recruit', 1, 'r1'), cardAtRound('gloomfang-wolf', 1, 'r2'), { ...campaignCreatureOf(cardDef('the-barrow-vigil'), 'r3') }];
  const uid = give(s, 'p1', 'lichlamp-mourner');
  const opts = legalActions(s, 'p1', 'summon').filter((a) => a.uid === uid && a.space === 0);
  assert.deepEqual(opts.map((a) => a.target.released.join('+')), ['r1+r2']);
  s = act(s, opts[0]);
  assert.ok(['r1', 'r2'].every((u) => s.players.p1.hand.some((c) => c.uid === u)));
  let t = blank(1, { round: 3 });
  t.players.p1.gold = 9;
  const scroll = give(t, 'p1', 'scroll-of-recall');
  assert.ok(!legalActions(t, 'p1', 'buyItem').some((a) => a.uid === scroll), 'nothing to return: it can\'t be bought');
  t.players.p1.released = [cardAtRound('gloomfang-wolf', 1, 'rw')];
  t = act(t, legalActions(t, 'p1', 'buyItem').find((a) => a.uid === scroll));
  assert.ok(t.players.p1.hand.some((c) => c.uid === 'rw'));
});

// --- Guards ------------------------------------------------------------------------------------------------------
test('Loses Shield and Ward until Dusk (Nessa): the creature has no guard, a Held one included; back at Dusk (reading 93)', () => {
  let s = blank(1, { round: 3 });   // Nessa: Heavy, Level 5 in Round 3 (the Sapper at her Prime)
  put(s, 'p2', 0, 'x-shield', { spent: true });
  put(s, 'p2', 1, 'x-steady', { spent: true });
  s = summon(s, 'p1', 'deepdelver-sapper', 0);
  assert.deepEqual(guardsOf(s.players.p2.row[0]), []);
  assert.ok(attackTargets(s, 'p1', 0).some((t) => t.kind === 'creature' && t.space === 1), 'the Shield no longer guards');
  assert.ok(hasKeyword(s.players.p1.row[0], 'soaring') && !s.players.p1.row[0].spent, 'Prime: Soaring; Ambush');
  s.players.p1.row[0].spent = true;
  s = endPhase(s);
  assert.deepEqual(guardsOf(s.players.p2.row[0]), ['Shield'], 'back at Dusk');
});

test('Sanctuary: React takes no damage from the attack (hitting back still happens); Adapt Shroud and a Ward until Dusk; Strat heals fully', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift', { attack: 3, health: 4 });
  s.players.p1.row[0].speed = 'Steady';
  put(s, 'p2', 2, 'x-steady', { attack: 2, health: 5 });
  give(s, 'p2', 'sanctuary');
  s = attack(s, 'p1', 0, at(2));
  s = act(s, legalActions(s, 'p2', 'react')[0]);
  assert.equal(s.players.p2.row[2].currentHealth, 5, 'no damage');
  assert.equal(s.players.p1.row[0].currentHealth, 2, 'it still hit back');
  let t = blank(1, { round: 1 });
  put(t, 'p1', 0, 'x-steady', { spent: true });
  const sa = give(t, 'p1', 'sanctuary');
  t = act(t, legalActions(t, 'p1', 'action').find((a) => a.uid === sa && a.mode === 'adapt'));
  assert.ok(hasKeyword(t.players.p1.row[0], 'shroud') && guardsOf(t.players.p1.row[0]).includes('Ward'));
  let u = blank(1, { round: 1 });
  placeAt(u, 'plain', 0);
  put(u, 'p1', 0, 'x-slow', { spent: true, currentHealth: 1 });
  const sb = give(u, 'p1', 'sanctuary');
  u = act(u, legalActions(u, 'p1', 'action').find((a) => a.uid === sb && a.mode === 'strat'));
  u.turn = 'p2';
  u = act(u, { type: 'pass', who: 'p2' });
  assert.equal(u.players.p1.row[0].currentHealth, u.players.p1.row[0].health, 'healed fully');
});

test('Hoarfrost Wand: +3 Attack, +2 Health and Chill (BP1), and while held its holder\'s attacks are Arcane (rule 4)', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift', { attack: 2 });
  put(s, 'p2', 2, 'x-steady', { spent: true });
  put(s, 'p2', 3, 'x-shield', { spent: true });
  assert.ok(!attackTargets(s, 'p1', 0).some((t) => t.kind === 'creature' && t.space === 2), 'a Shield guards against Martial');
  s.players.p1.gold = 9;
  const w = give(s, 'p1', 'hoarfrost-wand');
  s = act(s, legalActions(s, 'p1', 'buyItem').find((a) => a.uid === w && a.target.space === 0));
  const h = s.players.p1.row[0];
  assert.deepEqual([h.attackKind, h.attack, hasKeyword(h, 'chill')], ['Arcane', 5, true]);
  s.turn = 'p1';
  assert.ok(attackTargets(s, 'p1', 0).some((t) => t.kind === 'creature' && t.space === 2), 'Arcane: the Shield no longer guards');
});

// --- Quests ------------------------------------------------------------------------------------------------------
test('The Realms United: creatures from 5 different Realms, each Realm once; a Campaign Creature counts; Aelinor joins the hand', () => {
  let s = blank(1, { round: 5 });
  const c = cardAtRound('the-realms-united', 5, 'ru');
  s.players.p1.quests.push({ uid: 'quest-ru', cardUid: 'ru', id: 'the-realms-united', name: c.name, quest: { ...c.quest, need: 5 }, progress: 0, complete: false });   // (the rules, with a Quest of 5 Realms: the card's own number is 8 since stage BP1c)
  const q = () => s.players.p1.quests.find((x) => x.uid === 'quest-ru');
  const go = (id, space) => { s.turn = 'p1'; s.players.p1.baseEnergy = 10; const uid = give(s, 'p1', id); s = act(s, legalActions(s, 'p1', 'summon').find((a) => a.uid === uid && a.space === space)); while (s.choices?.length) s = act(s, legalActions(s, s.choices[0].who)[0]); };   // (BP1: Ilyra's Warden Foresees)
  go('oathsworn-recruit', 0);   // the Crownlands
  go('oathsworn-recruit', 1);   // the Crownlands again
  assert.equal(q().progress, 1);
  go('thornwood-scout', 2);   // the Thornwood
  go('ironhide-brawler', 3);   // the Red Steppe
  go('deepforge-acolyte', 4);   // the Highpeaks
  assert.equal(q().progress, 4);
  s.players.p1.hand.push({ ...campaignCreatureOf(cardDef('the-barrow-vigil'), 'hal'), reward: true });   // the Barrowmoor
  s.turn = 'p1';
  s = act(s, legalActions(s, 'p1', 'summon').find((a) => a.uid === 'hal' && a.space === 5));
  assert.equal(q().complete, true);
  assert.ok(s.players.p1.hand.some((x) => x.name === 'Aelinor, Voice of the Realms' && x.reward));
});

// --- Events and Actions ------------------------------------------------------------------------------------------
test('Spring Tide: an enemy of Level 3 or less to its owner\'s hand; with Favour (a Tideborn) Level 4 or less (reading 98, BP1)', () => {
  let s = blank(1, { round: 4 });
  put(s, 'p2', 0, 'oathsworn-recruit', { level: 4, spent: true });
  put(s, 'p2', 1, 'hollowfoot-cutpurse', { level: 3, spent: true });
  put(s, 'p2', 4, 'oathsworn-recruit', { level: 5, spent: true });
  const tide = give(s, 'p1', 'spring-tide');
  const neris = give(s, 'p1', 'saltwhisper-tidecaller');
  const bolt = give(s, 'p1', 'firebolt');
  const ev = legalActions(s, 'p1', 'event').filter((a) => a.uid === tide);
  assert.deepEqual([...new Set(ev.filter((a) => a.release.includes(bolt)).map((a) => a.target.space))], [1], 'without Favour: Level 3 or less');
  assert.deepEqual([...new Set(ev.filter((a) => a.release.includes(neris)).map((a) => a.target.space))].sort(), [0, 1], 'with Favour: Level 4 or less');
  s = act(s, ev.find((a) => a.release.includes(neris) && a.target.space === 0));
  assert.equal(s.players.p2.row[0], null);
  assert.ok(s.players.p2.hand.some((c) => c.id === 'oathsworn-recruit'));
});

test('Volley\'s React hits the attacker and each enemy beside it; Frost Lance freezes; Stampede gives Overrun; Whetstone +2', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 2, 'x-swift', { attack: 1 });
  put(s, 'p1', 1, 'x-slow', { spent: true });
  put(s, 'p1', 3, 'x-slow', { spent: true });
  put(s, 'p2', 5, 'x-steady', { spent: true });
  give(s, 'p2', 'volley');
  s = attack(s, 'p1', 2, at(5));
  s = act(s, legalActions(s, 'p2', 'react')[0]);
  assert.deepEqual([1, 2, 3].map((l) => s.players.p1.row[l].health - s.players.p1.row[l].currentHealth), [1, 1, 1]);
  let t = blank(1, { round: 1 });
  put(t, 'p2', 2, 'x-steady', { spent: true });
  const fl = give(t, 'p1', 'frost-lance');
  t = act(t, legalActions(t, 'p1', 'action').find((a) => a.uid === fl && a.mode === 'adapt'));
  if (t.reactWindow) t = act(t, { type: 'decline', who: 'p2' });
  assert.equal(t.players.p2.row[2].frozen, true);
  assert.equal(t.players.p2.row[2].currentHealth, 3);
  let u = blank(1, { round: 1 });
  put(u, 'p1', 0, 'x-swift');
  const st = give(u, 'p1', 'stampede'); give(u, 'p1', 'firebolt');
  u = act(u, legalActions(u, 'p1', 'event').find((a) => a.uid === st));
  assert.ok(hasKeyword(u.players.p1.row[0], 'overrun'));
  u.turn = 'p1';
  u.players.p1.gold = 5;
  const ws = give(u, 'p1', 'whetstone');
  const a0 = u.players.p1.row[0].attack;
  u = act(u, legalActions(u, 'p1', 'buyItem').find((a) => a.uid === ws));
  assert.equal(u.players.p1.row[0].attack, a0 + 2);
});

// --- The creatures -----------------------------------------------------------------------------------------------
test('Kestra freezes, at Prime also 2 damage; Ruk\'s Triumph makes it Active; Oriel\'s Rally heals that creature', () => {
  let s = blank(1, { round: 3 });   // Kestra: Mid, Level 4 in Round 3 (the Mage at her Prime)
  put(s, 'p2', 2, 'x-steady', { spent: true });
  const k = give(s, 'p1', 'hoarfrost-mage');
  s = act(s, legalActions(s, 'p1', 'summon').find((a) => a.uid === k && a.target?.space === 2));
  assert.equal(s.players.p2.row[2].frozen, true);
  assert.equal(s.players.p2.row[2].currentHealth, 3);
  let t = blank(1, { round: 3 });
  put(t, 'p1', 0, 'dustrunner-raider', { level: 3 });
  put(t, 'p2', 2, 'x-steady', { spent: true, health: 1 });
  t = attack(t, 'p1', 0, at(2));
  assert.equal(t.players.p1.row[0].spent, false);
  let u = blank(1, { round: 1 });
  put(u, 'p1', 0, 'reedsong-cantor', { level: 2 });
  u = summon(u, 'p1', 'saltwhisper-tidecaller', 1);
  u.players.p1.row[1].currentHealth = 1;
  u.turn = 'p1';
  u = summon(u, 'p1', 'saltwhisper-tidecaller', 2);
  assert.equal(u.players.p1.row[2].currentHealth, u.players.p1.row[2].health, 'Rally: heal 2 to that creature');
});

test('Aveline heals the creatures beside her at Dawn; Quill\'s Prime splashes; Vaelith\'s Prime needs both Prime and Exerted (reading 102)', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 1, 'dawnlight-priestess', { level: 2, spent: true });
  put(s, 'p1', 0, 'x-slow', { spent: true, currentHealth: 2 });
  put(s, 'p1', 2, 'x-slow', { spent: true, currentHealth: 2 });
  put(s, 'p1', 4, 'x-slow', { spent: true, currentHealth: 2 });
  s = endPhase(s);
  assert.deepEqual([0, 2, 4].map((l) => s.players.p1.row[l].currentHealth), [4, 4, 2]);
  let t = blank(1, { round: 5 });   // Quill: Mid, Level 6 in Round 5 (the Astromancer at its Prime)
  put(t, 'p2', 1, 'x-steady', { spent: true });
  put(t, 'p2', 2, 'x-steady', { spent: true });
  put(t, 'p2', 3, 'x-steady', { spent: true });
  const q = give(t, 'p1', 'starglass-arcanist');
  t = act(t, legalActions(t, 'p1', 'summon').find((a) => a.uid === q && a.target?.space === 2));
  assert.deepEqual([1, 2, 3].map((l) => t.players.p2.row[l].currentHealth), [3, 3, 3]);
  let u = blank(1, { round: 2 });   // Vaelith: Heavy, Level 4 in Round 2: her Prime
  put(u, 'p2', 2, 'x-steady', { spent: true });
  const v = give(u, 'p1', 'thornpact-hexblade');
  const vs = legalActions(u, 'p1', 'summon').filter((a) => a.uid === v);
  assert.ok(vs.some((a) => a.exert && a.target?.space === 2), 'Exerted: it asks for its target');
  assert.ok(vs.filter((a) => !a.exert).every((a) => !a.target), 'not Exerted: no On Summon');
});

test('The Hollow Hills: a creature defeated there gives its owner a card; Boulderback and Bramwell throw on arrival; Brassbound\'s Prime pays 1 Gold', () => {
  let s = blank(1, { round: 1 });
  placeAt(s, 'the-hollow-hills', 0, 'p2');
  put(s, 'p1', 2, 'x-swift', { attack: 5 });
  put(s, 'p2', 0, 'x-steady', { spent: true, health: 1 });
  s.players.p2.drawPile = [cardAtRound('firebolt', 1, 'hh')];
  s = attack(s, 'p1', 2, at(0));
  assert.ok(s.players.p2.hand.some((c) => c.uid === 'hh'));
  let t = blank(1, { round: 3 });   // Boulderback: Mid, Level 4 (the Hurler)
  put(t, 'p2', 4, 'x-steady', { spent: true });
  const b = give(t, 'p1', 'boulderback-hurler');
  t = act(t, legalActions(t, 'p1', 'summon').find((a) => a.uid === b && a.target?.space === 4));
  assert.equal(t.players.p2.row[4].currentHealth, 3);
  let u = blank(1, { round: 3 });   // Brassbound: Light, Level 3: its Prime
  const g = u.players.p1.gold;
  u = summon(u, 'p1', 'brassbound-sentinel', 0);
  assert.equal(u.players.p1.gold, g + 1);
  assert.ok(hasKeyword(u.players.p1.row[0], 'shroud'));
});

run('b3-rules');
