// Stage NC3-2's report screenshots (docs/82 section 5): the four new creatures on their full cards at two Levels, Bryony's
// Saplings (and Militia) on the board, Dispel cancelling a sealed Strat, Close Ranks' shield wall and Raze burning a
// Location, Ketta in the Last Battle, and The Barrow Mounds on the board. Screenshots go to tools/screenshots/nc3b-*.png.
//
// Usage: node tools/nc3bshots.mjs   (needs Playwright with Chromium; a dev tool only)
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
const shot = (page, name) => page.screenshot({ path: join(shotDir, `nc3b-${name}.png`) });
// Frames while a beat plays, kept while the test finds what it looks for (a tag's words, an effect's element).
async function frames(page, name, test, max = 4) {
  let kept = 0;
  for (let i = 0; i < 80 && kept < max; i++) {
    await page.waitForTimeout(70);
    if (await page.evaluate(test)) await shot(page, `${name}-${kept++}`);
  }
  return kept;
}
// Play one legal action of a card (by uid), preferring a mode, through the page's own match (as the checks do).
const play = (page, uid, mode) => page.evaluate(([u, m]) => {
  const M = window.__match;
  const list = M.legal().filter((a) => a.uid === u);
  const a = list.find((x) => !m || x.mode === m) ?? list[0];
  if (!a) return `no play for ${u} (${m})`;
  M.act(a);
  return JSON.stringify(a);
}, [uid, mode]);

// 1. The four creatures, each at two Levels (and the tokens on the board, below).
{
  const cards = ['bramblewick-druid@2', 'bramblewick-druid@5', 'ashpot-alchemist@2', 'ashpot-alchemist@5',
    'emberforge-berserker@3', 'emberforge-berserker@7', 'hushwing@3', 'hushwing@6'];
  const page = await open(`sheet=pick&cards=${cards.join(',')}`, 2200, 1300);
  await page.waitForTimeout(800);
  await page.screenshot({ path: join(shotDir, 'nc3b-creatures.png'), fullPage: true });
  await page.close();
}
// 1b. The other eight cards.
{
  const cards = ['close-ranks', 'dispel', 'raze', 'call-the-militia', 'stand-fast', 'brewmasters-stout', 'heirloom-blade', 'the-barrow-mounds'];
  const page = await open(`sheet=pick&cards=${cards.join(',')}`, 2200, 1300);
  await page.waitForTimeout(800);
  await page.screenshot({ path: join(shotDir, 'nc3b-spells.png'), fullPage: true });
  await page.close();
}

// 2. Bryony's Saplings and two Militia on the board (Grimble's coin-glint on the Market; the Hushwing's mist).
{
  const page = await open('seed=10&scene=nc3b-saplings');
  await settle(page);
  await page.waitForTimeout(900);
  await shot(page, 'saplings');
  await page.close();
}
// 3. Dispel cancelling the enemy's sealed Strat: the React window, then Dispel chosen (key 1), its threads unravelling.
{
  const page = await open('seed=10&scene=nc3b-dispel&timer=off');
  await page.waitForSelector('[data-region="react-moment"][data-kind="strat"]', { timeout: 30000 });
  await page.waitForTimeout(700);
  await shot(page, 'dispel-window');
  await page.keyboard.press('1');
  const kept = await frames(page, 'dispel', () => !!document.querySelector('.fx.dispel-thread') || /DISPELLED/.test(document.body.innerText), 4);
  console.log(`  Dispel frames kept: ${kept}`);
  await settle(page);
  await page.waitForTimeout(400);
  await shot(page, 'dispel-after');
  await page.close();
}

// 4. Close Ranks' Adapt (the shield wall) and Raze on The Barrow Mounds.
{
  const page = await open('seed=10&scene=nc3b-closeranks&pace=1');
  await settle(page);
  await page.waitForTimeout(600);
  await shot(page, 'closeranks-hand');
  console.log('  Close Ranks:', await play(page, 'nc3b-h0', 'adapt'));
  const k1 = await frames(page, 'closeranks', () => !!document.querySelector('.fx.shield-wall') || /SHIELD WALL/.test(document.body.innerText), 3);
  console.log(`  Close Ranks frames kept: ${k1}`);
  await settle(page);
  await page.close();
}
{
  const page = await open('seed=10&scene=nc3b-closeranks&pace=1');
  await settle(page);
  console.log('  Raze:', await play(page, 'nc3b-h1'));
  const k2 = await frames(page, 'raze', () => !!document.querySelector('.loc-ghost, .leaving, [data-leaving]') || /razed/i.test(document.body.innerText), 4);
  console.log(`  Raze frames kept: ${k2}`);
  await settle(page);
  await page.waitForTimeout(400);
  await shot(page, 'raze-after');
  await page.close();
}

// 5. Ketta in the Last Battle, holding the Heirloom Blade, with two Exhausted points (embers; her Attack flared).
{
  const page = await open('seed=10&scene=nc3b-lastbattle');
  await settle(page);
  await page.waitForTimeout(900);
  await shot(page, 'lastbattle');
  await page.close();
}

// 6. The Barrow Mounds on the board, a dispelled Hushwing (its lost keywords greyed) across it.
{
  const page = await open('seed=10&scene=nc3b-barrow');
  await settle(page);
  await page.waitForTimeout(900);
  await shot(page, 'barrow');
  await page.close();
}

await browser.close();
server.close();
if (errors.length) { console.log('Page errors:'); for (const e of errors) console.log(' ', e); process.exitCode = 1; }
else console.log('Saved nc3b-*.png; no page errors');
