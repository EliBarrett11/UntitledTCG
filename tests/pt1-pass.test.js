// Stage PT1, part 4 (docs/76, Elliott 6 December 2026): no opening Pass. A player can't Pass as their first action of a
// Round unless they have no other action they can take; Retain alone doesn't count.
import { test, run, assert, blank, give, act, has, legalActions, passTurn } from './helpers.js';
import { defineCards } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';

defineCards(CARDS);

const opening = (s) => { for (const w of ['p1', 'p2']) s.players[w].acted = false; return s; };

test('an opening Pass is refused while another action is available', () => {
  const s = opening(blank());
  give(s, 'p1', 'oathsworn-recruit');
  assert.ok(legalActions(s, 'p1').some((a) => a.type === 'summon'));
  assert.ok(!has(s, { type: 'pass', who: 'p1' }));
  assert.throws(() => act(s, { type: 'pass', who: 'p1' }), /Illegal action/);
});

test('it is allowed when nothing else can be done, or when Retain is all that can be done', () => {
  const none = opening(blank());
  none.market.onSale = null;
  assert.deepEqual(legalActions(none, 'p1').map((a) => a.type), ['pass']);
  const retainOnly = opening(blank());
  retainOnly.market.onSale = null;
  give(retainOnly, 'p1', 'firebolt');
  retainOnly.players.p1.baseEnergy = 1; retainOnly.players.p1.exertMax = 0;   // (1 Energy: enough to Retain, not to play Firebolt's modes)
  const types = new Set(legalActions(retainOnly, 'p1').map((a) => a.type));
  assert.deepEqual([...types].sort(), ['pass', 'retain']);
});

test('a Pass after one action is allowed', () => {
  let s = opening(blank());
  const uid = give(s, 'p1', 'oathsworn-recruit');
  give(s, 'p1', 'firebolt');
  s = act(s, legalActions(s, 'p1', 'summon').find((a) => a.uid === uid));
  s = passTurn(s);   // (p2's turn)
  assert.ok(s.players.p1.acted);
  assert.ok(has(s, { type: 'pass', who: 'p1' }));
});

test('a Retain counts as the first action; the flag resets at each Dawn', () => {
  let s = opening(blank());
  give(s, 'p1', 'oathsworn-recruit');
  s = act(s, { type: 'retain', who: 'p1', uid: s.players.p1.hand[0].uid });
  assert.ok(s.players.p1.acted, 'Retaining is an action taken');
  s = passTurn(s);
  s = act(s, { type: 'pass', who: 'p1' });   // (two Passes in a row: the Round ends)
  assert.equal(s.players.p1.acted, false);
  assert.equal(s.players.p2.acted, false);
});

run('pt1-pass');
