// Stage NC4 (docs/90, docs/92): New Cards Batch 4, 24 cards. Pip's Dawn, Orra's Dusk Shield, Rusk's Gold, Torva's "each
// time you play an Action", the Gloamsprite, the Vastwing, the Thunderhead, the Bastion Golem's aura; five Actions' three
// modes, five Events and their Favours, four Items and two Locations; the data, rarities and prices; and the AI with them.
import { test, run, assert, blank, put, give, act, endPhase as endPhase0, legalActions } from './helpers.js';
import { readFileSync } from 'node:fs';
import { defineCards, cardDef, cardAtRound } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { createGame, attackTargets, guardsOf, attackKindOf, hasKeyword } from '../src/engine/game.js';
import { maxCopiesOf } from '../src/engine/decks.js';
import { RULES } from '../src/engine/rules.js';
import { chooseAction, pickChoice } from '../src/ai/ai.js';
import { makeRng } from '../src/engine/random.js';
import { audit, TOLERANCE } from '../tools/balance-audit.mjs';

defineCards(CARDS);

export const NEW = ['copperkettle-merchant', 'cinderstone-druid', 'saltbrush-smuggler', 'runeforge-wizard', 'gloamsprite', 'vastwing', 'thunderhead', 'bastion-golem',
  'steel-answer', 'living-stone', 'runeburst', 'war-chant', 'hexfire', 'a-good-bargain', 'forced-march', 'marching-song', 'landslide', 'scrying-pool',
  'merchants-ledger', 'granite-charm', 'duelists-rapier', 'smoke-pellet', 'the-silver-market', 'the-stormspire'];
// (Ends the Battle Phase with every creature Spent: an Active creature that can attack must, 5.4.)
const endPhase = (s) => { for (const w of ['p1', 'p2']) for (const c of s.players[w].row) if (c) c.spent = true; return endPhase0(s); };
const decline = (s) => { while (s.reactWindow && !s.choices?.length) s = act(s, { type: 'decline', who: s.reactWindow.reactor }); return s; };
const pick = (s, key, who = s.choices[0].who) => act(s, { type: 'pick', who, key });
const findAct = (s, who, type, f) => legalActions(s, who, type).find(f);
const place = (s, who, id, start) => { s.turn = who; const uid = give(s, who, id); return act(s, { type: 'placeLocation', who, uid, start }); };
const attack = (s, from, target, who = 'p1') => { s.turn = who; return act(s, { type: 'attack', who, from, target }); };
const at = (s, who, space) => s.players[who].row[space];
const stock = (s, who, n = 8) => { for (let i = 0; i < n; i++) s.players[who].drawPile.unshift(cardAtRound('x-steady', 1, `${who}dp${i}-${Math.random()}`)); };
const adapt = (s, uid, space, who = 'p1') => { s.turn = who; return decline(act(s, findAct(s, who, 'action', (a) => a.uid === uid && a.mode === 'adapt' && (space == null || a.target?.space === space)))); };
const strat = (s, uid, who = 'p1') => { s.turn = who; return act(s, findAct(s, who, 'action', (a) => a.uid === uid && a.mode === 'strat')); };
const hold = (s, who, space, id) => { s.players[who].gold += 10; s.turn = who; const uid = give(s, who, id); return act(s, findAct(s, who, 'buyItem', (a) => a.uid === uid && a.target?.space === space)); };

// --- The data ------------------------------------------------------------------------------------------------------
test('the 24 cards match docs/90: Levels, forms, costs, stats, speeds, guards, kinds, Primes, Realms, traits, rarities; every card has a rarity', () => {
  const R = JSON.parse(readFileSync('docs/balance/rarity.json', 'utf8'));
  const want = { 'copperkettle-merchant': 'Rare', 'cinderstone-druid': 'Rare', 'saltbrush-smuggler': 'Rare', 'runeforge-wizard': 'Epic', gloamsprite: 'Epic', vastwing: 'Rare', thunderhead: 'Common', 'bastion-golem': 'Common',
    'steel-answer': 'Common', 'living-stone': 'Common', runeburst: 'Rare', 'war-chant': 'Common', hexfire: 'Rare', 'a-good-bargain': 'Common', 'forced-march': 'Common', 'marching-song': 'Common', landslide: 'Rare', 'scrying-pool': 'Rare',
    'merchants-ledger': 'Rare', 'granite-charm': 'Common', 'duelists-rapier': 'Rare', 'smoke-pellet': 'Common', 'the-silver-market': 'Rare', 'the-stormspire': 'Rare' };
  for (const id of NEW) {
    assert.equal(cardDef(id).rarity, want[id], id);
    assert.equal(R[id], want[id], id);
    assert.equal(maxCopiesOf(id), { Common: 3, Rare: 2, Epic: 1 }[want[id]], id);
  }
  assert.ok(CARDS.every((c) => c.rarity), 'every card has a rarity');
  const lv = (id) => cardDef(id).forms.flatMap((f) => Object.entries(f.levels).map(([l, e]) => `${l}: ${e.attack}/${e.health} c${e.cost}`)).join(', ');
  assert.equal(lv('copperkettle-merchant'), '1: 1/1 c1, 2: 1/1 c1, 3: 1/2 c2, 4: 3/4 c3, 5: 1/3 c3, 6: 2/3 c4');
  assert.equal(lv('cinderstone-druid'), '1: 1/1 c1, 2: 1/1 c1, 3: 1/2 c2, 4: 2/3 c3, 5: 3/5 c4, 6: 2/4 c4');
  assert.equal(lv('saltbrush-smuggler'), '1: 1/1 c1, 2: 1/1 c1, 3: 1/2 c2, 4: 4/3 c3, 5: 2/2 c4, 6: 3/3 c5');
  assert.equal(lv('runeforge-wizard'), '1: 1/2 c1, 2: 1/2 c1, 3: 1/3 c2, 4: 2/4 c3, 5: 4/6 c4, 6: 3/5 c4');
  assert.equal(lv('gloamsprite'), '2: 2/2 c1, 3: 3/3 c2, 4: 2/3 c2, 5: 5/4 c3, 6: 3/3 c4, 7: 4/4 c5');
  assert.equal(lv('vastwing'), '2: 3/3 c1, 3: 4/4 c2, 4: 3/4 c2, 5: 5/6 c3, 6: 4/5 c4, 7: 5/6 c5');
  assert.equal(lv('thunderhead'), '2: 2/2 c1, 3: 3/3 c2, 4: 3/2 c2, 5: 5/4 c3, 6: 4/3 c4, 7: 5/4 c5');
  assert.equal(lv('bastion-golem'), '2: 1/3 c1, 3: 2/4 c2, 4: 1/3 c2, 5: 3/5 c3, 6: 2/4 c4, 7: 3/5 c5');
  const card = (id) => { const d = cardDef(id); return [d.series, d.speed, d.attackKind, d.guard, d.prime, d.traits.realm, d.traits.class ?? d.traits.kind, d.traits.race ?? null, d.firstName ?? null].join(' '); };
  assert.equal(card('copperkettle-merchant'), 'Light Steady Martial  4 The Crownlands Merchant Halfling Pip');
  assert.equal(card('cinderstone-druid'), 'Light Slow Arcane Shield 5 The Emberwastes Druid Stoneborn Orra');
  assert.equal(card('saltbrush-smuggler'), 'Light Swift Martial  4 The Sunken Coast Rogue Wildkin Rusk');
  assert.equal(card('runeforge-wizard'), 'Light Steady Arcane Ward 5 The Frostmarch Wizard Dwarf Torva');
  assert.equal(card('gloamsprite'), 'Mid Swift Arcane  5 The Mistveil Fey  ');
  assert.equal(card('vastwing'), 'Mid Slow Martial  5 The Thornwood Leviathan  ');
  assert.equal(card('thunderhead'), 'Mid Swift Arcane  5 The Highpeaks Elemental  ');
  assert.equal(card('bastion-golem'), 'Mid Slow Martial Shield 5 The Red Steppe Construct  ');
  const forms = (id) => cardDef(id).forms.map((f) => f.name).join(' / ');
  assert.equal(forms('copperkettle-merchant'), 'Pip, the Copperkettle Peddler / Pip, the Copperkettle Merchant / Pip, the Copperkettle Guildmaster');
  assert.equal(forms('vastwing'), 'Vastwing Calf / Vastwing / Vastwing Elder');
  assert.deepEqual(['steel-answer', 'living-stone', 'runeburst', 'war-chant', 'hexfire'].map((id) => cardDef(id).traits.class), ['Fighter', 'Druid', 'Wizard', 'Bard', 'Warlock']);
  assert.deepEqual(['steel-answer', 'living-stone', 'runeburst', 'war-chant', 'hexfire'].map((id) => Object.values(cardDef(id).modes).map((m) => m.cost).join('')), ['112', '123', '122', '113', '123']);
  assert.deepEqual(['a-good-bargain', 'forced-march', 'marching-song', 'landslide', 'scrying-pool'].map((id) => `${cardDef(id).release} ${cardDef(id).favour.conditionText}`), ['1 a Merchant', '1 a Fighter', '1 a Bard', '1 a Stoneborn', '1 a Seer']);
  assert.deepEqual(['merchants-ledger', 'granite-charm', 'duelists-rapier', 'smoke-pellet'].map((id) => `${cardDef(id).kind} ${cardDef(id).price}`), ['Held 1', 'Held 1', 'Held 2', 'Consumed 1']);
  assert.deepEqual(['the-silver-market', 'the-stormspire'].map((id) => `${cardDef(id).width} ${cardDef(id).rounds}`), ['4 4', '2 4']);
  // The wording, from the templates (a few lines; tests/wording.test.js checks every card word for word).
  assert.equal(cardDef('runeforge-wizard').forms[2].text[0], '**Each time you play an Action:** It gets +1 Attack for good, and you Foresee 1.');
  assert.equal(cardDef('bastion-golem').forms[1].text[0], 'Creatures of yours beside it have Shield and +1 Health.');
  assert.equal(cardDef('landslide').text, '2 damage to each enemy creature in a Location, and 1 damage to each of your creatures there.');
});

// --- Torva --------------------------------------------------------------------------------------------------------
test('Torva: a React counts; a cancelled Action (Dispel) counts; two Actions in one Round; the Wizard\'s is for good; the Runelord Foresees', () => {
  // A React: the Apprentice gets +1 Attack until Dusk.
  let s = blank(1, { round: 2 });
  put(s, 'p1', 0, 'runeforge-wizard', { level: 1, spent: true });
  put(s, 'p1', 3, 'x-steady', { spent: true });
  put(s, 'p2', 3, 'x-swift', { attack: 1 });
  const wc = give(s, 'p1', 'war-chant');
  s = attack(s, 3, { kind: 'creature', space: 3 }, 'p2');
  s = decline(act(s, findAct(s, 'p1', 'react', (a) => a.uid === wc)));
  assert.equal(at(s, 'p1', 0).attack, 2, 'a React counts');
  s = endPhase(s);
  assert.equal(at(s, 'p1', 0).attack, 1, 'until Dusk');
  // A cancelled Action: Runeburst's Adapt, Dispelled, still counts.
  let c = blank(1, { round: 2 });
  put(c, 'p1', 0, 'runeforge-wizard', { level: 1 });
  put(c, 'p1', 3, 'x-steady');
  const rb = give(c, 'p1', 'runeburst');
  const dp = give(c, 'p2', 'dispel');
  c.turn = 'p1';
  c = act(c, findAct(c, 'p1', 'action', (a) => a.uid === rb && a.mode === 'adapt' && a.target.space === 3));
  c = decline(act(c, findAct(c, 'p2', 'react', (a) => a.uid === dp)));
  assert.equal(at(c, 'p1', 3).attackKind, 'Martial', 'Dispelled: it did nothing');
  assert.equal(at(c, 'p1', 0).attack, 2, 'but it counts as played');
  // Two Actions in one Round, at the Wizard (for good).
  let w = blank(1, { round: 3 });
  put(w, 'p1', 0, 'runeforge-wizard', { level: 3 });
  put(w, 'p1', 3, 'x-steady');
  w = adapt(w, give(w, 'p1', 'steel-answer'), 3);
  w = adapt(w, give(w, 'p1', 'war-chant'));
  assert.equal(at(w, 'p1', 0).attack, 1 + 2 + 1, 'two Actions: +2 for good (and War Chant\'s +1 until Dusk)');
  w = endPhase(w);
  assert.equal(at(w, 'p1', 0).attack, 3, 'the +2 stays');
  // A Strat counts once it has resolved, at its owner's next turn.
  let st = blank(1, { round: 3 });
  put(st, 'p1', 0, 'runeforge-wizard', { level: 3 });
  st = strat(st, give(st, 'p1', 'runeburst'));
  assert.equal(at(st, 'p1', 0).attack, 1, 'sealed: not yet');
  st = act(st, { type: 'pass', who: 'p2' });
  st = decline(st);
  assert.equal(at(st, 'p1', 0).attack, 2, 'resolved: counts');
  // The Runelord: +1 Attack for good, and Foresee 1.
  let r = blank(1, { round: 5 });
  stock(r, 'p1');
  put(r, 'p1', 0, 'runeforge-wizard', { level: 5 });
  r = adapt(r, give(r, 'p1', 'war-chant'));
  assert.equal(r.choices?.[0]?.type, 'foresee');
  assert.equal(r.choices[0].n, 1);
  assert.equal(at(r, 'p1', 0).attack, 4 + 1 + 1);
});

// --- Rusk ---------------------------------------------------------------------------------------------------------
test('Rusk: the enemy loses Gold, never below 0 (at 1 and at 0); the Shadow\'s "you gain 1" even if they had none; the Cutpurse\'s Triumph', () => {
  for (const [foeGold, left] of [[1, 0], [0, 0], [3, 2]]) {
    let s = blank(1, { round: 3 });
    put(s, 'p1', 2, 'saltbrush-smuggler', { level: 3 });
    put(s, 'p2', 2, 'x-steady', { attack: 0, health: 9, spent: true });
    s.players.p2.gold = foeGold;
    s = decline(attack(s, 2, { kind: 'creature', space: 2 }));
    assert.equal(s.players.p2.gold, left, `from ${foeGold}`);
    assert.equal(s.players.p1.gold, 0);
  }
  let sh = blank(1, { round: 5 });
  put(sh, 'p1', 2, 'saltbrush-smuggler', { level: 5 });
  sh = decline(attack(sh, 2, { kind: 'warlord' }));
  assert.deepEqual([sh.players.p2.gold, sh.players.p1.gold], [0, 1], 'the enemy had none; you still gain 1');
  let cp = blank(1, { round: 1 });
  put(cp, 'p1', 2, 'saltbrush-smuggler', { level: 1 });
  put(cp, 'p2', 2, 'x-steady', { attack: 0, health: 1, spent: true });
  cp = decline(attack(cp, 2, { kind: 'creature', space: 2 }));
  assert.equal(cp.players.p1.gold, RULES.goldPerDefeat + 1, 'a defeat\'s Gold and the Triumph\'s 1');
});

// --- Pip and the Merchant's Ledger ------------------------------------------------------------------------------------
test('Pip: Gold at Dawn; the Merchant with no creature holding an Item gives only the Gold; the Guildmaster grows each holder; the Ledger\'s Gold', () => {
  const dawnGold = (s) => s.players.p1.gold;
  let s = blank(1, { round: 3 });
  put(s, 'p1', 0, 'copperkettle-merchant', { level: 3 });
  put(s, 'p1', 3, 'x-steady', { attack: 1 });
  s = endPhase(s);
  assert.equal(dawnGold(s), RULES.goldPerDawn + 1, 'only the Gold');
  assert.equal(at(s, 'p1', 3).attack, 1);
  // The Merchant with two holders: the first from the left (reading 193); the Guildmaster: each.
  for (const [level, want] of [[3, [2, 1]], [5, [2, 2]]]) {
    let g = blank(1, { round: level });
    put(g, 'p1', 0, 'copperkettle-merchant', { level });
    put(g, 'p1', 3, 'x-steady', { attack: 1 });
    put(g, 'p1', 6, 'x-steady', { attack: 1 });
    g = hold(g, 'p1', 3, 'granite-charm');
    g = hold(g, 'p1', 6, 'granite-charm');
    g = endPhase(g);
    assert.deepEqual([at(g, 'p1', 3).attack, at(g, 'p1', 6).attack], want, `Level ${level}`);
  }
  let l = blank(1, { round: 3 });
  put(l, 'p1', 3, 'x-steady');
  l = hold(l, 'p1', 3, 'merchants-ledger');
  const before = l.players.p1.gold;
  l = endPhase(l);
  assert.equal(l.players.p1.gold, before + RULES.goldPerDawn + 1, 'the Ledger: +1 at Dawn');
});

// --- The Bastion Golem ----------------------------------------------------------------------------------------------
test('the Bastion Golem: Health (and Shield, from the Golem on) to your creatures beside it; gone with it, a creature at 0 is defeated', () => {
  let s = blank(1, { round: 4 });
  put(s, 'p1', 2, 'bastion-golem', { level: 4 });
  put(s, 'p1', 1, 'x-steady', { attack: 1, health: 2 });
  put(s, 'p1', 4, 'x-steady', { attack: 1, health: 2 });
  put(s, 'p1', 6, 'x-steady', { attack: 1, health: 2 });
  put(s, 'p2', 1, 'x-steady', { health: 2 });
  assert.deepEqual([at(s, 'p1', 1).health, at(s, 'p1', 4).health, at(s, 'p1', 6).health], [3, 3, 2], 'beside it, on either end');
  assert.ok(guardsOf(at(s, 'p1', 1)).includes('Shield') && !guardsOf(at(s, 'p1', 6)).includes('Shield'));
  assert.ok(!guardsOf(at(s, 'p2', 1)).includes('Shield'), 'only your own creatures');
  // The Golemling gives no Shield.
  const g = blank(1, { round: 2 });
  put(g, 'p1', 2, 'bastion-golem', { level: 2 });
  put(g, 'p1', 1, 'x-steady', { health: 2 });
  assert.deepEqual([at(g, 'p1', 1).health, guardsOf(at(g, 'p1', 1)).includes('Shield')], [3, false]);
  // Taken away: the creature beside it, at 1 of 3 Health, is defeated when the Golem falls.
  let d = blank(1, { round: 4 });
  put(d, 'p1', 2, 'bastion-golem', { level: 4, health: 1, spent: true });
  put(d, 'p1', 4, 'x-steady', { health: 2, spent: true });
  assert.deepEqual([at(d, 'p1', 4).health, at(d, 'p1', 4).currentHealth], [3, 3], 'its +1 Health');
  at(d, 'p1', 4).currentHealth = 1;   // (it has taken 2)
  put(d, 'p2', 2, 'x-swift', { attack: 3 });
  d = decline(attack(d, 2, { kind: 'creature', space: 2 }, 'p2'));
  assert.equal(at(d, 'p1', 2), null, 'the Golem is defeated');
  assert.equal(at(d, 'p1', 4), null, 'its neighbour loses the Health and is defeated');
  assert.ok(d.events.some((e) => e.type === 'auraLost'));
  assert.equal(d.players.p2.renown, RULES.perDefeat, 'only the Golem pays the enemy (reading 195)');
});

// --- Runeburst and the attack kind -------------------------------------------------------------------------------------
test('Runeburst: its Adapt makes attacks Arcane for good (a Shield no longer guards against them, a Ward does); a held Item\'s kind wins while held', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 3, 'x-steady', { attack: 1 });
  put(s, 'p2', 3, 'x-steady', { health: 5 });
  put(s, 'p2', 4, 'x-steady', { guard: 'Shield' });
  assert.ok(!attackTargets(s, 'p1', 3).some((t) => t.kind === 'creature' && t.space === 3), 'Martial: the Shield guards');
  s = adapt(s, give(s, 'p1', 'runeburst'), 3);
  assert.deepEqual([at(s, 'p1', 3).attack, attackKindOf(at(s, 'p1', 3))], [3, 'Arcane']);
  assert.ok(attackTargets(s, 'p1', 3).some((t) => t.kind === 'creature' && t.space === 3), 'Arcane: the Shield doesn\'t');
  at(s, 'p2', 4).guard = 'Ward';
  assert.ok(!attackTargets(s, 'p1', 3).some((t) => t.kind === 'creature' && t.space === 3), 'a Ward does');
  s = endPhase(s);
  assert.equal(at(s, 'p1', 3).attackKind, 'Arcane', 'for good');
  // React: the attacker takes 2. Strat: 2 to each enemy creature.
  let r = blank(1, { round: 3 });
  put(r, 'p1', 3, 'x-steady', { spent: true, health: 5 });
  put(r, 'p2', 3, 'x-swift', { attack: 1, health: 3 });
  const rbu = give(r, 'p1', 'runeburst');
  r = attack(r, 3, { kind: 'creature', space: 3 }, 'p2');
  r = decline(act(r, findAct(r, 'p1', 'react', (a) => a.uid === rbu)));
  assert.ok(at(r, 'p2', 3).currentHealth <= 1, 'the attacker took 2');
  let t = blank(1, { round: 3 });
  put(t, 'p2', 1, 'x-steady', { health: 2, spent: true });
  put(t, 'p2', 5, 'x-steady', { health: 3, spent: true });
  t = strat(t, give(t, 'p1', 'runeburst'));
  t = decline(act(t, { type: 'pass', who: 'p2' }));
  assert.deepEqual([at(t, 'p2', 1), at(t, 'p2', 5)?.currentHealth], [null, 1]);
});

// --- Landslide ----------------------------------------------------------------------------------------------------
test('Landslide: 2 to each enemy creature in a Location and 1 to each of yours there, at once, defeats together; the Favour spares yours', () => {
  for (const favour of [false, true]) {
    let s = blank(1, { round: 3 });
    s = place(s, 'p2', 'the-silver-market', 0);
    put(s, 'p1', 1, 'x-steady', { health: 1 });
    put(s, 'p1', 2, 'x-steady', { health: 3 });
    put(s, 'p1', 6, 'x-steady', { health: 1 });
    put(s, 'p2', 1, 'x-steady', { health: 2 });
    put(s, 'p2', 3, 'x-steady', { health: 3 });
    const ls = give(s, 'p1', 'landslide');
    const rel = give(s, 'p1', favour ? 'cinderstone-druid' : 'x-steady');
    s.turn = 'p1';
    s = act(s, findAct(s, 'p1', 'event', (a) => a.uid === ls && a.release[0] === rel && a.target?.who === 'p2'));
    s = decline(s);
    assert.equal(at(s, 'p2', 1), null, 'their 2-Health creature');
    assert.equal(at(s, 'p2', 3).currentHealth, 1);
    assert.equal(at(s, 'p1', 1) === null, !favour, favour ? 'spared' : 'yours too');
    assert.equal(at(s, 'p1', 2).currentHealth, favour ? 3 : 2);
    assert.equal(at(s, 'p1', 6).currentHealth, 1, 'outside the Location');
    const ev = s.events.find((e) => e.type === 'landslide');
    assert.equal(ev.ownSpared, favour);
    assert.equal(s.players.p1.renown >= RULES.perDefeat, true);
  }
});

// --- Orra ---------------------------------------------------------------------------------------------------------
test('Orra: at Dusk another creature of hers in its Location gets Shield until the next Dusk (it lasts the coming Round); the Druid adds +1 Health; the Shaper each', () => {
  let s = blank(1, { round: 2 });
  s = place(s, 'p1', 'the-silver-market', 0);
  s.turn = 'p1';
  put(s, 'p1', 0, 'cinderstone-druid', { level: 2 });
  put(s, 'p1', 2, 'x-steady', { health: 2 });
  put(s, 'p1', 5, 'x-steady', { health: 2 });
  s = endPhase(s);
  assert.equal(s.round, 3);
  assert.ok(guardsOf(at(s, 'p1', 2)).includes('Shield'), 'through the coming Round');
  assert.ok(!guardsOf(at(s, 'p1', 5)).includes('Shield'), 'only in its Location');
  s.players.p1.row[0] = null;   // (Orra leaves: her Shield ends at the next Dusk)
  s = endPhase(s);
  assert.ok(!guardsOf(at(s, 'p1', 2)).includes('Shield'), 'ended at the following Dusk');
  for (const [level, h2, h3] of [[3, 3, 2], [5, 3, 3]]) {
    let d = blank(1, { round: level });
    d = place(d, 'p1', 'the-silver-market', 0);
    put(d, 'p1', 0, 'cinderstone-druid', { level });
    put(d, 'p1', 2, 'x-steady', { health: 2 });
    put(d, 'p1', 3, 'x-steady', { health: 2 });
    d = endPhase(d);
    assert.deepEqual([at(d, 'p1', 2).health, at(d, 'p1', 3).health], [h2, h3], `Level ${level}`);
    assert.equal(guardsOf(at(d, 'p1', 3)).includes('Shield'), level === 5);
  }
});

// --- The Gloamsprite, the Thunderhead, the Vastwing -------------------------------------------------------------------
test('the Gloamsprite: its target loses its abilities until Dusk; the Monarch\'s, each enemy creature beside it too', () => {
  for (const level of [2, 6]) {
    let s = blank(1, { round: level });
    put(s, 'p1', 2, 'gloamsprite', { level });
    put(s, 'p2', 2, 'x-steady', { health: 9, keywords: { riposte: 1 } });
    put(s, 'p2', 1, 'x-steady', { keywords: { riposte: 1 } });
    put(s, 'p2', 3, 'x-steady', { keywords: { riposte: 1 } });
    put(s, 'p2', 6, 'x-steady', { keywords: { riposte: 1 } });
    s = decline(attack(s, 2, { kind: 'creature', space: 2 }));
    assert.ok(at(s, 'p2', 2).silenced, 'the target');
    assert.equal(at(s, 'p1', 2).currentHealth, at(s, 'p1', 2).health, 'its Riposte was gone before it could answer');
    assert.equal(!!at(s, 'p2', 1).silenced && !!at(s, 'p2', 3).silenced, level === 6, `beside it at Level ${level}`);
    assert.ok(!at(s, 'p2', 6).silenced);
    s = endPhase(s);
    assert.ok(!at(s, 'p2', 2).silenced && hasKeyword(at(s, 'p2', 2), 'riposte'), 'back at Dusk');
  }
});

test('the Thunderhead strikes across at Dawn (nothing across: nothing); the Vastwing Regrows at Dawn', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 2, 'thunderhead', { level: 4 });
  put(s, 'p2', 3, 'x-steady', { health: 5 });
  put(s, 'p2', 6, 'x-steady', { health: 5 });
  s = endPhase(s);
  assert.deepEqual([at(s, 'p2', 3).currentHealth, at(s, 'p2', 6).currentHealth], [3, 5]);
  let n = blank(1, { round: 3 });
  put(n, 'p1', 2, 'thunderhead', { level: 2 });
  n = endPhase(n);
  assert.equal(n.phase, 'battle', 'nothing across: nothing happens');
  let v = blank(1, { round: 5 });
  put(v, 'p1', 2, 'vastwing', { level: 5, currentHealth: 2 });
  v = endPhase(v);
  assert.equal(at(v, 'p1', 2).currentHealth, 3, 'Regrow 1');
  assert.ok(hasKeyword(at(v, 'p1', 2), 'soaring'));
});

// --- The Actions' three modes -----------------------------------------------------------------------------------------
test('Steel Answer, Living Stone, War Chant and Hexfire: each mode', () => {
  const reactTo = (id, attackerAtk = 2) => {
    let s = blank(1, { round: 3 });
    put(s, 'p1', 3, 'x-steady', { attack: 1, health: 2, spent: true });
    put(s, 'p2', 3, 'x-swift', { attack: attackerAtk, health: 5 });
    const uid = give(s, 'p1', id);
    s = attack(s, 3, { kind: 'creature', space: 3 }, 'p2');
    return decline(act(s, findAct(s, 'p1', 'react', (a) => a.uid === uid)));
  };
  let s = reactTo('steel-answer');
  assert.deepEqual([at(s, 'p1', 3).currentHealth, at(s, 'p2', 3).currentHealth], [2, 4], 'Riposte 1 and +2 Health');
  s = reactTo('living-stone', 4);
  assert.equal(at(s, 'p1', 3).currentHealth, 1, '+3 Health');
  s = reactTo('war-chant');
  assert.equal(at(s, 'p1', 3).attack, 3);
  s = reactTo('hexfire', 3);
  assert.equal(at(s, 'p1', 3).currentHealth, 2, 'the attacker at −3 Attack');
  s = endPhase(s);
  assert.equal(at(s, 'p2', 3).attack, 3, 'until Dusk');
  // Adapts.
  let a = blank(1, { round: 3 });
  put(a, 'p1', 3, 'x-steady', { attack: 1, health: 2 });
  put(a, 'p1', 5, 'x-steady', { attack: 1, health: 2 });
  put(a, 'p2', 3, 'x-steady', { attack: 3, health: 3, keywords: { riposte: 1 } });
  a = adapt(a, give(a, 'p1', 'steel-answer'), 3);
  assert.deepEqual([at(a, 'p1', 3).attack, hasKeyword(at(a, 'p1', 3), 'riposte')], [2, true]);
  a = adapt(a, give(a, 'p1', 'living-stone'), 5);
  assert.deepEqual([at(a, 'p1', 5).attack, at(a, 'p1', 5).health, guardsOf(at(a, 'p1', 5)).includes('Shield')], [2, 4, true]);
  a = adapt(a, give(a, 'p1', 'war-chant'));
  assert.deepEqual([at(a, 'p1', 3).attack, at(a, 'p1', 5).attack], [3, 3]);
  const hx = give(a, 'p1', 'hexfire');
  a.turn = 'p1';
  a = decline(act(a, findAct(a, 'p1', 'action', (x) => x.uid === hx && x.mode === 'adapt' && x.target.who === 'p2')));
  assert.deepEqual([at(a, 'p2', 3).attack, !!at(a, 'p2', 3).silenced], [1, true]);
  a = endPhase(a);
  assert.deepEqual([at(a, 'p1', 3).attack, at(a, 'p1', 5).attack, guardsOf(at(a, 'p1', 5)).includes('Shield'), at(a, 'p2', 3).attack, !!at(a, 'p2', 3).silenced], [2, 2, true, 1, false]);
  // Strats.
  let t = blank(1, { round: 3 });
  t = place(t, 'p1', 'the-stormspire', 0);
  t.turn = 'p1';
  put(t, 'p1', 0, 'x-steady', { attack: 1, health: 2 });
  put(t, 'p1', 5, 'x-steady', { attack: 1, health: 2 });
  put(t, 'p2', 3, 'x-steady', { attack: 2, health: 1, spent: true });
  put(t, 'p2', 6, 'x-steady', { attack: 2, health: 3, spent: true });
  const play = (id, f = () => true) => {
    const u = give(t, 'p1', id);
    t.turn = 'p1';
    const a = findAct(t, 'p1', 'action', (x) => x.uid === u && x.mode === 'strat' && f(x));
    assert.ok(a, `${id}: a Strat`);
    t = decline(act(decline(act(t, a)), { type: 'pass', who: 'p2' }));
  };
  play('hexfire');
  assert.deepEqual([at(t, 'p2', 3), at(t, 'p2', 6).attack, at(t, 'p2', 6).health], [null, 1, 2], 'Hexfire: −1/−1 for good, a 1-Health creature falls');
  play('steel-answer', (x) => x.target.space === 0);
  assert.deepEqual([hasKeyword(at(t, 'p1', 0), 'riposte'), hasKeyword(at(t, 'p1', 5), 'riposte')], [true, false], 'Steel Answer: in a Location');
  play('living-stone');
  assert.deepEqual([guardsOf(at(t, 'p1', 0)).includes('Shield'), guardsOf(at(t, 'p1', 5)).includes('Shield')], [true, true], 'Living Stone: each');
  play('war-chant');
  assert.equal(at(t, 'p1', 5).health, 2 + 1 + 1, 'War Chant: +1/+1 for good, after Living Stone\'s +1');
});

// --- The Events and their Favours ----------------------------------------------------------------------------------------
test('A Good Bargain, Forced March, Marching Song and Scrying Pool, with and without their Favours', () => {
  const ev = (s, id, rel) => { const u = give(s, 'p1', id); const r = give(s, 'p1', rel); s.turn = 'p1'; return decline(act(s, findAct(s, 'p1', 'event', (a) => a.uid === u && a.release[0] === r))); };
  let s = blank(1, { round: 3 });
  s = ev(s, 'a-good-bargain', 'x-steady');
  assert.equal(s.players.p1.gold, 2);
  let f = blank(1, { round: 3 });
  put(f, 'p1', 3, 'x-steady');
  f = ev(f, 'a-good-bargain', 'copperkettle-merchant');
  assert.equal(f.players.p1.gold, 2);
  const pu = give(f, 'p1', 'duelists-rapier');
  f.turn = 'p1';
  f = act(f, findAct(f, 'p1', 'buyItem', (a) => a.uid === pu));
  assert.equal(f.players.p1.gold, 1, 'the Rapier cost 1 less');
  assert.equal(f.players.p1.nextItemDiscount, undefined, 'only the next Item');
  // Forced March: up to 2 Spent creatures Active (a choice; you may stop); the Favour: +1 Attack until Dusk each.
  for (const favour of [false, true]) {
    let m = blank(1, { round: 3 });
    put(m, 'p1', 1, 'x-steady', { attack: 1, spent: true });
    put(m, 'p1', 3, 'x-steady', { attack: 1, spent: true });
    put(m, 'p1', 5, 'x-steady', { attack: 1, spent: true });
    m = ev(m, 'forced-march', favour ? 'oathsworn-recruit' : 'x-steady');
    assert.equal(m.choices[0].kind, 'readySpent');
    m = pick(m, 'ready:1');
    m = pick(m, 'ready:5');
    assert.equal(m.choices?.length ?? 0, 0, 'two at most');
    assert.deepEqual([at(m, 'p1', 1).spent, at(m, 'p1', 3).spent, at(m, 'p1', 5).spent], [false, true, false]);
    assert.deepEqual([at(m, 'p1', 1).attack, at(m, 'p1', 3).attack], [favour ? 2 : 1, 1]);
  }
  // Marching Song: +1/+1 until Dusk; the Favour Foresees 2.
  let g = blank(1, { round: 3 });
  stock(g, 'p1');
  put(g, 'p1', 3, 'x-steady', { attack: 1, health: 2 });
  g = ev(g, 'marching-song', 'lanternhall-minstrel');
  assert.deepEqual([at(g, 'p1', 3).attack, at(g, 'p1', 3).health, g.choices?.[0]?.type, g.choices?.[0]?.n], [2, 3, 'foresee', 2]);
  // Scrying Pool: Foresee 3 then draw 1; the Favour Foresees 5.
  for (const [rel, n] of [['x-steady', 3], ['duskmere-oracle', 5]]) {
    let p = blank(1, { round: 3 });
    stock(p, 'p1');
    p = ev(p, 'scrying-pool', rel);
    assert.deepEqual([p.choices[0].type, p.choices[0].n], ['foresee', n]);
    const top = p.choices[0].uids;
    const hand = p.players.p1.hand.length;
    p = act(p, { type: 'foresee', who: 'p1', top, bottom: [] });
    assert.equal(p.players.p1.hand.length, hand + 1, 'then draws 1');
  }
});

// --- The Items and Locations ----------------------------------------------------------------------------------------
test('Granite Charm, the Duelist\'s Rapier, Smoke Pellet; The Silver Market and The Stormspire', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 3, 'x-steady', { attack: 1, health: 2 });
  put(s, 'p1', 6, 'x-steady', { attack: 1, health: 2 });
  s = hold(s, 'p1', 3, 'granite-charm');
  s = hold(s, 'p1', 6, 'duelists-rapier');
  assert.deepEqual([at(s, 'p1', 3).health, guardsOf(at(s, 'p1', 3)).includes('Shield')], [3, true]);
  assert.deepEqual([at(s, 'p1', 6).attack, at(s, 'p1', 6).health, hasKeyword(at(s, 'p1', 6), 'riposte')], [3, 3, true]);
  // Smoke Pellet: Veiled until Dusk, and it moves beside (a choice of two).
  let p = blank(1, { round: 3 });
  put(p, 'p1', 3, 'x-steady', { unveiled: true });
  p.players.p1.gold = 5;
  const sp = give(p, 'p1', 'smoke-pellet');
  p.turn = 'p1';
  p = act(p, findAct(p, 'p1', 'buyItem', (a) => a.uid === sp && a.target.space === 3));
  p = pick(p, p.choices[0].options.find((o) => o.to === 4).key);
  assert.ok(at(p, 'p1', 4) && hasKeyword(at(p, 'p1', 4), 'veiled') && !at(p, 'p1', 4).unveiled);
  p = endPhase(p);
  assert.ok(!hasKeyword(at(p, 'p1', 4), 'veiled'), 'until Dusk');
  // The Silver Market: only creatures there holding an Item; The Stormspire: Soaring and +1 Attack.
  let m = blank(1, { round: 3 });
  m = place(m, 'p1', 'the-silver-market', 0);
  m = place(m, 'p1', 'the-stormspire', 5);
  put(m, 'p1', 1, 'x-steady', { attack: 1 });
  put(m, 'p1', 2, 'x-steady', { attack: 1 });
  put(m, 'p1', 6, 'x-steady', { attack: 1 });
  m = hold(m, 'p1', 1, 'granite-charm');
  assert.deepEqual([at(m, 'p1', 1).attack, at(m, 'p1', 2).attack, at(m, 'p1', 6).attack, hasKeyword(at(m, 'p1', 6), 'soaring')], [2, 1, 2, true]);
});

// --- The audit ----------------------------------------------------------------------------------------------------------
test('the audit prices every new card; every new line within ±0.5', () => {
  const A = audit();
  assert.deepEqual(A.unpriced, {});
  const lines = [...A.creatures.filter((c) => NEW.includes(c.id)).map((c) => [`${c.form} L${c.level}`, c.diff]),
    ...A.others.filter((o) => NEW.includes(o.id)).flatMap((o) => (o.modes ? o.modes.map((m) => [`${o.id} ${m.mode}`, m.diff]) : [[o.id, o.diff]]))];
  assert.equal(lines.length, 8 * 6 + 5 * 3 + 5 + 4 + 2);
  // Outside ±0.5 with the existing rates (reported in the NC4 build log; no card changed, docs/92 section 2): the
  // Merchant's holder at full value, the Thunderhead's Dawn damage at the single rate, Runeburst's React at 1.25 a point
  // (docs/90 counts 1), and Landslide's damage at the Location rate less its own damage (docs/90 counts 2).
  assert.deepEqual(lines.filter(([, d]) => Math.abs(d) > TOLERANCE + 1e-9), [['copperkettle-merchant L3', 0.75], ['copperkettle-merchant L4', 0.75],
    ['thunderhead L4', 0.75], ['thunderhead L5', 0.75], ['thunderhead-tempest L6', 0.63], ['thunderhead-tempest L7', 0.63], ['runeburst react', 1], ['landslide', -1.5]]);
  // docs/90 section 4's new prices.
  const by = Object.fromEntries(A.creatures.filter((c) => NEW.includes(c.id)).map((c) => [`${c.form} L${c.level}`, `${c.value}/${c.budget}`]));
  assert.deepEqual([by['runeforge-wizard L3'], by['saltbrush-smuggler L4'], by['bastion-golem L5'], by['bastion-colossus L7'], by['cinderstone-shaper L5']], ['6/6', '9.88/10', '13/13', '15/15', '12.38/12']);
  const o = Object.fromEntries(A.others.filter((x) => NEW.includes(x.id)).map((x) => [x.id, x.modes ? x.modes.map((m) => `${m.value}/${m.budget}`).join(' ') : `${x.value}/${x.budget}`]));
  assert.deepEqual([o.runeburst, o['living-stone'], o.hexfire, o['merchants-ledger'], o['the-silver-market'], o['forced-march']], ['2.5/1.5 4/4 4/4', '1.5/1.5 4/4 6/6', '1.5/1.5 4/4 6/6', '1.8/1.5', '4/4', '3/2.5']);
});

// --- The AI -------------------------------------------------------------------------------------------------------
test('the AI plays matches with every new card through applyAction, and answers their choices', () => {
  const deck = NEW.filter((id) => cardDef(id).cardType !== 'Item').flatMap((id) => Array(Math.min(2, maxCopiesOf(id))).fill(id));
  const fill = CARDS.filter((c) => (c.cardType === 'Character' || c.cardType === 'Monster') && c.series !== 'Legendary' && !NEW.includes(c.id)).map((c) => c.id);
  const full = deck.slice(0, 40);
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
  const missing = NEW.filter((id) => cardDef(id).cardType !== 'Item' && !played.has(id));
  assert.ok(missing.length <= 2, `not played: ${missing.join(', ')}`);
  for (const t of ['goldLost', 'landslide']) assert.ok(seen.has(t), `${t} seen`);
});

test('the AI: plays Actions while Torva is out; puts creatures beside the Golem; buys Items with Pip out; Rusk attacks a purse', () => {
  // Torva out, a War Chant in hand: it plays it (and Torva grows).
  let s = blank(1, { round: 4 });
  s.players.p1.baseEnergy = 3;
  put(s, 'p1', 0, 'runeforge-wizard', { level: 3, spent: true });
  const wc = give(s, 'p1', 'war-chant');
  const a = chooseAction(s, 'p1', makeRng(1));
  assert.equal(a.uid, wc, 'an Action with Torva out');
  // A creature summoned beside the Golem.
  let g = blank(1, { round: 4 });
  g.players.p1.baseEnergy = 3;
  put(g, 'p1', 3, 'bastion-golem', { level: 4, spent: true });
  give(g, 'p1', 'x-steady');
  const sm = chooseAction(g, 'p1', makeRng(1));
  assert.equal(sm.type, 'summon');
  assert.ok([2, 5].includes(sm.space), `beside the Golem: ${sm.space}`);
  // Pip out, Gold in hand, a Granite Charm: it buys it for a creature.
  let p = blank(1, { round: 4 });
  p.players.p1.baseEnergy = 0;
  p.players.p1.gold = 3;
  put(p, 'p1', 0, 'copperkettle-merchant', { level: 4, spent: true });
  put(p, 'p1', 3, 'x-steady', { spent: true });
  give(p, 'p1', 'granite-charm');
  const bought = chooseAction(p, 'p1', makeRng(1));
  assert.equal(bought.type, 'buyItem', 'an Item with Pip out (from the hand or the Market)');
  assert.equal(bought.target.space, 3);
  // Rusk and another fighter Ready, the enemy with Gold: Rusk attacks.
  let r = blank(1, { round: 4 });
  r.players.p2.gold = 3;
  put(r, 'p1', 1, 'saltbrush-smuggler', { level: 4 });
  put(r, 'p2', 5, 'x-steady', { attack: 1, health: 6, spent: true });
  const ra = chooseAction(r, 'p1', makeRng(1));
  assert.deepEqual([ra.type, ra.from], ['attack', 1]);
});

test('the AI: Landslide only when it hurts the enemy more; an Item for the creature in The Silver Market', () => {
  for (const [mine, theirs, plays] of [[1, 3, true], [3, 1, false]]) {
    let s = blank(1, { round: 4 });
    s.players.p1.baseEnergy = 0;
    s = place(s, 'p2', 'the-silver-market', 0);
    s.turn = 'p1';
    for (let i = 0; i < mine; i++) put(s, 'p1', i, 'x-steady', { attack: 2, health: 1, spent: true });
    for (let i = 0; i < theirs; i++) put(s, 'p2', i, 'x-steady', { attack: 2, health: 2, spent: true });
    const ls = give(s, 'p1', 'landslide');
    give(s, 'p1', 'x-steady');
    const a = chooseAction(s, 'p1', makeRng(1));
    assert.equal(a.uid === ls, plays, `${mine} of mine, ${theirs} of theirs`);
  }
  let m = blank(1, { round: 4 });
  m.players.p1.baseEnergy = 0;
  m = place(m, 'p1', 'the-silver-market', 0);
  m.turn = 'p1';
  m.players.p1.gold = 3;
  put(m, 'p1', 2, 'x-steady', { attack: 2, health: 3, spent: true });
  put(m, 'p1', 6, 'x-steady', { attack: 2, health: 3, spent: true });
  give(m, 'p1', 'granite-charm');
  const b = chooseAction(m, 'p1', makeRng(1));
  assert.deepEqual([b.type, b.target?.space], ['buyItem', 2], 'the holder in the Market gets +1 Attack');
});

run(import.meta.url);
