// Stage NC3-3's report screenshots (docs/86 section 5): the four new creatures on their full cards at two Levels, the other
// eight cards, the Cursed Crown in an enemy socket with The Watchtower on the board (and the enemy's hand seen through the
// Intercepted Letter), the Grappling Hook's pull, and Shatter's Strat across a Location. Screenshots go to
// tools/screenshots/nc3c-*.png.
//
// Usage: node tools/nc3cshots.mjs   (needs Playwright with Chromium; a dev tool only)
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
const shot = (page, name) => page.screenshot({ path: join(shotDir, `nc3c-${name}.png`) });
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

// 1. The four creatures, each at two Levels.
{
  const cards = ['tidemark-seer@3', 'tidemark-seer@5', 'hillhold-captain@1', 'hillhold-captain@5', 'rimeshot-ranger@3', 'rimeshot-ranger@6', 'ravener@4', 'ravener@6'];
  const page = await open(`sheet=pick&cards=${cards.join(',')}`, 2200, 1300);
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(shotDir, 'nc3c-creatures.png'), fullPage: true });
  await page.close();
}
// 1b. The other eight cards.
{
  const cards = ['shatter', 'muster', 'veterans-counsel', 'light-fingers', 'intercepted-letter', 'cursed-crown', 'grappling-hook', 'the-watchtower'];
  const page = await open(`sheet=pick&cards=${cards.join(',')}`, 2200, 1300);
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(shotDir, 'nc3c-spells.png'), fullPage: true });
  await page.close();
}

// 2. The board: The Watchtower, the Cursed Crown in an enemy socket, Ysra, Tamber, Thalen (with the Hook) and a Ravener
// Matriarch; the enemy's hand face up after the Intercepted Letter.
{
  const page = await open('seed=10&scene=nc3c-board');
  await settle(page);
  await page.waitForTimeout(900);
  await shot(page, 'board');
  await page.close();
}

// 3. The Grappling Hook's pull: Thalen attacks Gorran in lane 6; the hook flies, the rope draws it across to lane 3.
{
  const page = await open('seed=10&scene=nc3c-hook&speed=slow');
  await settle(page);
  await page.waitForTimeout(500);
  await shot(page, 'hook-before');
  console.log('  Hook:', await play(page, "(a) => a.type === 'attack' && a.from === 2 && a.target?.space === 5"));
  const k = await frames(page, 'hook', () => !!document.querySelector('.fx.hook-head, .fx.hook-rope') || /is pulled/.test(document.body.innerText), 4, 150);
  console.log(`  Hook frames kept: ${k}`);
  await settle(page);
  await page.waitForTimeout(400);
  await shot(page, 'hook-after');
  await page.close();
}

// 4. Shatter's Strat: sealed on the Frozen enemies in The Hollow Hills; it resolves at the start of your next turn,
// cracking each and bursting them into shards, then 2 damage to the rest there.
{
  const page = await open('seed=10&scene=nc3c-shatter&pace=1');
  await settle(page);
  await page.waitForTimeout(500);
  await shot(page, 'shatter-before');
  console.log('  Shatter:', await play(page, "(a) => a.type === 'action' && a.mode === 'strat' && a.target?.space >= 2 && a.target?.space <= 5"));
  const k = await frames(page, 'shatter', () => !!document.querySelector('.fx.ice-bit') || /SHATTERED/.test(document.body.innerText), 5);
  console.log(`  Shatter frames kept: ${k}`);
  await settle(page);
  await page.waitForTimeout(400);
  await shot(page, 'shatter-after');
  await page.close();
}

// 5. The new cards in hand.
{
  const page = await open('seed=10&scene=nc3c-hand');
  await settle(page);
  await page.waitForTimeout(700);
  await shot(page, 'hand');
  await page.close();
}

await browser.close();
server.close();
if (errors.length) { console.log('Page errors:'); for (const e of errors) console.log(' ', e); process.exitCode = 1; }
else console.log('Saved nc3c-*.png; no page errors');
