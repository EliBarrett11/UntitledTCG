// Stage CL1 (docs/83): the creature card update: the stat tabs' shapes and materials by kind, bigger numbers, a
// clearer Speed, the held-Item socket and the Monster's Level well, in every view of every creature.
import { test, run, assert } from './helpers.js';
import { defineCards } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { existsSync } from 'node:fs';

defineCards(CARDS);
const { renderCard, renderWideToken, KIND_TIPS, primeWell } = await import('../src/ui/cards.js');
const { allInstances } = await import('../src/ui/sheet.js');
const all = allInstances();
const creatures = all.filter((c) => c.cardType === 'Character' || c.cardType === 'Monster');
const guardOf = (c) => (c.guard === 'Shield' || c.guard === 'Ward' ? c.guard : 'none');
const tab = (html, cls) => html.match(new RegExp(`<div class="tab ${cls} cv-num[^>]*>`))?.[0] ?? '';
const titleOf = (el) => (el.match(/title="([^"]*)"/)?.[1] ?? '').replace(/&#39;/g, "'");

test('each tab names its kind above its number, and the Health tab carries its guard', () => {
  for (const c of creatures) {
    for (const size of ['full', 'mini', 'token']) {
      const html = renderCard(c, { size, live: size === 'token' });
      const a = tab(html, 'tab-a'); const h = tab(html, 'tab-h');
      assert.ok(titleOf(a).startsWith(KIND_TIPS[c.attackKind === 'Arcane' ? 'Arcane' : 'Martial']), `${c.name} ${size} attack tip`);
      assert.ok(h.includes(`data-guard="${guardOf(c)}"`), `${c.name} ${size} guard`);
      assert.ok(titleOf(h).startsWith(guardOf(c) === 'none' ? 'No guard' : KIND_TIPS[guardOf(c)]), `${c.name} ${size} guard tip`);
    }
  }
});

test('the corner tabs mirror: Shield is Martial\'s cut corner flipped, the Ward bulges outward like Arcane', () => {
  const pick = (atk, g) => creatures.find((c) => (c.attackKind === 'Arcane') === (atk === 'Arcane') && guardOf(c) === g);
  const ward = renderCard(pick('Arcane', 'Ward'), { size: 'full' });
  assert.ok(/A26,26 0 0 1 /.test(ward) && /A26,26 0 0 0 /.test(ward), 'Arcane sweeps one way, the Ward the other');
  const shield = renderCard(pick('Martial', 'Shield'), { size: 'full' });
  assert.ok(!/L\d+(\.\d+)?,\d+(\.\d+)? L\d+(\.\d+)?,\d+(\.\d+)? L/.test(shield.match(/<svg class="cv-frame[\s\S]*?<\/svg>/)[0].split('tr')[0] ?? ''), 'no stepped notch');
  for (const [c, l, r] of [[ward, 'Arcane', 'Ward'], [shield, 'Martial', 'Shield']]) {
    assert.ok(c.includes('fill="url(#tl'), `${l} fill`); assert.ok(c.includes('fill="url(#tr'), `${r} fill`);
  }
  // Each kind's edge colour.
  assert.ok(ward.includes('#e1b8ff') && ward.includes('#bfe8ff'));
  assert.ok(shield.includes('#d2a45a'));
  assert.ok(renderCard(pick('Martial', 'none'), { size: 'full' }).includes('#b8664a'));
});

test('bigger numbers: 33 px on the full card, 40 px on tokens, with the step-down for two digits', () => {
  const one = creatures.find((c) => String(c.attack).length === 1);
  assert.ok(tab(renderCard(one, { size: 'full' }), 'tab-a').includes('font-size:33px'));
  assert.ok(tab(renderCard(one, { size: 'token' }), 'tab-a').includes('font-size:40px'));
  const two = creatures.find((c) => String(c.attack).length > 1);
  if (two) assert.ok(tab(renderCard(two, { size: 'full' }), 'tab-a').includes(`font-size:${Math.round(33 * 0.84)}px`));
});

test('the Speed: larger chevrons (stroke 3.2), its word on cards, chevrons only on tokens', () => {
  const c = creatures[0];
  const full = renderCard(c, { size: 'full' }); const tok = renderCard(c, { size: 'token' });
  assert.ok(/class="cv-speed"[\s\S]*?stroke-width="3.2"/.test(full));
  assert.ok(full.includes(`>${c.speed.toUpperCase()}</span>`));
  assert.ok(!tok.includes(`>${c.speed.toUpperCase()}</span>`));
});

test('a held Item is a socket with its own art, on cards, tokens and wide tokens; the text label is gone', () => {
  const item = all.find((x) => x.cardType === 'Item' && x.kind === 'Held');
  assert.ok(existsSync(`assets/cards-v3/${item.id}.jpg`), 'the art exists');
  const c = { ...creatures.find((x) => (x.width ?? 1) === 1), held: item };
  for (const size of ['full', 'token']) {
    const html = renderCard(c, { size, live: true });
    assert.ok(html.includes('class="cv-socket') && html.includes(`assets/cards-v3/${item.id}.jpg`) && html.includes('data-hover="held"'), size);
    assert.ok(!html.includes('cv-held'), `${size}: no label`);
  }
  const mon = { ...creatures.find((x) => (x.width ?? 1) > 1), held: item };
  const wide = renderWideToken(mon, 320, 200, { live: true });
  assert.ok(wide.includes('cv-socket wide-socket') && !wide.includes('wide-held'));
  // Every Held Item has its art.
  for (const x of all.filter((y) => y.cardType === 'Item' && y.kind === 'Held')) assert.ok(existsSync(`assets/cards-v3/${x.id}.jpg`), x.id);
});

test('a Monster\'s wide token shows the Level well (LVL, gold at Prime); a Legendary or Campaign Creature keeps its star', () => {
  let n = 0;
  for (const c of creatures.filter((x) => (x.width ?? 1) > 1)) {
    const html = renderWideToken(c, 320, 200, { live: true });
    const coin = html.match(/<div class="wide-coin[^"]*"/)?.[0] ?? '';
    assert.ok(coin && html.includes('<span class="cv-lv">LVL</span>'), `${c.name}: the well`);
    assert.ok(!html.includes('wide-lvl'), `${c.name}: no old badge`);
    const lc = !!(c.legendary || c.campaignCreature);
    assert.equal(coin.includes(' legend'), lc, `${c.name}: legend`);
    assert.equal(coin.includes(' prime'), !lc && !!primeWell(c), `${c.name}: prime`);
    if (lc || primeWell(c)) assert.ok(/wide-coin[\s\S]*?<svg viewBox="0 0 24 24"/.test(html), `${c.name}: star`);
    for (const k of ['wide-atk k-', 'wide-hp k-', 'class="wide-tab"']) assert.ok(html.includes(k), `${c.name}: ${k}`);
    n += 1;
  }
  assert.ok(n > 10);
});

run('cl1');
