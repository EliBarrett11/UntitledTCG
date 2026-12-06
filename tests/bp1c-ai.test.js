// Stage BP1c (docs/72 section 3): how the AI plays Vix, Posy, Snikkit and Mott. Each test is a scene where the AI before
// BP1c chose wrong; the AI still plays only through legalActions and applyAction.
import { test, run, assert, blank, put, give, act, legalActions } from './helpers.js';
import { defineCards, cardAtRound, creatureAtLevel, cardDef } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { onBoard } from '../src/engine/game.js';
import { chooseAction, evaluate } from '../src/ai/ai.js';

defineCards(CARDS);
const AI = process.env.AI_UNDER_TEST ? await import(process.env.AI_UNDER_TEST) : { chooseAction, evaluate };

test('Posy: summoned to Foresee and draw now, not held a Round for her Prime', () => {
  const s = blank(1, { round: 3 });
  s.players.p1.baseEnergy = 3;
  for (let i = 0; i < 6; i++) s.players.p1.drawPile.unshift(cardAtRound(i % 2 ? 'firebolt' : 'oathsworn-recruit', 3, `d${i}`));
  const uid = give(s, 'p1', 'tealeaf-diviner');
  put(s, 'p2', 0, 'x-steady', { spent: true });
  const a = AI.chooseAction(s, 'p1');
  assert.equal(a.type, 'summon', `chose ${a.type}`);
  assert.equal(a.uid, uid);
});

test('Foresee: a creature it can\'t afford next Round goes to the bottom; a playable one stays on top', () => {
  let s = blank(1, { round: 1 });
  s.players.p1.baseEnergy = 1;
  s.players.p1.drawPile.unshift(cardAtRound('oathsworn-recruit', 1, 'cheap'));
  s.players.p1.drawPile.unshift(cardAtRound('the-ashen-wyrm', 1, 'wyrm'));
  s = act(s, { type: 'summon', who: 'p1', uid: give(s, 'p1', 'tealeaf-diviner'), space: 0 });   // Posy, Level 1: Foresee 2
  assert.equal(s.choices?.[0]?.type, 'foresee');
  const a = AI.chooseAction(s, 'p1');
  assert.deepEqual([a.top, a.bottom], [['cheap'], ['wyrm']]);
});

// (Snikkit: the AI already kept his Veil unless the blow paid; this guards that. No AI change was needed for him.)
test('Snikkit: the Veil is not spent on a blow that defeats nothing and pays nothing', () => {
  const s = blank(1, { round: 3 });
  s.players.p1.baseEnergy = 0;
  put(s, 'p1', 2, 'gutterknife-cutthroat', { level: 3, spent: false, veiled: true });
  put(s, 'p2', 2, 'x-slow', { attack: 1, health: 6, currentHealth: 6, spent: true });
  const a = AI.chooseAction(s, 'p1');
  assert.ok(!(a.type === 'attack' && a.target?.kind === 'creature'), `chose ${JSON.stringify(a)}`);
});

test('Vix: placed across from an enemy, where On Wounded hits back', () => {
  const s = blank(1, { round: 3 });
  s.players.p1.baseEnergy = 2;
  const uid = give(s, 'p1', 'ashbound-pyrebinder');   // Level 3: Pyrebinder, On Wounded 1 to the enemy across
  put(s, 'p2', 5, 'x-steady', { spent: true });
  const a = AI.chooseAction(s, 'p1');
  assert.equal(a.type, 'summon');
  assert.equal(a.uid, uid);
  assert.equal(a.space, 5, `placed in space ${a.space}`);
});

test('Mott: his On Defeat draw counts, though it is his second trigger', () => {
  const s = blank(1, { round: 4 });
  const mott = put(s, 'p1', 0, 'lichlamp-mourner', { level: 5, spent: true });
  const v1 = AI.evaluate(s, 'p1');
  s.players.p1.row[0] = { ...mott, triggers: mott.triggers.filter((t) => t.on !== 'defeat') };
  const v0 = AI.evaluate(s, 'p1');
  assert.ok(v1 - v0 >= 0.49, `On Defeat worth ${(v1 - v0).toFixed(2)}`);
});

run('bp1c-ai');
