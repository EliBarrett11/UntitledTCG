// Stage NC3-1's report screenshots: the four new creatures on their full cards at two Levels, a push in progress
// (Shoulder Charge's Adapt), a Honed card in hand, Ghazra's protection arc (a refused attack on the Warlord), and
// The Drovers' Road on the board. Screenshots go to tools/screenshots/nc3-*.png.
//
// Usage: node tools/nc3shots.mjs   (needs Playwright with Chromium; a dev tool only)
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
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', (e) => errors.push(`${q}: ${e.message}`));
  await page.goto(withDev(`${url}?${q}`), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return page;
};
const settle = (page) => page.waitForFunction(() => window.__match && !window.__match.presenting(), null, { timeout: 30000 }).catch(() => {});

// 1. The four creatures, each at two Levels.
{
  const cards = ['brushfang-huntress@2', 'brushfang-huntress@5', 'moonreed-songweaver@1', 'moonreed-songweaver@5',
    'warbanner-champion@2', 'warbanner-champion@6', 'strangleroot@3', 'strangleroot@7'];
  const page = await open(`sheet=pick&cards=${cards.join(',')}`, 2200, 1300);
  await page.waitForTimeout(800);
  await page.screenshot({ path: join(shotDir, 'nc3-creatures.png'), fullPage: true });
  await page.close();
}

// 2. A push in progress: Shoulder Charge's Adapt pushes the enemy creature across from Bran.
{
  const page = await open('seed=10&scene=nc3-push&pace=1');
  await settle(page);
  const played = await page.evaluate(() => {
    const m = window.__match;
    const list = m.legal().filter((a) => a.uid === 'nc3-charge');
    const a = list.find((x) => /adapt/i.test(JSON.stringify(x))) ?? list[0];
    if (!a) return 'no play';
    m.act(a);
    return JSON.stringify(a);
  });
  console.log('play:', played);
  // Answer its picks (the enemy creature to push, then which side, then your creature for +1 Attack) as offered.
  for (let i = 0; i < 0; i++) {
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => {
      const m = window.__match; const s = m.state();
      const ch = s.choices?.[0];
      const picks = m.legal().filter((a) => a.type === 'pick' && a.key !== 'skip');
      if (picks.length) { m.act(picks[0]); return `pick ${ch?.kind} ${picks[0].key}`; }
      const t = m.legal().filter((a) => a.type !== 'pass' && a.type !== 'endTurn' && JSON.stringify(a).includes('nc3'));
      return `none (${m.legal().length} legal)`;
    });
    console.log(' ', r);
    if (r.startsWith('pick') && r.includes('push')) break;
    if (r.startsWith('none')) break;
  }
  // (Frames through the presentation, kept only while the wolf's move beat shows: its ghost slide and dust.)
  let kept = 0;
  for (let i = 0; i < 60 && kept < 6; i++) {
    await page.waitForTimeout(90);
    const moving = await page.evaluate(() => !!document.querySelector('.moving, .move-dust, .push-shove, [data-beat="moved"]') || /PUSHED/.test(document.body.innerText));
    if (moving) await page.screenshot({ path: join(shotDir, `nc3-push-${kept++}.png`) });
  }
  console.log(`  push frames kept: ${kept}`);
  await settle(page);
  await page.screenshot({ path: join(shotDir, 'nc3-push-after.png') });
  await page.close();
}

// 3. A Honed card in hand.
{
  const page = await open('seed=10&scene=nc3-honed');
  await settle(page);
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(shotDir, 'nc3-honed.png') });
  await page.close();
}

// 4. Ghazra's protection arc: select your Arcane creature, then click the enemy Warlord.
{
  const page = await open('seed=10&scene=nc3-protect');
  await settle(page);
  await page.waitForTimeout(600);
  const box = await page.evaluate(() => {
    const el = [...document.querySelectorAll('[data-act="attacker"]')].find((e) => (e.closest('[data-cell]') ?? e).dataset.cell === 'p1:3' || e.dataset.lane === '3' || e.outerHTML.includes('nc3-arcane'));
    if (!el) return null;
    const b = el.getBoundingClientRect();
    return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  });
  if (box) await page.mouse.click(box.x, box.y); else console.log('no attacker element found');
  await page.waitForTimeout(300);
  const wl = await page.$('[data-region="warlord-p2"], [data-warlord="p2"], [data-target="warlord"]');
  if (wl) await wl.click(); else console.log('no Warlord element found');
  await page.waitForTimeout(250);
  await page.screenshot({ path: join(shotDir, 'nc3-protect.png') });
  console.log('refused:', await page.evaluate(() => document.body.dataset.refused ?? ''));
  await page.close();
}

// 5. The Drovers' Road on the board.
{
  const page = await open('seed=10&scene=nc3-road');
  await settle(page);
  await page.waitForTimeout(800);
  await page.screenshot({ path: join(shotDir, 'nc3-road.png') });
  await page.close();
}

await browser.close();
server.close();
if (errors.length) { console.log('Page errors:'); for (const e of errors) console.log(' ', e); process.exitCode = 1; }
else console.log('Saved nc3-*.png; no page errors');
