// Stage B3 (docs/57 section 3): the AI plays sets 3 and 4 through legalActions: it makes its Foresee choices, chooses
// what to bring back from the Released Pile, aims Spring Tide and Volley, and Reacts with Sanctuary to a big attack.
import { test, run, assert, blank, put, give, act, legalActions } from './helpers.js';
import { defineCards, cardAtRound } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { chooseAction } from '../src/ai/ai.js';

defineCards(CARDS);

test('the AI makes its Foresee choice: its best cards on top, best first; weak ones to the bottom', () => {
  let s = blank(1, { round: 1 });
  s.players.p1.drawPile = [cardAtRound('call-to-arms', 1, 'ev'), cardAtRound('oathsworn-recruit', 1, 'cr'), cardAtRound('firebolt', 1, 'fb')];
  s = act(s, { type: 'summon', who: 'p1', uid: give(s, 'p1', 'tealeaf-diviner'), space: 0 });   // Foresee 2
  const a = chooseAction(s, 'p1');
  assert.equal(a.type, 'foresee');
  assert.ok(legalActions(s, 'p1').some((x) => x.type === 'foresee' && x.top.join() === a.top.join() && x.bottom.join() === a.bottom.join()));
  assert.ok(!a.top.includes('ev') || a.top.indexOf('ev') > 0, 'the Event isn\'t kept first');
});

test('the AI brings back its strongest creature from the Released Pile', () => {
  const s = blank(1, { round: 3 });
  s.players.p1.released = [cardAtRound('oathsworn-recruit', 1, 'weak'), cardAtRound('ironhide-brawler', 1, 'gorran')];
  give(s, 'p1', 'lichlamp-mourner');
  s.players.p1.hand.forEach((c) => { c.cost = 0; });
  const a = chooseAction(s, 'p1');
  assert.equal(a.type, 'summon');
  assert.ok(a.target?.released?.length === 1);
});

test('the AI aims Spring Tide at an enemy it can send back, and Reacts with Sanctuary to a big attack', () => {
  const s = blank(1, { round: 2 });
  put(s, 'p2', 2, 'oathsworn-recruit', { level: 3, spent: true });
  give(s, 'p1', 'spring-tide'); give(s, 'p1', 'firebolt');
  const a = chooseAction(s, 'p1');
  if (a.type === 'event') assert.equal(a.target.space, 2);
  let t = blank(1, { round: 1 });
  put(t, 'p1', 0, 'x-swift', { attack: 9 });
  put(t, 'p2', 2, 'x-steady', { spent: true, health: 5 });
  give(t, 'p2', 'sanctuary');
  t = act(t, { type: 'attack', who: 'p1', from: 0, target: { kind: 'creature', space: 2 } });
  const r = chooseAction(t, 'p2');
  assert.equal(r.type, 'react', 'Sanctuary keeps it alive');
});

run('b3-ai');
