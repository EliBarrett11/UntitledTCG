// Stages BP1a and BP1b (docs/59 section 2, docs/70 section 3): the balance audit's arithmetic, on cards worked by hand.
import { test, run, assert } from './helpers.js';
import { audit, loadValues, loadCards, opValue } from '../tools/balance-audit.mjs';

const V = loadValues();
const A = audit(loadCards(), V);
const near = (a, b, why, eps = 0.01) => assert.ok(Math.abs(a - b) <= eps, `${why}: ${a}, expected ${b}`);
const creature = (form, level) => A.creatures.find((c) => c.form === form && c.level === level);
const part = (line, l) => line.parts.find(([x]) => x === l)?.[1];
const mode = (id, m) => A.others.find((o) => o.id === id).modes.find((x) => x.mode === m);

test('Snikkit the Cutthroat at Level 3 (his Prime): about 7.85 VP, at the cost printed for Level 3', () => {
  const s = creature('gutterknife-cutthroat', 3);
  assert.equal(s.stage, 'prime');
  near(part(s, 'stats'), 5, 'stats');
  near(part(s, 'veiled'), 1, 'Veiled');
  near(part(s, 'On triumph'), 1.125, 'Triumph: gain 1 Gold', 0.005);
  near(part(s, 'Prime: On triumph'), 0.75, 'Prime: Triumph: draw 1');
  near(s.value, 7.875, 'value', 0.01);
  assert.equal(s.cost, 2);
  assert.equal(s.budget, 2 + 2 * 2 + 2);
  assert.ok(!s.partial);
});

test('costs come from the card\'s Level, and Monster stats are printed (+3 Monster budget kept)', () => {
  const cards = loadCards();
  const g = cards.find((c) => c.id === 'oathsworn-recruit');
  for (const f of g.forms) for (const [lv, e] of Object.entries(f.levels)) assert.equal(creature(f.id, Number(lv)).cost, e.cost, `${f.name} L${lv}`);
  const wolf = cards.find((c) => c.id === 'gloomfang-wolf');
  const f = wolf.forms[0]; const lv = Number(Object.keys(f.levels)[0]); const e = f.levels[lv];
  const line = creature(f.id, lv);
  assert.deepEqual([line.attack, line.health], [e.attack, e.health]);
  assert.equal(line.budget, 2 + 2 * e.cost + (line.stage === 'prime' ? 2 : 0) + 3);
});

test('Firebolt: React 1.25 of 1.5, Adapt 3.75 of 4, Strat 6.25 of 6', () => {
  near(mode('firebolt', 'react').value, 1.25, 'React'); near(mode('firebolt', 'react').budget, 1.5, 'React budget');
  near(mode('firebolt', 'adapt').value, 3.75, 'Adapt'); near(mode('firebolt', 'adapt').budget, 4, 'Adapt budget');
  near(mode('firebolt', 'strat').value, 6.25, 'Strat'); near(mode('firebolt', 'strat').budget, 6, 'Strat budget');
});

test('the pricing points: a minus on an enemy at its size; damage beside 2.5 and on a side 2 a point; Exerted alternative × 0.6; own return 0', () => {
  near(opValue({ op: 'attack', amount: -2 }, 'enemy', V).vp, 2, 'a −2 Attack on an enemy');
  near(opValue({ op: 'health', amount: -1 }, null, V).vp, -1, 'a −1 Health on your own counts against');
  near(opValue({ op: 'damage', amount: 1, to: 'besideChosen' }, 'enemy', V).vp, 2.5, 'beside');
  near(opValue({ op: 'damage', amount: 1, to: 'eachEnemy' }, 'none', V).vp, 2, 'side');
  near(opValue({ op: 'returnHand' }, 'attacked', V).vp, 0, 'your own creature to hand');
  // Blood Pact's Adapt: draw 1 (2), or Exerted draw 3 (6): 2 + (6 − 2) × 0.6 = 4.4 (docs/66).
  near(mode('blood-pact', 'adapt').value, 4.4, 'Blood Pact Adapt');
});

test('"choose one" is the best option + 0.5; Prime extras come from values.json', () => {
  const maren = creature('lanternhall-minstrel', 4);
  near(part(maren, 'On summon'), 2 + 0.5, 'choose: draw 1 (2) or +2 Attack until Dusk (1), + 0.5');
  near(part(maren, 'Prime: chooseBoth'), 1 * 0.5, 'choose both: the second option × 0.5');
  near(part(creature('starglass-astromancer', 6), 'Prime: besideToo'), V.primeExtras.besideToo, 'Quill');
  near(part(creature('cairnbound-witch-queen', 6), 'Prime: drainRenown'), V.primeExtras.drainRenown, 'Hester');
});

test("Lady Corwen's Commission's Order: 7 of 7; Oakheart's budget 2 + 2 × 6 + 2 + 3", () => {
  const o = A.others.find((x) => x.id === 'lady-corwens-commission' && x.type === 'Campaign');
  near(o.value, 7, 'value'); near(o.budget, 2 * 2 + 2 + 1, 'budget');
  const oak = A.others.find((x) => x.type === 'Campaign Creature' && x.of === 'the-grove-accord');
  assert.equal(oak.budget, 2 + 2 * 6 + 2 + 3);
});

test('Locations: passive per creature × 0.5 × (width ÷ 2) × Rounds, against 4', () => {
  const loc = (id) => A.others.find((x) => x.id === id);
  near(loc('stormbreak-crags').value, (2 - 1) * 0.5 * 2 * 4, 'Stormbreak: +2 Attack −1 Health, 4 lanes, 4 Rounds');
  near(loc('mistveil-marshes').value, (1 + 1) * 0.5 * 2 * 2, 'Mistveil: Dawn heal 1 like Regrow + Shroud');
  near(loc('the-hollow-hills').value, 4, 'The Hollow Hills');
  assert.equal(loc('the-ashfall').budget, null, 'a Legendary\'s own Location has no budget');
});

test('nothing is unpriced now', () => {
  assert.deepEqual(A.unpriced, {});
});

run('bp1a-audit');
