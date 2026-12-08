// Stage NC3-4's report screenshots (docs/89 section 5): the four new creatures on their full cards at two Levels (and on the
// board at a low and a high Level), the other eight cards and the two tokens, Thralls after a defeat, Cinderwasps spreading
// from a wounded Hive, The Riven Spire on the board, and Hex of Forgetting's Favour choosing from the enemy's hand.
// Screenshots go to tools/screenshots/nc3d-*.png.
//
// Usage: node tools/nc3dshots.mjs   (needs Playwright with Chromium; a dev tool only)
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
const shot = (page, name) => page.screenshot({ path: join(shotDir, `nc3d-${name}.png`) });
// Frames while a beat plays, kept while the test finds what it looks for (a tag's words, an effect's element).
async function frames(page, name, test, max = 4, every = 60) {
  let kept = 0;
  for (let i = 0; i < 5400 / every && kept < max; i++) {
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

// 1. The four creatures, each at two Levels; the other eight cards.
{
  const cards = ['gravebind-necromancer@1', 'gravebind-necromancer@5', 'brinepact-warlock@3', 'brinepact-warlock@5', 'cinderwasp-brood@2', 'cinderwasp-brood@6', 'tor-giant@2', 'tor-giant@6'];
  const page = await open(`sheet=pick&cards=${cards.join(',')}`, 2200, 1300);
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(shotDir, 'nc3d-creatures.png'), fullPage: true });
  await page.close();
}
{
  const cards = ['grave-pact', 'updraft', 'hex-of-forgetting', 'last-rites', 'victors-feast', 'heartwood-seed', 'vipers-kiss', 'the-riven-spire'];
  const page = await open(`sheet=pick&cards=${cards.join(',')}`, 2200, 1300);
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(shotDir, 'nc3d-spells.png'), fullPage: true });
  await page.close();
}

// 2. On the board at a low Level and a high one (The Hollow Hills under the Tor Giant), and the new cards in hand.
for (const name of ['low', 'high', 'hand', 'spire']) {
  const page = await open(`seed=10&scene=nc3d-${name}`);
  await settle(page);
  await page.waitForTimeout(800);
  await shot(page, name);
  await page.close();
}

// 3. A Thrall after a defeat: your Gorran defeats the enemy's Ilyra beside their Deathcaller; a 2/1 Thrall with Undying
// climbs out where she fell.
{
  const page = await open('seed=10&scene=nc3d-thrall-setup&speed=slow');
  await settle(page);
  await page.waitForTimeout(500);
  await shot(page, 'thrall-before');
  console.log('  Thrall:', await play(page, "(a) => a.type === 'attack' && a.from === 3 && a.target?.space === 3"));
  const k = await frames(page, 'thrall', () => !!document.querySelector('.fx.bone-bit') || /THRALL/.test(document.body.innerText), 4, 150);
  console.log(`  Thrall frames kept: ${k}`);
  await settle(page);
  await page.waitForTimeout(400);
  await shot(page, 'thrall-after');
  await page.close();
}

// 4. Cinderwasps spreading from a wounded Hive: your Ilyra wounds the enemy's Hive; one flies to each empty space beside it.
{
  const page = await open('seed=10&scene=nc3d-hive-setup&speed=slow');
  await settle(page);
  await page.waitForTimeout(500);
  await shot(page, 'hive-before');
  console.log('  Hive:', await play(page, "(a) => a.type === 'attack' && a.from === 2 && a.target?.space === 2"));
  const k = await frames(page, 'hive', () => !!document.querySelector('.fx.ember-bit') || /CINDERWASP/.test(document.body.innerText), 4, 150);
  console.log(`  Hive frames kept: ${k}`);
  await settle(page);
  await page.waitForTimeout(400);
  await shot(page, 'hive-after');
  await page.close();
}

// 5. Hex of Forgetting's Favour: you Release Skreel (a Warlock) and choose from their hand, shown only while you choose.
{
  const page = await open('seed=10&scene=nc3d-hex');
  await settle(page);
  await page.waitForTimeout(700);
  await shot(page, 'hex');
  await page.close();
}

await browser.close();
server.close();
if (errors.length) { console.log('Page errors:'); for (const e of errors) console.log(' ', e); process.exitCode = 1; }
else console.log('Saved nc3d-*.png; no page errors');
