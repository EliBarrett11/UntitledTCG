// Stage PT1, part 5 (docs/76, Elliott 6 December 2026): rarity. Every card has one of four tiers, which sets how many
// copies a deck may hold: Common 3, Rare 2, Epic 1, Legendary 1, Locations included. Campaigns keep 1 copy and the
// 0–3 cap. An Item's rarity also sets its Stock: Common 8, Rare 5, Epic 3. Every card shows a rarity gem.
import { test, run, assert } from './helpers.js';
import { readFileSync } from 'node:fs';
import { defineCards, cardDef, deckIssues, deckProblems, copyLimit, cardAtRound } from '../src/engine/cards.js';
import { maxCopiesOf } from '../src/engine/decks.js';
import { RARITIES, COPIES_BY_RARITY, STOCK_BY_RARITY, RULES } from '../src/engine/rules.js';
import { CARDS, FIRST_DECK } from '../src/data/cards.js';
import { makeRng } from '../src/engine/random.js';
import { randomDeck } from '../tools/randomdecks.mjs';

defineCards(CARDS);
const { renderCard, renderWideToken } = await import('../src/ui/cards.js');
const { allInstances } = await import('../src/ui/sheet.js');
const RARITY = JSON.parse(readFileSync(new URL('../docs/balance/rarity.json', import.meta.url), 'utf8'));

// The copy problem for a card at n copies (the rest of the deck is the first deck without it).
const copyIssue = (id, n) => deckIssues([...FIRST_DECK.filter((x) => x !== id), ...Array(n).fill(id)]).find((x) => x.kind === 'copies' && x.id === id);

test('every card has one of the four rarities, as docs/balance/rarity.json gives it (a Legendary\'s own Location shares its Legendary\'s)', () => {
  assert.deepEqual([...RARITIES], ['Common', 'Rare', 'Epic', 'Legendary']);
  for (const d of CARDS) {
    assert.ok(RARITIES.includes(d.rarity), `${d.id}: ${d.rarity}`);
    assert.equal(d.rarity, RARITY[d.id] ?? RARITY[d.legendaryOf], d.id);
  }
  for (const r of RARITIES) assert.ok(CARDS.some((d) => d.rarity === r), `some card is ${r}`);
});

test('copies by rarity: Common 3, Rare 2, Epic 1, Legendary 1', () => {
  assert.deepEqual({ ...COPIES_BY_RARITY }, { Common: 3, Rare: 2, Epic: 1, Legendary: 1 });
  for (const [id, max, tier] of [['firebolt', 3, 'Common'], ['night-raid', 2, 'Rare'], ['glass-veil', 1, 'Epic'], ['the-ashen-wyrm', 1, 'Legendary']]) {
    assert.equal(cardDef(id).rarity, tier, id);
    assert.equal(maxCopiesOf(id), max, id);
    assert.equal(copyIssue(id, max), undefined, `${id}: ${max} copies are fine`);
    assert.match(copyIssue(id, max + 1).text, new RegExp(`: ${max + 1} copies, the most is ${max} \\(an? ${tier} card\\)$`), id);
  }
  assert.equal(copyIssue('firebolt', 4).text, 'Firebolt: 4 copies, the most is 3 (a Common card)');
  assert.equal(copyIssue('glass-veil', 2).text, 'Glass Veil: 2 copies, the most is 1 (an Epic card)');
});

test('Locations follow the same rule: a Common Location 3, a Rare 2, an Epic 1; a Legendary\'s own Location never', () => {
  for (const [id, max] of [['ironroot-pass', 3], ['emberfall-ruins', 2], ['stormbreak-crags', 1]]) {
    assert.equal(cardDef(id).cardType, 'Location');
    assert.equal(maxCopiesOf(id), max, id);
    assert.equal(copyIssue(id, max), undefined, id);
    assert.ok(copyIssue(id, max + 1), `${id}: ${max + 1} copies are too many`);
  }
  assert.equal(maxCopiesOf('the-ashfall'), 0);
  assert.equal(copyLimit(cardDef('the-drowned-reach')), 0);
});

test('Campaigns are unchanged: 1 copy each, whatever their rarity, and 0 to 3 of them', () => {
  for (const id of ['the-bounty-board', 'the-siege-of-greywater', 'lady-corwens-commission']) {
    assert.equal(maxCopiesOf(id), 1, id);
    assert.match(copyIssue(id, 2).text, /2 copies, the most is 1 \(a Campaign card\)$/, id);
  }
  assert.deepEqual(['the-bounty-board', 'the-siege-of-greywater', 'lady-corwens-commission'].map((id) => cardDef(id).rarity), ['Rare', 'Epic', 'Legendary']);
  const base = FIRST_DECK.filter((x) => x !== 'lady-corwens-commission');
  const three = [...base.slice(2), 'lady-corwens-commission', 'the-bounty-board', 'the-siege-of-greywater'];
  assert.equal(three.length, RULES.deckSize);
  assert.deepEqual(deckProblems(three), []);
  const four = [...base.slice(3), 'lady-corwens-commission', 'the-bounty-board', 'the-siege-of-greywater', 'the-grove-accord'];
  assert.deepEqual(deckProblems(four), ['4 Campaign cards, the most is 3']);
});

test('the first deck and the AI\'s random decks are legal under the new limits', () => {
  assert.deepEqual(deckProblems(FIRST_DECK), []);
  const rng = makeRng(7);
  for (let i = 0; i < 60; i++) {
    const ids = randomDeck(rng);
    assert.deepEqual(deckProblems(ids), []);
    const counts = {};
    for (const id of ids) counts[id] = (counts[id] ?? 0) + 1;
    for (const [id, n] of Object.entries(counts)) assert.ok(n <= copyLimit(cardDef(id)), id);
  }
});

test('an Item\'s rarity sets its Stock: Common 8, Rare 5, Epic 3; no Item is Legendary', () => {
  assert.deepEqual({ ...STOCK_BY_RARITY }, { Common: 8, Rare: 5, Epic: 3 });
  for (const d of CARDS.filter((x) => x.cardType === 'Item')) {
    assert.notEqual(d.rarity, 'Legendary', d.id);
    assert.equal(cardAtRound(d.id, 1, 'x').stock, STOCK_BY_RARITY[d.rarity], d.id);
  }
});

test('every card shows its rarity gem, at every size (and wide on the board), with its copy limit as the tip', () => {
  for (const c of allInstances()) {
    const want = c.rarity ?? cardDef(c.id).rarity;   // (A Campaign Creature carries its Campaign's.)
    if (!want) continue;
    for (const size of ['full', 'mini', 'token']) {
      if (size === 'token' && c.cardType !== 'Character' && c.cardType !== 'Monster') continue;
      const html = renderCard(c, { size, live: size === 'token' });
      assert.ok(html.includes(`data-rarity="${want}"`), `${c.name} ${size}: ${want}`);
    }
    if ((c.width ?? 1) > 1 && (c.cardType === 'Character' || c.cardType === 'Monster')) assert.ok(renderWideToken(c, 320, 200, { live: true }).includes(`data-rarity="${want}"`), `${c.name} wide`);
  }
  const html = renderCard(cardAtRound('night-raid', 1, 'x'), { size: 'full' });
  assert.ok(html.includes('title="Rare: up to 2 copies in a deck"'));
  // (A glint on Epic and Legendary only.)
  assert.ok(renderCard(cardAtRound('glass-veil', 1, 'x'), { size: 'full' }).includes('rar-glint'));
  assert.ok(!html.includes('rar-glint'));
});

run('pt1-rarity');
