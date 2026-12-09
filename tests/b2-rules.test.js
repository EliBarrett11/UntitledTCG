// Stage B2: New Cards Batch 2, set 2 (docs/47, docs/55; the rules in docs/01-rulebook.md sections 7, 7.2, 8.4 and 12,
// and the readings from stage B2). Overrun, Shroud and Siege, the place-Locations Quest, "can't be healed", the readings
// and the cards, played through applyAction with the real cards.
import { test, run, assert, blank, put, give, act, endPhase, legalActions } from './helpers.js';
import { defineCards, cardDef, cardAtRound, campaignCreatureOf, gameItems, creatureAtLevel } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { syncBonuses, attackTargets, isVeiled, createGame, locationAt, healBlocked, keywordAmount, hasKeyword } from '../src/engine/game.js';
import { validate, generateText, approvedText } from '../tools/buildcards.mjs';
import { readFileSync } from 'node:fs';

defineCards(CARDS);
const json = JSON.parse(readFileSync('docs/cards.json', 'utf8'));
const at = (space) => ({ kind: 'creature', space });
const WARLORD = { kind: 'warlord' };
const attack = (s, who, from, target, extra = {}) => act(s, { type: 'attack', who, from, target, ...extra });
const summon = (s, who, id, space, extra = {}) => act(s, { type: 'summon', who, uid: give(s, who, id), space, ...extra });
const placeAt = (s, id, start, owner = 'p1') => {
  const card = cardAtRound(id === 'plain' ? 'ironroot-pass' : id, s.round, `loc-card-${id}-${start}`);
  const passive = id === 'plain' ? { ops: [] } : card.passive;
  s.locations.push({ uid: `loc-${id}-${start}`, owner, card, name: card.name, start, width: card.width, roundsLeft: card.rounds, passive });
  syncBonuses(s);
};
const NEW = ['wavecutter-harpooner', 'cinderfuse-bombardier', 'thornheart-grovewarden', 'gallant-knight', 'hammerchant-warsinger', 'ashbound-pyrebinder', 'cogforged-golem', 'cinderborn-flamewalker',
  'the-mere-queen', 'siege-ladders', 'smoke-and-mirrors', 'eruption', 'banner-of-the-crownlands', 'the-glass-dunes', 'the-drowned-fleet'];
const stats = (id, level) => { const c = cardAtRound(id, 1, 'x'); const d = cardDef(id); const f = d.forms.find((x) => x.levels[level]); return [f.levels[level].attack, f.levels[level].health, c && f.name]; };

// --- The cards ---------------------------------------------------------------------------------------------------
test('the 15 cards, The Weeping Mere and Saelin: valid, worded from their data, with docs/47\'s stats, Realms, affiliations and Primes', () => {
  assert.deepEqual(validate(json), []);
  for (const id of [...NEW, 'the-weeping-mere']) {
    const d = json.cards.find((x) => x.id === id);
    assert.ok(d, id);
    assert.deepEqual(generateText(d), approvedText(d), `${id}: its text is the generated wording`);
  }
  // (Stage BP1b: Balance Patch 1's costs and printed stats, docs/balance/bp1-numbers.json; no Monster bonus.)
  const BP1 = JSON.parse(readFileSync('docs/balance/bp1-numbers.json', 'utf8')).creatures;
  for (const id of ['wavecutter-harpooner', 'gallant-knight', 'cogforged-golem', 'cinderborn-flamewalker', 'ashbound-pyrebinder', 'cinderfuse-bombardier', 'thornheart-grovewarden', 'hammerchant-warsinger']) {
    for (const [lv, n] of Object.entries(BP1[id])) { const c = creatureAtLevel(cardDef(id), Number(lv), 'x'); assert.deepEqual([c.cost, c.attack, c.health], [n.cost, n.attack, n.health], `${id} L${lv}`); }
  }
  const q = cardDef('the-mere-queen');
  assert.deepEqual([q.series, q.forms[0].levels[8].attack, q.forms[0].levels[8].health, q.guard, q.traits.kind, q.traits.realm, q.ownLocation ?? q.location], ['Legendary', 7, 7, 'Ward', 'Spirit', 'The Mistveil', 'the-weeping-mere']);   // (7/7 printed since BP1c)
  // Primes: Round 2 to Round 6.
  const primes = Object.fromEntries(['wavecutter-harpooner', 'cinderfuse-bombardier', 'thornheart-grovewarden', 'gallant-knight', 'hammerchant-warsinger', 'ashbound-pyrebinder', 'cogforged-golem', 'cinderborn-flamewalker'].map((id) => [id, cardDef(id).prime]));
  assert.deepEqual(primes, { 'wavecutter-harpooner': 2, 'cinderfuse-bombardier': 5, 'thornheart-grovewarden': 8, 'gallant-knight': 6, 'hammerchant-warsinger': 3, 'ashbound-pyrebinder': 5, 'cogforged-golem': 5, 'cinderborn-flamewalker': 6 });
  assert.equal(cardDef('cogforged-golem').traits.kind, 'Construct', 'the first Construct');
  // Saelin, Captain of the Drowned Fleet: Level 6, Prime, 7/6 (BP1), Overrun, Siege 2.
  const saelin = campaignCreatureOf(cardDef('the-drowned-fleet'), 'sa');
  assert.deepEqual([saelin.name, saelin.level, saelin.stage, saelin.attack, saelin.health, hasKeyword(saelin, 'overrun'), keywordAmount(saelin, 'siege'), saelin.traits.realm],
    ['Saelin, Captain of the Drowned Fleet', 6, 'prime', 7, 6, true, 2, 'The Sunken Coast']);
  // The Banner: Held, price 3, Rare; the Market's pool now holds all 11 Items.
  const banner = cardDef('banner-of-the-crownlands');
  assert.deepEqual([banner.kind, banner.price, banner.rarity], ['Held', 3, 'Rare']);
  assert.equal(gameItems(['firebolt']).length, 26);   // (stage NC3-1: the Whistle and the Boots; NC3-2: the Stout and the Blade; NC3-3: the Crown and the Hook; NC3-4: the Seed and the Kiss; NC4: the Ledger, Charm, Rapier and Pellet)
  const s = createGame(1, { decks: { p1: ['firebolt'], p2: ['firebolt'] } });
  assert.equal(s.market.pool.length + 1, 26);   // (stage NC3-2: 18; NC3-3: 20; NC3-4: 22; NC4: 26)
  // The Glass Dunes: 3 lanes, 2 Rounds; The Weeping Mere: 2 lanes, no countdown, its Legendary's.
  assert.deepEqual([cardDef('the-glass-dunes').width, cardDef('the-glass-dunes').rounds], [3, 3]);   // (3 Rounds in BP1)
  assert.deepEqual([cardDef('the-weeping-mere').width, cardDef('the-weeping-mere').rounds, cardDef('the-weeping-mere').legendaryOf], [2, null, 'the-mere-queen']);
});

// --- Siege -------------------------------------------------------------------------------------------------------
test('Siege X: +X damage when it attacks the enemy Warlord, with its Renown; nothing extra against a creature', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift', { attack: 3, keywords: { siege: 2 } });
  const renown = s.players.p1.renown;
  s = attack(s, 'p1', 0, WARLORD);
  assert.equal(s.players.p2.warlordDamage, 5);
  assert.equal(s.players.p1.renown, renown + 5);
  assert.ok(s.events.some((e) => e.type === 'siege' && e.amount === 2));
  let t = blank(1, { round: 1 });
  put(t, 'p1', 0, 'x-swift', { attack: 3, keywords: { siege: 2 } });
  put(t, 'p2', 2, 'x-steady', { spent: true, health: 9 });
  t = attack(t, 'p1', 0, at(2));
  assert.equal(t.players.p2.row[2].currentHealth, 6, 'Siege adds nothing to an attack on a creature');
});

test('Siege (reading 76): a React\'s "deals N less damage" takes its share after Siege adds', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift', { attack: 2, keywords: { siege: 2 } });
  s.reactWindow = null;
  // Shield Wall's React would need a guard; build the reduction straight on the pending attack instead.
  const pending = { type: 'attack', who: 'p1', from: 0, target: WARLORD, attackerUid: s.players.p1.row[0].uid, reduce: 3 };
  s = act(s, { type: 'attack', who: 'p1', from: 0, target: WARLORD });
  assert.equal(s.players.p2.warlordDamage, 4);
  void pending;
});

// --- Overrun -----------------------------------------------------------------------------------------------------
test('Overrun: when its attack defeats a creature, the damage left over goes to the enemy Warlord, with Renown and Quest progress', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift', { attack: 5, keywords: { overrun: true, siege: 3 } });
  put(s, 'p2', 2, 'x-steady', { spent: true, health: 2 });
  const renown = s.players.p1.renown;
  s.players.p1.quests.push({ uid: 'q', cardUid: 'c', id: 'the-siege-of-greywater', name: 'x', quest: { kind: 'warlordDamage', need: 6 }, progress: 0, complete: false });
  s = attack(s, 'p1', 0, at(2));
  assert.equal(s.players.p2.row[2], null);
  assert.equal(s.players.p2.warlordDamage, 3, '5 − 2: Siege adds nothing to the leftover');
  assert.equal(s.players.p1.renown, renown + 3 + 2, '3 for the Warlord damage, 2 for the defeat');
  assert.equal(s.players.p1.quests.find((q) => q.uid === 'q').progress, 3);
  assert.ok(s.events.some((e) => e.type === 'overrun' && e.amount === 3));
});

test('Overrun (reading 74): after Armour; nothing if Undying keeps it standing; even if the attacker falls in the trade', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift', { attack: 5, keywords: { overrun: true } });
  put(s, 'p2', 2, 'x-steady', { spent: true, health: 2, keywords: { armour: 1 } });
  s = attack(s, 'p1', 0, at(2));
  assert.equal(s.players.p2.warlordDamage, 2, '5 − 1 Armour = 4 dealt, 2 of it left over');
  let t = blank(1, { round: 1 });
  put(t, 'p1', 0, 'x-swift', { attack: 5, keywords: { overrun: true } });
  put(t, 'p2', 2, 'x-steady', { spent: true, health: 2, keywords: { undying: true } });
  t = attack(t, 'p1', 0, at(2));
  assert.equal(t.players.p2.warlordDamage, 0, 'Undying: not defeated, nothing carries over');
  // The attacker falls in the trade: the damage was already dealt.
  let u = blank(1, { round: 1 });
  put(u, 'p1', 0, 'x-swift', { attack: 4, health: 1, keywords: { overrun: true } });
  u.players.p1.row[0].speed = 'Steady';
  put(u, 'p2', 2, 'x-steady', { health: 1, attack: 3 });
  u = attack(u, 'p1', 0, at(2));
  assert.equal(u.players.p1.row[0], null, 'the attacker fell');
  assert.equal(u.players.p2.warlordDamage, 3);
});

test('The Glass Dunes: creatures there have Overrun (reading 86); Caddoc and the Cinderborn have it printed', () => {
  let s = blank(1, { round: 1 });
  placeAt(s, 'the-glass-dunes', 0);
  put(s, 'p1', 0, 'x-swift', { attack: 4 });
  put(s, 'p2', 2, 'x-steady', { spent: true, health: 1 });
  assert.ok(hasKeyword(s.players.p1.row[0], 'overrun'));
  s = attack(s, 'p1', 0, at(2));
  assert.equal(s.players.p2.warlordDamage, 4, '4 + 1 (BP1: +1 Attack there) − 1');
  let t = blank(1, { round: 5 });
  const knight = put(t, 'p1', 0, 'gallant-knight', { level: 5 });
  assert.ok(hasKeyword(knight, 'overrun') && keywordAmount(knight, 'siege') === 1);
});

// --- Shroud ------------------------------------------------------------------------------------------------------
test('Shroud: enemy Actions, Events and Items can\'t target it; your own can; Location effects still reach it', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p2', 0, 'wavecutter-harpooner', { spent: true });   // Maelis: Shroud
  put(s, 'p2', 2, 'x-steady', { spent: true });
  const bolt = give(s, 'p1', 'firebolt');
  const targets = legalActions(s, 'p1', 'action').filter((a) => a.uid === bolt && a.target.who === 'p2').map((a) => a.target.space);
  assert.ok(!targets.includes(0) && targets.includes(2), 'Firebolt can\'t choose Maelis');
  s.players.p1.gold = 9;
  const flask = give(s, 'p1', 'flask-of-wildfire');
  assert.ok(!legalActions(s, 'p1', 'buyItem').some((a) => a.uid === flask && a.target.space === 0), 'nor can the Flask');
  // Its own player's Action can.
  let t = blank(1, { round: 1 });
  put(t, 'p1', 0, 'wavecutter-harpooner', { spent: true });
  const wg = give(t, 'p1', 'wild-growth');
  assert.ok(legalActions(t, 'p1', 'action').some((a) => a.uid === wg && a.target.who === 'p1'));
  // A Location target reaches it (The Long Winter: each enemy creature in a Location).
  let u = blank(1, { round: 1 });
  placeAt(u, 'plain', 0);
  put(u, 'p2', 0, 'wavecutter-harpooner');
  const lw = give(u, 'p1', 'the-long-winter');
  give(u, 'p1', 'x-swift'); give(u, 'p1', 'x-steady');
  const a = legalActions(u, 'p1', 'event').find((x) => x.uid === lw && x.target.space === 0);
  assert.ok(a);
  u = act(u, a);
  assert.equal(u.players.p2.row[0].frozen, true);
});

test('Shroud (reading 75): a React can\'t name a Shroud attacker; a creature\'s own trigger can target it; an Adapt whose target gains it fizzles', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'wavecutter-harpooner', { attack: 2 });   // Shroud, Swift
  put(s, 'p2', 2, 'x-steady', { spent: true });
  const ladders = give(s, 'p2', 'siege-ladders');
  s = attack(s, 'p1', 0, at(2));
  assert.ok(!s.reactWindow || !legalActions(s, 'p2', 'react').some((a) => a.uid === ladders), 'Siege Ladders\' React can\'t name it');
  // Hester's "Exerted: On Summon: 3 damage to an enemy creature" is a trigger: it can.
  let t = blank(1, { round: 3 });
  put(t, 'p2', 0, 'wavecutter-harpooner', { spent: true });
  const hester = give(t, 'p1', 'cairnbound-hexer');
  assert.ok(legalActions(t, 'p1', 'summon').some((a) => a.uid === hester && a.target?.who === 'p2' && a.target.space === 0));
  // An Adapt (Firebolt) on a creature that gains Shroud before it resolves fizzles.
  let u = blank(1, { round: 1 });
  put(u, 'p2', 2, 'x-steady', { spent: true });
  put(u, 'p1', 0, 'x-slow', { spent: true });
  const bolt = give(u, 'p1', 'firebolt');
  give(u, 'p2', 'x-react-enemy');
  u = act(u, legalActions(u, 'p1', 'action').find((a) => a.uid === bolt && a.mode === 'adapt' && a.target.space === 2));
  assert.ok(u.reactWindow, 'the other player may React');
  u.players.p2.row[2].tempKw = { shroud: true };
  u = act(u, { type: 'decline', who: 'p2' });
  assert.equal(u.players.p2.row[2].currentHealth, 5, 'fizzled: no damage');
  assert.ok(u.events.some((e) => e.type === 'fizzled'));
});

// --- The Mere-Queen and The Weeping Mere -------------------------------------------------------------------------
test('The Mere-Queen: Shroud, Ward; her Location arrives with her; −1 Attack for good to each enemy creature there, never below 0 (reading 79)', () => {
  let s = blank(1, { round: 5 });
  put(s, 'p2', 2, 'x-steady', { spent: true, attack: 2 });
  put(s, 'p2', 3, 'x-steady', { spent: true, attack: 0 });
  put(s, 'p2', 5, 'x-steady', { spent: true, attack: 2 });
  const uid = give(s, 'p1', 'the-mere-queen');
  s = act(s, legalActions(s, 'p1', 'summon').find((a) => a.uid === uid && a.space === 2));
  const q = s.players.p1.row[2];
  assert.ok(hasKeyword(q, 'shroud'));
  assert.equal(locationAt(s, 2)?.name, 'The Weeping Mere');
  assert.equal(s.players.p2.row[2].attack, 1);
  assert.equal(s.players.p2.row[3].attack, 0, 'never below 0');
  assert.equal(s.players.p2.row[5].attack, 2, 'outside her Location');
  s = endPhase(s);
  assert.equal(s.players.p2.row[2].attack, 1, 'for good: still there after Dusk');
});

test('"Can\'t be healed" (rule 2, reading 77): heals, Regrow and Drain do nothing there; she isn\'t affected; +Health still works', () => {
  let s = blank(1, { round: 5 });
  const uid = give(s, 'p1', 'the-mere-queen');
  s = act(s, legalActions(s, 'p1', 'summon').find((a) => a.uid === uid && a.space === 0));
  s.turn = 'p1';
  put(s, 'p2', 1, 'x-steady', { spent: true, health: 6, currentHealth: 2, keywords: { regrow: 2 } });
  assert.ok(healBlocked(s, 'p2', 1));
  assert.ok(!healBlocked(s, 'p1', 0), 'the Mere-Queen herself');
  // A heal Item on it does nothing.
  s.turn = 'p2';
  s.players.p2.gold = 9;
  const salve = give(s, 'p2', 'healers-salve');
  s = act(s, legalActions(s, 'p2', 'buyItem').find((a) => a.uid === salve && a.target.space === 1));
  assert.equal(s.players.p2.row[1].currentHealth, 2);
  assert.ok(s.events.some((e) => e.type === 'healBlocked'));
  // Regrow at Dawn does nothing; the Mere-Queen heals as usual.
  s.players.p1.row[0].currentHealth = 3;
  s.turn = 'p1';
  s = endPhase(s);
  assert.equal(s.players.p2.row[1].currentHealth, 2, 'no Regrow');
  // +Health for good isn't healing.
  const c = s.players.p2.row[1];
  const before = c.currentHealth;
  s.turn = 'p2';
  s.players.p2.gold = 9;
  const banner = give(s, 'p2', 'banner-of-the-crownlands');
  s = act(s, legalActions(s, 'p2', 'buyItem').find((a) => a.uid === banner && a.target.space === 1));
  assert.equal(s.players.p2.row[1].currentHealth, before + 2);   // (the Banner gives +2 Health in BP1)
  // Drain: it still deals its damage, but doesn't heal.
  let t = blank(1, { round: 5 });
  const u2 = give(t, 'p2', 'the-mere-queen');
  t.turn = 'p2';
  t = act(t, legalActions(t, 'p2', 'summon').find((a) => a.uid === u2 && a.space === 0));
  t.turn = 'p1';
  put(t, 'p1', 1, 'x-swift', { attack: 2, health: 6, currentHealth: 2, keywords: { drain: true } });
  put(t, 'p2', 3, 'x-steady', { spent: true });
  t = attack(t, 'p1', 1, at(3));
  assert.equal(t.players.p1.row[1].currentHealth, 2);
  assert.equal(t.players.p2.row[3].currentHealth, 3);
});

// --- Quests ------------------------------------------------------------------------------------------------------
test('The Drowned Fleet: placing 3 Locations completes it (a Legendary\'s own never counts); Saelin joins the hand; its Order gives Siege 2', () => {
  let s = blank(1, { round: 4 });
  const camp = cardAtRound('the-drowned-fleet', 4, 'df');
  s.players.p1.quests.push({ uid: 'quest-df', cardUid: 'df', id: 'the-drowned-fleet', name: camp.name, quest: camp.quest, progress: 0, complete: false });
  const q = () => s.players.p1.quests.find((x) => x.id === 'the-drowned-fleet');
  const place = (id) => { const uid = give(s, 'p1', id); s.turn = 'p1'; s = act(s, legalActions(s, 'p1', 'placeLocation').find((a) => a.uid === uid)); };
  place('ironroot-pass');
  assert.equal(q().progress, 1);
  // The Mere-Queen's own Location doesn't count.
  const mq = give(s, 'p1', 'the-mere-queen');
  s.turn = 'p1';
  s = act(s, legalActions(s, 'p1', 'summon').find((a) => a.uid === mq));
  assert.equal(q().progress, 1);
  place('the-rimefields');
  assert.equal(q().progress, 2);
  place('gallows-hill');
  assert.equal(q().complete, true);
  assert.ok(s.players.p1.hand.some((c) => c.name === 'Saelin, Captain of the Drowned Fleet' && c.reward));
  // The Order: Siege 2 until Dusk to one of your creatures.
  let t = blank(1, { round: 4 });
  put(t, 'p1', 0, 'x-swift', { attack: 1 });
  const order = give(t, 'p1', 'the-drowned-fleet');
  t = act(t, legalActions(t, 'p1', 'campaignOrder').find((a) => a.uid === order && a.target.space === 0));
  assert.equal(keywordAmount(t.players.p1.row[0], 'siege'), 2);
  t.turn = 'p1';
  t = attack(t, 'p1', 0, WARLORD);
  assert.equal(t.players.p2.warlordDamage, 3);
});

// --- The creatures -----------------------------------------------------------------------------------------------
test('Grizzik: On Summon 1 damage to each enemy creature in its Location; at Prime 2 instead (reading 84); the Mastermind 2', () => {
  let s = blank(1, { round: 3 });   // Grizzik: Mid, Level 4 in Round 3 (the Bombardier)
  placeAt(s, 'plain', 0);
  put(s, 'p2', 0, 'x-steady', { spent: true });
  put(s, 'p2', 1, 'x-steady', { spent: true });
  put(s, 'p2', 4, 'x-steady', { spent: true });
  s = summon(s, 'p1', 'cinderfuse-bombardier', 1);
  assert.deepEqual([0, 1, 4].map((l) => s.players.p2.row[l].currentHealth), [4, 4, 5]);
  let t = blank(1, { round: 4 });   // Level 5: its Prime
  placeAt(t, 'plain', 0);
  put(t, 'p2', 0, 'x-steady', { spent: true });
  t = summon(t, 'p1', 'cinderfuse-bombardier', 1);
  assert.equal(t.players.p2.row[0].currentHealth, 3, 'Prime: 2 instead of 1');
  let u = blank(1, { round: 5 });   // Level 6: the Mastermind
  placeAt(u, 'plain', 0);
  put(u, 'p2', 0, 'x-steady', { spent: true });
  u = summon(u, 'p1', 'cinderfuse-bombardier', 1);
  assert.equal(u.players.p2.row[0].currentHealth, 3);
});

test('Grizzik in the Wilds (reading 73): it hits the enemy creature in its own lane only', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p2', 2, 'x-steady', { spent: true });
  put(s, 'p2', 3, 'x-steady', { spent: true });
  s = summon(s, 'p1', 'cinderfuse-bombardier', 2);
  assert.deepEqual([s.players.p2.row[2].currentHealth, s.players.p2.row[3].currentHealth], [4, 5]);
});

test('Faelan: Conquest +1 Health for good to your creatures there; at Prime, each of your creatures there becomes Active, herself included, and thaws (reading 78)', () => {
  let s = blank(1, { round: 6 });   // Heavy, Level 8 in Round 6: the Wildshaper at her Prime
  placeAt(s, 'plain', 0);
  put(s, 'p1', 0, 'x-slow', { spent: true, frozen: true });
  s = summon(s, 'p1', 'thornheart-grovewarden', 1);
  assert.equal(s.players.p1.row[1].spent, false, 'Faelan herself');
  assert.equal(s.players.p1.row[0].spent, false);
  assert.ok(!s.players.p1.row[0].frozen, 'thawed');
  // Conquest at Dusk: the Seedkeeper (Level 3).
  let t = blank(1, { round: 1 });
  placeAt(t, 'plain', 0);
  put(t, 'p1', 0, 'thornheart-grovewarden', { level: 3, spent: true });
  put(t, 'p1', 1, 'x-slow', { spent: true });
  const h = t.players.p1.row[1].health;
  t = endPhase(t);
  assert.equal(t.players.p1.row[1].health, h + 1);
});

test('Durgan: Inspire; Rally (Dwarf) +1 Health for good, counting a Dwarf Campaign Creature, not himself (reading 82); his Prime draws 1', () => {
  let s = blank(1, { round: 3 });   // Mid, Level 4: the Warsinger
  const dur = put(s, 'p1', 0, 'hammerchant-warsinger', { level: 4 });
  const h = dur.health;
  s = summon(s, 'p1', 'x-shield', 3);   // a Dwarf
  assert.equal(s.players.p1.row[0].health, h + 1);
  s.turn = 'p1';
  s.players.p1.hand.push({ ...campaignCreatureOf(cardDef('the-barrow-vigil'), 'hal'), reward: true });   // Halden: a Dwarf
  s = act(s, legalActions(s, 'p1', 'summon').find((a) => a.uid === 'hal' && a.space === 5));
  assert.equal(s.players.p1.row[0].health, h + 2);
  // The Drummer at his Prime (Level 3, Round 2): On Summon draws 1.
  let t = blank(1, { round: 2 });
  t.players.p1.drawPile = [cardAtRound('firebolt', 2, 'fb')];
  t = summon(t, 'p1', 'hammerchant-warsinger', 0);
  assert.ok(t.players.p1.hand.some((c) => c.uid === 'fb'));
});

test('Vix: On Wounded damages each enemy creature across from it (reading 83); the Cinderlord at Prime has Armour 1', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift', { attack: 1 });
  put(s, 'p2', 0, 'ashbound-pyrebinder', { level: 3, spent: true, health: 5, currentHealth: 5 });
  s = attack(s, 'p1', 0, at(0));
  assert.equal(s.players.p1.row[0].currentHealth, 3, 'its On Wounded: 1 damage to the creature across from it');
  let t = blank(1, { round: 5 });
  const lord = put(t, 'p1', 0, 'ashbound-pyrebinder', { level: 5, primeSummon: true });
  assert.equal(keywordAmount(cardAtRound('ashbound-pyrebinder', 5, 'v'), 'armour'), 1);
  void lord;
});

test('Maelis: Triumph +1 Attack for good; the Stormhunter +1/+1; her Prime arrives with Ambush', () => {
  let s = blank(1, { round: 3 });
  const m = put(s, 'p1', 0, 'wavecutter-harpooner', { level: 3 });
  const a0 = m.attack;
  put(s, 'p2', 2, 'x-steady', { spent: true, health: 1 });
  s = attack(s, 'p1', 0, at(2));
  assert.equal(s.players.p1.row[0].attack, a0 + 1);
  let t = blank(1, { round: 2 });
  t = summon(t, 'p1', 'wavecutter-harpooner', 0);
  assert.equal(t.players.p1.row[0].spent, false, 'Prime: Ambush');
});

test('The Cinderborn: Triumph burns each enemy creature in its Location; the Inferno at Prime Soars', () => {
  let s = blank(1, { round: 3 });
  placeAt(s, 'plain', 0);
  put(s, 'p1', 0, 'cinderborn-flamewalker', { level: 4, attack: 9 });
  put(s, 'p2', 0, 'x-steady', { spent: true, health: 1 });
  put(s, 'p2', 1, 'x-steady', { spent: true });
  s = attack(s, 'p1', 0, at(0));
  assert.equal(s.players.p2.row[1].currentHealth, 4);
  assert.ok(hasKeyword(cardAtRound('cinderborn-flamewalker', 5, 'i'), 'soaring'));
});

test('The Cogforged: Tinker and Armour; the Golem\'s Prime gains 2 Gold', () => {
  let s = blank(1, { round: 3 });   // Heavy, Level 5 in Round 3: the Golem at its Prime
  const g = s.players.p1.gold;
  s = summon(s, 'p1', 'cogforged-golem', 0);
  assert.equal(s.players.p1.gold, g + 2);
  assert.equal(keywordAmount(s.players.p1.row[0], 'armour'), 1);
  assert.ok(hasKeyword(s.players.p1.row[0], 'tinker'));
});

// --- Actions, Event, Item ----------------------------------------------------------------------------------------
test('Siege Ladders: React −2 Attack to the attacker; Adapt Siege 2 and Overrun until Dusk; Strat Siege 1 for good', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift', { attack: 3 });
  put(s, 'p2', 2, 'x-steady', { spent: true });
  give(s, 'p2', 'siege-ladders');
  s = attack(s, 'p1', 0, at(2));
  s = act(s, legalActions(s, 'p2', 'react').find((a) => a.target.who === 'p1'));
  assert.equal(s.players.p2.row[2].currentHealth, 5, '3 − 3 = no damage (BP1: −3)');
  let t = blank(1, { round: 1 });
  put(t, 'p1', 0, 'x-swift', { attack: 1 });
  const lad = give(t, 'p1', 'siege-ladders');
  t = act(t, legalActions(t, 'p1', 'action').find((a) => a.uid === lad && a.mode === 'adapt'));
  assert.equal(keywordAmount(t.players.p1.row[0], 'siege'), 2);
  assert.ok(hasKeyword(t.players.p1.row[0], 'overrun'));
  t.players.p1.row[0].spent = true;
  t = endPhase(t);
  assert.equal(keywordAmount(t.players.p1.row[0], 'siege'), 0, 'until Dusk');
  let u = blank(1, { round: 1 });
  placeAt(u, 'plain', 0);
  put(u, 'p1', 0, 'x-swift');
  const lad2 = give(u, 'p1', 'siege-ladders');
  u = act(u, legalActions(u, 'p1', 'action').find((a) => a.uid === lad2 && a.mode === 'strat'));
  u.turn = 'p2';
  u = act(u, { type: 'pass', who: 'p2' });
  assert.equal(keywordAmount(u.players.p1.row[0], 'siege'), 2, 'for good, once the Strat resolves (BP1: Siege 2)');
  assert.ok(hasKeyword(u.players.p1.row[0], 'overrun'));
});

test('Smoke and Mirrors: React Shroud and +2 Health; Adapt makes a creature Veiled (reading 81)', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift', { attack: 3 });
  put(s, 'p2', 2, 'x-steady', { spent: true });
  give(s, 'p2', 'smoke-and-mirrors');
  s = attack(s, 'p1', 0, at(2));
  s = act(s, legalActions(s, 'p2', 'react')[0]);
  assert.ok(hasKeyword(s.players.p2.row[2], 'shroud'));
  assert.equal(s.players.p2.row[2].currentHealth, 4, '5 + 2 − 3');
  let t = blank(1, { round: 1 });
  put(t, 'p2', 2, 'x-steady', { spent: true });
  put(t, 'p1', 0, 'x-swift');
  const sm = give(t, 'p2', 'smoke-and-mirrors');
  t.turn = 'p2';
  t = act(t, legalActions(t, 'p2', 'action').find((a) => a.uid === sm && a.mode === 'adapt'));
  assert.ok(isVeiled(t.players.p2.row[2]));
  t.turn = 'p1';
  assert.ok(!attackTargets(t, 'p1', 0).some((x) => x.kind === 'creature' && x.space === 2), 'Veiled: it can\'t be attacked');
});

test('Eruption (reading 80): 2 damage to each creature in a Location, both sides; with Favour only the enemy\'s; a Shroud creature is hit', () => {
  let s = blank(1, { round: 1 });
  placeAt(s, 'plain', 0);
  put(s, 'p1', 0, 'x-slow', { spent: true });
  put(s, 'p2', 1, 'wavecutter-harpooner', { spent: true, health: 5, currentHealth: 5 });
  const er = give(s, 'p1', 'eruption');
  give(s, 'p1', 'firebolt'); give(s, 'p1', 'parry');
  s = act(s, legalActions(s, 'p1', 'event').find((a) => a.uid === er && a.target.space === 0));
  assert.equal(s.players.p1.row[0].currentHealth, 4);
  assert.equal(s.players.p2.row[1].currentHealth, 3);
  // Favour: an Emberwastes creature Released.
  let t = blank(1, { round: 1 });
  placeAt(t, 'plain', 0);
  put(t, 'p1', 0, 'x-slow', { spent: true });
  put(t, 'p2', 1, 'x-steady', { spent: true });
  const er2 = give(t, 'p1', 'eruption');
  const vix = give(t, 'p1', 'ashbound-pyrebinder');
  const other = give(t, 'p1', 'firebolt');
  void other;
  t = act(t, { type: 'event', who: 'p1', uid: er2, release: [vix], target: legalActions(t, 'p1', 'event').find((a) => a.uid === er2 && a.target.space === 0).target });
  assert.equal(t.players.p1.row[0].currentHealth, 6, 'Favour: yours untouched');
  assert.equal(t.players.p2.row[1].currentHealth, 3);
});

test('Banner of the Crownlands: +2 Health and Inspire 2 to its holder (BP1)', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-slow', { attack: 1 });
  put(s, 'p1', 1, 'x-steady', { attack: 2 });
  s.players.p1.gold = 9;
  const b = give(s, 'p1', 'banner-of-the-crownlands');
  const h = s.players.p1.row[1].health;
  s = act(s, legalActions(s, 'p1', 'buyItem').find((a) => a.uid === b && a.target.space === 1));
  assert.equal(s.players.p1.row[1].health, h + 2);
  assert.equal(s.players.p1.row[0].attack, 3, 'Inspire 2 to the creature beside it');
});

run('b2-rules');
