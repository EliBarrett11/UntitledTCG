// Stage U: real-input checks of the Quest Log and the placement preview, at 1920×1080, 1366×768 and 1280×720.
// Every step is a real mouse move, click or drag on the scaled page (no calls into the game):
//   1. The Quest Log with 3 Campaigns: each row is shown, hovering a row shows its full card; a real attack (click the
//      attacker, click the enemy) completes The Bounty Board: the seal breaks, Rook flies into the hand with his mark,
//      and the gold line says "The Bounty Board complete: Rook joins your hand".
//   2. The placement preview: dragging Ironroot Pass onto lanes that would split the enemy's Wolf is refused with the
//      reason and the card goes home; dragged where it fits, it's placed there. A 2-lane Monster clicked onto a
//      straddle is refused; clicked into the Wilds, it's summoned there. A Legendary clicked into the Wilds arrives
//      with its Location on the same 2 lanes.
// Screenshots go to tools/screenshots/u-ri-*.png. Usage: node tools/urealinput.mjs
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
const SIZES = process.env.ONE ? [(process.env.ONE.split('x').length === 2 ? process.env.ONE.split('x').map(Number) : [1920, 1080])] : [[1920, 1080], [1366, 768], [1280, 720]];
const LANE = 1532 / 8;
const laneX = (l) => 24 + l * LANE;   // (stage px: a lane's left edge; +LANE/2 its centre)

const server = staticServer(root);
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
let fails = 0;
const check = (ok, what) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`); if (!ok) fails += 1; };

for (const [w, h] of SIZES) {
  const tag = `${w}x${h}`;
  const open = async (q, need) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    page.on('pageerror', (e) => { console.log(`  page error: ${e.message}`); fails += 1; });
    await page.goto(withDev(`${url}${q}`), { waitUntil: 'networkidle' });
    await page.waitForSelector(need, { timeout: 90000 });
    await page.waitForTimeout(600);
    return page;
  };
  const S = async (p, x, y) => p.evaluate(([sx, sy]) => { const r = document.getElementById('stage').getBoundingClientRect(); const k = r.width / 1920; return { x: r.left + sx * k, y: r.top + sy * k }; }, [x, y]);
  const centre = async (p, sel) => { const b = await p.locator(sel).first().boundingBox(); return b ? { x: b.x + b.width / 2, y: b.y + Math.min(b.height / 2, 40) } : null; };
  const data = (p) => p.evaluate(() => ({ ...document.body.dataset }));

  // --- 1. The Quest Log -------------------------------------------------------------------------------------------
  {
    const p = await open('?seed=10&scene=u-quests', '[data-region="you-panel"] .ql-row:nth-child(3)');
    const rows = await p.locator('[data-region="you-panel"] .ql-row').count();
    check(rows === 3, `${tag} the Quest Log shows 3 Campaigns (${rows})`);
    for (let i = 0; i < rows; i++) {
      const b = await p.locator('[data-region="you-panel"] .ql-row').nth(i).boundingBox();
      await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 3 });
      await p.waitForTimeout(700);
      const shown = await p.evaluate(() => !document.querySelector('#preview')?.hidden && !!document.querySelector('#preview .card-full'));
      check(shown, `${tag} hovering Quest Log row ${i + 1} shows the full card`);
      if (i === 1) await p.screenshot({ path: join(shots, `u-ri-quest-hover-${tag}.png`) });
    }
    await p.mouse.move(5, 5);
    // A real attack: click the Ready attacker, then the enemy.
    const atk = await centre(p, '[data-act="attacker"]');
    await p.mouse.click(atk.x, atk.y); await p.waitForTimeout(400);
    const tgt = await centre(p, `[data-cell="p2:7"]`);
    await p.mouse.click(tgt.x, tgt.y);
    await p.waitForFunction(() => document.body.dataset.beat === 'reward', null, { timeout: 30000 }).catch(() => {});
    await p.waitForTimeout(450);
    await p.screenshot({ path: join(shots, `u-ri-reward-flight-${tag}.png`) });
    await p.waitForFunction(() => /complete: Rook joins your hand/.test(document.querySelector('.subtitle:not(.out)')?.textContent ?? ''), null, { timeout: 30000 }).catch(() => {});
    const line = await p.evaluate(() => document.querySelector('.subtitle:not(.out)')?.textContent ?? '');
    check(/The Bounty Board complete: Rook joins your hand/.test(line), `${tag} the gold line: "${line}"`);
    await p.waitForTimeout(500);
    const inHand = await p.evaluate(() => { const el = document.querySelector('.hand-card.reward'); return !!el && getComputedStyle(el).opacity === '1' && !!el.querySelector('.reward-mark'); });
    check(inHand, `${tag} Rook is in the hand, face up, with the reward mark`);
    const done = await p.evaluate(() => document.querySelector('[data-region="you-panel"] .ql-row.complete .ql-line')?.textContent ?? '');
    check(/Complete · Rook joined your hand/.test(done), `${tag} the row says "${done}"`);
    await p.screenshot({ path: join(shots, `u-ri-reward-in-hand-${tag}.png`) });
    await p.close();
  }

  // --- 2. The placement preview -----------------------------------------------------------------------------------
  {
    // A Location dragged onto a split (refused), then where it fits.
    const p = await open('?seed=10&scene=u-place', '.hand-card[data-uid="scene-pass"]');
    const drag = async (uid, x, y, shot) => {
      const c = await centre(p, `.hand-card[data-uid="${uid}"]`);
      await p.mouse.move(c.x, c.y); await p.mouse.down();
      const to = await S(p, x, y);
      await p.mouse.move(c.x, c.y - 30, { steps: 4 }); await p.mouse.move(to.x, to.y, { steps: 12 }); await p.waitForTimeout(300);
      await p.mouse.move(to.x + 1, to.y, { steps: 1 });
      await p.waitForSelector('.place-ghost:not([hidden]) .pg-say', { timeout: 2500 }).catch(() => {});
      if (shot) await p.screenshot({ path: join(shots, shot) });
      if (process.env.ONE) console.log('  during drag:', JSON.stringify(await p.evaluate(() => ({ place: document.body.dataset.place, layer: !!document.querySelector('[data-region="place"]'), ghostHidden: document.querySelector('.place-ghost')?.hidden, cls: document.querySelector('.place-ghost')?.className, dg: !!document.querySelector('.drag-ghost') }))));
      const ghost = await p.evaluate(() => ({ bad: !!document.querySelector('.place-ghost.bad:not([hidden])'), ok: !!document.querySelector('.place-ghost.ok:not([hidden])'), say: document.querySelector('.place-ghost:not([hidden]) .pg-say')?.textContent ?? '' }));
      // (Stage PT1: at the restored Normal pace a refused card takes longer to fly home: wait for it before the next drag.)
      await p.mouse.up(); await p.waitForTimeout(1500);
      return ghost;
    };
    let g = await drag('scene-pass', laneX(3) + 20, 450, `u-ri-drag-loc-refused-${tag}.png`);
    check(g.bad && /split Gloomfang Wolf/.test(g.say), `${tag} dragging a Location over one lane of the Wolf: refused ("${g.say}")`);
    let d = await data(p);
    if (process.env.ONE) { const c2 = await centre(p, '.hand-card[data-uid="scene-pass"]'); console.log('  at card:', await p.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); return [el?.className, el?.closest('[data-act]')?.dataset.act, document.querySelector('.hand-card[data-uid="scene-pass"]')?.getAttribute('data-act'), document.body.dataset.presenting, document.body.dataset.step].join(' | '); }, [c2.x, c2.y])); }
    console.log('  after refused drop:', JSON.stringify({ refused: d.refused, step: d.step, place: d.place, hand: await p.locator('.hand-card[data-uid="scene-pass"]').count(), ghosts: await p.locator('.drag-ghost').count(), layer: await p.locator('[data-region="place"]').count() }));
    check(/split/.test(d.refused ?? '') && (await p.locator('.hand-card[data-uid="scene-pass"]').count()) === 1, `${tag} the refused drop sends it home`);
    g = await drag('scene-pass', laneX(4), 450, `u-ri-drag-loc-ok-${tag}.png`);
    check(g.ok, `${tag} dragged where it fits: "${g.say}"`);
    await p.waitForTimeout(1500);
    const placed = await p.evaluate(() => [...document.querySelectorAll('.loc-name')].map((x) => x.textContent));
    check(placed.includes('IRONROOT PASS'), `${tag} Ironroot Pass is placed (${placed.join(', ')})`);
    await p.close();
  }
  {
    // A Monster clicked onto a straddle (refused), then into the Wilds; a Legendary into the Wilds.
    for (const [uid, label, bad, good, name] of [['scene-wolf', 'a Monster', laneX(5) - 20, laneX(2), 'GLOOMFANG WOLF'], ['scene-deepmaw', 'a Legendary', laneX(5) - 20, laneX(2), 'THE DROWNED REACH']]) {
      const p = await open('?seed=10&scene=u-place', `.hand-card[data-uid="${uid}"]`);
      const c = await centre(p, `.hand-card[data-uid="${uid}"]`);
      await p.mouse.click(c.x, c.y); await p.waitForTimeout(350);
      const it = await p.locator('.menu-item', { hasText: 'Summon' }).first().boundingBox();
      await p.mouse.click(it.x + it.width / 2, it.y + it.height / 2); await p.waitForTimeout(350);
      let pt = await S(p, bad, 650);
      await p.mouse.move(pt.x, pt.y, { steps: 5 }); await p.waitForTimeout(250);
      await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(250);
      const d = await data(p);
      check(!!d.refused && d.step.startsWith('sel:space'), `${tag} ${label} clicked across a Location's edge: refused ("${d.refused}")`);
      await p.screenshot({ path: join(shots, `u-ri-${uid}-refused-${tag}.png`) });
      pt = await S(p, good, 650);
      await p.mouse.move(pt.x, pt.y, { steps: 5 }); await p.waitForTimeout(250);
      await p.screenshot({ path: join(shots, `u-ri-${uid}-preview-${tag}.png`) });
      await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(4500);
      const wide = await p.evaluate(() => [...document.querySelectorAll('.slot-card.wide')].map((x) => `${x.dataset.who}:${x.dataset.space}`));
      check(wide.includes('p1:1'), `${tag} ${label} summoned into lanes 2–3 (${wide.join(', ')})`);
      if (uid === 'scene-deepmaw') {
        const locs = await p.evaluate(() => [...document.querySelectorAll('.loc-name')].map((x) => x.textContent));
        check(locs.includes(name), `${tag} its Location arrives with it (${locs.join(', ')})`);
      }
      await p.screenshot({ path: join(shots, `u-ri-${uid}-placed-${tag}.png`) });
      await p.close();
    }
  }

  // --- 3. Playing a Campaign reward (stage U2, Elliott's bug A1) ---------------------------------------------------
  {
    const ready = (p, uid) => p.waitForSelector(`.hand-card[data-uid="${uid}"][data-act="hand"]`, { timeout: 90000 }).then(() => p.waitForTimeout(500));
    const onBoard = (p, uid) => p.evaluate((u) => { const el = document.querySelector(`.slot-card[data-uid="${u}"]`); return el ? `${el.dataset.who}:${el.dataset.space}` : ''; }, uid);
    const clickCard = async (p, uid) => { const c = await centre(p, `.hand-card[data-uid="${uid}"]`); await p.mouse.move(c.x, c.y, { steps: 3 }); await p.mouse.click(c.x, c.y); await p.waitForTimeout(400); };
    // a. The same Round: complete the Quest by an attack, then on your next turn click Rook and a space.
    {
      const p = await open('?seed=10&scene=u-quests&pace=200', '[data-act="attacker"]');
      const atk = await centre(p, '[data-act="attacker"]');
      await p.mouse.click(atk.x, atk.y); await p.waitForTimeout(400);
      const tgt = await centre(p, '[data-cell="p2:7"]');
      await p.mouse.click(tgt.x, tgt.y);
      const uid = 'lc-quest-scene-p1-the-bounty-board';
      const round = await p.evaluate(() => document.body.dataset.round ?? '');
      await ready(p, uid);
      await clickCard(p, uid);
      const step = (await data(p)).step;
      const cell = await centre(p, '[data-cell="p1:3"]');
      await p.mouse.click(cell.x, cell.y); await p.waitForTimeout(3500);
      const where = await onBoard(p, uid);
      check(step.startsWith('sel:space') && where === 'p1:3', `${tag} the same Round, the next turn: Rook clicked, then a space: summoned at ${where || 'nowhere'} (step ${step}, Round ${round} → ${await p.evaluate(() => document.body.dataset.round ?? '')})`);
      await p.screenshot({ path: join(shots, `u-ri-reward-played-${tag}.png`) });
      await p.close();
    }
    // b. A Round later, by drag: Rook dragged onto a space.
    {
      const p = await open('?seed=10&scene=u-later', '.hand-card.reward');
      const uid = 'lc-quest-scene-p1-the-bounty-board';
      await ready(p, uid);
      const c = await centre(p, `.hand-card[data-uid="${uid}"]`);
      const cell = await centre(p, '[data-cell="p1:4"]');
      await p.mouse.move(c.x, c.y); await p.mouse.down();
      await p.mouse.move(c.x, c.y - 30, { steps: 4 }); await p.mouse.move(cell.x, cell.y, { steps: 12 }); await p.waitForTimeout(300);
      await p.mouse.up(); await p.waitForTimeout(3500);
      const where = await onBoard(p, uid);
      check(where === 'p1:4', `${tag} a Round later, by drag: Rook summoned at ${where || 'nowhere'}`);
      await p.close();
    }
    // c. A Round later, Oakheart (a Monster, 2 lanes): clicked, then placed into lanes 4–5 with the preview.
    {
      const p = await open('?seed=10&scene=u-later&camp=the-grove-accord', '.hand-card.reward');
      const uid = 'lc-quest-scene-p1-the-bounty-board';
      await ready(p, uid);
      await clickCard(p, uid);
      const pt = await S(p, laneX(4), 650);
      await p.mouse.move(pt.x, pt.y, { steps: 5 }); await p.waitForTimeout(300);
      const say = await p.evaluate(() => document.querySelector('.place-ghost:not([hidden]) .pg-say')?.textContent ?? '');
      await p.screenshot({ path: join(shots, `u-ri-reward-oakheart-preview-${tag}.png`) });
      await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(4000);
      const where = await onBoard(p, uid);
      check(where === 'p1:3', `${tag} a Round later, Oakheart clicked into lanes 4–5 ("${say}"): summoned at ${where || 'nowhere'}`);
      await p.screenshot({ path: join(shots, `u-ri-reward-oakheart-placed-${tag}.png`) });
      await p.close();
    }
  }

  // --- 4. Every Item from the Market (stage U2, A3: the pool holds every Item in the game) -------------------------
  for (const item of ['healers-salve', 'draught-of-vigour', 'flask-of-wildfire', 'tower-shield', 'runed-blade', 'venomglass-dagger', 'warhorn-of-the-vanguard', 'cinderfeather-amulet']) {
    if (tag !== '1920x1080' && !process.env.ALL_ITEMS) break;   // (one size: the Market panel's own checks run at all three)
    const p = await open(`?seed=10&scene=u-market&phase=market&item=${item}`, '[data-act="buy-market"]');
    const heldNow = () => p.evaluate(() => [...document.querySelectorAll('.slot-card .cv-held, .slot-card .wide-held')].map((x) => x.textContent));
    const heldBefore = await heldNow();
    const b = await centre(p, '[data-act="buy-market"]');
    await p.mouse.click(b.x, b.y); await p.waitForTimeout(500);
    let d = await data(p);
    // (Choose its target, if it asks: the first lit one.)
    if (d.step.startsWith('sel:')) {
      const t = await centre(p, '[data-pick]:not([data-pick^="place"])');
      if (t) { await p.mouse.click(t.x, t.y); await p.waitForTimeout(400); }
      d = await data(p);
      if (d.step.startsWith('sel:') || d.step === 'menu') { const m = await centre(p, '.menu-item'); if (m) await p.mouse.click(m.x, m.y); }
    }
    await p.waitForTimeout(3000);
    const sold = await p.evaluate((id) => ({ soldOut: /sold out/i.test(document.querySelector('[data-region="market"]')?.textContent ?? ''), stillOnSale: !!document.querySelector(`[data-region="market"] [data-card="${id}"]`), held: [...document.querySelectorAll('.slot-card .cv-held, .slot-card .wide-held')].map((x) => x.textContent) }), item);
    const name = item.replace(/-/g, ' ').toUpperCase().replace('S SALVE', "'S SALVE");
    const needHeld = ['tower-shield', 'runed-blade', 'venomglass-dagger', 'cinderfeather-amulet'].includes(item);
    const count = (l) => l.filter((x) => x === name).length;
    check(sold.soldOut && !sold.stillOnSale && (!needHeld || count(sold.held) === count(heldBefore) + 1), `${tag} ${item}: bought from the Market by clicks and used${needHeld ? `, now held (${count(heldBefore)} → ${count(sold.held)} on the board)` : ''}`);
    await p.close();
  }
}
await browser.close();
server.close();
console.log(fails ? `${fails} check(s) failed.` : 'All Stage U real-input checks passed.');
process.exit(fails ? 1 : 0);
