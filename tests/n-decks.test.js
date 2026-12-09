// Stage N (section 6): compact deck codes. Version 2 codes: a version byte, the name, each card as its index in a
// stable card list with its copies, a checksum, in URL-safe base64; under 100 characters for a 40-card deck with a
// short name. Stage L's version 1 codes still import. The stable list is pinned here: new cards go on its end.
import { test, run, assert } from './helpers.js';
import { defineCards } from '../src/engine/cards.js';
import { CARDS, FIRST_DECK } from '../src/data/cards.js';
import { idsToList, listToIds, encodeDeck, encodeDeckV1, encodeDeckV2, decodeDeck, CODE_IDS, CODE_VERSION, checksum as checksumOf } from '../src/engine/decks.js';
import { createDeckStore, safeStorage } from '../src/ui/deckstore.js';
import { randomDeck } from '../tools/randomdecks.mjs';
import { makeRng } from '../src/engine/random.js';

defineCards(CARDS);
const FIRST = idsToList(FIRST_DECK);

test('the stable card list: the 192 deck cards in the order they were added (never reordered; new cards go on the end)', () => {
  assert.equal(CODE_VERSION, 3);
  assert.equal(CODE_IDS.length, 192);
  // Stage NC4 (Batch 4), on the end.
  assert.deepEqual(CODE_IDS.slice(168), ['copperkettle-merchant', 'cinderstone-druid', 'saltbrush-smuggler', 'runeforge-wizard', 'gloamsprite', 'vastwing', 'thunderhead', 'bastion-golem', 'steel-answer', 'living-stone', 'runeburst', 'war-chant', 'hexfire', 'a-good-bargain', 'forced-march', 'marching-song', 'landslide', 'scrying-pool', 'merchants-ledger', 'granite-charm', 'duelists-rapier', 'smoke-pellet', 'the-silver-market', 'the-stormspire']);
  // Stage NC3-4 (Batch 3, set 4), on the end.
  assert.deepEqual(CODE_IDS.slice(156, 168), ['gravebind-necromancer', 'brinepact-warlock', 'cinderwasp-brood', 'tor-giant', 'grave-pact', 'updraft', 'hex-of-forgetting', 'last-rites', 'victors-feast', 'heartwood-seed', 'vipers-kiss', 'the-riven-spire']);
  // Stage NC3-3 (Batch 3, set 3), on the end.
  assert.deepEqual(CODE_IDS.slice(144, 156), ['tidemark-seer', 'hillhold-captain', 'rimeshot-ranger', 'ravener', 'shatter', 'muster', 'veterans-counsel', 'light-fingers', 'intercepted-letter', 'cursed-crown', 'grappling-hook', 'the-watchtower']);
  assert.deepEqual(CODE_IDS.slice(0, 29), ['oathsworn-recruit', 'hollowfoot-cutpurse', 'ashen-spire-apprentice', 'deepforge-acolyte', 'thornwood-scout', 'ironhide-brawler', 'gloomfang-wolf',
    'barrow-shade', 'stonehide-basilisk', 'cinderwick-prodigy', 'duskmere-oracle', 'mossback-ancient', 'the-ashen-wyrm', 'firebolt', 'parry', 'night-raid', 'mending-prayer', 'call-to-arms',
    'rumour-of-treasure', 'desperate-gambit', 'healers-salve', 'draught-of-vigour', 'flask-of-wildfire', 'tower-shield', 'runed-blade', 'ironroot-pass', 'emberfall-ruins', 'mistveil-marshes',
    'lady-corwens-commission']);
  assert.deepEqual(CODE_IDS.slice(29, 60), ['lanternhall-minstrel', 'stonewatch-bulwark', 'mirefang-stalker', 'shield-wall', 'glass-veil', 'war-drums', 'the-bounty-board', 'nightglass-blade',
    'hearthmoor-keeper', 'cairn-revenant', 'skyreach-wyvern', 'hunters-snare', 'second-wind', 'venomglass-dagger', 'gallows-hill', 'the-smugglers-run', 'the-siege-of-greywater', 'the-grove-accord',
    'the-ember-crown', 'warhorn-of-the-vanguard', 'cinderfeather-amulet', 'the-sunlit-shrine', 'stormbreak-crags', 'redmaw-shaman', 'cogwright-inventor', 'rime-elemental', 'ironclaw-bear',
    'chain-lightning', 'market-day', 'knives-in-the-dark', 'the-deepmaw']);
  // (Stage B1: New Cards Batch 2, set 1, on the end.)
  assert.deepEqual(CODE_IDS.slice(60, 75), ['gutterknife-cutthroat', 'saltwhisper-tidecaller', 'cairnbound-hexer', 'rimeguard-huscarl', 'hearthbell-chaplain', 'frosthewn-giant', 'cairnlight-shade', 'gloamtide-maw', 'blood-pact', 'wild-growth', 'the-long-winter', 'wraithbone-charm', 'tidebrew-tonic', 'the-rimefields', 'the-barrow-vigil']);
  // Stage B2 (Batch 2, set 2), on the end.
  assert.deepEqual(CODE_IDS.slice(75, 90), ['wavecutter-harpooner', 'cinderfuse-bombardier', 'thornheart-grovewarden', 'gallant-knight', 'hammerchant-warsinger', 'ashbound-pyrebinder', 'cogforged-golem', 'cinderborn-flamewalker', 'the-mere-queen', 'siege-ladders', 'smoke-and-mirrors', 'eruption', 'banner-of-the-crownlands', 'the-glass-dunes', 'the-drowned-fleet']);
  // Stage B3 (Batch 2, sets 3 and 4), on the end.
  // Stage NC3-1 (Batch 3, set 1), on the end.
  // Stage NC3-2 (Batch 3, set 2), on the end.
  assert.deepEqual(CODE_IDS.slice(132, 144), ['bramblewick-druid', 'ashpot-alchemist', 'emberforge-berserker', 'hushwing', 'close-ranks', 'dispel', 'raze', 'call-the-militia', 'stand-fast', 'brewmasters-stout', 'heirloom-blade', 'the-barrow-mounds']);
  assert.deepEqual(CODE_IDS.slice(120, 132), ['brushfang-huntress', 'moonreed-songweaver', 'warbanner-champion', 'strangleroot', 'manoeuvre', 'shoulder-charge', 'bright-omens', 'whispered-slander', 'raise-the-banners', 'drillmasters-whistle', 'fleetfoot-boots', 'the-drovers-road']);
  assert.deepEqual(CODE_IDS.slice(90, 120), ['tealeaf-diviner', 'hoarfrost-mage', 'dustrunner-raider', 'reedsong-cantor', 'lichlamp-mourner', 'deepdelver-sapper', 'rimebound-barrow-knight', 'bramblehog', 'stormcrest-drake', 'foresight', 'frost-lance', 'harvest-festival', 'hoarfrost-wand', 'scroll-of-recall', 'the-hollow-hills',
    'thornpact-hexblade', 'starglass-arcanist', 'hedgewarden-tracker', 'dawnlight-priestess', 'ironhorn-engineer', 'boulderback-hurler', 'fathomless-stalker', 'brassbound-sentinel', 'volley', 'sanctuary', 'spring-tide', 'stampede', 'whetstone', 'the-thundering-plains', 'the-realms-united']);
});

test('version 3 codes round-trip and are short: under 100 characters for a 40-card deck with a short name', () => {
  const code = encodeDeck({ name: 'Thornwood Ambush', cards: FIRST });
  assert.match(code, /^UTCG3\.[A-Za-z0-9_-]+$/);
  assert.ok(code.length < 100, `${code.length} characters`);
  assert.deepEqual(decodeDeck(code), { ok: true, deck: { name: 'Thornwood Ambush', cards: FIRST } });
  // Random legal decks from the whole pool, and their names with any letters.
  const rng = makeRng(99);
  for (let i = 0; i < 40; i += 1) {
    const cards = idsToList(randomDeck(rng));
    const name = ['Deck', 'Wyrm & Wildfire — ✦', 'Maren’s Lantern Song', ''][i % 4];
    const c = encodeDeck({ name, cards });
    assert.ok(c.length < 100, `${c.length} characters`);
    const back = decodeDeck(c);
    assert.ok(back.ok, back.error);
    assert.deepEqual(back.deck, { name: name || 'Imported deck', cards });
  }
  // (An unfinished deck too: 3 copies, a lone card, a long name cut to fit.)
  const odd = idsToList(['firebolt', 'firebolt', 'firebolt', 'the-deepmaw']);
  assert.deepEqual(decodeDeck(encodeDeck({ name: 'x'.repeat(200), cards: odd })).deck.cards, odd);
  assert.equal(decodeDeck(encodeDeck({ name: 'x'.repeat(200), cards: odd })).deck.name.length, 120);
  // (Spaces and line breaks picked up when copying are ignored.)
  assert.ok(decodeDeck(` ${code.slice(0, 30)}\n${code.slice(30)} `).ok);
  // (Any changed letter is refused, the last one too, whose spare bits would otherwise go unread.)
  for (let k = 6; k < code.length; k += 1) {
    const ch = code[k] === 'a' ? 'b' : 'a';
    const bad = decodeDeck(code.slice(0, k) + ch + code.slice(k + 1));
    assert.ok(!bad.ok && /damaged/.test(bad.error), `letter ${k} changed: ${bad.error ?? 'accepted'}`);
  }
});

test('stage N2: the Night Raid Event\'s old id imports as Knives in the Dark, from a code or a saved deck', () => {
  const old = [{ id: 'firebolt', copies: 2 }, { id: 'night-raid-event', copies: 2 }];
  const want = idsToList(['firebolt', 'firebolt', 'knives-in-the-dark', 'knives-in-the-dark']);
  // (A version 1 code names cards by id: written by hand here, as stage N's game wrote them.)
  const v1 = encodeDeckV1({ name: 'Raiders', cards: idsToList(['firebolt', 'firebolt', 'knives-in-the-dark', 'knives-in-the-dark']) }).replace(/knives-in-the-dark/g, 'night-raid-event');
  assert.deepEqual(decodeDeck(v1.slice(0, v1.lastIndexOf('.') + 1) + checksumOf(v1.slice(0, v1.lastIndexOf('.')))), { ok: true, deck: { name: 'Raiders', cards: want } });
  // (A version 2 code names cards by their place in the stable list, which the rename kept.)
  assert.equal(CODE_IDS.indexOf('knives-in-the-dark'), 58);
  const store = new Map([['utcg.decks.v1', JSON.stringify([{ id: 'd1', name: 'Raiders', cards: old, updated: 1 }])]]);
  const decks = createDeckStore({ get: (k) => store.get(k) ?? null, set: (k, v) => store.set(k, v) });
  assert.deepEqual(decks.list().find((d) => d.id === 'd1').cards, want);
});

test('version 1 and 2 codes (stages L and N) still import; damaged, foreign and newer codes are refused, saying why', () => {
  const v1 = encodeDeckV1({ name: 'Old Friend', cards: FIRST });
  assert.deepEqual(decodeDeck(v1), { ok: true, deck: { name: 'Old Friend', cards: FIRST } });
  const v2 = encodeDeckV2({ name: 'Old Friend', cards: FIRST });
  assert.match(v2, /^UTCG2\./);
  assert.deepEqual(decodeDeck(v2), { ok: true, deck: { name: 'Old Friend', cards: FIRST } });
  // (A version 3 code with the new cards, the last on the list, at 1, 2 and 3 copies.)
  const late = idsToList(['the-drovers-road', 'fleetfoot-boots', 'fleetfoot-boots', 'shoulder-charge', 'shoulder-charge', 'shoulder-charge', 'firebolt']);
  assert.deepEqual(decodeDeck(encodeDeck({ name: 'New', cards: late })).deck.cards, late);
  const code = encodeDeck({ name: 'Mine', cards: FIRST });
  const i = code.length - 8;
  const flip = `${code.slice(0, i)}${code[i] === 'A' ? 'B' : 'A'}${code.slice(i + 1)}`;
  assert.match(decodeDeck(flip).error, /damaged/);
  assert.match(decodeDeck('UTCG2.!!').error, /characters a deck code never has/);
  assert.match(decodeDeck('UTCG2.AA').error, /damaged/);
  assert.match(decodeDeck('UTCG3.AA').error, /damaged/);
  assert.match(decodeDeck('UTCG9.AAAA').error, /newer version/);
  assert.match(decodeDeck('hello').error, /isn't a deck code/);
  // A card index past the list (from a newer game): refused, saying so.
  const bytes = [2, 1, 77, 127, 1, 44, 1];   // (stage NC3-1: index 300; with 132 cards, 126 is a real one now)
  let h = 0x811c9dc5; for (const b of bytes) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; }
  const sum = (h ^ (h >>> 16)) & 0xffff;
  const raw = String.fromCharCode(...bytes, sum >> 8, sum & 0xff);
  const future = `UTCG2.${btoa(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
  assert.match(decodeDeck(future).error, /a card this game doesn't have yet/);
  // The deck store imports both kinds.
  const store = createDeckStore(safeStorage({ getItem: () => null, setItem: () => {} }));
  assert.ok(store.importCode(v1).ok);
  assert.ok(store.importCode(code).ok);
  assert.deepEqual(listToIds(store.get(store.importCode(code).id).cards).length, 40);
});

run('n-decks');
