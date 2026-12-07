// Stage CL1's report screenshots (docs/83): the five cards of the preview's full-cards.png, a creature holding an Item
// with the Item card shown on hover, a Monster's Level well beside a Character's, the board with tokens and a wide
// Monster, and a tight hand. Screenshots go to tools/screenshots/cl1-*.png.
//
// Usage: node tools/cl1shots.mjs [only]   (needs Playwright with Chromium; a dev tool only)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { staticServer, withDev } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shotDir = join(root, 'tools', 'screenshots');
const only = process.argv[2];
const server = staticServer(root);
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
const errors = [];
const open = async (q, w = 1920, h = 1080) => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => errors.push(`${q}: ${e.message}`));
  await page.goto(withDev(`${url}?${q}`), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return page;
};
const settle = (page) => page.waitForFunction(() => window.__match && !window.__match.presenting(), null, { timeout: 60000 }).catch(() => {});
const shot = (page, name, opts = {}) => page.screenshot({ path: join(shotDir, `cl1-${name}.png`), timeout: 120000, ...opts });
const want = (k) => !only || only === k;

// 1. The five cards of the preview's full-cards.png.
if (want('cards')) {
  const cards = ['stonewatch-bulwark@6', 'saltwhisper-tidecaller@5', 'thornwood-scout@4', 'the-mere-queen@8', 'mossback-ancient@6'];
  const page = await open(`sheet=pick&cards=${cards.join(',')}`, 2200, 800);
  await page.waitForTimeout(800);
  await shot(page, 'cards', { fullPage: true });
  await page.close();
}
// 2–4. Board scenes (dev scenes in app.js): sockets and the Item card on hover; Level wells; tokens and a wide Monster.
for (const [name, scene, w, h] of [['board', 'cl1-board', 1920, 1080], ['board-1280', 'cl1-board', 1280, 720]]) {
  if (!want(name) && !want('board')) continue;
  const page = await open(`seed=10&scene=${scene}`, w, h);
  await settle(page);
  await page.waitForTimeout(900);
  await shot(page, name);
  if (name === 'board') {
    const sock = page.locator('.slot-card .cv-socket').first();
    await sock.hover();
    await page.waitForTimeout(500);
    await shot(page, 'socket-hover');
    const mon = page.locator('.slot-card.wide').first();
    if (await mon.count()) { await mon.hover({ position: { x: 20, y: 60 } }); await page.waitForTimeout(400); await shot(page, 'monster-hover'); }
  }
  await page.close();
}
// 5. A tight hand (the h-hand layout scene's 10 cards).
if (want('hand')) {
  const page = await open('seed=10&scene=mid&pace=100000&hand=10', 1366, 768);
  await settle(page);
  await page.waitForTimeout(900);
  await shot(page, 'hand');
  await page.close();
}

await browser.close();
server.close();
if (errors.length) { console.log('Page errors:'); for (const e of errors) console.log(' ', e); process.exitCode = 1; }
else console.log('Saved cl1-*.png; no page errors');
