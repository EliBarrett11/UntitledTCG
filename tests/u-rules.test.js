// Stage U: the rules update (docs/41 section 1, decided by Elliott on 29 November 2026; rulebook 6, 7.2, 7.3, 8.4,
// 9, 10). Each rule played through applyAction with the real cards; the AI plays it all through legalActions.
import { test, run, assert, blank, put, give, act, endPhase } from './helpers.js';
import { defineCards, cardDef, cardAtRound, campaignCreatureOf } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { legalActions, locationStarts, locationRefusal, wideRefusal, occupantAt, emptySpaces, creaturesOf, mightIn, attackTargets, locationAt } from '../src/engine/game.js';
import { RULES } from '../src/engine/rules.js';

defineCards(CARDS);

const spaces = (s, who, uid) => legalActions(s, who, 'summon').filter((a) => a.uid === uid).map((a) => a.space);
const place = (s, who, id, start) => act(s, { type: 'placeLocation', who, uid: give(s, who, id), start });

// --- Rule 2: every Monster is 2 lanes wide ------------------------------------------------------------------------
test('rule 2: every Monster is 2 lanes wide at every Level and form, Legendaries and Monster Campaign Creatures too; a Character is 1', () => {
  for (const d of CARDS.filter((x) => x.cardType === 'Monster')) for (const lv of [1, 4, 8]) assert.equal(cardAtRound(d.id, lv, 'x').width, 2, `${d.id}, Round ${lv}`);
  for (const d of CARDS.filter((x) => x.cardType === 'Character')) assert.equal(cardAtRound(d.id, 3, 'x').width, 1, d.id);
  assert.equal(campaignCreatureOf(cardDef('the-grove-accord'), 'oak').width, 2, 'Oakheart');
  assert.equal(campaignCreatureOf(cardDef('the-ember-crown'), 'ys').width, 1, 'Ysolde, a Character');
  assert.equal(RULES.monsterWidth, 2);
});

test('rule 2: Monsters get +1 Attack and +2 Health over the stat curve, generated into the card data (never typed)', () => {
  const json = JSON.parse((await_read()));
  for (const d of CARDS.filter((x) => x.cardType === 'Monster')) {
    const src = json.cards.find((x) => x.id === d.id);
    for (const [fi, f] of d.forms.entries()) for (const [lv, e] of Object.entries(f.levels)) {
      const raw = src.forms[fi].levels[lv];
      assert.deepEqual([e.attack, e.health], [raw.attack + 1, raw.health + 2], `${f.id} Level ${lv}`);
    }
  }
  const oak = CARDS.find((x) => x.id === 'the-grove-accord').campaignCreature;
  const raw = json.cards.find((x) => x.id === 'the-grove-accord').campaignCreature;
  assert.deepEqual([oak.attack, oak.health], [raw.attack + 1, raw.health + 2], 'Oakheart too');
  for (const d of CARDS.filter((x) => x.cardType === 'Character')) {
    const src = json.cards.find((x) => x.id === d.id);
    for (const [fi, f] of d.forms.entries()) for (const [lv, e] of Object.entries(f.levels)) assert.deepEqual([e.attack, e.health], [src.forms[fi].levels[lv].attack, src.forms[fi].levels[lv].health], `${f.id} Level ${lv}: a Character is unchanged`);
  }
});
import { readFileSync } from 'node:fs';
function await_read() { return readFileSync('docs/cards.json', 'utf8'); }

test('rule 2: placing one needs 2 adjacent empty spaces, both in the same Location or both in the Wilds; never straddling', () => {
  let s = blank(1, { round: 3 });
  const uid = give(s, 'p1', 'gloomfang-wolf');
  assert.deepEqual(spaces(s, 'p1', uid), [0, 1, 2, 3, 4, 5, 6], 'the Wilds: any 2 adjacent empty spaces');
  s = place(s, 'p1', 'ironroot-pass', 2);   // lanes 3–4 (spaces 2 and 3)
  s = act(s, { type: 'pass', who: 'p2' });
  // Space 1 would cover lanes 2 (the Wilds) and 3 (the Pass); space 3, lanes 4 (the Pass) and 5 (the Wilds): straddling.
  assert.deepEqual(spaces(s, 'p1', uid), [0, 2, 4, 5, 6]);
  assert.match(wideRefusal(s, 'p1', cardAtRound('gloomfang-wolf', 3, 'g'), 1), /straddle/);
  put(s, 'p1', 5, 'x-slow', { spent: true });
  assert.deepEqual(spaces(s, 'p1', uid), [0, 2, 6]);
  assert.match(wideRefusal(s, 'p1', cardAtRound('gloomfang-wolf', 3, 'g'), 4), /empty spaces/);
  assert.match(wideRefusal(s, 'p1', cardAtRound('gloomfang-wolf', 3, 'g'), 7), /edge/);
  // The other side's creatures don't matter.
  put(s, 'p2', 0, 'x-slow', { spent: true });
  assert.deepEqual(spaces(s, 'p1', uid), [0, 2, 6]);
});

test('rule 2: one creature: it stands in its first space and covers the next; attacked once; its Might counts once', () => {
  let s = blank(1, { round: 3 });
  s = act(s, { type: 'summon', who: 'p1', uid: give(s, 'p1', 'gloomfang-wolf'), space: 3 });
  const w = s.players.p1.row[3];
  assert.equal(s.players.p1.row[4], null);
  assert.equal(occupantAt(s, 'p1', 4).card.uid, w.uid);
  assert.deepEqual(emptySpaces(s, 'p1'), [0, 1, 2, 5, 6, 7]);
  assert.equal(creaturesOf(s, 'p1').length, 1);
  assert.equal(mightIn(s, [3, 4], 'p1'), w.attack + w.health, 'once');
  put(s, 'p2', 4, 'x-swift');
  s.turn = 'p2';
  assert.deepEqual(attackTargets(s, 'p2', 4).filter((t) => t.kind === 'creature'), [{ kind: 'creature', space: 3 }]);
});

test('rule 2 (Elliott, 29 November 2026): a Location can\'t be placed covering only one lane of a 2-lane Monster, on either side', () => {
  let s = blank(1, { round: 3 });
  put(s, 'p2', 2, 'gloomfang-wolf', { spent: true });   // lanes 3–4, the other side's
  const pass = cardAtRound('ironroot-pass', 3, 'ip');   // 2 lanes
  assert.deepEqual(locationStarts(s, pass), [0, 2, 4, 5, 6]);
  assert.match(locationRefusal(s, pass, 1), /split/);
  assert.match(locationRefusal(s, pass, 3), /split/);
  assert.equal(locationRefusal(s, pass, 2), null, 'covering both its lanes is fine');
  s = place(s, 'p1', 'ironroot-pass', 2);
  assert.equal(locationAt(s, 3).name, 'Ironroot Pass');
  // Once it's gone the lanes are open again.
  let t = blank(1, { round: 3 });
  put(t, 'p1', 5, 'gloomfang-wolf', { spent: true });
  assert.ok(!locationStarts(t, pass).includes(4) && !locationStarts(t, pass).includes(6));
  assert.ok(!legalActions(t, 'p1', 'placeLocation').some((a) => a.start === 4 || a.start === 6));
});

test('rule 2: Legendary Monsters are 2 lanes and need 2 adjacent empty spaces in the Wilds; their Location is 2 lanes', () => {
  let s = blank(1, { round: 6 });
  s = place(s, 'p1', 'ironroot-pass', 2);
  s = act(s, { type: 'pass', who: 'p2' });
  const uid = give(s, 'p1', 'the-deepmaw');
  assert.deepEqual(spaces(s, 'p1', uid), [0, 4, 5, 6], 'never in a Location, never straddling one');
  assert.match(wideRefusal(s, 'p1', cardAtRound('the-deepmaw', 6, 'd'), 2), /Legendary needs the Wilds/);
  s = act(s, { type: 'summon', who: 'p1', uid, space: 5 });
  assert.deepEqual(s.locations.filter((l) => l.legendaryUid).map((l) => [l.name, l.start, l.width]), [['The Drowned Reach', 5, 2]]);
});

test('rule 2: the AI places Monsters (2 lanes, never straddling) through legalActions', async () => {
  const { chooseAction } = await import('../src/ai/ai.js');
  const { makeRng } = await import('../src/engine/random.js');
  for (const seed of [1, 2, 3, 4]) {
    let s = blank(seed, { round: 4 });
    s = place(s, 'p1', 'ironroot-pass', 3);
    s = act(s, { type: 'pass', who: 'p2' });
    s.players.p1.hand = [cardAtRound('ironclaw-bear', 4, `bear-${seed}`)];
    const a = chooseAction(s, 'p1', makeRng(seed));
    if (a.type !== 'summon') continue;
    assert.ok(!wideRefusal(s, 'p1', s.players.p1.hand[0], a.space), `seed ${seed}: ${a.space}`);
  }
});

run('u-rules');
