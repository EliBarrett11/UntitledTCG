// Stage PT1, part 1 (docs/76): the React interrupt's words, expected against actual.
import { test, run, assert, blank, put, give, act, legalActions } from './helpers.js';
import { interruptOf } from '../src/ui/interrupt.js';
import { applyAction } from '../src/engine/game.js';
import { defineCards } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';

defineCards(CARDS);

// p1's creature attacks p2's; p2 answers with a React card. Returns the lines as p1 (the attacker) sees them.
function scene(react, { hp } = {}) {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 0, 'x-steady');
  put(s, 'p2', 0, 'x-steady', hp ? { currentHealth: hp } : {});
  const uid = give(s, 'p2', react);
  s = act(s, legalActions(s, 'p1', 'attack').find((a) => a.target?.kind === 'creature' && a.target.space === 0));
  assert.ok(s.reactWindow, 'a React window opens');
  const r = legalActions(s, 'p2').find((a) => a.type === 'react' && a.uid === uid);
  assert.ok(r, `${react} can be played as a React`);
  const next = applyAction(s, r);
  return interruptOf(s, next.events ?? [], 'p1');
}

test('Parry: the attack\'s damage, expected → actual', () => {
  const ir = scene('parry', { hp: 2 });
  assert.match(ir.lines[0], /^Your attack: \d+ → \d+ damage \(Parry\)$/);
  assert.ok(ir.actual < ir.expected);
  assert.ok(ir.lines.some((l) => /survives$/.test(l)), 'the creature that would have fallen survives');
});

test('Glass Veil: the attack is cancelled, the creature returned to hand', () => {
  const ir = scene('glass-veil');
  assert.equal(ir.lines[0], 'Attack cancelled: Glass Veil returned the creature to hand');
  assert.ok(!ir.lines.some((l) => /survives$/.test(l)), 'a creature sent to hand isn\'t said to survive');
});

test('Sanctuary: no damage', () => {
  assert.equal(scene('sanctuary').lines[0], 'No damage: Sanctuary');
});

test('the defender sees the enemy\'s attack; no React window gives null', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p1', 0, 'x-steady');
  put(s, 'p2', 0, 'x-steady');
  const uid = give(s, 'p2', 'parry');
  s = act(s, legalActions(s, 'p1', 'attack').find((a) => a.target?.kind === 'creature' && a.target.space === 0));
  const next = applyAction(s, legalActions(s, 'p2').find((a) => a.type === 'react' && a.uid === uid));
  assert.match(interruptOf(s, next.events, 'p2').lines[0], /^The enemy's attack: /);
  assert.equal(interruptOf(blank(1), [], 'p1'), null);
});

run('pt1-interrupt');
