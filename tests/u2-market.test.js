// Stage U2 (docs/44 A3, Elliott, 30 November 2026): the Market's pool starts with one copy of every Item in the game,
// whatever the decks hold; Items used or lost still go to the pool.
import { test, run, assert } from './helpers.js';
import { readFileSync } from 'node:fs';
import { defineCards, cardDef } from '../src/engine/cards.js';
import { CARDS, FIRST_DECK } from '../src/data/cards.js';
import { createGame, stockMarket } from '../src/engine/game.js';

defineCards(CARDS);
const ALL_ITEMS = JSON.parse(readFileSync(new URL('../docs/cards.json', import.meta.url), 'utf8')).cards.filter((c) => c.cardType === 'Item').map((c) => c.id).sort();
const deck = FIRST_DECK;
const game = (seed = 1) => createGame(seed, { decks: { p1: deck, p2: deck } });
const marketIds = (s) => [...s.market.pool, ...(s.market.onSale ? [s.market.onSale] : [])].map((c) => c.id).sort();

test('10 (stage U2): the pool starts with one copy of every Item in the game, not only the decks\' Items', () => {
  const inDeck = [...new Set(deck.filter((id) => cardDef(id).cardType === 'Item'))];
  assert.ok(inDeck.length < ALL_ITEMS.length, 'the first deck holds only some of the Items');
  assert.deepEqual(marketIds(game()), ALL_ITEMS);
});

test('10 (stage U2): over many Market restocks, every Item in docs/cards.json comes up', () => {
  const s = game(7);
  const seen = new Set([s.market.onSale.id]);
  for (let i = 0; i < 400; i++) {
    const was = s.market.onSale;
    s.market.pool.push(was);
    stockMarket(s, 'restock', was.id);
    seen.add(s.market.onSale.id);
  }
  assert.deepEqual([...seen].sort(), ALL_ITEMS);
});

// (Buying an Item in your deck from your hand is unchanged: rules-10-market's tests.)
run('u2-market');
