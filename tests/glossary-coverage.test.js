// Stage RC1 (docs/94 part 4): the glossary covers every term a player can meet in card text. The vocabulary is the
// wording's own (src/engine/abilities.js's keywords and triggers, the "until" words, the token names in docs/cards.json)
// plus the statuses, the position words and every trait a card carries. Each term that appears in any card's text (as
// docs/cards.json approves it) must have a glossary entry; and each keyword, trigger and token must, used or not.
import { test, run, assert } from './helpers.js';
import { loadCardsJson, approvedText } from '../tools/buildcards.mjs';
import { mechanicsOf } from '../tools/mechanics.mjs';
import { KEYWORDS, TRIGGERS } from '../src/engine/abilities.js';
import { GLOSSARY, TERM_NAMES } from '../src/engine/glossary.js';

const data = loadCardsJson();
const NAMES = new Map(TERM_NAMES.map((t) => [t.name.toLowerCase(), t.key]));
const entryFor = (word) => NAMES.get(word.toLowerCase()) ?? NAMES.get(`${word.toLowerCase()}s`) ?? null;

// Everything a card says, as one text per card (tokens included).
const texts = [...data.cards.map((c) => ({ id: c.id, text: JSON.stringify(approvedText(c)) })),
  ...data.tokens.map((t) => ({ id: t.id, text: JSON.stringify(t.text) }))];
const used = (word) => {
  const re = new RegExp(`(^|[^A-Za-z])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(s|es)?([^A-Za-z]|$)`, 'i');
  return texts.filter((x) => re.test(x.text)).map((x) => x.id);
};

const traits = new Set();
const walk = (o) => {
  if (!o || typeof o !== 'object') return;
  if (o.traits) for (const v of Object.values(o.traits)) (Array.isArray(v) ? v : [v]).forEach((x) => traits.add(x));
  Object.values(o).forEach(walk);
};
walk(data);

const VOCABULARY = [
  ...Object.values(KEYWORDS).map((k) => k.name),
  ...Object.values(TRIGGERS).map((t) => t.name),
  'Prime:', 'Exerted:', 'choose one',
  'until Dusk', 'until the next Dusk', 'for good',
  ...data.tokens.map((t) => t.name),
  'Spent', 'Active', 'Frozen', 'Exhausted', 'Veiled', 'loses its abilities',
  'beside', 'across from', 'in its Location', 'in a Location', 'the Wilds',
  ...traits,
];

test('every term of the wording vocabulary that card text uses has a glossary entry', () => {
  const missing = VOCABULARY.filter((w) => used(w).length && !entryFor(w)).map((w) => `${w} (${used(w).slice(0, 3).join(', ')})`);
  assert.deepEqual(missing, [], `no glossary entry for: ${missing.join('; ')}`);
});

test('every keyword and trigger has an entry, whether or not a card uses it yet', () => {
  for (const k of Object.values(KEYWORDS)) assert.ok(entryFor(k.name), k.name);
  for (const t of Object.values(TRIGGERS)) assert.ok(entryFor(t.name), t.name);
});

test('every keyword, trigger and token the card data uses (the mechanics register) has an entry', () => {
  const TRIGGER_ENTRY = { 'mod:prime': 'primeAbility', 'mod:exerted': 'exerted', 'mod:choose': 'chooseOne' };
  for (const c of [...data.cards, ...data.tokens]) for (const m of mechanicsOf(c)) {
    const [kind, key] = [m.slice(0, m.indexOf(':')), m.slice(m.indexOf(':') + 1)];
    if (kind === 'keyword') assert.ok(entryFor(KEYWORDS[key]?.name ?? key), `${c.id}: keyword ${key}`);
    if (kind === 'trigger') assert.ok(TRIGGER_ENTRY[key] ? GLOSSARY[TRIGGER_ENTRY[key]] : entryFor(TRIGGERS[key]?.name ?? key), `${c.id}: trigger ${key}`);
    if (kind === 'token') assert.ok(GLOSSARY[key]?.token === key, `${c.id}: token ${key}`);
  }
});

test('docs/94\'s list: tokens (with stats and art), statuses, positions and timing words, the new categories', () => {
  for (const t of data.tokens) {
    const e = GLOSSARY[t.id];
    assert.ok(e && e.token === t.id && t.art, `token ${t.id}`);
  }
  for (const w of ['Spent', 'Active', 'Frozen', 'Exhausted', 'Veiled', 'loses its abilities', 'beside', 'across from', 'in its Location',
    'the Wilds', 'until Dusk', 'for good', 'until the next Dusk', 'Merchant', 'Stoneborn', 'Fey', 'Leviathan', 'Necromancer', 'Swarm']) {
    assert.ok(entryFor(w), w);
  }
});

run('glossary-coverage');
