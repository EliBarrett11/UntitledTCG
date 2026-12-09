// Stage BP1b (docs/70): Balance Patch 1. The card data matches docs/balance/bp1-numbers.json; no Monster gains a stat
// bonus; Foresee's choice comes before a waiting attack; and every new or extended effect of docs/70 section 2.4, played
// through applyAction with the real cards.
import { test, run, assert, blank, put, give, act, endPhase, legalActions } from './helpers.js';
import { defineCards, cardDef, cardAtRound, creatureAtLevel, campaignCreatureOf } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { onBoard, syncBonuses, actor, hasKeyword, keywordAmount, isVeiled, hasGuard } from '../src/engine/game.js';
import { readFileSync } from 'node:fs';

defineCards(CARDS);
const BP1 = JSON.parse(readFileSync('docs/balance/bp1-numbers.json', 'utf8')).creatures;
const json = JSON.parse(readFileSync('docs/cards.json', 'utf8'));
const at = (space) => ({ kind: 'creature', space });
const attack = (s, who, from, target) => act(s, { type: 'attack', who, from, target });
const summon = (s, who, id, space, extra = {}) => act(s, { type: 'summon', who, uid: give(s, who, id), space, ...extra });
const placeAt = (s, id, start, owner = 'p1') => {
  const card = cardAtRound(id === 'plain' ? 'ironroot-pass' : id, s.round, `loc-card-${id}-${start}`);
  const passive = id === 'plain' ? { ops: [] } : card.passive;
  s.locations.push({ uid: `loc-${id}-${start}`, owner, card, name: card.name, start, width: card.width, roundsLeft: card.rounds, passive });
  syncBonuses(s);
};
const putLc = (s, who, space, campaign, over = {}) => {
  const c = onBoard(s, campaignCreatureOf(cardDef(campaign), `lc-${campaign}`));
  Object.assign(c, { spent: false }, over);
  s.players[who].row[space] = c;
  syncBonuses(s);
  return c;
};
const choose = (s) => { while (s.choices?.length) s = act(s, legalActions(s, s.choices[0].who)[0]); return s; };

// --- The data and the rules ---------------------------------------------------------------------------------------------
test('every Character and Monster Level in docs/cards.json matches bp1-numbers.json: cost, Attack, Health and form', () => {
  // (Stage NC3-1: Batch 3's creatures came after Balance Patch 1; tools/balance-audit.mjs prices them. NC3-2: set 2's too.)
  const LATER = ['brushfang-huntress', 'moonreed-songweaver', 'warbanner-champion', 'strangleroot', 'bramblewick-druid', 'ashpot-alchemist', 'emberforge-berserker', 'hushwing',
    'tidemark-seer', 'hillhold-captain', 'rimeshot-ranger', 'ravener',   // (NC3-3: set 3's)
    'gravebind-necromancer', 'brinepact-warlock', 'cinderwasp-brood', 'tor-giant',   // (NC3-4: set 4's)
    'copperkettle-merchant', 'cinderstone-druid', 'saltbrush-smuggler', 'runeforge-wizard', 'gloamsprite', 'vastwing', 'thunderhead', 'bastion-golem'];   // (NC4: Batch 4's)
  const creatures = json.cards.filter((c) => (c.cardType === 'Character' || c.cardType === 'Monster') && !LATER.includes(c.id));
  assert.equal(creatures.length, Object.keys(BP1).length);
  for (const c of creatures) {
    const levels = c.forms.flatMap((f) => Object.entries(f.levels).map(([lv, e]) => [lv, e, f.name]));
    assert.deepEqual(levels.map(([lv]) => lv).sort(), Object.keys(BP1[c.id]).sort(), c.id);
    for (const [lv, e, name] of levels) {
      const n = BP1[c.id][lv];
      assert.deepEqual([e.cost, e.attack, e.health, name], [n.cost, n.attack, n.health, n.form], `${c.id} Level ${lv}`);
    }
  }
});

test('rule 1: a creature costs what its Level says; Legendaries 5; a Campaign Creature 0', () => {
  assert.deepEqual([2, 3, 4, 5, 6, 7].map((lv) => creatureAtLevel(cardDef('oathsworn-recruit'), lv, 'g').cost), [1, 2, 3, 3, 5, 6]);
  assert.equal(cardAtRound('the-ashen-wyrm', 1, 'w').cost, 5);
  assert.equal(campaignCreatureOf(cardDef('the-bounty-board'), 'r').cost, 0);
  // Summoning pays the Level's own cost.
  let s = blank(1, { round: 5 });   // Garrick: Mid, Level 6 in Round 5, cost 5
  s.players.p1.baseEnergy = 5;
  s = summon(s, 'p1', 'oathsworn-recruit', 0);
  assert.equal(s.players.p1.baseEnergy, 0);
});

test('rule 2: no Monster gains a stat bonus, at build or at summon (Oakheart included)', () => {
  let s = blank(1, { round: 1 });
  s = summon(s, 'p1', 'gloomfang-wolf', 0);   // Gloomfang Whelp, Level 1: printed 4/2
  const w = s.players.p1.row[0];
  assert.deepEqual([w.attack, w.health, w.currentHealth], [BP1['gloomfang-wolf'][1].attack, BP1['gloomfang-wolf'][1].health, BP1['gloomfang-wolf'][1].health]);
  const raw = json.cards.find((c) => c.id === 'the-grove-accord').campaignCreature;
  const oak = campaignCreatureOf(cardDef('the-grove-accord'), 'o');
  assert.deepEqual([oak.attack, oak.health], [raw.attack, raw.health]);
  assert.deepEqual([oak.attack, oak.health], [5, 9]);
});

test('rule 3: Foresee resolves at once: a React\'s Foresee is chosen before the attack it answered resolves', () => {
  let s = blank(1, { round: 1, turn: 'p2' });
  for (let i = 0; i < 4; i++) s.players.p1.drawPile.unshift(cardAtRound('firebolt', 1, `fb${i}`));
  put(s, 'p2', 0, 'x-swift');                        // 3 Attack
  put(s, 'p1', 0, 'x-steady', { spent: false });     // 2/5
  const uid = give(s, 'p1', 'foresight');
  s = attack(s, 'p2', 0, at(0));
  s = act(s, legalActions(s, 'p1', 'react').find((a) => a.uid === uid));
  assert.equal(actor(s), 'p1', 'the Foresee choice comes first');
  assert.equal(s.players.p1.row[0].currentHealth, 7, '+2 Health until Dusk, and the attack hasn\'t hit yet');
  assert.ok(!s.events.some((e) => e.type === 'attack'), 'the attack waits');
  const top = s.choices[0].uids;
  s = act(s, { type: 'foresee', who: 'p1', top: [top[1]], bottom: [top[0]] });
  assert.equal(s.players.p1.row[0].currentHealth, 4, 'then the attack resolves: 7 − 3');
  assert.equal(s.players.p1.drawPile[0].uid, top[1]);
  assert.equal(s.players.p1.drawPile[s.players.p1.drawPile.length - 1].uid, top[0]);
  assert.ok(!s.choices);
});

// --- "For good" grants and standing bonuses -------------------------------------------------------------------------------
test('Garrick\'s Lord-Commander: the creatures beside him get Armour 1 for good; Armour from his first form', () => {
  assert.deepEqual(creatureAtLevel(cardDef('oathsworn-recruit'), 2, 'g').keywords, { armour: 1 });
  let s = blank(1, { round: 5 });
  put(s, 'p1', 1, 'x-slow');
  put(s, 'p1', 3, 'x-slow');
  put(s, 'p1', 5, 'x-slow');
  s = summon(s, 'p1', 'oathsworn-recruit', 2);
  assert.deepEqual([1, 3, 5].map((i) => s.players.p1.row[i].permKw?.armour ?? 0), [1, 1, 0]);
  assert.equal(keywordAmount(s.players.p1.row[2], 'armour'), 2);
});

test('Grusha\'s Stormcaller: your other Orcs get +1 Attack for good; Brenna\'s High Priest heals 3 and gives +1 Health for good', () => {
  let s = blank(1, { round: 5 });
  put(s, 'p1', 0, 'ironhide-brawler');   // Gorran, an Orc
  put(s, 'p1', 1, 'x-steady');           // not an Orc
  const g = s.players.p1.row[0].attack;
  s = summon(s, 'p1', 'redmaw-shaman', 2);   // Level 6: the Stormcaller
  assert.deepEqual([s.players.p1.row[0].attack, s.players.p1.row[1].attack], [g + 1, 2]);
  assert.equal(s.players.p1.row[0].tempAttack, 0, 'for good, not until Dusk');
  let t = blank(1, { round: 5 });
  placeAt(t, 'plain', 0);
  put(t, 'p1', 1, 'x-steady', { currentHealth: 1 });
  t = summon(t, 'p1', 'deepforge-acolyte', 0);   // Level 6: the High Priest
  assert.deepEqual([t.players.p1.row[1].health, t.players.p1.row[1].currentHealth], [6, 5]);
});

test('Brakka\'s Warchief: the creatures beside her have +1 Health, +2 at her Prime; Quill\'s Prime also hits beside the target', () => {
  const w = creatureAtLevel(cardDef('rimeguard-huscarl'), 8, 'b');
  assert.equal(w.inspireHealth, 1);
  assert.equal(creatureAtLevel(cardDef('rimeguard-huscarl'), 7, 'b').inspireHealth, 2);
  let s = blank(1, { round: 4 });   // Quill: Mid, Level 6 in Round 5; here Round 5
  s = blank(1, { round: 5 });
  put(s, 'p2', 1, 'x-slow', { health: 9, currentHealth: 9 });
  put(s, 'p2', 2, 'x-slow', { health: 9, currentHealth: 9 });
  put(s, 'p2', 3, 'x-slow', { health: 9, currentHealth: 9 });
  s = summon(s, 'p1', 'starglass-arcanist', 0, { target: { who: 'p2', space: 2 } });
  assert.deepEqual([1, 2, 3].map((i) => s.players.p2.row[i].currentHealth), [7, 7, 7]);
});

// --- Rally, Triumph, Defeat and Retain --------------------------------------------------------------------------------------
test('Rally: Hilde\'s Bulwark gives +1 Health to her and to the Fighter; Oriel\'s Piper +1 Health to the Tideborn', () => {
  let s = blank(1, { round: 3 });
  const h = put(s, 'p1', 0, 'stonewatch-bulwark', { level: 5 });
  s = summon(s, 'p1', 'oathsworn-recruit', 1);
  const g = creatureAtLevel(cardDef('oathsworn-recruit'), 4, 'g');
  assert.deepEqual([s.players.p1.row[0].health, s.players.p1.row[1].health], [h.health + 1, g.health + 1]);
  let t = blank(1, { round: 1 });
  put(t, 'p1', 0, 'reedsong-cantor');   // Oriel, the Reedsong Piper
  t = summon(t, 'p1', 'wavecutter-harpooner', 1);   // Maelis, a Tideborn
  const m = creatureAtLevel(cardDef('wavecutter-harpooner'), 1, 'm');
  assert.equal(t.players.p1.row[1].health, m.health + 1);
});

test('Triumph: Ruk\'s Prime +1 Attack for good; Rook gains 2 Gold; Saelin 1 Gold', () => {
  let s = blank(1, { round: 6 });
  put(s, 'p1', 0, 'dustrunner-raider', { level: 6, primeSummon: true });   // the Khan, summoned at its Prime
  put(s, 'p2', 0, 'x-steady', { spent: true, currentHealth: 1 });
  const a = s.players.p1.row[0].attack;
  s = attack(s, 'p1', 0, at(0));
  assert.equal(s.players.p1.row[0].attack, a + 1);
  assert.equal(s.players.p1.row[0].spent, false, 'made Active again');
  for (const [camp, gold] of [['the-bounty-board', 2], ['the-drowned-fleet', 1]]) {
    let t = blank(1, { round: 6 });
    putLc(t, 'p1', 0, camp);
    put(t, 'p2', 0, 'x-steady', { spent: true, currentHealth: 1 });
    const before = t.players.p1.gold;
    t = attack(t, 'p1', 0, at(0));
    assert.equal(t.players.p1.gold, before + gold + 1, `${camp}: ${gold} and 1 for the defeat`);
  }
});

test('Mott keeps On Defeat: draw 1 beside his On Summon; Fennick\'s Guildmaster gains 1 Gold On Retain', () => {
  const m = creatureAtLevel(cardDef('lichlamp-mourner'), 6, 'm');
  assert.deepEqual(m.triggers.map((t) => t.on).sort(), ['defeat', 'summon']);
  let s = blank(1, { round: 4, turn: 'p2' });
  put(s, 'p1', 0, 'lichlamp-mourner', { level: 5, spent: true });
  put(s, 'p2', 0, 'x-swift', { attack: 9 });
  const hand = s.players.p1.hand.length;
  s = attack(s, 'p2', 0, at(0));
  assert.equal(s.players.p1.row[0], null);
  assert.equal(s.players.p1.hand.length, hand + 1);
  let t = blank(1, { round: 5 });
  const uid = give(t, 'p1', 'hollowfoot-cutpurse');   // Level 5: the Guildmaster
  const gold = t.players.p1.gold;
  t = act(t, { type: 'retain', who: 'p1', uid });
  assert.equal(t.players.p1.gold, gold + 1);
});

test('Hester\'s Prime turns Drain into Renown; Tilda\'s On Summon can hit the enemy Warlord in every form', () => {
  assert.equal(creatureAtLevel(cardDef('cairnbound-hexer'), 6, 'h').drainRenown, true);
  let s = blank(1, { round: 5 });   // Tilda: Light, Level 5, the Pyromancer: 2 damage
  s = summon(s, 'p1', 'cinderwick-prodigy', 0, { target: { who: 'p2', warlord: true } });
  assert.equal(s.players.p2.warlordDamage, 2);
  assert.ok(hasKeyword(s.players.p1.row[0], 'ambush'));
});

// --- Spent, Frozen and −Attack ------------------------------------------------------------------------------------------------
test('Vessa and the Rime Elemental make an enemy Spent; the Basilisk makes one Frozen; the Frost-King the enemy across', () => {
  for (const [id, round] of [['nightglass-blade', 6], ['rime-elemental', 3]]) {
    let s = blank(1, { round });
    put(s, 'p2', 6, 'x-steady', { spent: false });
    s = summon(s, 'p1', id, 0, { target: { who: 'p2', space: 6 } });
    assert.equal(s.players.p2.row[6].spent, true, id);
  }
  let b = blank(1, { round: 3 });   // Stonehide Basilisk: Heavy, Level 5
  put(b, 'p2', 6, 'x-steady', { spent: false });
  b = summon(b, 'p1', 'stonehide-basilisk', 0, { target: { who: 'p2', space: 6 } });
  assert.deepEqual([b.players.p2.row[6].frozen, b.players.p2.row[6].spent], [true, true]);
  let k = blank(1, { round: 5 });   // the Frost-King: Heavy, Level 7 (2 lanes)
  put(k, 'p2', 2, 'x-steady', { spent: false });
  put(k, 'p2', 6, 'x-steady', { spent: false });
  k = summon(k, 'p1', 'rimebound-barrow-knight', 2);
  assert.deepEqual([k.players.p2.row[2].frozen, k.players.p2.row[6].frozen], [true, undefined]);
});

test('the Gloamtide Horror: −2 Attack for good to the enemy across from it; the Maw\'s stays until Dusk', () => {
  let s = blank(1, { round: 5 });   // Mid Level 6: the Horror
  put(s, 'p2', 3, 'x-swift', { spent: true });
  const uid = give(s, 'p1', 'gloamtide-maw');
  s = act(s, legalActions(s, 'p1', 'summon').find((a) => a.uid === uid && a.space === 2 && a.target?.space === 3));
  s = endPhase(s);
  assert.equal(s.players.p2.row[3].attack, 1);
  assert.equal(creatureAtLevel(cardDef('gloamtide-maw'), 5, 'm').forGood, undefined, 'no "Prime: for good" any more');
});

// --- Actions -----------------------------------------------------------------------------------------------------------------
test('Parry and Shield Wall: Riposte and Armour until Dusk with an amount; Hunter\'s Snare −2 Attack for good', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 0, 'x-steady', { spent: true });
  const parry = give(s, 'p1', 'parry');
  s = act(s, legalActions(s, 'p1', 'action').find((a) => a.uid === parry && a.mode === 'adapt'));
  assert.deepEqual([keywordAmount(s.players.p1.row[0], 'riposte'), s.players.p1.row[0].attack], [2, 4]);
  s = endPhase(s);
  assert.deepEqual([keywordAmount(s.players.p1.row[0], 'riposte'), s.players.p1.row[0].attack], [0, 2]);
  let w = blank(1, { round: 3 });
  placeAt(w, 'plain', 0);
  put(w, 'p1', 0, 'x-steady', { spent: true });
  w = act(w, { type: 'action', who: 'p1', uid: give(w, 'p1', 'shield-wall'), mode: 'adapt', target: { who: 'p1', space: 0, area: true } });
  assert.deepEqual([w.players.p1.row[0].health, keywordAmount(w.players.p1.row[0], 'armour')], [7, 1]);
  w = endPhase(w);
  assert.deepEqual([w.players.p1.row[0].health, keywordAmount(w.players.p1.row[0], 'armour')], [7, 0], '+2 Health for good, Armour until Dusk');
});

test('Smoke and Mirrors\' Strat makes each of your creatures Veiled; Sanctuary\'s Adapt fully heals with a Ward until Dusk', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 0, 'x-steady', { spent: true });
  put(s, 'p1', 5, 'x-steady', { spent: true });
  s = act(s, { type: 'action', who: 'p1', uid: give(s, 'p1', 'smoke-and-mirrors'), mode: 'strat', target: { who: 'p1', space: 0 } });
  s = act(s, { type: 'pass', who: 'p2' });
  assert.ok(isVeiled(s.players.p1.row[0]) && isVeiled(s.players.p1.row[5]));
  assert.ok(hasKeyword(s.players.p1.row[0], 'shroud') && !hasKeyword(s.players.p1.row[5], 'shroud'));
  let t = blank(1, { round: 3 });
  put(t, 'p1', 0, 'x-steady', { spent: true, currentHealth: 1 });
  t = act(t, { type: 'action', who: 'p1', uid: give(t, 'p1', 'sanctuary'), mode: 'adapt', target: { who: 'p1', space: 0 } });
  assert.equal(t.players.p1.row[0].currentHealth, 5);
  assert.ok(hasGuard(t.players.p1.row[0], 'Ward') && hasKeyword(t.players.p1.row[0], 'shroud'));
});

test('Glass Veil\'s Strat returns an enemy creature of Level 6 or less; Blood Pact draws 1, or 3 Exerted', () => {
  let s = blank(1, { round: 5 });
  put(s, 'p2', 0, 'x-steady', { level: 1 });
  put(s, 'p2', 1, 'oathsworn-recruit', { level: 6 });
  put(s, 'p2', 2, 'oathsworn-recruit', { level: 7 });
  const gv = give(s, 'p1', 'glass-veil');
  const targets = legalActions(s, 'p1', 'action').filter((a) => a.uid === gv && a.mode === 'strat').map((a) => a.target.space).sort();
  assert.deepEqual(targets, [0, 1]);
  const bp = cardDef('blood-pact').modes.adapt;
  assert.deepEqual([bp.ops[0].amount, bp.exerted.ops[0].amount], [1, 3]);
});

// --- Orders and Items ---------------------------------------------------------------------------------------------------------
test('Orders: the Siege of Greywater gives each of your creatures +1 Attack and Siege 1 until Dusk; the Barrow Vigil returns a creature and gains Renown', () => {
  let s = blank(1, { round: 2 });
  put(s, 'p1', 0, 'x-steady', { spent: true });
  put(s, 'p1', 4, 'x-steady', { spent: true });
  const c = give(s, 'p1', 'the-siege-of-greywater');
  const renown = s.players.p1.renown;
  s = act(s, { type: 'campaignOrder', who: 'p1', uid: c, target: { none: true } });
  assert.deepEqual([0, 4].map((i) => [s.players.p1.row[i].attack, keywordAmount(s.players.p1.row[i], 'siege')]), [[3, 1], [3, 1]]);
  assert.equal(s.players.p1.renown, renown + 1);
  let t = blank(1, { round: 2 });
  t.players.p1.released = [cardAtRound('oathsworn-recruit', 1, 'rel-g')];
  const v = give(t, 'p1', 'the-barrow-vigil');
  const order = legalActions(t, 'p1', 'campaignOrder').find((a) => a.uid === v);
  const r2 = t.players.p1.renown;
  t = act(t, order);
  assert.ok(t.players.p1.hand.some((x) => x.uid === 'rel-g'));
  assert.equal(t.players.p1.renown, r2 + 1);
});

test('Items: the Warhorn reaches each of your creatures with no target; the Flask of Wildfire splashes 1 onto the others there', () => {
  assert.equal(cardDef('warhorn-of-the-vanguard').target, 'none');
  let s = blank(1, { round: 2 });
  placeAt(s, 'plain', 0, 'p2');
  put(s, 'p2', 0, 'x-steady'); put(s, 'p2', 1, 'x-steady'); put(s, 'p2', 5, 'x-steady');
  s.players.p1.gold = 5;
  s = act(s, { type: 'buyItem', who: 'p1', from: 'hand', uid: give(s, 'p1', 'flask-of-wildfire'), target: { who: 'p2', space: 0 } });
  assert.deepEqual([0, 1, 5].map((i) => s.players.p2.row[i].currentHealth), [3, 4, 5]);
});

// --- Locations with two parts ---------------------------------------------------------------------------------------------------
test('Location passives with two parts: +1 Attack and Riposte 1; Chill and Armour 1; a Dawn heal and Shroud; +2 Attack and −1 Health', () => {
  const check = (id, fn) => { const s = blank(1, { round: 2 }); placeAt(s, id, 0); const c = put(s, 'p1', 0, 'x-steady', { currentHealth: 3 }); syncBonuses(s); fn(s.players.p1.row[0] ?? c, s); };
  check('emberfall-ruins', (c) => assert.deepEqual([c.attack, keywordAmount(c, 'riposte')], [3, 1]));
  check('the-rimefields', (c) => assert.deepEqual([hasKeyword(c, 'chill'), keywordAmount(c, 'armour')], [true, 1]));
  check('stormbreak-crags', (c) => assert.deepEqual([c.attack, c.health], [4, 4]));
  check('the-thundering-plains', (c) => assert.deepEqual([keywordAmount(c, 'siege'), hasKeyword(c, 'overrun')], [2, true]));
  check('mistveil-marshes', (c, s) => {
    assert.ok(hasKeyword(c, 'shroud'));
    s.players.p1.row[0].spent = true;
    const t = endPhase(s);
    assert.equal(t.players.p1.row[0].currentHealth, 4, 'the Dawn heal');
  });
  assert.equal(cardDef('the-hollow-hills').width, 4);
});

run('bp1b-rules');
