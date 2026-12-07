// Stage PT1, part 2 (docs/76): the attack kind and guard icons and their tips. (Stage CL1, docs/83: the icons left the
// cards, the tabs' shapes and materials show the kinds; the image files and tips stay. tests/cl1.test.js checks the tabs.)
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

test('no creature card shows the icons any more, in any view (stage CL1)', () => {
  for (const c of allInstances()) {
    if (c.cardType !== 'Character' && c.cardType !== 'Monster') continue;
    for (const size of ['full', 'mini', 'token']) assert.ok(!renderCard(c, { size, live: size === 'token' }).includes('data-kind-icon'), `${c.name} ${size}`);
    if ((c.width ?? 1) > 1) assert.ok(!renderWideToken(c, 320, 200, { live: true }).includes('data-kind-icon'), `${c.name} wide`);
  }
});

run('pt1-icons');
