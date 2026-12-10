// Stage RC1 (docs/94 part 4): the glossary in card text and on the board. Terms are marked only in text (never inside
// a tag, never the everyday words), a board creature's chips name its keywords and statuses, and a token's entry
// carries its stats and art.
import { test, run, assert } from './helpers.js';
import { markTerms, boardChips, glossaryTipHtml, termStyle } from '../src/ui/glossary-ui.js';
import { GLOSSARY } from '../src/engine/glossary.js';

test('markTerms marks keywords, triggers, tokens, positions and timing words, and leaves tags and everyday words alone', () => {
  const out = markTerms('<b>On Summon</b> · Create a 1/1 Sapling beside it. +1 Attack until Dusk. <span title="Venom">x</span>');
  assert.match(out, /<b><span class="gl-t" data-gl="onSummon">On Summon<\/span><\/b>/);
  assert.match(out, /data-gl="sapling">Sapling</);
  assert.match(out, /data-gl="beside">beside</);
  assert.match(out, /data-gl="untilDusk">until Dusk</);
  assert.match(out, /<span title="Venom">x<\/span>/, 'an attribute is never marked');
  assert.doesNotMatch(out, /data-gl="attack"/, 'Attack is everywhere: not marked');
  assert.equal(markTerms('Draw 1 card.'), 'Draw 1 card.');
  // The longest name wins: "until the next Dusk" is one term, not "Dusk".
  assert.match(markTerms('It has Shield until the next Dusk.'), /data-gl="untilNextDusk">until the next Dusk</);
});

test('every marked key is a glossary entry', () => {
  const sample = markTerms("Venom. Chill. Frozen. Spent. Active. Veiled. Thralls. Cinderwasp. a Merchant, a Stoneborn, Fey, Leviathan, Swarm, Necromancer, Orc, Fighter. across from it. in its Location. for good. can't move.");
  const keys = [...sample.matchAll(/data-gl="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(keys.length >= 20, `${keys.length} marked`);
  for (const k of keys) assert.ok(GLOSSARY[k], k);
});

test('a board creature\'s chips: the token, its status, its guard and keywords (lost Undying and Spent shown as they are)', () => {
  const chips = boardChips({ id: 'cinderwasp', name: 'Cinderwasp', token: true, spent: true, frozen: true, guard: 'Shield', keywords: { venom: true, armour: 1 }, tempKw: { riposte: 2 } });
  assert.deepEqual(chips.map((c) => c.key), ['cinderwasp', 'spent', 'frozen', 'shield', 'venom', 'armour', 'riposte']);
  assert.deepEqual(chips.map((c) => c.label), ['Cinderwasp', 'Spent', 'Frozen', 'Shield', 'Venom', 'Armour 1', 'Riposte 2 until Dusk']);
  assert.deepEqual(boardChips({ id: 'x', keywords: { undying: true }, undyingUsed: true }).map((c) => c.key), ['active']);
  assert.deepEqual(boardChips({ id: 'x', silenced: { kwWas: {} } }).map((c) => c.key), ['active', 'losesAbilities']);
});

test('the panel: the term, its kind, its rulebook section; a token\'s stats and art', () => {
  const t = glossaryTipHtml('sapling');
  assert.match(t, /SAPLING/);
  assert.match(t, /<b>1\/1<\/b> · Slow · Martial/);
  assert.match(t, /assets\/cards\/sapling\.jpg/);
  assert.match(t, /Rulebook 7\.4/);
  assert.equal(termStyle('sapling').kind, 'token');
  assert.equal(termStyle('beside').kind, 'position');
  assert.equal(termStyle('spent').kind, 'status');
  assert.equal(termStyle('merchant').kind, 'trait');
  assert.match(glossaryTipHtml('venom', { touch: true }), /tap elsewhere to close/);
  assert.equal(glossaryTipHtml('nope'), '');
});

run('rc1-glossary-ui');
