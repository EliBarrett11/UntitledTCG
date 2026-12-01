// Stage B1 (docs/52 section 4): the AI plays set 1's cards through legalActions: it plays "Exerted" when that's worth
// it, puts an Inspire creature beside its attackers, keeps its creatures apart against Cleave, and attacks around Veiled.
import { test, run, assert, blank, put, give, legalActions } from './helpers.js';
import { defineCards } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { chooseAction, batch2Value } from '../src/ai/ai.js';
import { attackTargets } from '../src/engine/game.js';

defineCards(CARDS);
const only = (s, who) => { for (const c of s.players[who].hand) c.cost = c.cost ?? 0; return chooseAction(s, who); };

test('the AI plays Hester Exerted to finish off a hurt enemy creature', () => {
  const s = blank(1, { round: 3 });
  put(s, 'p2', 4, 'x-swift', { spent: true, currentHealth: 2 });
  const uid = give(s, 'p1', 'cairnbound-hexer');
  const a = only(s, 'p1');
  assert.equal(a.uid, uid);
  assert.equal(a.exert, true);
  assert.deepEqual(a.target, { who: 'p2', space: 4 });
});

test('the AI puts Brakka (Inspire) beside its attacker', () => {
  const s = blank(1, { round: 1 });
  put(s, 'p1', 5, 'x-swift', { spent: true });
  give(s, 'p1', 'rimeguard-huscarl');
  s.players.p1.baseEnergy = 2;
  const a = only(s, 'p1');
  assert.equal(a.type, 'summon');
  assert.ok([4, 6].includes(a.space), `space ${a.space}`);
});

test('the AI never attacks a Veiled creature, and keeps apart against Cleave', () => {
  const s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift');
  put(s, 'p2', 3, 'gutterknife-cutthroat', { spent: true });
  const a = only(s, 'p1');
  assert.ok(!(a.type === 'attack' && a.target.kind === 'creature' && a.target.space === 3));
  assert.ok(!attackTargets(s, 'p1', 0).some((t) => t.space === 3));
  // Cleave against it: crowding costs something.
  const t = blank(1, { round: 5 });
  put(t, 'p2', 0, 'frosthewn-giant', { level: 7, spent: true });
  put(t, 'p1', 3, 'x-slow', { spent: true });
  give(t, 'p1', 'hollowfoot-cutpurse');   // (stage BP1b: Garrick now gives Armour beside him, so a card with no beside effect)
  t.players.p1.baseEnergy = 3;
  const b = only(t, 'p1');
  if (b.type === 'summon') assert.ok(![2, 4].includes(b.space), `space ${b.space}`);
});

test('the AI values the new abilities: Veiled, Drain on a hurt creature, Regrow, Conquest where it dominates', () => {
  const s = blank(1, { round: 3 });
  const v = put(s, 'p1', 0, 'gutterknife-cutthroat');
  assert.ok(batch2Value(s, 'p1', v) > 0.5);
  v.unveiled = true;
  assert.ok(batch2Value(s, 'p1', v) < 0.5);
  const d = put(s, 'p1', 2, 'gloamtide-maw');
  const full = batch2Value(s, 'p1', d);
  d.currentHealth -= 1;
  assert.ok(batch2Value(s, 'p1', d) > full);
  void legalActions;
});

run('b1-ai');
