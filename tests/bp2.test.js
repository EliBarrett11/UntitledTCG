// Stage BP2 (docs/93): the deck-evolution tool (legal decks, legal mutations and crossovers, the same result from the same
// seeds) and the simulator-only rules variants (off by default; the live game is unchanged).
import { test, run, assert, blank, give, act, legalActions } from './helpers.js';
import { readFileSync, readdirSync } from 'node:fs';
import { defineCards, deckProblems, cardDef } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { createGame } from '../src/engine/game.js';
import { makeRng } from '../src/engine/random.js';
import { randomDeck, mutate, crossover, evolve, playOne } from '../tools/deck-evolve.mjs';
import { VARIANTS } from '../tools/variants.mjs';

defineCards(CARDS);

test('deck-evolve: random decks are legal', () => {
  const rng = makeRng(5);
  for (let i = 0; i < 60; i++) assert.deepEqual(deckProblems(randomDeck(rng)), []);
});

test('deck-evolve: every mutation and crossover is legal, and a mutation swaps 1 to 3 cards', () => {
  const rng = makeRng(11);
  let d = randomDeck(rng);
  for (let i = 0; i < 300; i++) {
    const m = mutate(d, rng);
    assert.deepEqual(deckProblems(m), [], `mutation ${i}`);
    // (Cards out: the multiset difference.)
    const left = [...d]; for (const id of m) { const k = left.indexOf(id); if (k >= 0) left.splice(k, 1); }
    assert.ok(left.length >= 1 && left.length <= 3, `mutation ${i} swapped ${left.length}`);
    const x = crossover(m, randomDeck(rng), rng);
    assert.deepEqual(deckProblems(x), [], `crossover ${i}`);
    d = i % 2 ? m : x;
  }
  // (Campaigns stay within 3 however many mutations pile up.)
  assert.ok(d.filter((id) => cardDef(id).cardType === 'Campaign').length <= 3);
});

test('deck-evolve: the same seed gives the same run', () => {
  const a = evolve({ seed: 3, pop: 4, opponents: 1, generations: 2 });
  const b = evolve({ seed: 3, pop: 4, opponents: 1, generations: 2 });
  assert.deepEqual(a, b);
  assert.equal(a.final.length, 2);
  for (const f of a.final) assert.deepEqual(deckProblems(f.deck), []);
});

test('variants: off by default, and the live game never passes one', () => {
  const rng = makeRng(7);
  const decks = { p1: randomDeck(rng), p2: randomDeck(rng) };
  assert.equal('variant' in createGame(1, { decks }), false);
  // (A match is the same each time it is played from its seed.)
  assert.deepEqual(playOne(4, decks), playOne(4, decks));
  // No createGame call in the game's own code passes a variant.
  for (const dir of ['src/ui', 'src/ai', 'src/net', 'src/data']) {
    let files = [];
    try { files = readdirSync(new URL(`../${dir}/`, import.meta.url)).filter((f) => f.endsWith('.js')); } catch { continue; }
    for (const f of files) assert.ok(!/createGame\([^)]*variant/.test(readFileSync(new URL(`../${dir}/${f}`, import.meta.url), 'utf8')), `${dir}/${f} passes a variant`);
  }
  // The variants that change cards work on a copy: the pool itself is untouched.
  const before = JSON.stringify(CARDS);
  for (const v of Object.values(VARIANTS)) v.cards(CARDS);
  assert.equal(JSON.stringify(CARDS), before);
});

test('variants: Locations cost 1 Energy, and dominance gives 1 less Renown', () => {
  let s = blank();
  s.variant = { locationCost: 1 };
  s.players.p1.baseEnergy = 0; s.players.p1.exertMax = 0;
  const uid = give(s, 'p1', 'ironroot-pass');
  assert.equal(legalActions(s, 'p1', 'placeLocation').filter((a) => a.uid === uid).length, 0, 'no Energy, no placing');
  s.players.p1.baseEnergy = 2;
  s = act(s, legalActions(s, 'p1', 'placeLocation').find((a) => a.uid === uid));
  assert.equal(s.players.p1.baseEnergy, 1);
  // (Without the variant, placing is free: rulebook 9.)
  let t = blank();
  t.players.p1.baseEnergy = 0; t.players.p1.exertMax = 0;
  const u2 = give(t, 'p1', 'ironroot-pass');
  assert.ok(legalActions(t, 'p1', 'placeLocation').some((a) => a.uid === u2));
  // Cards variants: first forms cost 1 less / +1 Health; passives halved.
  const cheap = VARIANTS.cheapChars.cards(CARDS).find((d) => d.id === 'oathsworn-recruit');
  assert.equal(cheap.forms[0].levels[3].cost, 1);
  assert.equal(cheap.forms[1].levels[4].cost, 3, 'later forms unchanged');
  assert.equal(VARIANTS.sturdyChars.cards(CARDS).find((d) => d.id === 'oathsworn-recruit').forms[0].levels[2].health, 2);
  const pass = VARIANTS.halfPassives.cards(CARDS).find((d) => d.id === 'ironroot-pass');
  assert.deepEqual(pass.passive.ops, [{ op: 'health', amount: 1 }]);
  assert.equal(VARIANTS.dominance.state.dominanceDelta, -1);
});

run(import.meta.url);
