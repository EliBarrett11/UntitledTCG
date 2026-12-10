// Stage WY1's report screenshots and its real-input run (docs/96): the attack forecast over a token and over the
// Warlord (hovering targets before attacking, then checking the forecast against the result), a touch tap that shows
// the forecast before confirming, a busy beat's effect labels and their timing at Normal, Slow and Low motion, and
// This Round on a buffed token. Screenshots go to tools/screenshots/wy1-*.png.
//
// Usage: node tools/wy1shots.mjs [1366|1280]   (needs Playwright with Chromium; a dev tool only)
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
const W = Number(process.argv[2] ?? 1366);
const H = W === 1280 ? 720 : W === 1920 ? 1080 : 768;
const errors = [];
const results = [];
const check = (name, ok, detail = '') => { results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` (${detail})` : ''}`); };
const open = async (q, { touch = false } = {}) => {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: touch });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${q}: ${e.message}`));
  await page.goto(withDev(`${url}?${q}`), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  return page;
};
const shot = (page, name) => page.screenshot({ path: join(shotDir, `wy1-${name}${W === 1366 ? '' : `-${W}`}.png`) });
const rect = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; }, sel);
const moveTo = (page, pt) => page.mouse.move(pt.cx ?? pt.x, pt.cy ?? pt.y, { steps: 8 });
const overlap = (a, b) => !!a && !!b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const onScreen = (r) => r && r.x >= 0 && r.y >= 0 && r.x + r.w <= W + 0.5 && r.y + r.h <= H + 0.5;
const idle = (page) => page.waitForFunction(() => !window.__match.presenting(), null, { timeout: 20000 });

// 1. The forecast: choose an attacker, hover a token target and the Warlord, then attack and compare.
{
  const page = await open('seed=10&scene=wy1-attack&pace=100000');
  await moveTo(page, await rect(page, '[data-cell="p1:2"] .slot-card'));
  await page.mouse.down(); await page.mouse.up();
  await page.waitForTimeout(250);
  const tgt = await rect(page, '[data-cell="p2:2"] .slot-card');
  await moveTo(page, tgt);
  await page.waitForTimeout(250);
  const panel = await rect(page, '.fc-panel');
  const text = await page.evaluate(() => document.querySelector('.fc-panel')?.innerText.replace(/\s+/g, ' ') ?? '');
  const applies = await page.evaluate(() => document.querySelectorAll('.fc-panel .fc-applies li').length);
  check('forecast: hovering a target shows its panel', !!panel, text.slice(0, 140));
  check('forecast: several "applies" lines', applies >= 3, `${applies} lines`);
  check('forecast: says the enemy may React', /The enemy may React/.test(text));
  const tabs = [await rect(page, '[data-cell="p2:2"] .tab-a'), await rect(page, '[data-cell="p2:2"] .tab-h')];
  check('forecast: never over the target\'s stats', !tabs.some((t) => overlap(panel, t)) && !overlap(panel, tgt));
  check('forecast: on screen', onScreen(panel));
  await shot(page, 'forecast');
  // An "applies" line links to its glossary entry.
  const li = await rect(page, '.fc-panel .fc-applies .gl-t');
  if (li) { await moveTo(page, li); await page.waitForTimeout(600); }
  check('forecast: an "applies" line opens its glossary entry', !!li && !!(await page.$('.gl-panel')));
  // The Warlord (the pointer first leaves the panels).
  await page.mouse.move(W * 0.5, H * 0.62, { steps: 4 });
  await page.waitForTimeout(250);
  const wl = await page.evaluate(() => { const el = document.querySelector('[data-pick^="t:"][data-region^="warlord"], [data-region="warlord-p2"][data-pick]'); return el ? el.dataset.pick : null; });
  const wr = await rect(page, '[data-region="warlord-p2"]');
  await moveTo(page, wr);
  await page.waitForTimeout(250);
  const wtext = await page.evaluate(() => document.querySelector('.fc-panel')?.innerText.replace(/\s+/g, ' ') ?? '');
  const wpanel = await rect(page, '.fc-panel');
  check('forecast: the Warlord\'s panel shows its Renown', /Warlord/.test(wtext) && /Renown/.test(wtext), `${wl ?? 'no pick'}: ${wtext.slice(0, 100)}`);
  check('forecast: the Warlord\'s panel is on screen, clear of the Warlord', onScreen(wpanel) && !overlap(wpanel, wr));
  await shot(page, 'forecast-warlord');
  // Back to the token; attack it; compare the forecast with what happened.
  await moveTo(page, tgt);
  await page.waitForFunction(() => document.body.dataset.forecast === 't:creature:2', null, { timeout: 3000 }).catch(() => {});
  const fc = await page.evaluate(() => window.__match.ui().forecasts?.['t:creature:2']);
  check('forecast: moving back to the token shows its panel again', await page.evaluate(() => document.body.dataset.forecast === 't:creature:2'));
  const before = await page.evaluate(() => window.__match.state().players.p2.row[2]?.uid);
  await page.mouse.down(); await page.mouse.up();
  await page.waitForTimeout(300);
  // (If the enemy may React, it's the AI's to choose; the check is on the cases where it didn't.)
  await idle(page).catch(() => {});
  await page.waitForTimeout(400);
  const after = await page.evaluate((u) => { const s = window.__match.state(); const c = s.players.p2.row.find((x) => x?.uid === u); const reacted = s.log.some((l) => /React|Strat/.test(l) && !/Riven/.test(l)); return { alive: !!c, hp: c?.currentHealth ?? null, reacted, log: s.log.slice(-6) }; }, before);
  const want = fc?.targetFate;
  const same = want && (want.state === 'defeated' ? !after.alive : after.alive && after.hp === want.health);
  check('real input: the forecast matches the result', after.reacted || same, `forecast ${JSON.stringify(want)}, result ${JSON.stringify({ alive: after.alive, hp: after.hp })}${after.reacted ? ' (the enemy reacted)' : ''}`);
  await page.context().close();
}

// 2. Touch: the first tap on a target shows the forecast; the second attacks.
{
  const page = await open('seed=10&scene=wy1-attack&pace=100000', { touch: true });
  await page.tap('[data-cell="p1:2"] .slot-card');
  await page.waitForTimeout(250);
  await page.tap('[data-cell="p2:2"] .slot-card');
  await page.waitForTimeout(250);
  const shown = !!(await page.$('.fc-panel'));
  const still = await page.evaluate(() => !!window.__match.state().players.p2.row[2] && !window.__match.presenting() && !!window.__match.ui().sel);
  check('touch: the first tap shows the forecast, nothing attacks', shown && still);
  await shot(page, 'forecast-touch');
  await page.tap('[data-cell="p2:2"] .slot-card');
  await page.waitForTimeout(300);
  const went = await page.evaluate(() => window.__match.presenting() || !window.__match.ui().sel);
  check('touch: a second tap confirms the attack', went);
  await page.context().close();
}

// 3. A busy beat: the attack's effect labels; their timing at Normal, Slow and Low motion.
for (const [name, q] of [['normal', 'speed=normal'], ['slow', 'speed=slow'], ['low', 'speed=normal&lowmotion=1'], ['off', 'speed=normal&labels=0']]) {
  const page = await open(`seed=10&scene=wy1-attack&go=1&${q}`);
  const seen = await page.evaluate(() => new Promise((res) => {
    const out = new Map();
    const t0 = performance.now();
    let last = t0; const gaps = [];
    const look = () => {
      const now = performance.now(); gaps.push([now - t0, now - last]); last = now;
      for (const el of document.querySelectorAll('.fx-label')) if (!out.has(el)) out.set(el, { text: el.textContent, from: performance.now() - t0, to: null, box: (({ x, y, width: w, height: h }) => ({ x, y, w, h }))(el.getBoundingClientRect()) });
      for (const [el, v] of out) if (v.to === null && !el.isConnected) v.to = performance.now() - t0;
      if (performance.now() - t0 > 22000) return res([...out.values()].map((v) => ({ ...v, gap: Math.max(0, ...gaps.filter(([at]) => v.to !== null && at > v.from && at <= v.to + 1).map(([, g]) => g)) })));
      requestAnimationFrame(look);
    };
    look();
  }));
  const log = await page.evaluate(() => window.__match.labelLog());
  if (name === 'off') { check('labels: off in the settings shows none', seen.length === 0, `${seen.length} labels`); await page.context().close(); continue; }
  // (A label's life is its set time; measured from outside, a slow frame at either end adds to it, so each life is
  // judged against the set time plus the longest frame seen while it was up.)
  const done = seen.filter((x) => x.to !== null);
  const lives = done.map((x) => Math.round(x.to - x.from));
  const want = { normal: 1500, slow: 2250, low: 1500 }[name];
  const okTime = done.length && done.every((x) => x.to - x.from >= want * 0.85 && x.to - x.from <= want * 1.15 + 2 * x.gap + 50);
  check(`labels (${name}): shown with their beats`, seen.length >= 1, seen.map((x) => x.text).join(' | '));
  check(`labels (${name}): last about ${want} ms`, okTime, `set ${[...new Set(log.map((x) => x.ms))].join('/')} ms; up ${lives.join(', ')} ms; longest frame ${done.map((x) => Math.round(x.gap)).join(', ')} ms`);
  if (name === 'low') check('labels (low motion): no movement', log.every((x) => x.low));
  // Never piling up: no two labels on screen together overlap.
  const together = seen.filter((a) => seen.some((b) => a !== b && overlap(a.box, b.box) && a.from < (b.to ?? 1e9) && b.from < (a.to ?? 1e9)));
  check(`labels (${name}): none overlap`, together.length === 0, together.map((x) => x.text).join(' | '));
  await page.context().close();
}
// The screenshot of a beat with its labels.
{
  const page = await open('seed=10&scene=wy1-busy&speed=slow&labelhold=1');
  await page.waitForFunction(() => document.querySelectorAll('.fx-label').length >= 2, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(300);
  const labs = await page.evaluate(() => [...document.querySelectorAll('.fx-label')].map((x) => { const r = x.getBoundingClientRect(); return { text: x.textContent, x: r.x, y: r.y, w: r.width, h: r.height }; }));
  console.log('busy labels', JSON.stringify(labs));
  check('busy beat: several labels at once, none overlapping, on screen', labs.length >= 2 && !labs.some((a) => labs.some((b) => a !== b && overlap(a, b))) && labs.every(onScreen), labs.map((x) => x.text).join(' | '));
  await shot(page, 'labels');
  await page.context().close();
}

// 4. This Round on a buffed token (Torva: War Chant's +1 Attack until Dusk, a Golemling beside her, a Rapier held).
{
  const page = await open('seed=10&scene=wy1-round&pace=100000');
  await page.waitForFunction(() => !!document.querySelector('.slot-card[data-uid="wy1-torva"] .tab-a') && !document.querySelector('.foresee, [data-region="foresee"]') && window.__match.state().choices?.length === 0, null, { timeout: 20000 }).catch(() => {});
  await idle(page).catch(() => {});
  await page.waitForTimeout(800);
  for (const [stat, sel] of [['attack', '.tab-a'], ['health', '.tab-h']]) {
    const tab = await rect(page, `.slot-card[data-uid="wy1-torva"] ${sel}`);
    await moveTo(page, tab);
    await page.waitForTimeout(300);
    const p = await rect(page, '.tr-panel');
    const text = await page.evaluate(() => document.querySelector('.tr-panel')?.innerText.replace(/\s+/g, ' ') ?? '');
    check(`This Round (${stat}): hovering the changed stat shows the panel`, !!p && /This Round/i.test(text), text.slice(0, 160));
    check(`This Round (${stat}): clear of the token and the preview, on screen`, onScreen(p) && !overlap(p, await rect(page, '.slot-card[data-uid="wy1-torva"]')) && !overlap(p, await rect(page, '#preview:not([hidden])')));
    if (stat === 'attack') { check('This Round: War Chant, until Dusk', /War Chant[^|]*until Dusk/i.test(text)); await shot(page, 'this-round'); }
    else check('This Round: the Golem\'s +1 Health, while beside', /Bastion Golem[^|]*\+1 Health[^|]*while beside/i.test(text));
  }
  // On to the preview's full card: its Attack tab shows the same panel.
  const pvTab = await rect(page, '#preview .tab-a');
  if (pvTab) { await moveTo(page, pvTab); await page.waitForTimeout(300); }
  check('This Round: the preview\'s full card tab shows it too', !!pvTab && !!(await page.$('.tr-panel')));
  await page.context().close();
}

console.log(results.join('\n'));
console.log(errors.length ? `PAGE ERRORS:\n${errors.join('\n')}` : 'no page errors');
console.log(`${results.filter((r) => r.startsWith('PASS')).length}/${results.length} PASS`);
await browser.close();
server.close();
