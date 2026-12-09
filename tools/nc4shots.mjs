// Stage NC4's report screenshots (docs/92 section 4): the eight new creatures on their full cards at Prime, the Bastion
// Golem's aura on its neighbours, The Silver Market, and Landslide. Screenshots go to tools/screenshots/nc4-*.png.
//
// Usage: node tools/nc4shots.mjs   (needs Playwright with Chromium; a dev tool only)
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
const open = async (q, w = 1920, h = 1080) => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => errors.push(`${q}: ${e.message}`));
  await page.goto(withDev(`${url}?${q}`), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return page;
};
const settle = (page) => page.waitForFunction(() => window.__match && !window.__match.presenting(), null, { timeout: 30000 }).catch(() => {});
const shot = (page, name) => page.screenshot({ path: join(shotDir, `nc4-${name}.png`) });
// Frames while a beat plays, kept while the test finds what it looks for (a tag's words, an effect's element).
async function frames(page, name, test, max = 4, every = 60) {
  let kept = 0;
  for (let i = 0; i < 12000 / every && kept < max; i++) {
    await page.waitForTimeout(every);
    if (await page.evaluate(test)) await shot(page, `${name}-${kept++}`);
  }
  return kept;
}
// Play one legal action through the page's own match (as the checks do), picked by a test on the action.
const play = (page, src) => page.evaluate((f) => {
  const M = window.__match;
  // eslint-disable-next-line no-new-func
  const a = M.legal().find(new Function('a', `return (${f})(a);`));
  if (!a) return `no such play (${f})`;
  M.act(a);
  return JSON.stringify(a);
}, src);

// 1. The eight new creatures, each on its full card at Prime.
{
  const cards = ['copperkettle-merchant@4', 'cinderstone-druid@5', 'saltbrush-smuggler@4', 'runeforge-wizard@5', 'gloamsprite@5', 'vastwing@5', 'thunderhead@5', 'bastion-golem@5'];
  const page = await open(`sheet=pick&cards=${cards.join(',')}`, 2200, 1300);
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(shotDir, 'nc4-creatures.png'), fullPage: true });
  await page.close();
}

// 2. The Golem's aura on its neighbours, and The Silver Market with its holders.
for (const name of ['golem', 'locations']) {
  const page = await open(`seed=10&scene=nc4-${name}`);
  await settle(page);
  await page.waitForTimeout(800);
  await shot(page, name);
  await page.close();
}

// 3. Landslide on the enemy's Stormspire: both sides take its damage at once.
{
  const page = await open('seed=10&scene=nc4-landslide-setup&speed=slow');
  await settle(page);
  await page.waitForTimeout(500);
  console.log('  Landslide:', await play(page, "(a) => a.type === 'event' && a.target?.who !== undefined && a.target.who !== 0"));
  const k = await frames(page, 'landslide', () => [...document.querySelectorAll('.trigger-tag')].some((e) => /LANDSLIDE/.test(e.innerText)), 1, 120);
  console.log(`  Landslide frames kept: ${k}`);
  await page.close();
}

await browser.close();
server.close();
if (errors.length) { console.log('Page errors:'); for (const e of errors) console.log(' ', e); process.exitCode = 1; }
else console.log('Saved nc4-*.png; no page errors');
