// Stage B1: real-input checks of set 1's new plays, at 1920×1080, 1366×768 and 1280×720. Every step is a real mouse
// move or click on the scaled page; the match state is only read (window.__match.state(), a dev aid) to confirm what
// the clicks did:
//   1. Hester played "Exerted": the hand menu offers "Summon" and "Summon, Exerted" (with the Exert rune); Exerted
//      pays 1 with Exert and her On Summon deals 2 to the enemy clicked; played plainly, no Exert and no damage.
//   2. Veiled: a Veiled enemy can't be clicked as a target; your Veiled Snikkit attacks and its veil falls away.
//   3. The Cairnlight Shade's On Attack: after its target, a second click picks another enemy in that Location.
// Screenshots go to tools/screenshots/b1-ri-*.png. Usage: node tools/b1realinput.mjs (ONE=1: 1920×1080 only)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
import { staticServer, withDev } from './serve.mjs';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('Playwright is not available.'); process.exit(2); }
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shots = join(root, 'tools', 'screenshots');
await mkdir(shots, { recursive: true });
const SIZES = process.env.ONE ? [[1920, 1080]] : [[1920, 1080], [1366, 768], [1280, 720]];

const server = staticServer(root);
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
let fails = 0;
const check = (ok, what) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`); if (!ok) fails += 1; };

for (const [w, h] of SIZES) {
  const tag = `${w}x${h}`;
  const open = async (q) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    page.on('pageerror', (e) => { console.log(`  page error: ${e.message}`); fails += 1; });
    await page.goto(withDev(`${url}${q}`), { waitUntil: 'networkidle' });
    await page.waitForSelector('.slot-card', { timeout: 120000 });
    await page.waitForFunction(() => !window.__match.presenting(), null, { timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(500);
    return page;
  };
  const centre = async (p, sel, i = 0) => { const b = await p.locator(sel).nth(i).boundingBox(); return b ? { x: b.x + b.width / 2, y: b.y + Math.min(b.height / 2, 60) } : null; };
  const click = async (p, sel, i = 0) => { const c = await centre(p, sel, i); if (!c) return false; await p.mouse.move(c.x, c.y, { steps: 3 }); await p.mouse.click(c.x, c.y); await p.waitForTimeout(350); return true; };
  const settle = (p) => p.waitForFunction(() => !window.__match.presenting() && document.body.dataset.presenting !== '1', null, { timeout: 60000 }).catch(() => {});
  const st = (p) => p.evaluate(() => { const s = window.__match.state(); return { p1: s.players.p1, p2: s.players.p2 }; });
  const handIndex = (p, name) => p.evaluate((n) => [...document.querySelectorAll('.hand-card')].findIndex((e) => e.textContent.includes(n)), name);

  // --- 1. Hester, "Exerted" -----------------------------------------------------------------------------------------
  for (const exerted of [true, false]) {
    const p = await open('?seed=4&scene=b1-hester&pace=300');
    const before = await st(p);
    const i = await handIndex(p, 'Hester');
    await click(p, '.hand-card', i);
    // (Each item's label is its own text, before its line of detail.)
    const items = await p.evaluate(() => [...document.querySelectorAll('.menu .menu-item:not(.cancel)')].map((e) => ({ text: [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim(), exert: e.classList.contains('exerted'), rune: !!e.querySelector('.mi-exert svg') })));
    check(items.some((x) => x.exert && x.rune && x.text === 'Summon, Exerted') && items.some((x) => !x.exert && x.text === 'Summon'), `${tag} the hand menu offers "Summon" and "Summon, Exerted" with the Exert rune (${items.map((x) => x.text).join(' | ')})`);
    if (exerted) await p.screenshot({ path: join(shots, `b1-ri-exerted-menu-${tag}.png`) });
    await click(p, exerted ? '.menu-item.exerted' : '.menu-item:not(.exerted):not(.cancel)');
    await click(p, '[data-cell="p1:6"]');
    if (exerted) {
      const picks = await p.evaluate(() => [...document.querySelectorAll('.cell[data-pick], .cell [data-pick]')].length);
      check(picks > 0, `${tag} Exerted: her On Summon asks for an enemy creature (${picks} to choose from)`);
      await click(p, '[data-cell="p2:2"]');
      await p.waitForFunction(() => [...document.querySelectorAll('body *')].some((e) => e.childElementCount === 0 && e.textContent.trim() === 'EXERTED'), null, { timeout: 30000, polling: 30 }).catch(() => {});
      await p.waitForTimeout(150);
      await p.screenshot({ path: join(shots, `b1-ri-exerted-cue-${tag}.png`) });
    }
    await settle(p);
    const after = await st(p);
    const hester = after.p1.row[6];
    if (exerted) {
      check(!!hester && hester.exertedPlay === true, `${tag} Hester is on the board, played Exerted`);
      check(after.p1.exhaust.length === before.p1.exhaust.length + 1, `${tag} Exerted paid 1 with Exert (Exhaust ${before.p1.exhaust.length} → ${after.p1.exhaust.length})`);
      check((after.p2.row[2]?.currentHealth ?? 0) === before.p2.row[2].currentHealth - 2, `${tag} her On Summon dealt 2 to the Gloamtide Maw (${before.p2.row[2].currentHealth} → ${after.p2.row[2]?.currentHealth})`);
      await p.screenshot({ path: join(shots, `b1-ri-exerted-done-${tag}.png`) });
    } else {
      check(!!hester && !hester.exertedPlay && after.p1.exhaust.length === before.p1.exhaust.length, `${tag} played plainly: no Exert spent, not Exerted`);
      check(after.p2.row[2]?.currentHealth === before.p2.row[2].currentHealth, `${tag} played plainly: her "Exerted:" line does nothing`);
    }
    await p.close();
  }

  // --- 2. Veiled ----------------------------------------------------------------------------------------------------
  {
    const p = await open('?seed=4&scene=b1-veiled&pace=300');
    check(await p.locator('[data-cell="p1:0"] .mk-veil').count() === 1, `${tag} Snikkit shows the shadow veil`);
    await p.screenshot({ path: join(shots, `b1-ri-veiled-before-${tag}.png`) });
    await click(p, '[data-cell="p1:0"]');
    const wispPick = await p.evaluate(() => document.querySelector('[data-cell="p2:0"]')?.hasAttribute('data-pick'));
    const mawPick = await p.evaluate(() => document.querySelector('[data-cell="p2:2"]')?.hasAttribute('data-pick'));
    check(!wispPick && mawPick, `${tag} the Veiled Wisp can't be chosen as a target; the Maw can`);
    await click(p, '[data-cell="p2:0"]');
    const still = await st(p);
    check(!still.p1.row[0].unveiled && still.p2.row[0].currentHealth === still.p2.row[0].health, `${tag} clicking the Veiled Wisp does nothing`);
    await p.keyboard.press('Escape');
    await click(p, '[data-cell="p1:0"]');
    await click(p, '[data-cell="p2:2"]');
    await settle(p);
    const after = await st(p);
    check(after.p1.row[0]?.unveiled === true, `${tag} Snikkit attacked: no longer Veiled`);
    check(await p.locator('[data-cell="p1:0"] .mk-veil').count() === 0, `${tag} its veil has fallen away on the board`);
    await p.screenshot({ path: join(shots, `b1-ri-veiled-after-${tag}.png`) });
    await p.close();
  }

  // --- 3. The Cairnlight Shade's On Attack ---------------------------------------------------------------------------
  {
    const p = await open('?seed=4&scene=b1-shade&pace=300');
    const before = await st(p);
    await click(p, '[data-cell="p1:6"]');
    await click(p, '[data-cell="p2:4"]');   // Tobin, in Stormbreak Crags (his Ward guards the others there)
    const prompt = await p.evaluate(() => document.querySelector('.prompt')?.textContent ?? '');
    check(/another enemy creature in its target's Location/.test(prompt), `${tag} a second pick for its On Attack: "${prompt.slice(0, 90)}"`);
    await p.screenshot({ path: join(shots, `b1-ri-shade-pick-${tag}.png`) });
    const both = await p.evaluate(() => ['p2:5', 'p2:6'].every((k) => document.querySelector(`[data-cell="${k}"]`)?.hasAttribute('data-pick')));
    check(both, `${tag} Hester and the Youngling are both offered`);
    await click(p, '[data-cell="p2:5"]');   // Hester
    await settle(p);
    const after = await st(p);
    check(after.p2.row[5]?.currentHealth === before.p2.row[5].currentHealth - 1, `${tag} its On Attack dealt 1 to Hester (${before.p2.row[5].currentHealth} → ${after.p2.row[5]?.currentHealth})`);
    await p.close();
  }
}
await browser.close();
server.close();
console.log(fails ? `${fails} check(s) failed.` : 'All stage B1 real-input checks passed.');
process.exit(fails ? 1 : 0);
