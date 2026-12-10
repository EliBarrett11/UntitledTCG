// Stage RC1's report screenshots and its real-input run (docs/94 part 4): the glossary panel over a hand card, on a
// hand card's Full preview, over a board token's chips, and a token's entry; then real mouse hovers and touch taps.
// Screenshots go to tools/screenshots/rc1-*.png.
//
// Usage: node tools/rc1shots.mjs   (needs Playwright with Chromium; a dev tool only)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { staticServer, withDev } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shotDir = join(root, 'tools', 'screenshots');
const server = staticServer(root);
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
const errors = [];
const results = [];
const check = (name, ok, detail = '') => { results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` (${detail})` : ''}`); };
const open = async (q, { w = 1366, h = 768, touch = false } = {}) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: touch });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${q}: ${e.message}`));
  await page.goto(withDev(`${url}?${q}`), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return page;
};
const shot = (page, name) => page.screenshot({ path: join(shotDir, `rc1-${name}.png`) });
const center = (page, sel, i = 0) => page.evaluate(([s, n]) => {
  const el = document.querySelectorAll(s)[n];
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}, [sel, i]);
const panel = (page) => page.evaluate(() => {
  const p = document.querySelector('.gl-panel');
  return p ? { key: p.dataset.glPanel, text: p.textContent.replace(/\s+/g, ' ').trim() } : null;
});
// Moves the real mouse there in small steps, as a hand would.
async function moveTo(page, pt) { await page.mouse.move(pt.x, pt.y, { steps: 8 }); }

// 1. A term on a hand card.
{
  const page = await open('seed=10&scene=mid&pace=100000');
  const i = await page.evaluate(() => [...document.querySelectorAll('.hand-card')].findIndex((el) => el.querySelector('.gl-t')));
  await moveTo(page, await center(page, '.hand-card', i));
  await page.waitForTimeout(300);
  const term = await page.evaluate((n) => { const t = document.querySelectorAll('.hand-card')[n].querySelector('.gl-t'); const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, key: t.dataset.gl }; }, i);
  await moveTo(page, term);
  await page.waitForTimeout(150);
  check('hand: no panel before the delay', !(await panel(page)));
  await page.waitForTimeout(400);
  const p = await panel(page);
  check('hand: hovering a term shows its entry', p?.key === term.key, p?.text.slice(0, 60));
  await shot(page, 'gl-hand');
  // 2. On up to the Full preview, onto one of its terms.
  const pv = await page.evaluate(() => { const t = document.querySelector('#preview .gl-t'); if (!t) return null; const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, key: t.dataset.gl }; });
  await moveTo(page, pv);
  await page.waitForTimeout(550);
  const p2 = await panel(page);
  check('full card: the preview stays and its term shows its entry', !!(await page.$('#preview:not([hidden])')) && p2?.key === pv.key, p2?.key);
  await shot(page, 'gl-full');
  await page.mouse.move(5, 5, { steps: 4 });
  await page.waitForTimeout(200);
  check('leaving closes the panel and the preview', !(await panel(page)) && !(await page.$('#preview:not([hidden])')));
  await page.context().close();
}
// 3. A board creature's chips, and 4. a token's entry.
{
  const page = await open('seed=10&scene=nc3b-saplings&pace=100000');
  await moveTo(page, await center(page, '.slot-card[data-uid="tok-c"]'));
  await page.waitForTimeout(300);
  const chips = await page.evaluate(() => [...document.querySelectorAll('.slot-card[data-uid="tok-c"] .gl-chip')].map((c) => c.textContent));
  check('board: hovering a creature shows its chips', chips.length >= 2, chips.join(', '));
  await moveTo(page, await center(page, '.slot-card[data-uid="tok-c"] .gl-chip', 1));
  await page.waitForTimeout(500);
  const p = await panel(page);
  check('board: hovering a chip shows its entry, the preview still up', !!p && !!(await page.$('#preview:not([hidden])')), p?.key);
  await shot(page, 'gl-token');
  await page.mouse.move(5, 5, { steps: 4 });
  await page.waitForTimeout(200);
  await moveTo(page, await center(page, '.slot-card[data-uid="tok-a"]'));
  await page.waitForTimeout(300);
  await moveTo(page, await center(page, '.slot-card[data-uid="tok-a"] .gl-chip[data-gl="sapling"]'));
  await page.waitForTimeout(500);
  const t = await panel(page);
  check('a token\'s entry: its stats and art', t?.key === 'sapling' && !!(await page.$('.gl-panel .gl-token .gl-art')), t?.text.slice(0, 70));
  await shot(page, 'gl-token-entry');
  await page.context().close();
}
// 5. Touch: a tap shows the entry at once and does nothing else; a tap elsewhere closes it.
{
  const page = await open('seed=10&scene=mid&pace=100000', { touch: true });
  const term = await page.evaluate(() => { const t = [...document.querySelectorAll('.hand-card .gl-t')].find((x) => x.getBoundingClientRect().height >= 6.5); if (!t) return null; const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, key: t.dataset.gl }; });
  await page.touchscreen.tap(term.x, term.y);
  await page.waitForTimeout(250);
  const p = await panel(page);
  check('touch: a tap on a term in hand shows its entry', p?.key === term.key, p?.text.slice(-40));
  check('touch: the tap picked nothing up', !(await page.$('.menu, .hand-card.sel, .hand-card.selected')));
  await page.waitForTimeout(600);
  check('touch: the entry stays until a tap elsewhere', !!(await panel(page)));
  await shot(page, 'gl-touch');
  await page.touchscreen.tap(683, 330);
  await page.waitForTimeout(250);
  check('touch: a tap elsewhere closes it', !(await panel(page)));
  // A term on a board card.
  const b = await page.evaluate(() => { const t = [...document.querySelectorAll('.slot-card .gl-t')].find((x) => x.getBoundingClientRect().height >= 6.5); if (!t) return null; const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, key: t.dataset.gl }; });
  if (b) {
    await page.touchscreen.tap(b.x, b.y);
    await page.waitForTimeout(250);
    const q = await panel(page);
    check('touch: a tap on a term on the board shows its entry', q?.key === b.key, q?.key);
  } else check('touch: a term on the board big enough to tap', false, 'none at this size');
  await page.context().close();
}

console.log(results.join('\n'));
if (errors.length) console.log(`page errors:\n${errors.join('\n')}`);
await browser.close();
server.close();
process.exit(results.some((r) => r.startsWith('FAIL')) || errors.length ? 1 : 0);
