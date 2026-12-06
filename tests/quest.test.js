// Lady Corwen's Commission: "Dominate at Dusk 8 times". Each Location dominated at a Dusk counts once; the
// Last Battle counts as one Location.
import { test, run, assert, blank, put, give, act, endPhase } from './helpers.js';
import { defineCards, cardAtRound, cardDef } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { hasKeyword, hasGuard } from '../src/engine/game.js';

defineCards(CARDS);

function withCommission(s, progress = 0) {
  const card = cardAtRound('lady-corwens-commission', s.round, 'p1-commission');
  s.players.p1.drawPile.push(card);
  s.players.p1.quests = [{ uid: 'quest-p1-commission', cardUid: card.uid, id: card.id, name: card.name, quest: card.quest, progress, complete: false }];
  return s;
}

test('the Quest is "dominate 7 times" (stage BP1c)', () => {
  assert.deepEqual({ kind: cardDef('lady-corwens-commission').quest.kind, need: cardDef('lady-corwens-commission').quest.need }, { kind: 'dominate', need: 7 });
});

test('each Location dominated at a Dusk counts once', () => {
  let s = withCommission(blank());
  put(s, 'p1', 0, 'oathsworn-recruit', { spent: true });
  put(s, 'p1', 5, 'oathsworn-recruit', { spent: true });
  s = act(s, { type: 'placeLocation', who: 'p1', uid: give(s, 'p1', 'ironroot-pass'), start: 0 });
  s = act(s, { type: 'placeLocation', who: 'p2', uid: give(s, 'p2', 'emberfall-ruins'), start: 4 });
  s = endPhase(s);
  assert.equal(s.players.p1.quests[0].progress, 2);
  assert.equal(s.players.p2.quests.length, 1, 'p2 has its own tracker from its deck');
});

test('the Last Battle counts as one Location', () => {
  let s = withCommission(blank());
  s.lastBattle = { startedRound: 3, reason: 'test' };
  put(s, 'p1', 0, 'oathsworn-recruit', { spent: true });
  s = endPhase(s);
  assert.equal(s.players.p1.quests[0].progress, 1);
});

test('at 8, the Quest completes: +2 Renown and Aldric the Unbroken arrives (Level 8, 6/6, Steady, Martial, Shield, Armour 1)', () => {
  let s = withCommission(blank(), 7);
  put(s, 'p1', 6, 'oathsworn-recruit', { spent: true });
  s = act(s, { type: 'placeLocation', who: 'p1', uid: give(s, 'p1', 'ironroot-pass'), start: 6 });
  s = endPhase(s);
  const q = s.players.p1.quests[0];
  assert.equal(q.complete, true);
  // (Stage U: Aldric joins the hand; Dusk and the next Dawn go on, and p1 summons him for free.)
  assert.equal(s.phase, 'battle', 'Dusk and the next Dawn went on');
  if (s.turn !== 'p1') s = act(s, { type: 'pass', who: s.turn });
  s = act(s, { type: 'summon', who: 'p1', uid: s.players.p1.hand.find((c) => c.reward).uid, space: 3 });
  const aldric = s.players.p1.row[3];
  assert.equal(aldric.name, 'Aldric the Unbroken');
  assert.deepEqual([aldric.level, aldric.attack, aldric.health, aldric.speed, aldric.attackKind], [8, 8, 7, 'Steady', 'Martial']);   // (BP1: 8/7, docs/65)
  assert.ok(hasGuard(aldric, 'Shield'));
  assert.ok(hasKeyword(aldric, 'armour'));
  assert.ok(s.players.p1.renownLog.some((r) => r.kind === 'quest' && r.base === 2));
  assert.ok(!s.players.p1.drawPile.some((c) => c.uid === 'p1-commission'), 'the card left the deck for good');
});

run('quest');
