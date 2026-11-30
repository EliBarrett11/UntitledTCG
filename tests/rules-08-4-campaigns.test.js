// Rulebook section 8.4: Campaign cards, Quests and Campaign Creatures.
import { test, run, assert, blank, put, give, act, has, types, endPhase } from './helpers.js';
import { cardAtRound } from '../src/engine/cards.js';
import { legalActions } from '../src/engine/game.js';

function withQuest(s, who, id = 'x-campaign-defeat', where = 'drawPile') {
  const card = cardAtRound(id, s.round, `${who}-camp`);
  s.players[who][where].push(card);
  s.players[who].quests = [{ uid: `quest-${card.uid}`, cardUid: card.uid, id, name: card.name, quest: card.quest, progress: 0, complete: false }];
  return card;
}
// (Stage U, rule 6: the Campaign Creature joins its player's hand, and they summon it on a later turn of theirs.)
const rewardOf = (s, who = 'p1') => s.players[who].hand.find((c) => c.reward);
const arrive = (s, space, who = 'p1') => {
  if (s.turn !== who) s = act(s, { type: 'pass', who: s.turn });
  return act(s, { type: 'summon', who, uid: rewardOf(s, who).uid, space });
};
const kill = (s) => {
  put(s, 'p1', 0, 'x-swift', { attack: 9 });
  put(s, 'p2', 0, 'x-slow', { spent: true });
  return act(s, { type: 'attack', who: 'p1', from: 0, target: { kind: 'creature', space: 0 } });
};

test('8.4: each Quest is tracked from the start, whether its card has been drawn or not', () => {
  let s = blank();
  withQuest(s, 'p1', 'x-campaign-defeat', 'drawPile');
  s = kill(s);
  assert.equal(s.players.p1.quests[0].complete, true);
});

test('8.4: a drawn Campaign card can only be played as its Campaign Order: its own Energy cost; it resolves at once and is discarded; the Quest is unaffected', () => {
  let s = blank();
  const card = withQuest(s, 'p1', 'x-campaign-defeat', 'hand');
  const acts = types(s, 'p1');
  assert.ok(acts.includes('campaignOrder'));
  const hand = s.players.p1.hand.length;
  s = act(s, { type: 'campaignOrder', who: 'p1', uid: card.uid, target: { none: true } });
  assert.equal(s.players.p1.baseEnergy, 9);
  assert.equal(s.players.p1.hand.length, hand - 1 + 1, 'drew 1 (its Order)');
  assert.ok(s.players.p1.discard.some((c) => c.uid === card.uid));
  assert.equal(s.players.p1.quests[0].progress, 0);
  assert.equal(s.reactWindow, null);
});

test('8.4: the Campaign Order can\'t be Reacted to', () => {
  let s = blank();
  put(s, 'p1', 0, 'x-slow', { spent: true });
  give(s, 'p2', 'x-react-enemy');
  const uid = give(s, 'p1', 'tca1');
  s = act(s, { type: 'campaignOrder', who: 'p1', uid, target: { who: 'p1', space: 0 } });
  assert.equal(s.reactWindow, null);
  assert.equal(s.players.p1.row[0].spent, false, 'its Order made the card Active');
});

test('8.4 (stage U, rule 6): when a Quest completes: the card leaves the deck for good, its Campaign Creature card joins its player\'s hand, +2 Renown', () => {
  for (const where of ['drawPile', 'hand', 'discard']) {
    let s = blank();
    const card = withQuest(s, 'p1', 'x-campaign-defeat', where);
    s = kill(s);
    const p = s.players.p1;
    assert.ok(![...p.drawPile, ...p.hand, ...p.discard, ...p.released].some((c) => c.uid === card.uid), where);
    const lc = rewardOf(s);
    assert.ok(lc, 'in hand');
    assert.deepEqual([lc.campaignCreature, lc.cost, lc.level, lc.stage, lc.width], [true, 0, 8, 'prime', 2]);
    assert.equal(p.renown, 2 + 2);
    assert.equal(s.turn, 'p2', 'no choice to make now: the turn passes as usual');
    assert.ok(!types(s, 'p2').includes('arrive') && !('arrival' in s) && !('waiting' in p), 'no waiting queue, no arrival step');
    assert.ok(s.events.some((e) => e.type === 'campaignReward' && e.uid === lc.uid));
  }
});

test('rule 6 a/c: it\'s played with the normal Summon action on a later turn, for 0 Energy: it arrives Spent, at its Prime (+1 Renown), ends the turn and uses Stock', () => {
  let s = blank();
  withQuest(s, 'p1');
  s = kill(s);
  s = act(s, { type: 'pass', who: 'p2' });
  const lc = rewardOf(s);
  const offered = legalActions(s, 'p1', 'summon').filter((a) => a.uid === lc.uid).map((a) => a.space);
  assert.deepEqual(offered, [1, 2, 3, 4, 5, 6], 'any 2 adjacent empty spaces (a Monster is 2 lanes)');
  const energy = s.players.p1.baseEnergy;
  const renown = s.players.p1.renown;
  const stock = s.market.onSale ? s.market.stock : null;
  s = act(s, { type: 'summon', who: 'p1', uid: lc.uid, space: 3 });
  const p = s.players.p1;
  assert.equal(p.row[3].uid, lc.uid);
  assert.equal(p.row[3].spent, true);
  assert.equal(p.baseEnergy, energy, 'free');
  assert.equal(p.renown, renown + 1, 'the Prime summon\'s Renown');
  assert.ok(s.events.some((e) => e.type === 'summoned' && e.uid === lc.uid && e.prime));
  assert.equal(s.turn, 'p2');
  if (stock > 1) assert.equal(s.market.stock, stock - 1, 'a normal action: it uses 1 of the Market\'s Stock');
  assert.ok(!p.hand.some((c) => c.reward));
});

test('rule 6 (Elliott, stage U2): it can be played for free on the same Round its Campaign completes (the next turn) or in any later Round', () => {
  let s = blank(1, { round: 3 });
  withQuest(s, 'p1');
  s = kill(s);
  const lc = rewardOf(s);
  s = act(s, { type: 'pass', who: 'p2' });
  assert.equal(s.round, 3);
  assert.ok(legalActions(s, 'p1', 'summon').some((a) => a.uid === lc.uid), 'the same Round, on the next turn');
  s = act(s, { type: 'pass', who: s.turn });
  assert.equal(s.round, 4);
  if (s.turn !== 'p1') s = act(s, { type: 'pass', who: s.turn });
  const later = legalActions(s, 'p1', 'summon').filter((a) => a.uid === lc.uid);
  assert.ok(later.length, 'a Round later');
  const energy = s.players.p1.baseEnergy;
  s = act(s, later[0]);
  assert.equal(s.players.p1.row[later[0].space].uid, lc.uid);
  assert.equal(s.players.p1.baseEnergy, energy, 'still free');
});

test('rule 6 b/d: it keeps its Campaign\'s Level, stays through every Dusk at no cost, never reduces the Dawn draw, and can\'t be Retained, Released or discarded', () => {
  let s = blank(1, { round: 3 });
  withQuest(s, 'p1');
  s = kill(s);
  const lc = rewardOf(s);
  assert.ok(!legalActions(s, 'p1', 'retain').some((a) => a.uid === lc.uid), 'never Retained by choice (no On Retain)');
  for (const a of legalActions(s, 'p1', 'event')) assert.ok(!(a.released ?? []).includes(lc.uid), 'never Released');
  const draw = s.players.p1.drawPile.length;
  s = act(s, { type: 'pass', who: s.turn });
  s = act(s, { type: 'pass', who: s.turn });
  assert.equal(s.round, 4);
  const p = s.players.p1;
  const kept = p.hand.find((c) => c.uid === lc.uid);
  assert.ok(kept, 'still in hand after Dusk');
  assert.equal(kept.level, 8, 'its Campaign\'s Level, whatever the Round');
  assert.ok(!p.discard.some((c) => c.uid === lc.uid));
  assert.equal(p.hand.length, 1 + Math.min(7, draw + p.discard.length), 'the full Dawn draw of 7 beside it');
});

test('rule 6 e: both players see it face up in its owner\'s hand; the rest of the hand stays hidden', async () => {
  const { viewFor } = await import('../src/engine/view.js');
  let s = blank();
  withQuest(s, 'p1');
  give(s, 'p1', 'x-slow');
  s = kill(s);
  const v = viewFor(s, 'p2');
  const lc = rewardOf(s);
  assert.equal(v.players.p1.hand.find((c) => c.uid === lc.uid)?.name, lc.name);
  assert.ok(v.players.p1.hand.filter((c) => !c.reward).every((c) => c.cardType === 'Hidden'));
});

test('rule 6 g: a Campaign Creature in hand counts as a creature left', () => {
  let s = blank();
  withQuest(s, 'p1');
  s = kill(s);
  const p = s.players.p1;
  p.row = p.row.map(() => null);
  p.drawPile = []; p.discard = [];
  p.hand = p.hand.filter((c) => c.reward);
  s = act(s, { type: 'pass', who: s.turn });
  s = act(s, { type: 'pass', who: s.turn });
  assert.notEqual(s.phase, 'gameOver');
});

test('rule 6: the AI plays its reward through legalActions', async () => {
  const { chooseAction } = await import('../src/ai/ai.js');
  const { makeRng } = await import('../src/engine/random.js');
  let played = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    let s = blank(seed);
    withQuest(s, 'p2');
    s.players.p2.quests[0].progress = 0;
    // p2 completes its Quest: defeat 1 of p1's creatures.
    put(s, 'p1', 0, 'x-slow', { spent: true, health: 1 });
    s = act(s, { type: 'pass', who: 'p1' });
    s = act(s, { type: 'action', who: 'p2', uid: give(s, 'p2', 'x-react-enemy'), mode: 'adapt', target: { who: 'p1', space: 0 } });
    if (!rewardOf(s, 'p2')) continue;
    for (let i = 0; i < 6 && rewardOf(s, 'p2') && s.phase === 'battle'; i++) {
      const who = s.turn;
      s = act(s, who === 'p2' ? chooseAction(s, 'p2', makeRng(seed + i)) : { type: 'pass', who });
    }
    if (!rewardOf(s, 'p2')) played += 1;
  }
  assert.ok(played > 0, `the AI played its reward in ${played} of 6`);
});

test('8.4: the Quest stays ticked and makes no further progress', () => {
  let s = blank();
  withQuest(s, 'p1');
  s = arrive(kill(s), 1);
  s = act(s, { type: 'pass', who: 'p2' });
  put(s, 'p2', 4, 'x-slow', { spent: true, health: 1 });
  s = act(s, { type: 'action', who: 'p1', uid: give(s, 'p1', 'x-react-enemy'), mode: 'adapt', target: { who: 'p2', space: 4 } });
  assert.equal(s.players.p1.quests[0].progress, 1);
  assert.equal(s.players.p1.renownLog.filter((r) => r.kind === 'quest').length, 1);
});

test('8.4: if the Campaign card was already Released, the Quest still completes as normal', () => {
  let s = blank();
  withQuest(s, 'p1', 'x-campaign-defeat', 'released');
  s = arrive(kill(s), 1);
  assert.equal(s.players.p1.quests[0].complete, true);
  assert.equal(s.players.p1.row[1].campaignCreature, true);
});

test('8.4: a defeated Campaign Creature goes to the Released Pile', () => {
  let s = blank();
  withQuest(s, 'p1');
  s = arrive(kill(s), 1);
  s.players.p1.row[1].currentHealth = 1;
  s = act(s, { type: 'action', who: 'p2', uid: give(s, 'p2', 'x-react-enemy'), mode: 'adapt', target: { who: 'p1', space: 1 } });
  assert.ok(s.players.p1.released.some((c) => c.campaignCreature));
});

run('rules-08-4-campaigns');
