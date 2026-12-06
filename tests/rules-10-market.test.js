// Rulebook section 10: Items, Gold and the Market.
import { test, run, assert, blank, put, give, act, has, types, endPhase } from './helpers.js';
import { legalActions, marketPhase, stockMarket } from '../src/engine/game.js';
import { cardAtRound, cardDef, defineCards } from '../src/engine/cards.js';
import { STOCK_BY_PRICE, ITEM_RARITIES, STOCK_BY_RARITY, marketPhaseAt, phasePrice } from '../src/engine/rules.js';
import { CARDS } from '../src/data/cards.js';

defineCards(CARDS);

const sell = (s, id) => {
  s.market.onSale = cardAtRound(id, s.round, `market-${id}`);
  s.market.stock = s.market.onSale.stock;
  s.market.soldOut = null;
  s.market.pool = s.market.pool.filter((c) => c.id !== id);
};

test('10: Gold: +1 at each Dawn, +1 for each enemy card defeated', () => {
  let s = blank();
  put(s, 'p1', 0, 'x-swift', { attack: 9 });
  put(s, 'p2', 0, 'x-slow');
  s = act(s, { type: 'attack', who: 'p1', from: 0, target: { kind: 'creature', space: 0 } });
  assert.equal(s.players.p1.gold, 1);
  s = endPhase(s);
  assert.equal(s.players.p1.gold, 2);
  assert.equal(s.players.p2.gold, 1);
});

test('10: buy an Item from your hand and use it now (with its target)', () => {
  let s = blank();
  s.players.p1.gold = 5;
  put(s, 'p1', 0, 'x-slow', { spent: true, currentHealth: 1 });
  s = act(s, { type: 'buyItem', who: 'p1', from: 'hand', uid: give(s, 'p1', 'ti1'), then: 'use', target: { who: 'p1', space: 0 } });
  assert.equal(s.players.p1.gold, 4);
  assert.equal(s.players.p1.row[0].currentHealth, 4);
});

test('10: not without enough Gold', () => {
  const s = blank();
  s.players.p1.gold = 1;
  const uid = give(s, 'p1', 'ti3');
  assert.ok(!types(s, 'p1').includes('buyItem') || !has(s, { type: 'buyItem', who: 'p1', from: 'hand', uid, then: 'store' }));
});

test('10 (stage U, rule 1): no Bag: an Item is used as soon as it\'s bought, with its target; with none, it can\'t be bought', () => {
  let s = blank();
  s.players.p1.gold = 20;
  const uid = give(s, 'p1', 'ti1');
  // (No creature of yours to use it on: it can't be bought.)
  assert.ok(!legalActions(s, 'p1').some((a) => a.type === 'buyItem' && a.uid === uid), 'no target, no purchase');
  put(s, 'p1', 0, 'x-slow', { spent: true, currentHealth: 1 });
  const buys = legalActions(s, 'p1').filter((a) => a.type === 'buyItem' && a.uid === uid);
  assert.ok(buys.length && buys.every((a) => a.target && !a.then), 'every purchase names its target; there\'s no "store"');
  assert.ok(!legalActions(s, 'p1').some((a) => a.type === 'useItem'), 'no Bag to use an Item from');
  s = act(s, { type: 'buyItem', who: 'p1', from: 'hand', uid, target: { who: 'p1', space: 0 } });
  assert.equal(s.players.p1.bag, undefined, 'players have no Bag');
  assert.ok(s.events.some((e) => e.type === 'itemUsed' && e.uid === uid), 'used at once');
  assert.equal(s.turn, 'p2', 'buying used the turn');
});

test('10: Held Items: one per card; lost (to the Market\'s pool) when that card is defeated', () => {
  let s = blank();
  s.players.p1.gold = 9;
  const c = put(s, 'p1', 0, 'x-slow', { spent: true });
  s = act(s, { type: 'buyItem', who: 'p1', from: 'hand', uid: give(s, 'p1', 'ti3'), then: 'use', target: { who: 'p1', space: 0 } });
  assert.equal(s.players.p1.row[0].attack, c.attack + 1);
  s = act(s, { type: 'pass', who: 'p2' });
  const second = give(s, 'p1', 'ti4');
  assert.ok(!has(s, { type: 'buyItem', who: 'p1', from: 'hand', uid: second, then: 'use', target: { who: 'p1', space: 0 } }), 'one Held Item per card');
  s.players.p1.row[0].currentHealth = 1;
  s = act(s, { type: 'retain', who: 'p1', uid: second });
  s = act(s, { type: 'action', who: 'p2', uid: give(s, 'p2', 'x-react-enemy'), mode: 'adapt', target: { who: 'p1', space: 0 } });
  assert.ok(s.market.pool.some((x) => x.id === 'ti3'));
});

test('10: Consumed Items resolve, then leave play (to the Market\'s pool)', () => {
  let s = blank();
  s.players.p1.gold = 9;
  put(s, 'p1', 0, 'x-slow', { spent: true });
  const uid = give(s, 'p1', 'ti2');
  s = act(s, { type: 'buyItem', who: 'p1', from: 'hand', uid, then: 'use', target: { who: 'p1', space: 0 } });
  assert.equal(s.players.p1.row[0].attack, 4);
  assert.ok(s.market.pool.some((x) => x.uid === uid));
});

test('10: the Market: one shared pool with one copy of each Item, one Item on sale with its Stock ($1 → 8, $2 → 6, $3 → 4, $4 → 3)', () => {
  const s = blank();
  const ids = [...s.market.pool.map((c) => c.id), s.market.onSale.id].sort();
  assert.deepEqual(ids, ['ti1', 'ti2', 'ti3', 'ti4', 'ti5']);
  assert.deepEqual({ ...STOCK_BY_PRICE }, { 1: 8, 2: 6, 3: 4, 4: 3 });
  assert.equal(cardAtRound('ti5', 1, 'x').stock, 3);
});

test('10: each Battle Phase turn by either player uses 1 Stock; React decisions and resolving Strats aren\'t turns; the ending Pass is', () => {
  let s = blank();
  sell(s, 'ti1');
  s = act(s, { type: 'pass', who: 'p1' });
  assert.equal(s.market.stock, 7);
  put(s, 'p2', 0, 'x-swift');
  give(s, 'p1', 'ta1');
  s = act(s, { type: 'attack', who: 'p2', from: 0, target: { kind: 'warlord' } });
  assert.equal(s.market.stock, 7, 'the window is open: the attack\'s turn isn\'t over');
  s = act(s, { type: 'decline', who: 'p1' });
  assert.equal(s.market.stock, 6, 'one turn (the attack), not two');
  s.players.p2.row[0].spent = true;
  s = act(s, { type: 'pass', who: 'p1' });
  s = act(s, { type: 'pass', who: 'p2' });
  assert.equal(s.market.stock, 4, 'the Pass that ends the Battle Phase counts; Stock carries over');
});

test('10: at 0 Stock it returns to the pool and a different random Item replaces it with full Stock', () => {
  let s = blank();
  sell(s, 'ti5');
  s.market.stock = 1;
  s = act(s, { type: 'pass', who: 'p1' });
  assert.notEqual(s.market.onSale.id, 'ti5');
  assert.equal(s.market.stock, s.market.onSale.stock);
  assert.ok(s.market.pool.some((c) => c.id === 'ti5'));
});

test('10: when bought, the Market shows Sold out until the buyer has finished their next turn', () => {
  let s = blank();
  sell(s, 'ti1');
  s.players.p1.gold = 5;
  put(s, 'p1', 0, 'x-slow', { spent: true });
  s = act(s, { type: 'buyItem', who: 'p1', from: 'market', uid: 'market-ti1', then: 'use', target: { who: 'p1', space: 0 } });
  assert.equal(s.market.onSale, null);
  assert.ok(s.market.soldOut);
  s = act(s, { type: 'pass', who: 'p2' });
  assert.equal(s.market.onSale, null, 'still Sold out during the other player\'s turn');
  s = act(s, { type: 'retain', who: 'p1', uid: give(s, 'p1', 'tc1') });
  assert.ok(s.market.onSale, 'restocked once the buyer finished their next turn');
  assert.equal(s.market.stock, s.market.onSale.stock);
});

test('10: unbought Items in hand are discarded at Dusk', () => {
  let s = blank();
  const uid = give(s, 'p1', 'ti1');
  s = endPhase(s);
  assert.ok(s.players.p1.discard.some((c) => c.uid === uid));
});

// --- Stage U, rule 3: rarity, equal chances, the three phases and the minimum price ---------------------------
test('10 (stage U; PT1 tiers): every Item has a rarity, and its rarity sets its Stock: Common 8, Rare 5, Epic 3', () => {
  const items = CARDS.filter((d) => d.cardType === 'Item');
  assert.ok(items.length && items.every((d) => ITEM_RARITIES.includes(d.rarity)), 'every Item has a rarity');
  for (const d of items) assert.equal(cardAtRound(d.id, 1, 'x').stock, STOCK_BY_RARITY[d.rarity]);
  assert.deepEqual({ ...STOCK_BY_RARITY }, { Common: 8, Rare: 5, Epic: 3 });
  // (Rarity doesn't follow price: the Cinderfeather Amulet and the Scroll of Recall are 2-Gold Epics, stage PT1.)
  assert.deepEqual(['cinderfeather-amulet', 'scroll-of-recall'].map((id) => [cardDef(id).rarity, cardDef(id).price]), [['Epic', 2], ['Epic', 2]]);
});
test('10 (stage U): the phases: Fresh Stock the first 2 turns, Clearance the last 2; Short Stock (3 or 4) has 1 each', () => {
  const seq = (full) => Array.from({ length: full }, (_, i) => marketPhaseAt(full, full - i).phase[0]).join('');
  assert.equal(seq(8), 'ffmmmmcc');
  assert.equal(seq(6), 'ffmmcc');
  assert.equal(seq(4), 'fmmc');
  assert.equal(seq(3), 'fmc');
  assert.deepEqual(marketPhaseAt(8, 8), { phase: 'fresh', turnsLeft: 2 });
  assert.deepEqual(marketPhaseAt(8, 5), { phase: 'market', turnsLeft: 3 });
  assert.deepEqual(marketPhaseAt(8, 2), { phase: 'clearance', turnsLeft: 2 });
});
test('10 (stage U): prices: +50% and −50% rounded down, never below 1: 1→1/1/1, 2→3/2/1, 3→4/3/1, 4→6/4/2', () => {
  const row = (p) => ['fresh', 'market', 'clearance'].map((ph) => phasePrice(p, ph));
  assert.deepEqual([1, 2, 3, 4].map(row), [[1, 1, 1], [3, 2, 1], [4, 3, 1], [6, 4, 2]]);
});
test('10 (stage U): buying from the Market pays its phase\'s price; from your hand, the Item\'s own price', () => {
  let s = blank();
  put(s, 'p1', 0, 'x-slow', { spent: true, currentHealth: 1 });
  const item = cardAtRound('flask-of-wildfire', 1, 'm-test');   // 2 Gold, Rare: Stock 5
  put(s, 'p2', 3, 'x-slow', { spent: true });
  s.market.onSale = item; s.market.stock = 5; s.market.full = 5; s.market.soldOut = null;
  assert.equal(marketPhase(s).name, 'Fresh Stock');
  assert.equal(marketPhase(s).price, 3);
  s.players.p1.gold = 2;
  assert.ok(!legalActions(s, 'p1').some((a) => a.type === 'buyItem' && a.from === 'market'), '2 Gold isn\'t enough in Fresh Stock');
  s.players.p1.gold = 3;
  const buy = legalActions(s, 'p1').find((a) => a.type === 'buyItem' && a.from === 'market');
  s = act(s, buy);
  assert.equal(s.players.p1.gold, 0);
  assert.equal(s.events.find((e) => e.type === 'itemBought').price, 3);
  // Clearance: half, rounded down, at least 1.
  let t = blank();
  put(t, 'p2', 3, 'x-slow', { spent: true });
  t.market.onSale = cardAtRound('flask-of-wildfire', 1, 'm-test2'); t.market.stock = 2; t.market.full = 6; t.market.soldOut = null;
  assert.deepEqual([marketPhase(t).name, marketPhase(t).price, marketPhase(t).turnsLeft], ['Clearance', 1, 2]);
  // From hand: its own price, whatever the Market's phase.
  let h = blank();
  put(h, 'p1', 0, 'x-slow', { spent: true, currentHealth: 1 });
  h.players.p1.gold = 1;
  h.market.onSale = cardAtRound('flask-of-wildfire', 1, 'm-test3'); h.market.stock = 6; h.market.full = 6;
  const salve = give(h, 'p1', 'healers-salve');
  h = act(h, { type: 'buyItem', who: 'p1', from: 'hand', uid: salve, target: { who: 'p1', space: 0 } });
  assert.equal(h.players.p1.gold, 0);
});
test('10 (stage U): every Item has an equal chance to come up, however many copies the pool holds', () => {
  const counts = {};
  for (let seed = 1; seed <= 400; seed++) {
    const s = blank(seed);
    s.rng = seed * 7919;
    s.market.pool = [...Array(9)].map((_, i) => cardAtRound('healers-salve', 1, `a${i}`)).concat([cardAtRound('runed-blade', 1, 'b')]);
    s.market.onSale = null; s.market.soldOut = null;
    stockMarket(s, 'stock');
    counts[s.market.onSale.id] = (counts[s.market.onSale.id] ?? 0) + 1;
  }
  assert.ok(counts['runed-blade'] > 140 && counts['healers-salve'] > 140, `about half each: ${JSON.stringify(counts)}`);
});

run('rules-10-market');
