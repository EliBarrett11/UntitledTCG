// Stage BP1a (docs/59 section 2): the balance audit's arithmetic, on the three cards docs/58 works by hand.
import { test, run, assert } from './helpers.js';
import { audit, loadValues, loadCards } from '../tools/balance-audit.mjs';

const V = loadValues();
const A = audit(loadCards(), V);
const near = (a, b, why, eps = 0.01) => assert.ok(Math.abs(a - b) <= eps, `${why}: ${a}, expected ${b}`);

test('Snikkit the Cutthroat at Level 3 (his Prime): about 7.85 VP', () => {
  const s = A.creatures.find((c) => c.form === 'gutterknife-cutthroat' && c.level === 3);
  assert.ok(s, 'Snikkit, the Gutterknife Cutthroat at Level 3');
  assert.equal(s.stage, 'prime');
  // Stats 3/2 = 5; Veiled 1; Triumph: gain 1 Gold = 1.5 × 0.75; "Prime: Triumph: Draw 1" = 2 × 0.75 × 0.5.
  const part = (l) => s.parts.find(([x]) => x === l)?.[1];
  near(part('stats'), 5, 'stats');
  near(part('veiled'), 1, 'Veiled');
  near(part('On triumph'), 1.125, 'Triumph: gain 1 Gold', 0.005);
  near(part('Prime: On triumph'), 0.75, 'Prime: Triumph: draw 1');
  near(s.value, 7.875, 'value (docs/58: "about 7.85")', 0.01);
  // Budget: 2 + 2 × cost + 2 at Prime. Today's cost at Level 3 is 2, so 8 (docs/58's example says 7: reading BP1a-1).
  assert.equal(s.cost, 2);
  assert.equal(s.budget, 2 + 2 * 2 + 2);
  assert.ok(!s.partial, 'nothing unpriced');
});

test('Firebolt: React 1.25 of 1.5, Adapt 3.75 of 4, Strat 6.25 of 6', () => {
  const f = A.others.find((o) => o.id === 'firebolt');
  const m = Object.fromEntries(f.modes.map((x) => [x.mode, x]));
  near(m.react.value, 1.25, 'React value'); near(m.react.budget, 1.5, 'React budget (2 × 1 − 0.5)');
  near(m.adapt.value, 3.75, 'Adapt value'); near(m.adapt.budget, 4, 'Adapt budget');
  near(m.strat.value, 6.25, 'Strat value'); near(m.strat.budget, 6, 'Strat budget');
  assert.ok(m.react.diff < 0 && Math.abs(m.adapt.diff) <= 0.5 && Math.abs(m.strat.diff) <= 0.5, 'React under; Adapt and Strat about right');
});

test("Lady Corwen's Commission's Order: draw 2 for 2 Energy is 4 VP, under budget", () => {
  const o = A.others.find((x) => x.id === 'lady-corwens-commission' && x.type === 'Campaign');
  near(o.value, 4, 'value');
  // 2 × cost + 2 = 6, + 1 for a long Campaign (docs/58 section 7) = 7. (docs/58's example says 6: reading BP1a-1.)
  assert.equal(o.length, 'Long');
  near(o.budget, 2 * 2 + 2 + 1, 'budget');
  assert.ok(o.diff < 0, 'under budget');
});

test('anything docs/58 does not price is listed as unpriced, never guessed', () => {
  assert.ok(Object.keys(A.unpriced).length > 0);
  for (const [k, cards] of Object.entries(A.unpriced)) assert.ok(cards.length > 0, k);
  // A card with an unpriced part is marked partial.
  const sanctuary = A.others.find((o) => o.id === 'sanctuary');
  assert.ok(sanctuary.modes.find((m) => m.mode === 'react').partial, 'Sanctuary\'s "takes no damage" is unpriced');
});

run('bp1a-audit');
