// Stage PT1, part 2 (docs/76): the attack kind and guard icons on every creature, in every view.
import { test, run, assert } from './helpers.js';
import { defineCards } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { existsSync } from 'node:fs';

defineCards(CARDS);
const { renderCard, renderWideToken, KIND_TIPS } = await import('../src/ui/cards.js');
const { allInstances } = await import('../src/ui/sheet.js');

test('the four icons exist and each has a one-line tooltip', () => {
  for (const k of ['Martial', 'Arcane', 'Shield', 'Ward']) {
    assert.ok(existsSync(`assets/icons/${k.toLowerCase()}.png`), k);
    assert.ok(KIND_TIPS[k] && !KIND_TIPS[k].includes('\n'), k);
  }
  assert.equal(KIND_TIPS.Shield, 'Shield: guards against Martial attacks');
});

test('every creature shows its attack kind, and its guard if it has one, at Full, Mini and Token size (Monsters and Legendaries on the board too)', () => {
  for (const c of allInstances()) {
    if (c.cardType !== 'Character' && c.cardType !== 'Monster') continue;
    for (const size of ['full', 'mini', 'token']) {
      const html = renderCard(c, { size, live: size === 'token' });
      assert.ok(html.includes(`data-kind-icon="${c.attackKind ?? 'Martial'}"`), `${c.name} ${size}: attack kind`);
      if (c.guard) assert.ok(html.includes(`data-kind-icon="${c.guard}"`), `${c.name} ${size}: ${c.guard}`);
      else assert.ok(!/data-kind-icon="(Shield|Ward)"/.test(html), `${c.name} ${size}: no guard`);
    }
    // (A Monster or Legendary on the board is drawn wide, across its lanes.)
    if ((c.width ?? 1) > 1) {
      const html = renderWideToken(c, 320, 200, { live: true });
      assert.ok(html.includes(`data-kind-icon="${c.attackKind ?? 'Martial'}"`), `${c.name} wide`);
      if (c.guard) assert.ok(html.includes(`data-kind-icon="${c.guard}"`), `${c.name} wide: ${c.guard}`);
    }
  }
});

run('pt1-icons');
