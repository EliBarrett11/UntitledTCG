// Stage B1: New Cards Batch 2, set 1 (docs/45, docs/52; the rules in docs/01-rulebook.md sections 6, 8.4 and 12, and
// the readings from stage B1). Every new keyword and trigger, the three new rules, the readings a–e and the cards,
// played through applyAction with the real cards.
import { test, run, assert, blank, put, give, act, endPhase, legalActions } from './helpers.js';
import { defineCards, cardDef, cardAtRound, campaignCreatureOf, creatureAtLevel, gameItems } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { onBoard, syncBonuses, attackTargets, guardOf, isVeiled, besideOf, createGame, actionKey } from '../src/engine/game.js';
import { availableExert } from '../src/engine/energy.js';
import { validate, generateText, approvedText } from '../tools/buildcards.mjs';
import { readFileSync } from 'node:fs';

defineCards(CARDS);
const json = JSON.parse(readFileSync('docs/cards.json', 'utf8'));
const at = (space) => ({ kind: 'creature', space });
const attack = (s, who, from, target, extra = {}) => act(s, { type: 'attack', who, from, target, ...extra });
const summon = (s, who, id, space, extra = {}) => act(s, { type: 'summon', who, uid: give(s, who, id), space, ...extra });
const types = (s) => s.events.map((e) => e.type);
// (A placed Location over lanes start.., as if played. 'plain' is Ironroot Pass with its passive taken off, so a test
// can stage "in its Location" without its +Health.)
const placeAt = (s, id, start, owner = 'p1') => {
  const card = cardAtRound(id === 'plain' ? 'ironroot-pass' : id, s.round, `loc-card-${id}-${start}`);
  const passive = id === 'plain' ? { ops: [] } : card.passive;
  s.locations.push({ uid: `loc-${id}-${start}`, owner, card, name: card.name, start, width: card.width, roundsLeft: card.rounds, passive });
  syncBonuses(s);
};
const NEW = ['gutterknife-cutthroat', 'saltwhisper-tidecaller', 'cairnbound-hexer', 'rimeguard-huscarl', 'hearthbell-chaplain', 'frosthewn-giant', 'cairnlight-shade', 'gloamtide-maw',
  'blood-pact', 'wild-growth', 'the-long-winter', 'wraithbone-charm', 'tidebrew-tonic', 'the-rimefields', 'the-barrow-vigil'];

// --- The cards ---------------------------------------------------------------------------------------------------
test('the 15 cards and Halden: valid, worded from their data, with docs/45\'s stats, Realms, affiliations and Primes', () => {
  assert.deepEqual(validate(json), []);
  for (const id of NEW) {
    const d = json.cards.find((c) => c.id === id);
    assert.ok(d, id);
    assert.deepEqual(generateText(d), approvedText(d), `${id}: its text is the generated wording`);
  }
  // (Stage BP1b: the stats and costs are Balance Patch 1's, docs/balance/bp1-numbers.json; Monsters as printed.)
  const BP1 = JSON.parse(readFileSync('docs/balance/bp1-numbers.json', 'utf8')).creatures;
  for (const id of ['gutterknife-cutthroat', 'saltwhisper-tidecaller', 'cairnbound-hexer', 'rimeguard-huscarl', 'hearthbell-chaplain', 'frosthewn-giant', 'cairnlight-shade', 'gloamtide-maw']) {
    for (const [lv, n] of Object.entries(BP1[id])) { const c = creatureAtLevel(cardDef(id), Number(lv), 'x'); assert.deepEqual([c.cost, c.attack, c.health], [n.cost, n.attack, n.health], `${id} L${lv}`); }
  }
  const tr = (id) => cardDef(id).traits;
  assert.deepEqual(tr('gutterknife-cutthroat'), { race: 'Goblin', class: 'Rogue', realm: 'The Red Steppe' });
  assert.deepEqual(tr('saltwhisper-tidecaller'), { race: 'Tideborn', class: 'Druid', realm: 'The Sunken Coast' });
  assert.deepEqual(tr('cairnbound-hexer'), { race: 'Human', class: 'Warlock', realm: 'The Barrowmoor' });
  assert.deepEqual(tr('rimeguard-huscarl'), { race: 'Orc', class: 'Fighter', realm: 'The Frostmarch' });
  assert.deepEqual(tr('hearthbell-chaplain'), { race: 'Gnome', class: 'Cleric', realm: 'The Hearthvales' });
  assert.deepEqual(tr('frosthewn-giant'), { kind: 'Giant', realm: 'The Frostmarch' });
  assert.deepEqual(tr('cairnlight-shade'), { kind: 'Spirit', realm: 'The Barrowmoor' });
  assert.deepEqual(tr('gloamtide-maw'), { kind: 'Horror', realm: 'The Mistveil' });
  assert.deepEqual(['gutterknife-cutthroat', 'saltwhisper-tidecaller', 'cairnbound-hexer', 'rimeguard-huscarl', 'hearthbell-chaplain', 'frosthewn-giant', 'cairnlight-shade', 'gloamtide-maw'].map((id) => cardDef(id).prime), [3, 7, 6, 7, 4, 6, 4, 5]);
  const halden = campaignCreatureOf(cardDef('the-barrow-vigil'), 'h');
  assert.deepEqual([halden.name, halden.level, halden.stage, halden.attack, halden.health, halden.speed, halden.guard, halden.traits.realm], ['Halden, the Barrow Warden', 4, 'prime', 4, 5, 'Slow', 'Ward', 'The Barrowmoor']);   // (BP1: 4/5, docs/65)
  assert.equal(cardDef('the-barrow-vigil').quest.text, 'Summon 4 creatures at their Prime.');
  assert.equal(cardDef('saltwhisper-tidecaller').forms[2].name, 'Neris, the Deepmother');
  // The Items at their rarities; the Market's pool now holds all 10 Items (reading 61).
  assert.deepEqual(['wraithbone-charm', 'tidebrew-tonic'].map((id) => [cardDef(id).rarity, cardDef(id).price, cardDef(id).kind]), [['Rare', 2, 'Held'], ['Common', 1, 'Consumed']]);
  const s = createGame(3, { decks: { p1: Array(40).fill('firebolt'), p2: Array(40).fill('parry') } });
  assert.equal(s.market.pool.length + 1, 26);   // (stage B2: 11 with the Banner of the Crownlands; stage NC3-1: 16; NC3-2: 18; NC3-3: 20; NC3-4: 22; NC4: 26)
  assert.equal(gameItems(['firebolt']).length, 26);   // (stage NC3-1: the Whistle and the Boots; NC3-2: the Stout and the Blade; NC3-3: the Crown and the Hook; NC3-4: the Seed and the Kiss; NC4: the Ledger, Charm, Rapier and Pellet)
});

// --- Veiled ------------------------------------------------------------------------------------------------------
test('Veiled: it can\'t be attacked until it has attacked; then it can (reading c: only attacking ends it)', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift');
  put(s, 'p2', 3, 'gutterknife-cutthroat', { spent: true });   // Snikkit, Veiled
  assert.ok(!attackTargets(s, 'p1', 0).some((t) => t.kind === 'creature' && t.space === 3), 'not a target while Veiled');
  // It attacks: Veiled ends the moment the attack is made.
  s.turn = 'p2';
  s.players.p2.row[3].spent = false;
  s.players.p1.row[0].spent = true;
  s = attack(s, 'p2', 3, { kind: 'warlord' });
  assert.ok(types(s).includes('unveiled'));
  assert.equal(isVeiled(s.players.p2.row[3]), false);
  s.players.p1.row[0].spent = false;
  s.turn = 'p1';
  assert.ok(attackTargets(s, 'p1', 0).some((t) => t.kind === 'creature' && t.space === 3), 'a target once it has attacked');
});

test('Veiled (reading b): a Veiled creature doesn\'t guard; its Ward works once it\'s no longer Veiled', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift-arcane');
  const wisp = put(s, 'p2', 4, 'cairnlight-shade', { spent: true });   // Cairnlight Wisp: Ward, Veiled (2 lanes)
  put(s, 'p2', 2, 'x-steady', { spent: true });                       // in the Wilds, like the Wisp
  assert.equal(guardOf(s, 'p2', 2, 'Arcane'), null, 'the Veiled Wisp guards nothing');
  assert.ok(attackTargets(s, 'p1', 0).some((t) => t.space === 2));
  wisp.unveiled = true;
  assert.equal(guardOf(s, 'p2', 2, 'Arcane')?.space, 4, 'no longer Veiled: its Ward guards');
});

test('Veiled (reading 63): an attack that is stopped still ends it; an effect can still target a Veiled creature', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'gutterknife-cutthroat');
  put(s, 'p2', 2, 'x-steady', { spent: true });
  give(s, 'p2', 'glass-veil');
  s = attack(s, 'p1', 0, at(2));
  assert.equal(isVeiled(s.players.p1.row[0]), false);
  // Firebolt (Adapt: an enemy creature) can choose a Veiled one.
  let t = blank(1, { round: 1 });
  put(t, 'p2', 0, 'gutterknife-cutthroat', { spent: true });
  const uid = give(t, 'p1', 'firebolt');
  assert.ok(legalActions(t, 'p1', 'action').some((a) => a.uid === uid && a.target.who === 'p2' && a.target.space === 0));
});

// --- Drain -------------------------------------------------------------------------------------------------------
test('Drain: damage it deals heals it, hitting back too; it heals at the same moment, so it can survive a trade (reading 64)', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift', { attack: 3, health: 4, currentHealth: 4 });
  const lurker = put(s, 'p2', 2, 'gloamtide-maw', { spent: false, currentHealth: 2 });   // Gloamtide Lurker 3/3 (BP1), Drain, Steady (not Ready)
  // Make the Lurker Ready to hit back: only Steady Active cards on the board.
  s.players.p1.row[0].speed = 'Steady';
  s = attack(s, 'p1', 0, at(2));
  const l = s.players.p2.row[2];
  assert.ok(l, 'the Lurker survives: 2 − 3 + 3 (its Drain) = 2');
  assert.equal(l.currentHealth, 2);
  assert.ok(s.events.some((e) => e.type === 'drain' && e.uid === lurker.uid && e.healed === 3));
  assert.equal(s.players.p1.row[0].currentHealth, 1);
  // Attacking: the Lurker heals what it deals (up to its Health).
  let t = blank(1, { round: 1 });
  put(t, 'p1', 0, 'gloamtide-maw', { currentHealth: 1 });
  put(t, 'p2', 3, 'x-steady', { spent: true });
  t.players.p1.row[0].speed = 'Swift';
  t = attack(t, 'p1', 0, at(3));
  assert.equal(t.players.p1.row[0].currentHealth, 3);
});

test('Hester\'s Prime (stage BP1b, docs/61): each time Drain heals her, you gain that much Renown; Wraithbone Charm gives Drain', () => {
  let s = blank(1, { round: 5 });
  const hester = put(s, 'p1', 0, 'cairnbound-hexer', { level: 6 });   // Witch-Queen at her Prime: 4/3, Drain
  assert.equal(hester.drainRenown, true);
  assert.equal(hester.drainWarlord, undefined);
  put(s, 'p2', 2, 'x-steady', { spent: true, attack: 0, health: 9, currentHealth: 9 });
  hester.currentHealth = 1;
  const renown = s.players.p1.renown;
  s = attack(s, 'p1', 0, at(2));
  assert.equal(s.players.p1.row[0].currentHealth, 3, '4 dealt: healed 2, up to her Health');
  assert.equal(s.players.p1.renown, renown + 2, 'that much Renown');
  assert.ok(s.events.some((e) => e.type === 'renown' && e.kind === 'drain' && e.amount === 2));
  // At Level 7 (Waning), no Renown.
  assert.equal(creatureAtLevel(cardDef('cairnbound-hexer'), 7, 'q').drainRenown, undefined);
  // Wraithbone Charm: +2 Attack (BP1) and Drain for its holder.
  let t = blank(1, { round: 1 });
  put(t, 'p1', 0, 'x-swift', { currentHealth: 1 });
  put(t, 'p2', 2, 'x-steady', { spent: true });
  t.players.p1.gold = 5;
  t = act(t, { type: 'buyItem', who: 'p1', from: 'hand', uid: give(t, 'p1', 'wraithbone-charm'), target: { who: 'p1', space: 0 } });
  assert.equal(t.players.p1.row[0].attack, 5);
  t.turn = 'p1';
  t = attack(t, 'p1', 0, at(2));
  assert.equal(t.players.p1.row[0].currentHealth, 4);
});

// --- Regrow and "for good" ----------------------------------------------------------------------------------------
test('Regrow X: at Dawn it heals X; a lasting Regrow from Tidebrew Tonic stacks with a printed one (Regrow 1 + 1 = 2)', () => {
  let s = blank(1, { round: 2 });
  put(s, 'p1', 0, 'saltwhisper-tidecaller', { level: 2, health: 6, currentHealth: 1, spent: true });   // Novice: Regrow 1
  s = endPhase(s);
  assert.equal(s.players.p1.row[0].currentHealth, 2);
  assert.ok(types(s).includes('regrow'));
  s.turn = 'p1';
  s.players.p1.gold = 5;
  s = act(s, { type: 'buyItem', who: 'p1', from: 'hand', uid: give(s, 'p1', 'tidebrew-tonic'), target: { who: 'p1', space: 0 } });
  assert.equal(s.players.p1.row[0].currentHealth, 4, 'Heal 2 (BP1)');
  s.players.p1.row[0].currentHealth = 1;
  s.players.p1.row[0].spent = true;
  s.turn = 'p1';
  s = endPhase(s);
  assert.equal(s.players.p1.row[0].currentHealth, 3, 'Regrow 2 now');
});

test('Neris: On Summon heals 2 in her Location; her Prime gives each of them (her too) Regrow 1 for good', () => {
  let s = blank(1, { round: 6 });
  placeAt(s, 'plain', 0);
  put(s, 'p1', 1, 'x-slow', { health: 9, currentHealth: 3, spent: true });
  s = summon(s, 'p1', 'saltwhisper-tidecaller', 0);   // Round 6: Level 7, her Prime
  assert.equal(s.players.p1.row[1].currentHealth, 5);
  assert.equal(s.players.p1.row[1].permKw?.regrow, 1);
  assert.equal(s.players.p1.row[0].permKw?.regrow, 1);
  s.players.p1.row[1].currentHealth = 1;
  s = endPhase(s);
  assert.equal(s.players.p1.row[1].currentHealth, 2);
});

// --- Inspire -------------------------------------------------------------------------------------------------------
test('Inspire X: the creatures beside it on its side have +X Attack; beside a 2-lane creature means beyond its ends', () => {
  const s = blank(1, { round: 1 });
  put(s, 'p1', 2, 'rimeguard-huscarl');   // Shieldbearer, Inspire 1
  const left = put(s, 'p1', 1, 'x-slow');
  const right = put(s, 'p1', 3, 'x-slow');
  const far = put(s, 'p1', 5, 'x-slow');
  assert.deepEqual([left.attack, right.attack, far.attack], [3, 3, 2]);
  // A 2-lane Monster beside it (lanes 3–4) gets it once; the creature beyond its far end doesn't.
  const t = blank(1, { round: 1 });
  put(t, 'p1', 2, 'rimeguard-huscarl');
  const m = put(t, 'p1', 3, 'gloamtide-maw');
  const beyond = put(t, 'p1', 5, 'x-slow');
  assert.deepEqual([m.attack, beyond.attack], [4, 2]);   // (the Lurker is 3/3 in BP1)
  assert.deepEqual(besideOf(t, 'p1', 3, m).map((o) => o.space), [2, 5]);
  // Leaving: the bonus goes.
  t.players.p1.row[2] = null;
  syncBonuses(t);
  assert.equal(m.attack, 3);
});

test('Brakka\'s Warchief: Inspire 2 and +1 Health beside her; +2 Health at her Prime (BP1, docs/61)', () => {
  let s = blank(1, { round: 5 });
  const a = put(s, 'p1', 1, 'x-slow');
  s = summon(s, 'p1', 'rimeguard-huscarl', 2);   // Round 5: Level 7, his Prime
  const n = s.players.p1.row[1];
  assert.deepEqual([n.attack, n.health, n.currentHealth], [a.attack + 2, a.health + 2, a.health + 2]);
  // At Level 8 (Waning) she keeps +1 Health beside her, for good on her form.
  let t = blank(1, { round: 6 });
  const b = put(t, 'p1', 1, 'x-slow');
  t = summon(t, 'p1', 'rimeguard-huscarl', 2);   // Round 6: Level 8
  assert.deepEqual([t.players.p1.row[1].attack, t.players.p1.row[1].health], [b.attack + 2, b.health + 1]);
});

// --- Cleave ---------------------------------------------------------------------------------------------------------
test('Cleave: the Jarl hits its target and 1 to each enemy creature beside it, at the same moment', () => {
  let s = blank(1, { round: 5 });
  put(s, 'p1', 0, 'frosthewn-giant', { level: 7 });   // Frosthewn Jarl 5/7 (BP1), Cleave (Slow)
  put(s, 'p2', 1, 'x-slow', { spent: true, health: 9, currentHealth: 9 });
  put(s, 'p2', 2, 'x-slow', { spent: true, health: 9, currentHealth: 9 });
  put(s, 'p2', 3, 'x-slow', { spent: true, health: 9, currentHealth: 9 });
  s = attack(s, 'p1', 0, at(2));
  assert.deepEqual([1, 2, 3].map((i) => s.players.p2.row[i].currentHealth), [8, 4, 8]);
  assert.ok(s.events.some((e) => e.type === 'cleave' && e.targets.length === 2));
});

test('Cleave (reading d): an On Attack resolves first; Cleave\'s defeats count for Triumph (reading 65)', () => {
  let s = blank(1, { round: 5 });
  const jarl = put(s, 'p1', 0, 'frosthewn-giant', { level: 7 });
  jarl.triggers = [...jarl.triggers, { on: 'triumph', target: 'none', ops: [{ op: 'gold', amount: 1 }] }];
  put(s, 'p2', 2, 'x-slow', { spent: true, health: 9, currentHealth: 9 });
  put(s, 'p2', 1, 'x-slow', { spent: true, currentHealth: 1 });
  put(s, 'p2', 3, 'x-slow', { spent: true, currentHealth: 1 });
  const gold = s.players.p1.gold;
  s = attack(s, 'p1', 0, at(2));
  assert.equal(s.players.p2.row[1], null);
  assert.equal(s.players.p2.row[3], null);
  assert.equal(s.players.p1.gold, gold + 2 + 2, '1 Gold per defeat, and Triumph twice');
});

// --- Triumph ---------------------------------------------------------------------------------------------------------
test('Triumph: Snikkit gains 1 Gold after its attack defeats a creature; at its Prime it also draws 1', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 0, 'gutterknife-cutthroat', { level: 4 });   // Cutthroat at Level 4: no Prime line
  put(s, 'p2', 2, 'x-steady', { spent: true, currentHealth: 1 });
  s = attack(s, 'p1', 0, at(2));
  assert.equal(s.players.p1.gold, 1 + 1, '1 for the defeat, 1 for Triumph');
  assert.ok(s.events.some((e) => e.type === 'trigger' && e.point === 'triumph'));
  let t = blank(1, { round: 3 });
  t = summon(t, 'p1', 'gutterknife-cutthroat', 0);           // Round 3: Level 3, its Prime
  t.players.p1.row[0].spent = false;
  put(t, 'p2', 2, 'x-steady', { spent: true, currentHealth: 1 });
  t.turn = 'p1';
  t.players.p1.drawPile = [cardAtRound('firebolt', 3, 'fb')];
  const hand = t.players.p1.hand.length;
  t = attack(t, 'p1', 0, at(2));
  assert.equal(t.players.p1.hand.length, hand + 1);
  // No Triumph when nothing is defeated.
  let u = blank(1, { round: 3 });
  put(u, 'p1', 0, 'gutterknife-cutthroat', { level: 4 });
  put(u, 'p2', 2, 'x-steady', { spent: true });
  u = attack(u, 'p1', 0, at(2));
  assert.ok(!u.events.some((e) => e.point === 'triumph'));
});

// --- On Wounded --------------------------------------------------------------------------------------------------------
test('On Wounded: each time it takes damage and survives, the Frosthewn gets +1 Attack for good; defeated, nothing', () => {
  let s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift');
  const y = put(s, 'p2', 2, 'frosthewn-giant', { spent: true });   // Youngling 2/5
  s = attack(s, 'p1', 0, at(2));
  assert.equal(s.players.p2.row[2].attack, y.attack + 1);
  s = endPhase(s);
  assert.equal(s.players.p2.row[2].attack, y.attack + 1, 'for good: it lasts past Dusk');
  // Defeated: no On Wounded.
  let t = blank(1, { round: 1 });
  put(t, 'p1', 0, 'x-swift');
  put(t, 'p2', 2, 'frosthewn-giant', { spent: true, currentHealth: 2 });
  t = attack(t, 'p1', 0, at(2));
  assert.ok(!t.events.some((e) => e.point === 'wounded'));
  // Damage Armour stops entirely isn't taken (reading 66): here the Giant has Armour 1 for good.
  let u = blank(1, { round: 4 });
  put(u, 'p2', 2, 'frosthewn-giant', { level: 6, spent: true, permKw: { armour: 1 } });
  const uid = give(u, 'p1', 'x-react-enemy');
  u = act(u, { type: 'action', who: 'p1', uid, mode: 'adapt', target: { who: 'p2', space: 2 } });
  assert.ok(!u.events.some((e) => e.point === 'wounded'));
});

test('Trigger order (reading e): two On Wounded from one Cleave resolve the active player\'s first, then left to right', () => {
  let s = blank(1, { round: 5 });
  put(s, 'p2', 2, 'x-slow', { spent: true, health: 9, currentHealth: 9 });
  const a = put(s, 'p2', 3, 'frosthewn-giant', { spent: true });   // lanes 3–4, beside the target
  const b = put(s, 'p2', 0, 'frosthewn-giant', { spent: true });   // lanes 0–1, beside it too
  s.players.p1.row[0] = null;
  put(s, 'p1', 5, 'frosthewn-giant', { level: 7 });   // the Jarl, lanes 5–6
  s = attack(s, 'p1', 5, at(2));
  const order = s.events.filter((e) => e.type === 'trigger' && e.point === 'wounded').map((e) => e.space);
  assert.deepEqual(order, [0, 3]);
  void a; void b;
});

// --- Conquest -------------------------------------------------------------------------------------------------------------
test('Conquest: at Dusk, after dominance is scored, Tobin\'s owner gains Gold if they dominate its Location; not in the Wilds', () => {
  let s = blank(1, { round: 2 });
  placeAt(s, 'plain', 0);
  put(s, 'p1', 0, 'hearthbell-chaplain', { spent: true });   // Acolyte: Conquest: Gain 1 Gold
  put(s, 'p1', 5, 'hearthbell-chaplain', { spent: true });   // in the Wilds
  s = endPhase(s);
  const i = s.events.findIndex((e) => e.type === 'dominance');
  const j = s.events.findIndex((e) => e.type === 'trigger' && e.point === 'conquest');
  assert.ok(i >= 0 && j > i, 'after dominance');
  assert.equal(s.events.filter((e) => e.point === 'conquest').length, 1, 'only the one in a Location');
});

test('Tobin the Abbot\'s Conquest heals 2 in its Location; the Chaplain\'s Prime On Summon heals 3', () => {
  let s = blank(1, { round: 5 });
  placeAt(s, 'plain', 0);
  put(s, 'p1', 0, 'hearthbell-chaplain', { level: 6, spent: true });
  put(s, 'p1', 1, 'x-slow', { spent: true, health: 9, currentHealth: 4 });
  s = endPhase(s);
  assert.equal(s.players.p1.row[1].currentHealth, 6);
  let t = blank(1, { round: 3 });
  placeAt(t, 'plain', 0);
  put(t, 'p1', 1, 'x-slow', { spent: true, health: 9, currentHealth: 4 });
  t = summon(t, 'p1', 'hearthbell-chaplain', 0);   // Round 3: Level 4, its Prime
  assert.equal(t.players.p1.row[1].currentHealth, 7);
});

// --- "Exerted:" (reading a) -----------------------------------------------------------------------------------------------
test('Exerted (reading a): Hester can be played plainly or "Exerted"; Exerted pays 1 with Exert and her On Summon deals 2', () => {
  let s = blank(1, { round: 3 });   // Level 4 Hexer, cost 3 (BP1)
  put(s, 'p2', 4, 'x-steady', { spent: true });
  const uid = give(s, 'p1', 'cairnbound-hexer');
  const opts = legalActions(s, 'p1', 'summon').filter((a) => a.uid === uid && a.space === 0);
  assert.equal(opts.filter((a) => !a.exert).length, 1, 'plain: no target asked');
  assert.ok(!opts.find((a) => !a.exert).target);
  assert.deepEqual(opts.filter((a) => a.exert).map((a) => a.target), [{ who: 'p2', space: 4 }], 'Exerted: the target with it');
  const before = { base: s.players.p1.baseEnergy, exert: availableExert(s.players.p1) };
  const ex = act(s, opts.find((a) => a.exert));
  assert.deepEqual([ex.players.p1.baseEnergy, availableExert(ex.players.p1)], [before.base - 2, before.exert - 1]);
  assert.equal(ex.players.p2.row[4].currentHealth, 3);
  assert.ok(ex.events.some((e) => e.type === 'exerted'));
  assert.equal(ex.players.p1.exhaust.length, 1, 'the Exert goes to Exhaust');
  const plain = act(s, opts.find((a) => !a.exert));
  assert.deepEqual([plain.players.p1.baseEnergy, availableExert(plain.players.p1)], [before.base - 3, before.exert]);
  assert.equal(plain.players.p2.row[4].currentHealth, 5, 'not Exerted: nothing');
});

test('Exerted: a shortfall paid with Exert counts (only that play is offered); no Exert left, only the plain play', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p2', 4, 'x-steady', { spent: true });
  s.players.p1.baseEnergy = 1;
  const uid = give(s, 'p1', 'cairnbound-hexer');
  const opts = legalActions(s, 'p1', 'summon').filter((a) => a.uid === uid && a.space === 0);
  assert.ok(opts.length && opts.every((a) => a.exert));
  s = act(s, opts[0]);
  assert.equal(s.players.p2.row[4].currentHealth, 3);
  let t = blank(1, { round: 3 });
  t.players.p1.exertMax = 0;
  const u2 = give(t, 'p1', 'cairnbound-hexer');
  assert.ok(legalActions(t, 'p1', 'summon').filter((a) => a.uid === u2).every((a) => !a.exert));
  // A card without an "Exerted:" line is never offered Exerted.
  const u3 = give(t, 'p1', 'oathsworn-recruit');
  t.players.p1.exertMax = 3;
  assert.ok(legalActions(t, 'p1', 'summon').filter((a) => a.uid === u3).every((a) => !a.exert));
});

test('"Exerted:" on Actions (rule 3): Blood Pact\'s Adapt draws 1, or 3 when played Exerted (BP1)', () => {
  let s = blank(1, { round: 3 });
  for (let i = 0; i < 6; i++) s.players.p1.drawPile.push(cardAtRound('firebolt', 3, `d${i}`));
  const uid = give(s, 'p1', 'blood-pact');
  const opts = legalActions(s, 'p1', 'action').filter((a) => a.uid === uid && a.mode === 'adapt');
  assert.equal(opts.length, 2);
  const hand = s.players.p1.hand.length - 1;
  assert.equal(act(s, opts.find((a) => !a.exert)).players.p1.hand.length, hand + 1);
  assert.equal(act(s, opts.find((a) => a.exert)).players.p1.hand.length, hand + 3);
  assert.notEqual(actionKey(opts[0]), actionKey(opts[1]));
});

// --- Blood Pact, Wild Growth, The Long Winter -------------------------------------------------------------------------------
test('Blood Pact: React gives Drain and +2 Health until Dusk; Strat 3 damage and Drain until Dusk to your creatures there', () => {
  let s = blank(1, { round: 3, turn: 'p2' });
  put(s, 'p2', 0, 'x-swift');
  put(s, 'p1', 2, 'x-steady', { spent: false });
  give(s, 'p1', 'blood-pact');
  s = attack(s, 'p2', 0, at(2));
  const react = legalActions(s, 'p1', 'react')[0];
  s = act(s, react);
  const d = s.players.p1.row[2];
  assert.equal(d.health, 7);
  assert.equal(d.tempKw?.drain, true);
  let t = blank(1, { round: 3 });
  placeAt(t, 'plain', 0);
  put(t, 'p2', 1, 'x-slow', { spent: true, health: 9, currentHealth: 9 });
  put(t, 'p1', 0, 'x-slow', { spent: true });
  const uid = give(t, 'p1', 'blood-pact');
  t = act(t, { type: 'action', who: 'p1', uid, mode: 'strat', target: { who: 'p2', space: 1 } });
  t.turn = 'p1';
  t = act(t, { type: 'pass', who: 'p1' });   // p2's turn, then the Strat resolves on p1's next turn
  t = act(t, { type: 'retain', who: 'p2', uid: give(t, 'p2', 'parry') });
  assert.equal(t.players.p2.row[1].currentHealth, 5, '4 damage (BP1)');
  assert.equal(t.players.p1.row[0].tempKw?.drain, true);
});

test('Wild Growth: React heals 3 and gives Regrow 1 for good; Adapt Regrow 1 for good in a Location; Strat +2 Health for good', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 0, 'x-slow', { spent: true, currentHealth: 2 });
  put(s, 'p1', 1, 'x-slow', { spent: true });
  const uid = give(s, 'p1', 'wild-growth');
  const a = act(s, { type: 'action', who: 'p1', uid, mode: 'adapt', target: { who: 'p1', space: 0, area: true } });
  assert.equal(a.players.p1.row[0].permKw?.regrow, 2, 'Regrow 2 (BP1)');
  let t = blank(1, { round: 3, turn: 'p2' });
  put(t, 'p2', 0, 'x-swift');
  put(t, 'p1', 2, 'x-steady', { currentHealth: 4 });   // (BP1: the React no longer heals)
  give(t, 'p1', 'wild-growth');
  t = attack(t, 'p2', 0, at(2));
  t = act(t, legalActions(t, 'p1', 'react')[0]);
  assert.equal(t.players.p1.row[2]?.permKw?.regrow, 1);
});

test('The Long Winter: each enemy creature in a Location becomes Frozen; its Favour (a Frostmarch creature) also deals 1', () => {
  let s = blank(1, { round: 3 });
  placeAt(s, 'plain', 0);
  put(s, 'p2', 0, 'x-slow', { health: 9, currentHealth: 9 });
  put(s, 'p2', 1, 'x-slow', { health: 9, currentHealth: 9 });
  const uid = give(s, 'p1', 'the-long-winter');
  const r1 = give(s, 'p1', 'firebolt');
  const r2 = give(s, 'p1', 'parry');
  const plain = act(s, { type: 'event', who: 'p1', uid, release: [r2], target: { who: 'p2', space: 0, area: true } });   // (Release 1 in BP1)
  assert.deepEqual([0, 1].map((i) => [plain.players.p2.row[i].frozen, plain.players.p2.row[i].spent, plain.players.p2.row[i].currentHealth]), [[true, true, 9], [true, true, 9]]);
  const f = give(s, 'p1', 'rimeguard-huscarl');   // Brakka: the Frostmarch
  const fav = act(s, { type: 'event', who: 'p1', uid, release: [f], target: { who: 'p2', space: 0, area: true } });
  void r1;
  assert.deepEqual([0, 1].map((i) => fav.players.p2.row[i].currentHealth), [8, 8]);
  assert.ok(fav.events.some((e) => e.type === 'event' && e.favour));
});

test('The Rimefields: creatures there have Chill (both sides); damaging one freezes the attacker', () => {
  let s = blank(1, { round: 3 });
  placeAt(s, 'the-rimefields', 2, 'p2');
  put(s, 'p1', 0, 'x-swift');
  put(s, 'p2', 2, 'x-steady', { spent: true, health: 9, currentHealth: 9 });
  s = attack(s, 'p1', 0, at(2));
  assert.equal(s.players.p1.row[0].frozen, true);
});

// --- The Gloamtide and the Cairnlight Shade ------------------------------------------------------------------------------------
test('The Gloamtide Maw: −2 Attack until Dusk to an enemy across from it, chosen with the Summon (reading 69); the Horror, for good (BP1)', () => {
  let s = blank(1, { round: 3 });   // Level 4 Maw
  put(s, 'p2', 3, 'x-swift', { spent: true });        // across from lane 3
  put(s, 'p2', 6, 'x-swift', { spent: true });        // not across
  const uid = give(s, 'p1', 'gloamtide-maw');
  const opts = legalActions(s, 'p1', 'summon').filter((a) => a.uid === uid && a.space === 2);
  assert.deepEqual(opts.map((a) => a.target), [{ who: 'p2', space: 3 }]);
  s = act(s, opts[0]);
  assert.equal(s.players.p2.row[3].attack, 1);
  s = endPhase(s);
  assert.equal(s.players.p2.row[3].attack, 3, 'until Dusk');
  let t = blank(1, { round: 5 });   // Level 6: the Gloamtide Horror
  put(t, 'p2', 3, 'x-swift', { spent: true });
  const u2 = give(t, 'p1', 'gloamtide-maw');
  t = act(t, legalActions(t, 'p1', 'summon').find((a) => a.uid === u2 && a.space === 2 && a.target?.space === 3));
  t = endPhase(t);
  assert.equal(t.players.p2.row[3].attack, 1, 'for good');
});

test('Cairnlight Shade: its On Attack hits another enemy in its target\'s Location, chosen with the Attack (reading 70); Prime: Ambush', () => {
  let s = blank(1, { round: 3 });
  placeAt(s, 'plain', 0);
  put(s, 'p1', 4, 'cairnlight-shade', { level: 3 });   // Shade 3/3, Swift
  put(s, 'p2', 0, 'x-slow', { spent: true, health: 9, currentHealth: 9 });
  put(s, 'p2', 1, 'x-slow', { spent: true, health: 9, currentHealth: 9 });
  put(s, 'p2', 5, 'x-slow', { spent: true, health: 9, currentHealth: 9 });
  const opts = legalActions(s, 'p1', 'attack').filter((a) => a.target.kind === 'creature' && a.target.space === 0);
  assert.deepEqual(opts.map((a) => a.aux), [{ who: 'p2', space: 1 }]);
  s = act(s, opts[0]);
  assert.deepEqual([s.players.p2.row[0].currentHealth, s.players.p2.row[1].currentHealth], [6, 8]);
  // The Warlord: no choice, nothing extra; alone in its Location: nothing extra.
  const t = blank(1, { round: 3 });
  put(t, 'p1', 4, 'cairnlight-shade', { level: 3 });
  assert.ok(legalActions(t, 'p1', 'attack').every((a) => !a.aux));
  // (BP1, docs/64: no "Prime: Ambush" any more; at Level 4 it arrives Spent like any creature.)
  let u = blank(1, { round: 4 });
  u = summon(u, 'p1', 'cairnlight-shade', 0);
  assert.equal(u.players.p1.row[0].spent, true);
});

// --- The Barrow Vigil (rule 1) -------------------------------------------------------------------------------------------------
test('The Barrow Vigil: summoning 3 creatures at their Prime completes it; Halden joins the hand; a Campaign Creature counts', () => {
  let s = blank(1, { round: 3 });
  const camp = cardAtRound('the-barrow-vigil', 3, 'bv');
  s.players.p1.quests.push({ uid: 'quest-bv', cardUid: 'bv', id: 'the-barrow-vigil', name: camp.name, quest: { ...camp.quest, need: 3 }, progress: 0, complete: false });   // (the rules, with a Quest of 3: the card's own number is 4 since stage BP1c)
  s = summon(s, 'p1', 'gutterknife-cutthroat', 0);   // Round 3: Snikkit's Prime
  assert.equal(s.players.p1.quests.find((q) => q.id === 'the-barrow-vigil').progress, 1);
  s.turn = 'p1';
  s = summon(s, 'p1', 'oathsworn-recruit', 1);        // not at its Prime
  assert.equal(s.players.p1.quests.find((q) => q.id === 'the-barrow-vigil').progress, 1);
  s.turn = 'p1';
  s = summon(s, 'p1', 'hearthbell-chaplain', 2);      // Round 3: Tobin's Prime
  s.turn = 'p1';
  s = summon(s, 'p1', 'cairnlight-shade', 4);         // Round 3: Level 3, not its Prime
  assert.equal(s.players.p1.quests.find((q) => q.id === 'the-barrow-vigil').progress, 2);
  // A Campaign Creature counts (it's always Prime).
  const lc = { ...campaignCreatureOf(cardDef('the-grove-accord'), 'lc-x'), reward: true };
  s.players.p1.hand.push(lc);
  s.turn = 'p1';
  s = act(s, legalActions(s, 'p1', 'summon').find((a) => a.uid === 'lc-x'));
  assert.equal(s.players.p1.quests.find((q) => q.id === 'the-barrow-vigil').complete, true);
  assert.ok(s.players.p1.hand.some((c) => c.name === 'Halden, the Barrow Warden' && c.reward));
});

test('Halden: On Summon heals 3 to each of your creatures in his Location; the Order draws 1', () => {
  let s = blank(1, { round: 3 });
  placeAt(s, 'plain', 0);
  put(s, 'p1', 1, 'x-slow', { spent: true, health: 9, currentHealth: 2 });
  s.players.p1.hand.push({ ...campaignCreatureOf(cardDef('the-barrow-vigil'), 'h1'), reward: true });
  s = act(s, legalActions(s, 'p1', 'summon').find((a) => a.uid === 'h1' && a.space === 0));
  assert.equal(s.players.p1.row[1].currentHealth, 5);
  void onBoard;
});

run('b1-rules');
