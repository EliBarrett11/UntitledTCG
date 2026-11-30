// Stage B2 (docs/55 section 3): the AI plays set 2's cards through legalActions: it places The Mere-Queen, aims
// Grizzik's On Summon at a crowded Location, uses Overrun and Siege on the Warlord, and never aims a spell at Shroud.
import { test, run, assert, blank, put, give, legalActions } from './helpers.js';
import { defineCards, cardAtRound } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { chooseAction, batch2Value } from '../src/ai/ai.js';
import { syncBonuses } from '../src/engine/game.js';

defineCards(CARDS);
const placeAt = (s, id, start, owner = 'p1') => {
  const card = cardAtRound(id === 'plain' ? 'ironroot-pass' : id, s.round, `loc-card-${id}-${start}`);
  s.locations.push({ uid: `loc-${id}-${start}`, owner, card, name: card.name, start, width: card.width, roundsLeft: card.rounds, passive: id === 'plain' ? { ops: [] } : card.passive });
  syncBonuses(s);
};

test('the AI summons The Mere-Queen where her On Summon weakens the most enemies', () => {
  const s = blank(1, { round: 5 });
  put(s, 'p2', 5, 'x-swift', { spent: true });
  put(s, 'p2', 6, 'x-swift', { spent: true });
  const uid = give(s, 'p1', 'the-mere-queen');
  s.players.p1.hand.forEach((c) => { c.cost = 0; });
  const a = chooseAction(s, 'p1');
  assert.equal(a.uid, uid);
  assert.equal(a.space, 5);
});

test('the AI aims Grizzik\'s On Summon at the crowded Location', () => {
  const s = blank(1, { round: 3 });
  placeAt(s, 'plain', 0);
  placeAt(s, 'plain', 4);
  put(s, 'p2', 0, 'x-steady', { spent: true, currentHealth: 1 });
  put(s, 'p2', 1, 'x-steady', { spent: true, currentHealth: 1 });
  put(s, 'p2', 4, 'x-steady', { spent: true, currentHealth: 1 });
  const uid = give(s, 'p1', 'cinderfuse-bombardier');
  const a = chooseAction(s, 'p1');
  assert.equal(a.uid, uid);
  assert.ok([0, 1].includes(a.space), `space ${a.space}`);
});

test('the AI uses Overrun on a kill and Siege on the Warlord', () => {
  const s = blank(1, { round: 1 });
  put(s, 'p1', 0, 'x-swift', { attack: 6, keywords: { overrun: true } });
  put(s, 'p2', 2, 'x-steady', { spent: true, health: 1 });
  const a = chooseAction(s, 'p1');
  assert.equal(a.type, 'attack');
  assert.equal(a.target.space, 2, 'the kill that carries 5 on to the Warlord');
  const t = blank(1, { round: 1 });
  put(t, 'p1', 0, 'x-swift', { attack: 2, keywords: { siege: 3 } });
  put(t, 'p2', 2, 'x-steady', { spent: true, health: 9 });
  const b = chooseAction(t, 'p1');
  assert.equal(b.type, 'attack');
  assert.equal(b.target.kind, 'warlord');
});

test('the AI never aims a spell at a Shroud creature, and values the new keywords', () => {
  const s = blank(1, { round: 1 });
  put(s, 'p2', 0, 'wavecutter-harpooner', { spent: true, currentHealth: 1 });
  give(s, 'p1', 'firebolt');
  const a = chooseAction(s, 'p1');
  assert.ok(!(a.type === 'action' && a.target?.who === 'p2' && a.target.space === 0));
  assert.ok(!legalActions(s, 'p1').some((x) => x.type === 'action' && x.target?.who === 'p2' && x.target.space === 0));
  const m = put(s, 'p1', 3, 'wavecutter-harpooner');
  assert.ok(batch2Value(s, 'p1', m) >= 0.4);
  const k = put(s, 'p1', 5, 'gallant-knight', { level: 5 });
  assert.ok(batch2Value(s, 'p1', k) > 0.6);
});

run('b2-ai');
