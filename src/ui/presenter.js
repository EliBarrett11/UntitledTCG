// The presenter (stage S5): turns one applyAction result into beats, played one at a time, each with a
// one-line caption. The engine stays instant: the board is drawn from the new state first, and each beat
// animates the change over it (ghosts of cards that left, numbers that land, ribbons, arrows). When every
// beat has played (or been skipped), the board is drawn again from the state, so it can never be out of step.
//
// Weighty and physical: cards slide and settle; an attack is a short lunge and strike with a flash in the
// attacker's accent colour; numbers rise and fade like ink; a defeat crumbles into ash and embers towards the
// Released Pile; Renown flows to the Warlord's dial as a ribbon of light.
import { renderCard, cardBack, TOKEN_W, TOKEN_H } from './cards.js';
import { accentOf, esc, HUMAN, AI, artOf, tintOf, foe, foes } from './text.js';
import { handLayout, LANE_W, HAND, tileArt, mapHtml } from './view.js';
import { hasGuard, mightOf, opponentOf, mightDoubled, lanesHere } from '../engine/game.js';
import { runEffect, fadeRecent } from './vfx/runner.js';
import { fly, flightFrames, flightMs } from './motion.js';
import { effectText } from '../engine/wording.js';
import { interruptOf } from './interrupt.js';
import { labelsFor } from './why-ui.js';
import { termStyle } from './glossary-ui.js';
import { gameParams } from './devparams.js';
import { attackKindOf } from '../engine/game.js';
import { BEAT_EFFECTS, attackEffectFor, attackVars, effectFor, healFlags, heldEffectFor, cardByName, eventFlags, reactFlags, cinematicFor, CINEMATICS, arrivalEffectFor, placedEffectFor, signatureFor, MOMENT_OF_KIND } from './vfx/library.js';
import { EFFECTS } from './vfx/library.js';
// The Legendaries whose arrival is a cinematic (stage X2: both).
const LEGEND_CINE = new Set(['wyrm', 'deepmaw', 'merequeen']);
import { OLD_OF } from './vfx/stageE.js';

const STAGE_W = 1920;
// (Stage M: looked up each time, so they follow this screen's seat.)
const NAME = new Proxy({}, { get: (_, who) => (who === HUMAN ? 'You' : foe()) });
const POSS = new Proxy({}, { get: (_, who) => (who === HUMAN ? 'Your' : foes()) });

// Base durations (ms) at normal speed.
export const T = { summon: 750, attack: 1250, hit: 650, defeat: 950, renown: 750, gold: 450, strat: 900, stratResolve: 2000, legendary: 2500,
  location: 950, card: 900, banner: 1000, dominance: 900, lastBattle: 2000, trigger: 600, quest: 600, small: 450 };

export function createPresenter(stage, { settings, onBeat, vfx = null }) {
  let current = null;   // the beat being played: { skip() }
  let started = 0;
  let done = 0;
  const beatLog = [];   // (Stage FX1, for the checks: each beat's kind, caption, group size and time taken, last 200.)

  const scaleOf = () => stage.getBoundingClientRect().width / STAGE_W;
  // An element's box in stage pixels.
  function box(el) {
    const s = scaleOf();
    const sr = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: (r.left - sr.left) / s, y: (r.top - sr.top) / s, w: r.width / s, h: r.height / s, cx: (r.left - sr.left + r.width / 2) / s, cy: (r.top - sr.top + r.height / 2) / s };
  }
  const q = (sel) => stage.querySelector(sel);
  const fx = () => q('#fx');
  const cell = (who, lane) => q(`[data-cell="${who}:${lane}"]`);
  const token = (who, lane) => q(`[data-cell="${who}:${lane}"] .slot-card`);
  const warlordEl = (who) => q(`[data-region="warlord-${who}"]`);
  const dialEl = (who) => q(`[data-region="warlord-${who}"] .dial-n`);
  // (Stage G: your Gold is in the Market. Stage H: the other player's has its own place in their band.)
  const goldEl = (who) => q(who === HUMAN ? '[data-region="your-gold"] .gold-n' : `[data-region="gold-${who}"] .gold-n`);
  const pileEl = (who, i) => q(`[data-region="piles-${who}"] .pile:nth-child(${i}) .pile-n`);
  const centre = { cx: 790, cy: 450, x: 790, y: 450, w: 0, h: 0 };
  // (Stage H: the other player's hand is in their band; yours fills the room between your two panels.)
  const foeHand = () => { const el = q('[data-region="enemy-hand"]'); return el ? box(el) : { cx: 720, cy: 60 }; };
  const myHand = { cx: 803, cy: 930 };

  // --- One beat: animations and waits that a click finishes at once --------------------------------------
  // (Stage FX1, part 2 made it about 30% quicker; stage PT1, part 3 (docs/76) puts Normal back to stage X3's times, with
  // slow and fast 1.5x and 0.6x of it. FX1's grouping and tighter defeats stay. SPEED_BIG: the big moments, the same.)
  const SPEED = { slow: 1.5, normal: 1, fast: 0.6 };
  const SPEED_BIG = { slow: 1.5, normal: 1, fast: 0.6 };
  // (Stage PT1, part 3: what must always be seen: the Round's phase banners, cards drawn reaching the hand, a summon
  // landing and a Location placed. Never grouped, and each beat at least 0.6 s at Normal.)
  const MUST_SEE = (b) => ['dawn', 'battle', 'dusk', 'draw', 'summon'].includes(b.kind) || (b.kind === 'location' && b.ev?.type !== 'locationTick');
  const MIN_SEEN = 600;
  function beatCtx(big = false) {
    const ctx = { skipping: false, anims: [], timers: [], wakers: [] };
    const factor = () => ((big ? SPEED_BIG : SPEED)[settings().speed] ?? (big ? 0.85 : 0.7)) * (settings().lowMotion ? 0.6 : 1);
    ctx.ms = (n) => Math.round(n * factor());
    ctx.anim = (el, frames, opts) => {
      if (!el) return Promise.resolve();
      const a = el.animate(frames, { fill: 'forwards', easing: 'cubic-bezier(.2,.7,.2,1)', ...opts, duration: ctx.ms(opts.duration ?? 400), delay: ctx.ms(opts.delay ?? 0) });
      ctx.anims.push(a);
      if (ctx.skipping) a.finish();
      return a.finished.catch(() => {});
    };
    ctx.wait = (n) => new Promise((res) => {
      if (ctx.skipping) return res();
      const t = setTimeout(res, ctx.ms(n));
      ctx.timers.push(t);
      ctx.wakers.push(res);
    });
    ctx.skip = () => {
      ctx.skipping = true;
      try { ctx.onSkip?.(); } catch { /* ignore */ }
      for (const a of ctx.anims) { try { a.finish(); } catch { /* ignore */ } }
      for (const t of ctx.timers) clearTimeout(t);
      for (const w of ctx.wakers) w();
    };
    return ctx;
  }

  // --- Small effects -------------------------------------------------------------------------------------
  function add(html, x, y, cls = '') {
    const el = document.createElement('div');
    el.className = `fx ${cls}`;
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
    el.innerHTML = html;
    // (V5: copies of cards go below the effects, so an effect aimed at one draws over it.)
    (/\b(ghost|loc-ghost|reveal)\b/.test(cls) ? q('#fx-cards') ?? fx() : fx()).appendChild(el);
    return el;
  }
  // A number that rises and fades like ink.
  function ink(ctx, text, at, kind = 'dmg') {
    // (Stage X2, from the X1b review: a damage or heal number never sits on a card's text. It pops over the card's art,
    // its upper third, and rises from there; the number is about 90 px tall, so its top is half that above the art's middle.)
    const big = kind === 'dmg' || kind === 'heal';
    const y = big ? (Number.isFinite(at.y) && Number.isFinite(at.h) ? at.y + at.h * 0.3 - 45 : at.cy - 70) : at.cy - 10;
    const el = add(esc(text), at.cx, y, `ink ink-${kind}`);
    // (Stage F: damage and healing pop in with a spring, overshoot, settle, then drift up and fade.)
    // (Stage X1b, the template's number: it pops out past full size with a spring (to 1.25 in its first 12%), settles to
    // full size, then rises 60 px and fades over its last 30%; 1.5 s in all.)
    if ((kind === 'dmg' || kind === 'heal') && !settings().lowMotion) {
      const back = (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
      const sm = (t) => t * t * (3 - 2 * t);
      const N = 30; const fr = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const pop = u < 0.12 ? back(u / 0.12) * 1.25 : 1.25 - 0.25 * sm(Math.min(1, (u - 0.12) / 0.2));
        const rise = 60 * (1 - (1 - Math.max(0, Math.min(1, (u - 0.15) / 0.85))) ** 3);
        const a = 1 - sm(Math.max(0, Math.min(1, (u - 0.7) / 0.3)));
        fr.push({ opacity: Math.min(1, u * 30) * a, transform: `translate(-50%, ${(-rise).toFixed(1)}px) scale(${Math.max(0.01, pop).toFixed(3)})`, offset: u });
      }
      return ctx.anim(el, fr, { duration: 1500, easing: 'linear' });
    }
    return ctx.anim(el, [{ opacity: 0, transform: 'translate(-50%, 0) scale(0.8)' }, { opacity: 1, transform: 'translate(-50%, -18px) scale(1.15)', offset: 0.2 }, { opacity: 1, transform: 'translate(-50%, -36px) scale(1)', offset: 0.7 }, { opacity: 0, transform: 'translate(-50%, -54px) scale(1)' }], { duration: 1100 });
  }
  // A ribbon of light from a point to a Warlord's dial.
  async function ribbon(ctx, from, toEl, colour = '#ffd98a') {
    if (!toEl) return;
    const to = box(toEl);
    if (settings().lowMotion) return;
    const dx = to.cx - from.cx; const dy = to.cy - from.cy;
    const len = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx) * 180 / Math.PI;
    const el = add('', from.cx, from.cy, 'ribbon');
    el.style.width = `${len}px`;
    el.style.transform = `rotate(${ang}deg)`;
    el.style.setProperty('--c', colour);
    const spark = add('', from.cx, from.cy, 'spark');
    spark.style.setProperty('--c', colour);
    await Promise.all([
      ctx.anim(el, [{ clipPath: 'inset(0 100% 0 0)', opacity: 1 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: 0.6 }, { clipPath: 'inset(0 0 0 100%)', opacity: 0 }], { duration: 800, easing: 'ease-in-out' }),
      ctx.anim(spark, [{ transform: 'translate(-50%,-50%) translate(0,0)', opacity: 1 }, { transform: `translate(-50%,-50%) translate(${dx}px, ${dy}px)`, opacity: 1, offset: 0.85 }, { transform: `translate(-50%,-50%) translate(${dx}px, ${dy}px) scale(1.8)`, opacity: 0 }], { duration: 660, easing: 'ease-in' }),
    ]);
  }
  // (Stage F: no line is drawn once a target is chosen; the attack or effect animation shows what was targeted.)
  // A card face (or back) sliding from one place to another and settling like card stock on leather.
  async function slide(ctx, html, from, to, { size = 'mini', hold = 0, scaleTo = 1, weight = 'light' } = {}) {
    const w = size === 'mini' ? 200 : size === 'token' ? TOKEN_W : size === 'full' ? 340 : 46;
    const h = size === 'mini' ? 280 : size === 'token' ? TOKEN_H : size === 'full' ? 476 : 64;
    const el = add(html, from.cx - w / 2, from.cy - h / 2, 'ghost');
    // (Stage X1: the card-motion system: a wind-up, a curve, its shadow, the landing's squash and settle.)
    await fly(ctx, el, from, to, { weight, scale1: scaleTo, fadeIn: true, lowMotion: settings().lowMotion, fill: 'forwards' });
    if (hold) await ctx.wait(hold);
    await ctx.anim(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 });
    el.remove();
  }
  // V5 (thrown Items): one smooth arc as keyframes, sampled so it never jumps. A short wind-up (it draws back and
  // grows a little), an eased launch along a curve (a quadratic arc lifted by `lift`), turning `spin` degrees, and
  // arriving at full speed's end exactly at the last frame.
  // (Stage X1: every card flight is the card-motion system's; this keeps the old helper's name for its callers.)
  function arcFrames(dx, dy, { lift = 120, spin = 0, tilt = 0, scale0 = 1, scale1 = 1, fadeIn = false, fadeOut = true, weight = 'medium' } = {}) {
    return flightFrames(dx, dy, { lift, spin, tilt, scale0, scale1, fadeIn, fadeOut, weight });
  }
  // An Item thrown at a creature: the card flies the arc, spinning, with a trail of embers, and is gone the frame it
  // lands (the impact plays from that frame). Low motion: it fades in at the target instead.
  async function throwCard(ctx, html, from, to, { spin = 540, trail = '#ff9a4a', dur = 620 } = {}) {
    const w = 200; const h = 280;
    const el = add(html, from.cx - w / 2, from.cy - h / 2, 'ghost thrown');
    const dx = to.cx - from.cx; const dy = to.cy - from.cy;
    if (settings().lowMotion) {
      el.style.transform = `translate(${dx}px, ${dy}px) scale(0.35)`;
      await ctx.anim(el, [{ opacity: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 360 });
      el.remove();
      return;
    }
    const lift = Math.max(120, Math.hypot(dx, dy) * 0.35);
    const anim = ctx.anim(el, flightFrames(dx, dy, { lift, spin, tilt: 6, scale0: 0.6, scale1: 0.3, fadeOut: true, weight: 'medium' }), { duration: dur, easing: 'linear' });
    // (Stage X1: its trail is the painted kit's sparks, shed where the card is, falling and burning out.)
    let alive = true;
    const [tr, tg, tb] = [1, 3, 5].map((i) => parseInt(trail.slice(i, i + 2), 16) / 255);
    const drop = () => {
      if (!alive || !el.isConnected) return;
      const b = box(el);
      const tex = vfx?.on ? vfx.texture('vfx-sparks') : null;
      if (tex) {
        for (let k = 0; k < 2; k++) vfx.spawn(tex, { x: b.cx + (Math.random() - 0.5) * 30, y: b.cy + (Math.random() - 0.5) * 30, vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 80, gy: 520, drag: 1.6, life: ctx.ms(380 + Math.random() * 260),
          w: 10 + Math.random() * 10, h: 10 + Math.random() * 10, frame: Math.floor(Math.random() * 16), col0: [tr, tg, tb, 1], tint: 0.55, fadeOut: 0.5, stretch: 0.004 });
      }
      setTimeout(drop, 28);
    };
    setTimeout(drop, dur * 0.16);
    await anim;
    alive = false;
    el.remove();
  }
  function banner(ctx, title, sub = '', cls = '', dur = 1000) {
    const el = add(`<div class="banner-title">${esc(title)}</div>${sub ? `<div class="banner-sub">${esc(sub)}</div>` : ''}`, 790, 412, `banner ${cls}`);
    return ctx.anim(el, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(0.96)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: dur });
  }
  function pulse(ctx, el, colour = '#f0c86e') {
    if (!el) return Promise.resolve();
    return ctx.anim(el, [{ boxShadow: `0 0 0 0 ${colour}` }, { boxShadow: `0 0 0 4px ${colour}, 0 0 26px 8px ${colour}`, offset: 0.4 }, { boxShadow: '0 0 0 0 transparent' }], { duration: 700, fill: 'none' });
  }
  // V5 (dominance by Might, at Dusk): over the scored lanes, each creature's Might pops up as a hexagon, one after
  // another, then they fly into a tally that counts up both sides' totals, before the Renown flies. st: the state
  // before Dusk (the creatures as they stood). Low motion: the hexagons and totals simply show for a moment.
  async function mightCount(ctx, st, lanes, key = null) {
    const items = [];
    for (const who of [AI, HUMAN]) {
      for (const lane of lanes) {
        const c = st.players[who].row[lane];
        const el = cell(who, lane);
        if (!c || !el) continue;
        items.push({ who, m: mightOf(c) * (mightDoubled(st, who, lane) ? 2 : 1), at: box(el) });
      }
    }
    if (!items.length) return;
    const xs = lanes.map((l) => cell(HUMAN, l)).filter(Boolean).map(box);
    const cx = xs.length ? (Math.min(...xs.map((b) => b.x)) + Math.max(...xs.map((b) => b.x + b.w))) / 2 : 790;
    // (Over the Location's own dominance line, counting up in place; or across the board in the Last Battle.)
    const line = key ? q(`.dom-line[data-dom="${CSS.escape(key)}"]`) : null;
    const at = line ? box(line) : { cy: 461 };
    const tally = add(`<span class="dom-n them">0</span><span class="dom-k them">${foe() === 'Your friend' ? 'FRIEND' : 'ENEMY'}</span><span class="dom-k you">YOU</span><span class="dom-n you">0</span>`, cx, at.cy - 13, 'might-tally');
    const [nThem, , , nYou] = tally.children;
    const total = { [AI]: 0, [HUMAN]: 0 };
    const low = settings().lowMotion;
    const hexes = items.map((it, i) => {
      const h = add(`<span>${it.m}</span>`, it.at.cx - 23, it.at.cy - 26, `might-hex ${it.who === HUMAN ? 'you' : 'them'}`);
      if (!low) h.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.25)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }], { duration: ctx.ms(260), delay: ctx.ms(i * 90), fill: 'backwards', easing: 'ease-out' });
      return h;
    });
    await ctx.wait(low ? 500 : items.length * 90 + 280);
    // Into the totals: each hexagon flies to its side's number, which counts up as it arrives.
    await Promise.all(items.map((it, i) => (async () => {
      const h = hexes[i];
      const to = box(it.who === HUMAN ? nYou : nThem);
      if (!low) await ctx.anim(h, [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${to.cx - it.at.cx}px, ${to.cy - it.at.cy}px) scale(0.4)`, opacity: 0.2 }], { duration: 380, delay: i * 60, easing: 'cubic-bezier(.4,0,.8,.6)' });
      h.remove();
      total[it.who] += it.m;
      (it.who === HUMAN ? nYou : nThem).textContent = String(total[it.who]);
    })()));
    await ctx.wait(low ? 300 : 420);
    tally.remove();
  }
  // Ash and embers drifting from a point towards a pile.
  async function crumble(ctx, ghost, toEl) {
    const from = box(ghost);
    const to = toEl ? box(toEl) : centre;
    const parts = [];
    if (!settings().lowMotion) {
      for (let i = 0; i < 26; i++) {
        const p = add('', from.x + ((i * 37) % from.w), from.y + ((i * 53) % from.h), i % 3 ? 'ash' : 'ember');
        parts.push(ctx.anim(p, [{ opacity: 0, transform: 'translate(0,0)' }, { opacity: 1, offset: 0.15 }, { opacity: 0, transform: `translate(${to.cx - from.x - ((i * 37) % from.w)}px, ${to.cy - from.y - ((i * 53) % from.h)}px)` }], { duration: 900, delay: (i % 7) * 30, easing: 'ease-in' }));
      }
    }
    parts.push(ctx.anim(ghost, [{ opacity: 1, filter: 'none', transform: 'scale(1)' }, { opacity: 0.7, filter: 'sepia(1) brightness(0.6)', offset: 0.4 }, { opacity: 0, filter: 'sepia(1) brightness(0.2) blur(2px)', transform: 'scale(0.94) translateY(8px)' }], { duration: 900 }));
    await Promise.all(parts);
  }

  // --- The effects layer (stage V1) ------------------------------------------------------------------------------
  // A card arcing from one place to another (a summon: from the hand to its space), gone as it lands.
  async function arcIn(ctx, html, from, to, { dur = 300, scaleTo = 0.82, weight = 'heavy' } = {}) {
    const w = 200; const h = 280;
    const el = add(html, from.cx - w / 2, from.cy - h / 2, 'ghost');
    // (Stage X1: the card-motion system, by weight; it's gone the frame it lands: the token takes its place.)
    await fly(ctx, el, from, to, { weight, scale1: scaleTo, fadeIn: true, land: false, lowMotion: settings().lowMotion, ms: Math.max(dur, flightMs(Math.hypot(to.cx - from.cx, to.cy - from.cy), weight, { land: false }) * 0.8) });
    el.remove();
  }

  // Places shared by many effects.
  function anchors(extra = {}) {
    const el = (x) => (x ? box(x) : null);
    const map = q('[data-region="map"]');
    const mb = map ? box(map) : { x: 24, y: 128, w: 1532, h: 644, cx: 790, cy: 450 };
    return {
      centre: { ...centre, w: 300, h: 300, x: centre.cx - 150, y: centre.cy - 150 },
      mapL: { cx: mb.x + 10, cy: mb.cy, x: mb.x, y: mb.y, w: 40, h: mb.h },
      mapR: { cx: mb.x + mb.w - 10, cy: mb.cy, x: mb.x + mb.w - 40, y: mb.y, w: 40, h: mb.h },
      ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, v instanceof Element ? el(v) : v])),
    };
  }
  // (body data-effect names the effect playing, with its flags: for the checks and the clip recorder.)
  // V5 (effects on top): for the effects check, each effect's targets, and whether the effect's layer is above them.
  const layering = { n: 0, bad: [], by: {} };
  const rootZ = (el) => {
    let n = el;
    while (n && n.parentElement && n.parentElement !== stage) n = n.parentElement;
    const z = n ? Number.parseInt(getComputedStyle(n).zIndex, 10) : 0;
    return Number.isFinite(z) ? z : 0;
  };
  const TARGETS = '.slot-card, .hand-card, #fx-cards .fx, .loc, .loc-label, .warlord, .pile, .rx-lift, .market-card, .quest-log, .ql-row, .gold-n';
  function recordLayering(id, env) {
    const layer = vfx?.on ? 88 : 89;
    const boxes = [env.anchors?.dst, ...(env.targets ?? []).map((t) => t.box)].filter((b) => b && Number.isFinite(b.cx));
    for (const b of boxes) {
      const hit = [...stage.querySelectorAll(TARGETS)].filter((el) => { const r = box(el); return r.w > 0 && b.cx >= r.x && b.cx <= r.x + r.w && b.cy >= r.y && b.cy <= r.y + r.h; });
      const top = hit.reduce((m, el) => Math.max(m, rootZ(el)), -1);
      if (top < 0) continue;
      layering.n += 1;
      layering.by[id] = (layering.by[id] ?? 0) + 1;
      if (top >= layer && layering.bad.length < 50) layering.bad.push({ id, layer, target: top });
    }
  }
  // (Stage E: ?fx=old plays the effects the three test moments replace, for the side-by-side clips.)
  const fxOld = typeof location !== 'undefined' && gameParams(location.search).get('fx') === 'old';
  const fxRun = (ctx, id0, env) => {
    const id = fxOld ? OLD_OF[id0] ?? id0 : id0;
    try { recordLayering(id, env); } catch { /* (a check aid only) */ }
    document.body.dataset.effect = id;
    document.body.dataset.effectSeq = String(Number(document.body.dataset.effectSeq ?? 0) + 1);
    document.body.dataset.effectFlags = Object.entries(env.flags ?? {}).filter(([, v]) => v).map(([k]) => k).join(' ');
    return runEffect(ctx, vfx, id, env);
  };
  // (Stage M fix: looked up each time, so they follow this screen's seat.)
  const SIDE_TINT = new Proxy({}, { get: (_, who) => (who === HUMAN ? '#ffd98a' : '#a9c6ff') });
  // The Warlords' colours, for banners planted at Dusk (yours crimson, the enemy's blue).
  const BANNER_TINT = new Proxy({}, { get: (_, who) => (who === HUMAN ? '#c0303a' : '#3a66c8') });
  const boxOf = (el) => (el ? box(el) : null);
  // (Stage FX1, part 6: reaching a Renown milestone (every 10) pulses the Warlord's dial once, with the new ten.)
  function milestone(who, before, after) {
    if (before == null || after == null || Math.floor(after / 10) <= Math.floor(before / 10)) return;
    const d = dialEl(who)?.parentElement;
    if (!d) return;
    d.classList.remove('milestone'); void d.offsetWidth; d.classList.add('milestone');
    d.dataset.milestone = String(Math.floor(after / 10) * 10);
    setTimeout(() => d.classList.remove('milestone'), 1000);
  }
  // V3: a Warlord's banner ripples when its Warlord gains Renown or takes damage (not in low motion).
  function ripple(who) {
    const el = q(`[data-banner="${who}"]`);
    if (!el || settings().lowMotion) return;
    el.animate([{ transform: 'rotate(0deg) skewX(0deg)' }, { transform: 'rotate(1.6deg) skewX(-3deg) scaleY(1.01)', offset: 0.25 }, { transform: 'rotate(-1.2deg) skewX(2.4deg)', offset: 0.55 }, { transform: 'rotate(0.5deg) skewX(-1deg)', offset: 0.8 }, { transform: 'rotate(0deg) skewX(0deg)' }], { duration: 900, easing: 'ease-out', composite: 'add' });
  }
  // V3: the map crossfades to its scorched twin as the Last Battle begins (about 1.2 s, on the Last Battle beat).
  // (Stage X3: as it scorches, the Last Battle sweeps the held Locations away, each burning from its edges inward; the
  // Wilds' labels fade; the Last Battle's own label, line and embers fade in after; the lanes take its look.)
  let sweeping = null;
  function scorch(ctx) {
    const el = q('.map-scorch');
    const runs = [];
    if (hold?.lb) {
      const { map, late, wilds } = hold.lb;
      hold.lb = null;
      map.classList.add('last-battle');
      for (const w of wilds) runs.push(ctx.anim(w, [{ opacity: 1 }, { opacity: 0 }], { duration: 600 }).then(() => w.remove()));
      for (const t of late) { runs.push(ctx.anim(t, [{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 900, fill: 'both' }).then(() => { t.style.opacity = ''; })); }
      [...hold.tiles.keys()].forEach((uid, i) => runs.push(ctx.wait(i * 140).then(() => leave(ctx, uid))));
    }
    if (el) { el.style.opacity = ''; runs.push(ctx.anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 1200, easing: 'ease-in-out' })); }
    sweeping = Promise.all(runs);
    return sweeping;
  }
  const boxesOf = (sel) => [...stage.querySelectorAll(sel)].map((el) => box(el));

  // --- Cinematics (5.9) -------------------------------------------------------------------------------------------
  // The board dims around the moment and slim letterbox bars slide in; the caption sits in the lower bar. A click
  // skips the rest of the cinematic straight to its result; low motion plays a short version.
  let lastCaption = '';
  let cine = null;   // the cinematic playing: { name, skip }
  function cineOpen(f = centre) {
    let dim = stage.querySelector('.cine-dim');
    if (!dim) {
      dim = document.createElement('div');
      dim.className = 'cine-dim';
      const top = document.createElement('div'); top.className = 'cine-bar top';
      const bot = document.createElement('div'); bot.className = 'cine-bar bottom';
      bot.innerHTML = '<span class="cine-caption"></span>';
      stage.append(dim, top, bot);
      const lm = settings().lowMotion;
      dim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: lm ? 150 : 350, fill: 'forwards' });
      if (!lm) {
        top.animate([{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }], { duration: 350, easing: 'ease-out', fill: 'forwards' });
        bot.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 350, easing: 'ease-out', fill: 'forwards' });
      }
    }
    cineFocus(f);
  }
  function cineFocus(f) {
    const dim = stage.querySelector('.cine-dim');
    if (dim && f) { dim.style.setProperty('--fx', `${Math.round(f.cx)}px`); dim.style.setProperty('--fy', `${Math.round(f.cy)}px`); }
  }
  function cineCaption(text) { const el = stage.querySelector('.cine-caption'); if (el) el.textContent = text ?? ''; }
  function cineClose() {
    for (const el of stage.querySelectorAll('.cine-dim, .cine-bar')) {
      const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
      a.finished.then(() => el.remove(), () => el.remove());
    }
  }
  // A card dropping in from above (the Wyrm), or descending slowly through light (Aldric); gone as it lands.
  async function dropIn(ctx, card, to, { from = -760, dur = 300, fade = false } = {}) {
    const w = 200; const h = 280;
    const el = add(card ? renderCard(card, { size: 'mini' }) : '', to.cx - w / 2, to.cy - h / 2, 'ghost');
    await ctx.anim(el, [
      { transform: `translateY(${from}px) scale(1.25)`, opacity: fade ? 0 : 1, filter: fade ? 'brightness(2.2)' : 'none' },
      { transform: 'translateY(-10px) scale(0.84)', opacity: 1, filter: 'brightness(1)', offset: 0.85 },
      { transform: 'translateY(0) scale(0.82)', opacity: 1 },
    ], { duration: dur, easing: fade ? 'cubic-bezier(.3,.1,.3,1)' : 'cubic-bezier(.6,0,.9,.5)' });
    el.remove();
  }
  // The Last Battle's banner: unrolls across the middle, then settles into the map's label.
  async function lbBanner(ctx, short = false) {
    const el = add('<div class="banner-title">THE LAST BATTLE</div><div class="banner-sub">All Renown +50% · dominance at Dusk +5</div>', 790, 450, 'banner cine-banner');
    if (short) { await ctx.anim(el, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 800 }); el.remove(); return; }
    const lbl = q('.lb-label');
    const to = lbl ? box(lbl) : { cx: 790, cy: 440 };
    await ctx.anim(el, [{ transform: 'translate(-50%,-50%) scaleX(0.02)', opacity: 1 }, { transform: 'translate(-50%,-50%) scaleX(1)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' });
    await ctx.wait(800);
    await ctx.anim(el, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(-50%,-50%) translate(${to.cx - 790}px, ${to.cy - 450}px) scale(0.7)`, opacity: 0 }], { duration: 600, easing: 'ease-in' });
    el.remove();
  }
  // Cards fly from the Draw Pile into the hand (yours face up, the enemy's as backs).
  async function flyDrawn(ctx, who, uids) {
    const pile = pileEl(who, 1);
    const from = pile ? box(pile) : (who === HUMAN ? { cx: 1215, cy: 1010 } : { cx: 1184, cy: 57 });
    const runs = [];
    const low = settings().lowMotion;
    if (who === HUMAN) {
      // (Stage X1: each card lifts off the Draw Pile and flies its curve into its place in the fan, one after another.)
      uids.forEach((u, i) => {
        const el = q(`.hand-card[data-uid="${u}"]`);
        if (!el) return;
        const b = box(el);
        el.style.opacity = '';
        const base = getComputedStyle(el).transform; const fan = base === 'none' ? '' : base;
        const ox = from.cx - b.cx; const oy = from.cy - b.cy;
        if (low) { runs.push(ctx.anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: i * 60, fill: 'none' })); return; }
        const fr = flightFrames(-ox, -oy, { weight: 'light', scale0: 0.32, scale1: 1, tilt: -6 }).map((f) => ({ ...f, transform: `${fan} translate(${ox}px, ${oy}px) ${f.transform}` }));
        runs.push(ctx.anim(el, fr, { duration: flightMs(Math.hypot(ox, oy), 'light'), delay: i * 160, fill: 'backwards', easing: 'linear' }));   // (PT1: each card's landing seen)
      });
    } else {
      const hand = q('[data-region="enemy-hand"]');
      const to = hand ? box(hand) : foeHand();
      uids.forEach((u, i) => {
        const el = add(cardBack('back-ghost'), from.cx - 23, from.cy - 32, 'ghost');
        runs.push((async () => { await ctx.wait(i * 80); await fly(ctx, el, from, to, { weight: 'light', scale1: 0.8, fadeOut: true, lowMotion: low }); el.remove(); })());
      });
    }
    await Promise.all(runs);
  }


  // --- The beats for one action ------------------------------------------------------------------------------
  // prev and next are the states before and after; the board shows next. held: numbers shown at their old
  // values until their beat lands.
  const resultWord = (how) => ({ renown: 'by Renown', 'out of creatures': 'no creatures left' }[how] ?? '');
  // Stage X3: a wash of painted light across the map (Dawn: warm, from the east; Dusk: amber ebbing to violet, from the
  // west). Low motion: a fade in place.
  function mapSweep(ctx, kind) {
    const map = q('[data-region="map"]');
    if (!map) return null;
    const el = document.createElement('div');
    el.className = `map-sweep ${kind}`;
    map.appendChild(el);
    const low = settings().lowMotion;
    const frames = low ? [{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }]
      : kind === 'dawn' ? [{ opacity: 0, transform: 'translateX(60%)' }, { opacity: 1, offset: 0.35 }, { opacity: 0, transform: 'translateX(-60%)' }]
        : [{ opacity: 0, transform: 'translateX(-60%)' }, { opacity: 1, offset: 0.4 }, { opacity: 0.0, transform: 'translateX(60%)' }];
    return ctx.anim(el, frames, { duration: kind === 'dawn' ? 1300 : 1200, easing: 'ease-in-out', fill: 'none' }).then(() => el.remove());
  }
  // Stage X3: the creatures that ready at Dawn stay Spent (tilted, dimmed) until the Dawn beat turns them upright.
  let readying = [];
  function readiedTokens() { return readying.filter((t) => t.isConnected); }
  function readyAll(ctx, instant = false) {
    const list = readiedTokens();
    readying = [];
    list.forEach((t, i) => {
      const go = () => { t.classList.remove('spent', 'held-spent'); if (t.dataset.wasReady === '1') t.classList.add('ready'); };
      if (instant || settings().lowMotion) go(); else setTimeout(go, ctx.ms(i * 60));
    });
    return ctx.wait(instant ? 0 : 400 + list.length * 60);
  }
  function beatsFor(prev, next, events) {
    const beats = [];
    const held = { renown: { [HUMAN]: prev.players[HUMAN].renown, [AI]: prev.players[AI].renown }, gold: { [HUMAN]: prev.players[HUMAN].gold, [AI]: prev.players[AI].gold } };
    const prevCard = (who, space) => prev.players[who].row[space];
    const prevLoc = new Map(prev.locations.map((l) => [l.uid, l]));
    const cardIn = (st, uid) => [...st.players[HUMAN].hand, ...st.players[AI].hand].find((c) => c.uid === uid);
    let focus = centre;
    let lastAttack = null;
    // (A beat may belong to a cinematic: cine names it; the first and last beats open and close it.)
    let activeCine = null;
    // (Stage X3: a big moment's beat is gold: its line is said, in gold, once its effect has landed.)
    // (Stage U: a Quest's gold line is its reward's: "X complete: Y joins your hand", once the card has landed.)
    const GOLD = (kind, caption, extra) => ['prime', 'legendary', 'lastBattle', 'reward'].includes(kind) || (kind === 'summon' && !!extra.cineFirst);
    let curEv = null;   // (Stage FX1: each beat knows its event, so independent beats can be grouped to play together.)
    const B = (kind, caption, run, gl, extra = {}) => beats.push({ kind, caption, run, gl, ev: curEv, gold: GOLD(kind, caption, extra), ...(activeCine && !extra.cine ? { cine: activeCine } : {}), ...extra });
    const where = (who, space) => { const el = cell(who, space); return el ? box(el) : centre; };
    const whereCell = where;
    const handPos = (who, uid) => {
      if (who === AI) return foeHand();
      const i = prev.players[HUMAN].hand.findIndex((c) => c.uid === uid);
      const pos = handLayout(prev.players[HUMAN].hand.length)[i];
      return pos ? { cx: pos.cx, cy: HAND.y + 280 - 140 * pos.k } : { cx: 800, cy: 940 };
    };
    // A number landing; a stat on a card flashes as it changes (card design v4: the tab's number).
    const setText = (el, v) => {
      if (!el) return;
      el.textContent = String(v);
      const tab = el.closest?.('.tab');
      if (tab && vfx?.on && !settings().lowMotion) tab.animate([{ filter: 'brightness(1)', transform: 'scale(1)' }, { filter: 'brightness(2.2) drop-shadow(0 0 6px #ffb070)', transform: 'scale(1.25)', offset: 0.3 }, { filter: 'brightness(1)', transform: 'scale(1)' }], { duration: 500 });
    };
    // A creature's stat tabs on the board (for effects on the Health or Attack tab).
    const tabAt = (who, lane, which) => { const el = q(`[data-cell="${who}:${lane}"] .slot-card .${which}`); return el ? box(el) : undefined; };

    const gl = !!vfx?.on;
    // With the effects layer, Armour shows at the impact of the attack, Riposte or effect that follows it.
    const armourAt = new Map();
    const merged = new Set();
    if (gl) {
      let run = [];
      events.forEach((e, i) => {
        if (e.type === 'armour') { run.push(i); return; }
        if (run.length && ['attack', 'riposte', 'effect'].includes(e.type)) { armourAt.set(i, run.map((j) => events[j])); run.forEach((j) => merged.add(j)); }
        run = [];
      });
    }
    const armourFor = (ei, who, space) => (armourAt.get(ei) ?? []).filter((a) => a.who === who && a.space === space).reduce((n, a) => n + a.prevented, 0);
    // Where a card's effect comes from: the creature, or the card just shown (a React, an Event, a Strat).
    let castFrom = null;
    let lastSummon = null;
    const pileBox = (who) => (pileEl(who, 3) ? box(pileEl(who, 3)) : centre);
    // A dominance's Renown is shown with it (the banner, then the ribbon): that renown event is merged in.
    const mergedRenown = new Set();

    for (const [ei, e0] of events.entries()) {
      // (Stage U: a Campaign reward is summoned from the hand; its arrival keeps the Campaign Creature's moment.)
      const e = e0.type === 'summoned' && next.players[e0.who].row[e0.space]?.campaignCreature ? { ...e0, type: 'campaignArrived' } : e0;
      curEv = e;
      switch (e.type) {
        case 'summoned': {
          const card = next.players[e.who].row[e.space] ?? cardIn(prev, e.uid);
          lastSummon = { who: e.who, space: e.space };
          B('summon', `${NAME[e.who]} summoned ${e.name} (Level ${e.level})${e.active ? ': Ambush, it arrives Active' : ''}.`, async (ctx) => {
            const t = token(e.who, e.space);
            if (t) t.style.opacity = '0';
            focus = where(e.who, e.space);
            await slide(ctx, renderCard(card, { size: 'mini' }), handPos(e.who, e.uid), focus, { scaleTo: 0.82 });
            if (t) { t.style.opacity = ''; await ctx.anim(t, [{ transform: 'translateY(-10px)', opacity: 0.6 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 220, fill: 'none' }); }
          }, LEGEND_CINE.has(cinematicFor(card)) ? async (ctx) => {
            // 5.9: the Ashen Wyrm arrives (a cinematic; its On Summon breath follows in it). (Stage X2: and the Deepmaw,
            // rising out of the Drowned Reach: each Legendary has its own.)
            const cine = CINEMATICS[cinematicFor(card)];
            const t = token(e.who, e.space);
            if (t) t.style.opacity = '0';
            focus = where(e.who, e.space);
            await fxRun(ctx, settings().lowMotion ? cine.low : cine.full, {
              anchors: anchors({ dst: focus }), els: { dst: t }, tint: accentOf(card),
              hooks: {
                cineOpen: () => cineOpen(focus),
                drop: () => dropIn(ctx, card, focus, { dur: 300 }),
                arrive: () => { if (t) t.style.opacity = ''; },
                fadeIn: () => { if (t) { t.style.opacity = ''; return ctx.anim(t, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'none' }); } return null; },
              },
            });
          } : async (ctx) => {
            const t = token(e.who, e.space);
            if (t) t.style.opacity = '0';
            focus = where(e.who, e.space);
            const from = handPos(e.who, e.uid);
            const lane = cell(e.who, e.space);
            const lb = lane ? box(lane) : focus;
            const av = attackVars(card);
            // (Stage X1: the summon by the card's weight: Light, Mid, Heavy; the card's flight is the motion system's.)
            const sw = card?.series === 'Heavy' ? 'heavy' : card?.series === 'Light' ? 'light' : 'medium';
            await fxRun(ctx, sw === 'heavy' ? 'summon.heavy' : sw === 'light' ? 'summon.light' : 'summon', {
              anchors: anchors({ src: from, dst: focus, laneA: { ...lb, cy: 170 }, laneB: { ...lb, cy: 730 } }), els: { dst: t }, tint: card ? accentOf(card) : '#c7a15a',
              flags: { heavy: sw === 'heavy', ambush: !!(e.active && card?.keywords?.ambush), gust: av.flags.gust },
              hooks: {
                arcIn: () => (card ? arcIn(ctx, renderCard(card, { size: 'mini' }), from, focus, { dur: 300, weight: sw }) : null),
                arrive: () => { if (t) t.style.opacity = ''; },
              },
            });
            // (Stage N2: a card's own arrival moment, like the Deepmaw rising on its water surge.)
            const own = arrivalEffectFor(card) ?? (card?.id === 'vastwing' ? 'card.vastwing.arrive' : null);
            if (own) await fxRun(ctx, own, { anchors: anchors({ dst: focus }), els: { dst: t }, tint: card ? accentOf(card) : '#c7a15a' });
            // (Stage NC4: the Bastion Golem's aura: a stone shield sigil on each creature of its own beside it.)
            if (card?.besideAura) {
              const row = next.players[e.who].row;
              const near = [e.space - 1, e.space + (card.width ?? 1)].filter((x) => row[x] && x >= 0);
              await Promise.all(near.map((x) => fxRun(ctx, 'card.bastion-golem.aura', { anchors: anchors({ dst: where(e.who, x) }), els: {}, hooks: {} })));
            }
          }, LEGEND_CINE.has(cinematicFor(card)) ? { cine: cinematicFor(card), cineFirst: true } : {});
          if (LEGEND_CINE.has(cinematicFor(card))) activeCine = cinematicFor(card);
          break;
        }
        case 'primeSummon': {
          // Stage P: summoned at its Prime. A gold flare on the card and its Level well, and the +1 Renown rising
          // to the Warlord (its renown event is shown here).
          const ri = events.findIndex((x, k) => k > ei && x.type === 'renown' && x.kind === 'prime' && x.who === e.who);
          const rn = ri >= 0 ? events[ri] : null;
          if (rn) mergedRenown.add(ri);
          const before = held.renown[e.who];
          if (rn) held.renown[e.who] += rn.amount;
          const after = held.renown[e.who];
          const lvlOf = (t) => t?.querySelector('.cv-level') ?? null;
          const landRenown = (ctx, dial) => {
            if (!rn) return null;
            setText(dial, after);
            ripple(e.who);
            return dial ? Promise.all([pulse(ctx, warlordEl(e.who)), ink(ctx, `+${rn.amount} Renown`, box(dial), 'renown')]) : null;
          };
          B('prime', `${NAME[e.who]} summoned ${e.name} at its Prime${rn ? `: +${rn.amount} Renown` : ''}.`, async (ctx) => {
            const t = token(e.who, e.space);
            const dial = dialEl(e.who);
            setText(dial, before);
            focus = where(e.who, e.space);
            if (t) {
              const glow = settings().lowMotion
                ? [{ filter: 'drop-shadow(0 0 0 rgba(255,200,90,0))' }, { filter: 'drop-shadow(0 0 14px rgba(255,200,90,.9))', offset: 0.5 }, { filter: 'drop-shadow(0 0 0 rgba(255,200,90,0))' }]
                : [{ filter: 'brightness(1)', transform: 'scale(1)' }, { filter: 'brightness(1.6) drop-shadow(0 0 18px rgba(255,200,90,.95))', transform: 'scale(1.06)', offset: 0.35 }, { filter: 'brightness(1)', transform: 'scale(1)' }];
              const lv = lvlOf(t);
              await Promise.all([ctx.anim(t, glow, { duration: 520, fill: 'none' }), lv ? ctx.anim(lv, [{ filter: 'brightness(1)' }, { filter: 'brightness(2.4) drop-shadow(0 0 8px #ffd77a)', offset: 0.4 }, { filter: 'brightness(1)' }], { duration: 520, fill: 'none' }) : null]);
            }
            if (!settings().lowMotion && rn) await ribbon(ctx, focus, dial, e.who === HUMAN ? '#ffd98a' : '#a9c6ff');
            await landRenown(ctx, dial);
          }, async (ctx) => {
            const t = token(e.who, e.space);
            const dial = dialEl(e.who);
            setText(dial, before);
            focus = where(e.who, e.space);
            const lv = lvlOf(t);
            await fxRun(ctx, settings().lowMotion ? 'e.prime.low' : 'e.prime', {
              anchors: anchors({ dst: focus, lvl: lv ? box(lv) : focus, dial: dial ? box(dial) : centre }), els: { dst: t }, tint: '#f2c46a',
              hooks: { tick: () => { landRenown(ctx, dial); } },
            });
          });
          break;
        }
        case 'campaignArrived': {
          B('legendary', `${e.name}, a Campaign Creature, arrives!`, async (ctx) => {
            const t = token(e.who, e.space);
            focus = where(e.who, e.space);
            if (t) t.style.opacity = '0';
            const glow = add('', focus.cx, focus.y - 40, 'pillar');
            await ctx.anim(glow, [{ opacity: 0, transform: 'translateX(-50%) scaleY(0.2)' }, { opacity: 1, transform: 'translateX(-50%) scaleY(1)', offset: 0.4 }, { opacity: 0.8, offset: 0.7 }, { opacity: 0 }], { duration: 1500 });
            if (t) { t.style.opacity = ''; await ctx.anim(t, [{ transform: 'translateY(-40px) scale(1.15)', opacity: 0, filter: 'brightness(2)' }, { transform: 'translateY(0) scale(1)', opacity: 1, filter: 'brightness(1)' }], { duration: 900, fill: 'none' }); }
          }, async (ctx) => {
            const t = token(e.who, e.space);
            focus = where(e.who, e.space);
            if (t) t.style.opacity = '0';
            const c = next.players[e.who].row[e.space];
            const name = cinematicFor(c);
            if (name === 'aldric') {
              // 5.9: Aldric the Unbroken arrives through a gate of light (a cinematic).
              const opened = !!stage.querySelector('.cine-dim');
              const id = settings().lowMotion && !opened ? CINEMATICS.aldric.low : CINEMATICS.aldric.full;
              await fxRun(ctx, id, {
                anchors: anchors({ dst: focus }), els: { dst: t }, tint: accentOf(c),
                hooks: {
                  cineOpen: () => cineOpen(focus),
                  descend: () => dropIn(ctx, c, focus, { from: -300, dur: 700, fade: true }),
                  arrive: () => { if (t) t.style.opacity = ''; },
                  fadeIn: () => { if (t) { t.style.opacity = ''; return ctx.anim(t, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'none' }); } return null; },
                },
              });
              return;
            }
            await fxRun(ctx, 'legendary', {
              anchors: anchors({ dst: focus }), els: { dst: t }, tint: c ? accentOf(c) : '#c9a64a',
              hooks: { arrive: () => { if (t) t.style.opacity = ''; } },
            });
          }, (() => {
            const c = next.players[e.who].row[e.space];
            if (cinematicFor(c) !== 'aldric') return {};
            // The Quest's completion opened it (if it came in this action); this beat closes it.
            const opened = activeCine === 'aldric';
            activeCine = null;
            return { cine: 'aldric', cineFirst: !opened, cineLast: true };
          })());
          break;
        }
        case 'attack': {
          const a = prevCard(e.who, e.from);
          const foe = e.who === HUMAN ? AI : HUMAN;
          // (Stage NC3-3: a target the Grappling Hook pulled across earlier in the same action is found where it came from.)
          const pulled = events.find((m) => m.type === 'moved' && m.who === foe && m.to === e.target.space && events.indexOf(m) < events.indexOf(e));
          const d = e.target.kind === 'creature' ? prevCard(foe, e.target.space) ?? (pulled ? prevCard(foe, pulled.from) : null) : null;
          lastAttack = { who: e.who, from: e.from };
          const whose = foe === HUMAN ? 'your' : "the enemy's";
          B('attack', `${POSS[e.who]} ${a?.name ?? 'creature'} attacks ${whose} ${d ? d.name : 'Warlord'} for ${e.amount}${e.back ? `; it hits back for ${e.back}` : ''}.`, async (ctx) => {
            const fromBox = where(e.who, e.from);
            const toEl = d ? cell(foe, e.target.space) : warlordEl(foe);
            const toBox = toEl ? box(toEl) : centre;
            focus = toBox;
            const colour = a ? accentOf(a) : '#c7a15a';
            const attacker = token(e.who, e.from) ?? q(`[data-ghost="${e.who}:${e.from}"]`);
            if (attacker && !settings().lowMotion) {
              const dx = (toBox.cx - fromBox.cx) * 0.22; const dy = (toBox.cy - fromBox.cy) * 0.22;
              await ctx.anim(attacker, [{ transform: 'translate(0,0)' }, { transform: `translate(${-dx * 0.15}px, ${-dy * 0.15}px)`, offset: 0.25 }, { transform: `translate(${dx}px, ${dy}px)`, offset: 0.55 }, { transform: 'translate(0,0)' }], { duration: 650, fill: 'none', easing: 'ease-in-out' });
            } else await ctx.wait(250);
            const flash = add('', toBox.x, toBox.y, 'flash');
            flash.style.width = `${toBox.w}px`; flash.style.height = `${toBox.h}px`; flash.style.setProperty('--c', colour);
            const tb = d ? token(foe, e.target.space) ?? q(`[data-ghost="${foe}:${e.target.space}"]`) : null;
            if (tb) setText(tb.querySelector('.tab-h span'), next.players[foe].row[e.target.space]?.currentHealth ?? 0);
            if (e.back) { const ab = token(e.who, e.from); if (ab) setText(ab.querySelector('.tab-h span'), next.players[e.who].row[e.from]?.currentHealth ?? 0); }
            await Promise.all([
              ctx.anim(flash, [{ opacity: 0.85 }, { opacity: 0 }], { duration: 380 }),
              ink(ctx, `−${e.amount}`, toBox, 'dmg'),
              e.back ? ink(ctx, `−${e.back}`, fromBox, 'dmg') : null,
            ]);
          }, async (ctx) => {
            const fromBox = where(e.who, e.from);
            const toEl = d ? cell(foe, e.target.space) : warlordEl(foe);
            const toBox = toEl ? box(toEl) : centre;
            focus = toBox;
            const colour = a ? accentOf(a) : '#c7a15a';
            const av = attackVars(a);
            const guardKind = attackKindOf(a) === 'Arcane' ? 'Ward' : 'Shield';
            // (Stage NC3-4: an attack in The Riven Spire is Arcane: an arcane ribbon runs over it.)
            if (a?.locKind === 'Arcane') fxRun(ctx, 'card.the-riven-spire.pulse', { anchors: anchors({ src: fromBox, dst: toBox }), els: {}, hooks: {} });
            const armour = d ? armourFor(ei, foe, e.target.space) : 0;
            const armourBack = armourFor(ei, e.who, e.from);
            const tb = d ? token(foe, e.target.space) ?? q(`[data-ghost="${foe}:${e.target.space}"]`) : null;
            const ab = token(e.who, e.from) ?? q(`[data-ghost="${e.who}:${e.from}"]`);
            await fxRun(ctx, attackEffectFor(a), {
              anchors: anchors({ src: fromBox, dst: toBox, srcHp: tabAt(e.who, e.from, 'tab-h'), srcAtk: tabAt(e.who, e.from, 'tab-a'),
                dstHp: d ? tabAt(foe, e.target.space, 'tab-h') : undefined, dstAtk: d ? tabAt(foe, e.target.space, 'tab-a') : undefined }), els: { src: ab, dst: tb ?? toEl },
              tint: colour, tint2: d ? accentOf(d) : colour, amount: e.amount,
              flags: { ...av.flags, back: !!e.back, armour: armour > 0, armourBack: armourBack > 0, guard: !!(d && hasGuard(d, guardKind)) },
              vars: { ...av.vars, slash2: d ? attackVars(d).vars.slash2 : 'vfx-slash-crescent', guardSigil: guardKind === 'Shield' ? 'vfx-shield-sigil' : 'vfx-ward-hex' },
              hooks: {
                land: () => {
                  if (tb) setText(tb.querySelector('.tab-h span'), next.players[foe].row[e.target.space]?.currentHealth ?? 0);
                  if (!d) ripple(foe);
                  ink(ctx, `−${e.amount}`, toBox, 'dmg');
                  if (armour) ink(ctx, `Armour −${armour}`, { cx: toBox.cx, cy: toBox.y + 4 }, 'info');
                },
                landBack: () => {
                  const t2 = token(e.who, e.from) ?? q(`[data-ghost="${e.who}:${e.from}"]`);
                  if (t2) setText(t2.querySelector('.tab-h span'), next.players[e.who].row[e.from]?.currentHealth ?? 0);
                  ink(ctx, `−${e.back}`, fromBox, 'dmg');
                  if (armourBack) ink(ctx, `Armour −${armourBack}`, { cx: fromBox.cx, cy: fromBox.y + 4 }, 'info');
                },
              },
            });
          });
          break;
        }
        case 'riposte': {
          const foe = e.who === HUMAN ? AI : HUMAN;
          B('riposte', `Riposte: ${POSS[e.who].toLowerCase()} ${prevCard(e.who, e.space)?.name ?? 'creature'} deals ${e.amount} back.`, async (ctx) => {
            const from = where(e.who, e.space);
            const to = lastAttack ? where(lastAttack.who, lastAttack.from) : centre;
            await Promise.all([tag(ctx, 'RIPOSTE', from), ink(ctx, `−${e.amount}`, to, 'dmg')]);
          }, async (ctx) => {
            const from = where(e.who, e.space);
            const to = lastAttack ? where(lastAttack.who, lastAttack.from) : centre;
            const rc = prevCard(e.who, e.space);
            const armour = lastAttack ? armourFor(ei, lastAttack.who, lastAttack.from) : 0;
            await fxRun(ctx, 'riposte', {
              anchors: anchors({ src: from, dst: to, srcAtk: tabAt(e.who, e.space, 'tab-a'), dstHp: lastAttack ? tabAt(lastAttack.who, lastAttack.from, 'tab-h') : undefined }),
              els: { src: token(e.who, e.space), dst: lastAttack ? token(lastAttack.who, lastAttack.from) : null },
              tint: rc ? accentOf(rc) : '#c7a15a', amount: e.amount,
              hooks: {
                tag: () => tag(ctx, 'RIPOSTE', from),
                land: () => {
                  const t2 = lastAttack ? token(lastAttack.who, lastAttack.from) : null;
                  if (t2) setText(t2.querySelector('.tab-h span'), next.players[lastAttack.who].row[lastAttack.from]?.currentHealth ?? 0);
                  ink(ctx, `−${e.amount}`, to, 'dmg');
                  if (armour) ink(ctx, `Armour −${armour}`, { cx: to.cx, cy: to.y + 4 }, 'info');
                },
              },
            });
          });
          void foe;
          break;
        }
        case 'armour':
          if (merged.has(ei)) break;
          B('armour', `Armour: ${e.prevented} damage prevented.`, async (ctx) => { await ink(ctx, `Armour −${e.prevented}`, { cx: where(e.who, e.space).cx, cy: where(e.who, e.space).y + 4 }, 'info'); }, async (ctx) => {
            const at = where(e.who, e.space);
            // (Stage X3: the sigil, plates and sparks at the card's top edge, under its "Armour −N".)
            const mark = { cx: at.cx, cy: at.y + 10, x: at.cx - 30, y: at.y - 20, w: 60, h: 60 };
            await fxRun(ctx, 'armour', { anchors: anchors({ dst: at, dstHp: mark }), hooks: { land: () => ink(ctx, `Armour −${e.prevented}`, { cx: at.cx, cy: at.y + 4 }, 'info') } });
          });
          break;
        case 'defeated': {
          const c = prevCard(e.who, e.space) ?? { name: e.name };
          const ghostOf = (at) => {
            let g = q(`[data-ghost="${e.who}:${e.space}"]`);
            if (!g) {
              g = add(prevCard(e.who, e.space) ? renderCard({ ...c, currentHealth: 0 }, { size: 'token', live: true }) : '', at.cx - 82, at.y, 'ghost ghost-token');
              g.dataset.ghost = `${e.who}:${e.space}`;
            }
            g.dataset.burn = 'start';
            return g;
          };
          const burnt = (g) => { if (!g) return; g.dataset.burn = 'done'; g.remove(); };
          B('defeat', `${POSS[e.who]} ${e.name} is defeated.`, async (ctx) => {
            const at = where(e.who, e.space);
            const ghost = ghostOf(at);
            await crumble(ctx, ghost, pileEl(e.who, 3));
            burnt(ghost);
          }, async (ctx) => {
            const at = where(e.who, e.space);
            focus = at;
            const env = {
              anchors: anchors({ dst: at, pile: pileBox(e.who) }), els: { pile: pileEl(e.who, 3) },
              tint: prevCard(e.who, e.space) ? accentOf(c) : '#b8521c', flags: attackVars(c).flags,
              hooks: {
                ghost: () => {
                  const g = ghostOf(at);
                  env.els.ghost = g;
                  env.anchors.card = box(g);
                },
              },
            };
            // (Stage X1: stage E's burn, with its variant by kind: stone, ghostlight, leaves or ice. Stage X3: a Legendary
            // burns on its full 3-lane token, at the legendary weight: a bigger burn and a longer tail.)
            const wide = (prevCard(e.who, e.space)?.width ?? 1) > 1;
            const g0 = q(`[data-ghost="${e.who}:${e.space}"]`);
            if (g0) { const gb = box(g0); env.anchors.card = gb; if (wide) { env.anchors.dst = gb; focus = gb; } }
            // (Stage FX1: the blow's tail fades first, so nothing but the burn sits over the neighbours.)
            if (vfx) fadeRecent(vfx, (id) => /^(attack|riposte|counter|impact|e\.attack|spell|claw|cleave)/.test(id));
            const run = fxRun(ctx, wide ? 'defeat.legendary' : 'defeat', env);
            // (Stage X3: its own Location follows on as the token finishes burning, under the defeat's long tail: one
            // sequence. The Location's beat then waits for that burn rather than starting another.)
            const own = wide ? [...prevLoc.values()].find((l) => l.legendaryUid === e.uid) : null;
            if (own && hold?.tiles.has(own.uid)) { await ctx.wait(1500); hold.leaving.set(own.uid, leave(ctx, own.uid)); }
            await run;
            burnt(env.els.ghost ?? q(`[data-ghost="${e.who}:${e.space}"]`));
          });
          break;
        }
        case 'returned': {
          const c = prevCard(e.who, e.space);
          B('returned', `${POSS[e.who]} ${e.name} returns to ${e.who === HUMAN ? 'your' : 'their'} hand.`, async (ctx) => {
            if (!c) return;
            await slide(ctx, renderCard(c, { size: 'token', live: true }), where(e.who, e.space), e.who === HUMAN ? myHand : foeHand(), { size: 'token', scaleTo: 0.7 });
          }, async (ctx) => {
            const at = where(e.who, e.space);
            await fxRun(ctx, 'returned', { anchors: anchors({ dst: at }), hooks: {
              slide: () => (c ? slide(ctx, renderCard(c, { size: 'token', live: true }), at, e.who === HUMAN ? myHand : foeHand(), { size: 'token', scaleTo: 0.7 }) : null),
            } });
          });
          break;
        }
        case 'effect': {
          const verb = { damage: '−', heal: '+', tempAttack: '+', attack: '+', health: '+', tempHealth: '+' }[e.op];
          const signed = (n) => (n < 0 ? `−${-n}` : `+${n}`);
          // (Stage N: healed fully, a keyword until Dusk, a negative Attack; a target may be the enemy Warlord.)
          const label = (o) => ({ damage: `−${e.amount}`, heal: `+${e.amount}`, fullHeal: 'Healed', tempAttack: `${signed(e.amount)} Attack`, attack: `${signed(e.amount)} Attack`, health: `${signed(e.amount)} Health`, tempHealth: `+${e.amount} Health`, spend: 'Spent', activate: 'Active', returnHand: 'to hand',
            tempKeyword: e.keyword ? `${e.keyword.replace(/^./, (c) => c.toUpperCase())}${e.amount ? ` ${e.amount}` : ''}` : null,
            // (Stage B1: a keyword for good; Frozen.)
            keyword: e.keyword ? `${e.keyword.replace(/^./, (c) => c.toUpperCase())}${e.amount ? ` ${e.amount}` : ''}` : null, freeze: 'Frozen',
            // (Stage B2: Smoke and Mirrors.)
            veil: 'Veiled',
            // (Stage B3: Sanctuary's Ward until Dusk.)
            tempGuard: e.guard ? `${e.guard} until Dusk` : null,
            // (Stage NC3-3: Tamber's Conquest, for good.)
            stats: `+${e.attack ?? 0}/+${e.health ?? 0}`,
            // (Stage NC3-4: Grave Pact, Updraft, Viper's Kiss; Last Rites.)
            grant: grantLabel(e), gainTrigger: 'On Defeat: draw 2' }[o] ?? null);
          if (!e.targets?.length || !label(e.op)) break;
          // (Stage NC3-3: Tamber's Conquest: a Dusk banner-gleam on him and on each creature the Warden boosts.)
          if (cardByName(e.name)?.id === 'hillhold-captain') {
            B('trigger', `${e.name} (Conquest): ${describeOp(e)}${e.targets.length > 1 ? ` to ${e.targets.length} creatures` : ''}.`, async (ctx) => {
              const runs = [];
              for (const t of e.targets) { runs.push(glowTokens(ctx, t.who, [t.space], 'banner-glow', 1100), ink(ctx, label(e.op), where(t.who, t.space), 'info')); }
              await Promise.all(runs);
            });
            break;
          }
          const where = (who, space) => (space == null ? (warlordEl(who) ? box(warlordEl(who)) : centre) : whereCell(who, space));
          const nT = e.targets.length;
          const sideT = e.targets.every((t) => t.who !== e.who) ? 'enemy creatures' : e.targets.every((t) => t.who === e.who) ? `${e.who === HUMAN ? 'your' : 'their'} creatures` : 'creatures';
          B('effect', nT > 1 && e.targets.every((t) => t.space != null) ? `${e.name}: ${describeOp(e)} to ${nT} ${sideT}.` : `${e.name}: ${describeOp(e)}.`, async (ctx) => {
            const runs = [];
            for (const t of e.targets) {
              const at = where(t.who, t.space);
              const tk = token(t.who, t.space);
              if (tk && (e.op === 'damage' || e.op === 'heal')) setText(tk.querySelector('.tab-h span'), next.players[t.who].row[t.space]?.currentHealth ?? 0);
              runs.push(ink(ctx, e.op === 'damage' ? `−${t.dealt ?? e.amount}` : label(e.op), at, e.op === 'damage' ? 'dmg' : e.op === 'heal' ? 'heal' : 'info'));
              if (e.op === 'damage') { const fl = add('', at.x, at.y, 'flash'); fl.style.width = `${at.w}px`; fl.style.height = `${at.h}px`; fl.style.setProperty('--c', '#ff7a4a'); runs.push(ctx.anim(fl, [{ opacity: 0.7 }, { opacity: 0 }], { duration: 380 })); }
            }
            focus = where(e.targets[0].who, e.targets[0].space);
            await Promise.all(runs);
            void verb;
          }, async (ctx) => {
            const srcInfo = cardByName(e.name);
            const onRow = [next, prev].map((st) => st.players[e.who].row.findIndex((x) => x && x.name === e.name)).find((i) => i >= 0);
            const srcCard = onRow != null ? next.players[e.who].row[onRow] ?? prev.players[e.who].row[onRow] : null;
            const locEl = e.kind === 'passive' && e.location ? q(`.loc[data-loc="${e.location}"]`) : null;
            const src = locEl ? box(locEl) : onRow != null ? where(e.who, onRow) : castFrom ?? (e.who === HUMAN ? { ...myHand, w: 200, h: 280 } : { ...foeHand(), w: 200, h: 280 });
            const targets = e.targets.map((t) => ({ box: where(t.who, t.space), el: token(t.who, t.space) }));
            focus = targets[0].box;
            // (Stage X2: the card's own signature for this moment first: an Action's size, an Item used, a Location's passive.)
            const id = signatureFor(e.name, MOMENT_OF_KIND[e.kind]) ?? effectFor(e.op, e.name, e.kind);
            const armour = e.targets.reduce((n, t) => n + armourFor(ei, t.who, t.space), 0);
            await fxRun(ctx, id, {
              anchors: anchors({ src, dst: targets[0].box }), els: { dst: targets[0].el }, targets,
              tint: srcCard ? accentOf(srcCard) : srcInfo ? accentOf(srcInfo.def) : '#c7a15a', amount: e.amount,
              flags: { ...healFlags(e.name), lightning: srcCard ? attackVars(srcCard).flags.lightning : false, armour: armour > 0 },
              hooks: {
                land: () => {
                  for (const t of e.targets) {
                    const at = where(t.who, t.space);
                    const tk = token(t.who, t.space);
                    if (tk && (e.op === 'damage' || e.op === 'heal')) setText(tk.querySelector('.tab-h span'), next.players[t.who].row[t.space]?.currentHealth ?? 0);
                    ink(ctx, e.op === 'damage' ? `−${t.dealt ?? e.amount}` : label(e.op), at, e.op === 'damage' ? 'dmg' : e.op === 'heal' ? 'heal' : 'info');
                    const arm = armourFor(ei, t.who, t.space);
                    if (arm) ink(ctx, `Armour −${arm}`, { cx: at.cx, cy: at.y + 4 }, 'info');
                  }
                },
                // One target after another (Night Raid's Strat makes each enemy Spent in turn).
                landEach: async () => {
                  for (const t of e.targets) {
                    ink(ctx, label(e.op), where(t.who, t.space), 'info');
                    await ctx.wait(160);
                  }
                },
              },
            });
          });
          break;
        }
        case 'trigger': {
          const inCine = !!activeCine;
          const c = e.point === 'defeat' ? prevCard(e.who, e.space) : next.players[e.who].row[e.space] ?? prevCard(e.who, e.space);
          const name = { summon: 'On Summon', defeat: 'On Defeat', dawn: 'On Dawn', dusk: 'On Dusk', rally: 'Rally', attack: 'On Attack', defend: 'On Defend', triumph: 'Triumph', wounded: 'On Wounded', conquest: 'Conquest', action: 'Each Action' }[e.point] ?? 'Trigger';
          // (Stage N: On Dusk and On Dawn pulse in their moment's colour.)
          // (Stage X1: Rally carries gold light on a gust from the creature just summoned to each one it Rallies.)
          // (Stage X2: every trigger point its own moment: On Summon, On Attack, On Defend, On Defeat, On Dawn, On Dusk, Rally.)
          const fx = inCine ? 'trigger.cine' : EFFECTS[`trigger.${e.point}`] ? `trigger.${e.point}` : 'trigger';
          const rallyFrom = e.point === 'rally' && lastSummon ? { ...lastSummon } : null;
          // (Stage X1: a "choose one" summon shows the mode chosen, its words inked beside the creature.)
          const trig = e.mode != null && c ? (c.triggers ?? [c.trigger]).find((x) => x?.choose) : null;
          const modeWords = trig ? (e.mode === 'both' ? 'BOTH' : (() => { try { return effectText(trig.choose[e.mode].ops, trig.choose[e.mode].target); } catch { return `CHOICE ${e.mode + 1}`; } })()) : null;
          B('trigger', `${POSS[e.who]} ${c?.name ?? 'creature'}: ${name}${modeWords ? ` (${modeWords})` : ''}.`, async (ctx) => { await tag(ctx, name.toUpperCase(), where(e.who, e.space)); }, async (ctx) => {
            const at = where(e.who, e.space);
            focus = at;
            const src = rallyFrom ? where(rallyFrom.who, rallyFrom.space) : at;
            await fxRun(ctx, fx, { anchors: anchors({ src, dst: at }), tint: c ? accentOf(c) : '#c7a15a', hooks: { tag: () => tag(ctx, name.toUpperCase(), at) } });
            // (Stage NC3-4: Skreel's wound pays: teal rune-glyphs rise off him. Stage NC4: every card's own moment for the
            // trigger, when it has one: Pip's coins, Orra's stone shield, Rusk's pickpocket, Torva's runes, the Gloamsprite's
            // veil, the Thunderhead's lightning.)
            const own = c ? `card.${c.id}.${e.point}` : null;
            if (own && EFFECTS[own]) await fxRun(ctx, own, { anchors: anchors({ dst: at }), els: {}, hooks: {} });
            if (modeWords) await fxRun(ctx, 'mode.chosen', { anchors: anchors({ dst: at }), hooks: { tag: () => ink(ctx, modeWords.length > 46 ? `${modeWords.slice(0, 44)}…` : modeWords, { cx: at.cx, cy: at.y - 6 }, 'mode') } });
          });
          break;
        }
        // Stage N: the new keywords' moments.
        case 'venom': case 'chill': {
          const c = next.players[e.who].row[e.space] ?? prevCard(e.who, e.space);
          const word = e.type === 'venom' ? 'VENOM' : 'CHILL';
          // (Stage N2: Chill freezes: Spent through the next Dawn.)
          const state = e.type === 'venom' ? 'Spent' : 'Frozen';
          B('trigger', e.type === 'venom' ? `Venom: ${POSS[e.who].toLowerCase()} ${c?.name ?? 'creature'} is made Spent.` : `Chill: ${POSS[e.who].toLowerCase()} ${c?.name ?? 'creature'} is Frozen: it stays Spent at the next Dawn.`, async (ctx) => {
            const at = where(e.who, e.space);
            await Promise.all([tag(ctx, word, at), ink(ctx, state, at, 'info')]);
          }, async (ctx) => {
            const at = where(e.who, e.space);
            focus = at;
            await fxRun(ctx, `kw.${e.type}`, { anchors: anchors({ dst: at }), els: { dst: token(e.who, e.space) }, hooks: { land: () => { tag(ctx, word, at); ink(ctx, state, at, 'info'); } } });
            // (Stage NC3-4: a Cinderwasp's sting drips venom.)
            const stinger = Object.values(prev.players).flatMap((p) => p.row).find((x) => x?.uid === e.by);
            if (e.type === 'venom' && stinger?.id === 'cinderwasp') await fxRun(ctx, 'card.cinderwasp.venom', { anchors: anchors({ dst: at }), els: {}, hooks: {} });
          });
          break;
        }
        // Stage N2: a Frozen creature thaws (at Dawn, still Spent this Round; or made Active by an effect).
        case 'thaw': {
          const c = next.players[e.who].row[e.space];
          B('trigger', e.by === 'dawn' ? `${POSS[e.who]} ${c?.name ?? 'creature'} stays Spent this Round, then thaws.` : `${POSS[e.who]} ${c?.name ?? 'creature'} thaws.`, async (ctx) => {
            await ink(ctx, 'Thawed', where(e.who, e.space), 'info');
          }, async (ctx) => {
            // (Stage X2: the frost crust cracks off and its shards fall.)
            const at = where(e.who, e.space);
            focus = at;
            await fxRun(ctx, 'kw.thaw', { anchors: anchors({ dst: at }), els: { dst: token(e.who, e.space) }, hooks: { land: () => ink(ctx, 'Thawed', at, 'info') } });
          });
          break;
        }
        case 'undying': {
          B('trigger', `${POSS[e.who]} ${e.name} is Undying: it stands again at 1 Health.`, async (ctx) => {
            const at = where(e.who, e.space);
            const tk = token(e.who, e.space);
            if (tk) setText(tk.querySelector('.tab-h span'), 1);
            await Promise.all([tag(ctx, 'UNDYING', at), ink(ctx, '1 Health', at, 'heal')]);
          }, async (ctx) => {
            const at = where(e.who, e.space);
            focus = at;
            await fxRun(ctx, 'kw.undying', { anchors: anchors({ dst: at }), els: { dst: token(e.who, e.space) }, hooks: { land: () => {
              const tk = token(e.who, e.space);
              if (tk) setText(tk.querySelector('.tab-h span'), 1);
              tag(ctx, 'UNDYING', at);
              ink(ctx, '1 Health', at, 'heal');
            } } });
          });
          break;
        }
        case 'frenzy': {
          if (!e.on) break;
          const c = next.players[e.who].row[e.space];
          if (!c) break;
          B('trigger', `Frenzy: ${POSS[e.who].toLowerCase()} ${c.name} has +2 Attack while it's damaged.`, async (ctx) => { await tag(ctx, 'FRENZY', where(e.who, e.space)); }, async (ctx) => {
            const at = where(e.who, e.space);
            await fxRun(ctx, 'kw.frenzy', { anchors: anchors({ dst: at }), hooks: { land: () => {
              const tk = token(e.who, e.space);
              if (tk) setText(tk.querySelector('.tab-a span'), c.attack);
              tag(ctx, 'FRENZY', at);
            } } });
          });
          break;
        }
        case 'tinker': {
          const c = next.players[e.who].row[e.space];
          B('trigger', `${e.name} Tinkers: +1 Attack and +1 Health.`, async (ctx) => { await Promise.all([tag(ctx, 'TINKER', where(e.who, e.space)), ink(ctx, '+1 / +1', where(e.who, e.space), 'heal')]); }, async (ctx) => {
            const at = where(e.who, e.space);
            await fxRun(ctx, 'kw.tinker', { anchors: anchors({ dst: at }), els: { dst: token(e.who, e.space) }, hooks: { land: () => {
              const tk = token(e.who, e.space);
              if (tk && c) { setText(tk.querySelector('.tab-a span'), c.attack); setText(tk.querySelector('.tab-h span'), c.currentHealth); }
              tag(ctx, 'TINKER', at);
              ink(ctx, '+1 / +1', at, 'heal');
            } } });
          });
          break;
        }
        // Stage B1: set 1's keywords, each its own moment (docs/52 section 5).
        case 'unveiled': {
          B('trigger', `${POSS[e.who]} ${e.name} is no longer Veiled.`, async (ctx) => { await ink(ctx, 'Unveiled', where(e.who, e.space), 'info'); }, async (ctx) => {
            const at = where(e.who, e.space);
            await fxRun(ctx, 'kw.unveil', { anchors: anchors({ dst: at }), els: { dst: token(e.who, e.space) }, hooks: { land: () => { token(e.who, e.space)?.closest('.slot-card')?.querySelector('.mk-veil')?.remove(); ink(ctx, 'Unveiled', at, 'info'); } } });
          });
          break;
        }
        case 'drain': {
          if (!(e.healed > 0) && !e.warlord) break;
          const c = next.players[e.who].row[e.space] ?? prevCard(e.who, e.space);
          const words = `${e.healed > 0 ? `+${e.healed}` : ''}${e.warlord ? `${e.healed > 0 ? ' · ' : ''}Warlord +${e.warlord}` : ''}`;
          B('trigger', `Drain: ${POSS[e.who].toLowerCase()} ${c?.name ?? 'creature'} heals ${e.healed}${e.warlord ? `, and its Warlord ${e.warlord}` : ''}.`, async (ctx) => {
            await Promise.all([tag(ctx, 'DRAIN', where(e.who, e.space)), ink(ctx, words, where(e.who, e.space), 'heal')]);
          }, async (ctx) => {
            const at = where(e.who, e.space);
            await fxRun(ctx, 'kw.drain', { anchors: anchors({ src: where(e.from.who, e.from.space), dst: at }), els: { dst: token(e.who, e.space) }, hooks: { land: () => {
              const tk = token(e.who, e.space);
              if (tk && c) setText(tk.querySelector('.tab-h span'), next.players[e.who].row[e.space]?.currentHealth ?? c.currentHealth);
              tag(ctx, 'DRAIN', at);
              ink(ctx, words, at, 'heal');
            } } });
          });
          break;
        }
        case 'regrow': {
          const c = next.players[e.who].row[e.space];
          B('trigger', `Regrow: ${POSS[e.who].toLowerCase()} ${c?.name ?? 'creature'} heals ${e.amount}.`, async (ctx) => { await ink(ctx, `+${e.amount}`, where(e.who, e.space), 'heal'); }, async (ctx) => {
            const at = where(e.who, e.space);
            // (Stage NC4: the Vastwing's own heal-bloom.)
            await fxRun(ctx, c?.id === 'vastwing' ? 'card.vastwing.regrow' : 'kw.regrow', { anchors: anchors({ dst: at }), els: { dst: token(e.who, e.space) }, hooks: { land: () => {
              const tk = token(e.who, e.space);
              if (tk && c) setText(tk.querySelector('.tab-h span'), c.currentHealth);
              tag(ctx, 'REGROW', at);
              ink(ctx, `+${e.amount}`, at, 'heal');
            } } });
          });
          break;
        }
        case 'inspire': {
          const c = next.players[e.who].row[e.space];
          B('trigger', `Inspire ${e.amount}: ${POSS[e.who].toLowerCase()} ${c?.name ?? 'creature'} gives the creatures beside it +${e.amount} Attack.`, async (ctx) => { await tag(ctx, 'INSPIRE', where(e.who, e.space)); }, async (ctx) => {
            const at = where(e.who, e.space);
            const targets = e.targets.map((x) => ({ box: where(x.who, x.space), el: token(x.who, x.space) }));
            await fxRun(ctx, 'kw.inspire', { anchors: anchors({ src: at, dst: targets[0].box }), els: { dst: targets[0].el }, targets, hooks: { land: () => {
              tag(ctx, 'INSPIRE', at);
              for (const x of e.targets) { const r = next.players[x.who].row[x.space]; const tk = token(x.who, x.space); if (tk && r) setText(tk.querySelector('.tab-a span'), r.attack); ink(ctx, `+${e.amount} Attack`, where(x.who, x.space), 'info'); }
            } } });
          });
          break;
        }
        case 'cleave': {
          const a = next.players[e.who].row[e.from] ?? prevCard(e.who, e.from);
          B('trigger', `Cleave: ${POSS[e.who].toLowerCase()} ${a?.name ?? 'creature'} also hits the creatures beside its target for 1.`, async (ctx) => {
            await Promise.all(e.targets.map((x) => ink(ctx, `−${x.dealt}`, where(x.who, x.space), 'dmg')));
          }, async (ctx) => {
            const dst = where(opponentOf(e.who), e.target.space);
            const targets = e.targets.map((x) => ({ box: where(x.who, x.space), el: token(x.who, x.space) }));
            await fxRun(ctx, 'kw.cleave', { anchors: anchors({ src: where(e.who, e.from), dst }), els: { dst: token(opponentOf(e.who), e.target.space) }, targets, hooks: { land: () => {
              tag(ctx, 'CLEAVE', dst);
              for (const x of e.targets) { const tk = token(x.who, x.space); if (tk) setText(tk.querySelector('.tab-h span'), next.players[x.who].row[x.space]?.currentHealth ?? 0); ink(ctx, `−${x.dealt}`, where(x.who, x.space), 'dmg'); }
            } } });
          });
          break;
        }
        case 'exerted': {
          // ("Exerted": the Exert lightning flares on the card as it's played: on its token, or over the hand for an Action.)
          const at = e.space != null ? where(e.who, e.space) : (e.who === HUMAN ? { ...myHand, w: 200, h: 280, x: myHand.cx - 100, y: myHand.cy - 140 } : { ...foeHand(), w: 200, h: 280, x: foeHand().cx - 100, y: foeHand().cy - 140 });
          B('trigger', `${e.name} is played Exerted.`, async (ctx) => { await tag(ctx, 'EXERTED', at); }, async (ctx) => {
            await fxRun(ctx, 'kw.exerted', { anchors: anchors({ dst: at }), els: { dst: e.space != null ? token(e.who, e.space) : null }, hooks: { land: () => tag(ctx, 'EXERTED', at) } });
          });
          break;
        }
        // Stage B2: Siege: a heavier impact on the Warlord, with debris; Overrun: the blow carries through the creature it
        // defeated, in a shockwave, and lands on the Warlord; "can't be healed": the heal greys out and withers.
        case 'siege': {
          const a = next.players[e.who].row[e.from] ?? prevCard(e.who, e.from);
          const foe = opponentOf(e.who);
          const wl = warlordEl(foe) ? box(warlordEl(foe)) : centre;
          B('trigger', `Siege: ${POSS[e.who].toLowerCase()} ${a?.name ?? 'creature'} deals +${e.amount} damage to the Warlord.`, async (ctx) => { await tag(ctx, `SIEGE +${e.amount}`, wl); }, async (ctx) => {
            await fxRun(ctx, 'kw.siege', { anchors: anchors({ src: where(e.who, e.from), dst: wl }), els: { dst: warlordEl(foe) }, hooks: { land: () => tag(ctx, `SIEGE +${e.amount}`, wl) } });
          });
          break;
        }
        case 'overrun': {
          const a = next.players[e.who].row[e.from] ?? prevCard(e.who, e.from);
          const foe = opponentOf(e.who);
          const wl = warlordEl(foe) ? box(warlordEl(foe)) : centre;
          const from = where(foe, e.target.space);
          focus = from;
          B('trigger', `Overrun: ${POSS[e.who].toLowerCase()} ${a?.name ?? 'creature'} carries ${e.amount} on into the Warlord.`, async (ctx) => {
            await Promise.all([tag(ctx, 'OVERRUN', from), ink(ctx, `−${e.amount}`, wl, 'dmg')]);
          }, async (ctx) => {
            await fxRun(ctx, 'kw.overrun', { anchors: anchors({ src: from, dst: wl }), els: { dst: warlordEl(foe) }, hooks: { land: () => { tag(ctx, 'OVERRUN', from); ink(ctx, `−${e.amount}`, wl, 'dmg'); } } });
          });
          break;
        }
        // Stage B3: Foresee: the top cards fan up from the Draw Pile (who sees their faces is the choice's business, not
        // the beat's: these are backs); when they go back, they settle on top and slip under.
        case 'foresee': {
          const pile = pileEl(e.who, 1);
          const at = pile ? box(pile.closest('.pile')) : (e.who === HUMAN ? { ...myHand, w: 120, h: 160, x: myHand.cx - 60, y: myHand.cy - 80 } : foeHand());
          B('trigger', `${e.name}: ${e.who === HUMAN ? 'you look' : `${POSS[e.who]} looks`} at the top ${e.n === 1 ? 'card' : `${e.n} cards`} of the Draw Pile.`, async (ctx) => {
            await tag(ctx, `FORESEE ${e.n}`, at);
          }, async (ctx) => {
            focus = at;
            const backs = [];
            const lift = e.who === HUMAN ? -170 : 170;
            for (let k = 0; k < e.n; k++) {
              const el = add(cardBack(), at.cx, at.cy, 'ghost foresee-back');
              backs.push(ctx.anim(el, [
                { transform: 'translate(-50%, -50%) scale(0.35) rotate(0deg)', opacity: 0 },
                { transform: `translate(calc(-50% + ${(k - (e.n - 1) / 2) * 70}px), calc(-50% + ${lift}px)) scale(0.55) rotate(${(k - (e.n - 1) / 2) * 12}deg)`, opacity: 1, offset: 0.55 },
                { transform: `translate(calc(-50% + ${(k - (e.n - 1) / 2) * 70}px), calc(-50% + ${lift}px)) scale(0.55) rotate(${(k - (e.n - 1) / 2) * 12}deg)`, opacity: 0 },
              ], { duration: 1300, delay: k * 90 }).then(() => el.remove()));
            }
            backs.push(fxRun(ctx, 'effect.foresee', { anchors: anchors({ dst: { ...at, cy: at.cy + lift * 0.6 } }), hooks: { land: () => tag(ctx, `FORESEE ${e.n}`, at) } }));
            await Promise.all(backs);
          });
          break;
        }
        case 'foreseen': {
          const pile = pileEl(e.who, 1);
          const at = pile ? box(pile.closest('.pile')) : centre;
          const say = [e.top ? `${e.top} back on top` : '', e.bottom ? `${e.bottom} to the bottom` : ''].filter(Boolean).join(', ');
          B('trigger', `${e.name}: ${say || 'the cards go back'}.`, async (ctx) => { await ink(ctx, say ? say.toUpperCase() : 'BACK ON TOP', at, 'info'); });
          break;
        }
        // Stage B3: a card returns from the Released Pile: a ghostlight rises off the pile and the card drifts to the hand.
        case 'recalled': {
          const pile = pileEl(e.who, 3);
          const from = pile ? box(pile.closest('.pile')) : centre;
          const to = e.who === HUMAN ? { ...myHand, w: 200, h: 280, x: myHand.cx - 100, y: myHand.cy - 140 } : { ...foeHand(), w: 120, h: 160 };
          B('trigger', `${e.by}: ${e.name} returns from ${POSS[e.who].toLowerCase()} Released Pile to ${e.who === HUMAN ? 'your' : POSS[e.who].toLowerCase()} hand.`, async (ctx) => {
            await tag(ctx, 'RETURNED', from);
          }, async (ctx) => {
            focus = from;
            const card = e.who === HUMAN ? next.players[HUMAN].hand.find((c) => c.uid === e.uid) : null;
            const el = add(card ? renderCard(card, { size: 'mini' }) : cardBack(), from.cx, from.cy, 'ghost recall-card');
            await Promise.all([
              fxRun(ctx, 'effect.recall', { anchors: anchors({ src: from, dst: from }), hooks: { land: () => tag(ctx, 'RETURNED', from) } }),
              ctx.anim(el, [
                { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 0, filter: 'drop-shadow(0 0 24px #9fe8d8) brightness(1.6)' },
                { transform: 'translate(-50%, calc(-50% - 120px)) scale(0.7)', opacity: 1, filter: 'drop-shadow(0 0 30px #9fe8d8) brightness(1.3)', offset: 0.45 },
                { transform: `translate(calc(-50% + ${to.cx - from.cx}px), calc(-50% + ${to.cy - from.cy}px)) scale(0.6)`, opacity: 0, filter: 'drop-shadow(0 0 10px #9fe8d8) brightness(1)' },
              ], { duration: 1400 }).then(() => el.remove()),
            ]);
          });
          break;
        }
        // Stage B3: Nessa: the Shield or Ward cracks and falls away.
        case 'guardStripped': {
          const c = next.players[e.who].row[e.space] ?? prevCard(e.who, e.space);
          const at = where(e.who, e.space);
          const g = (c?.guard ?? (c?.tempGuard)) || 'guard';
          B('trigger', `${e.by}: ${POSS[e.who].toLowerCase()} ${c?.name ?? 'creature'} loses its Shield and Ward until Dusk.`, async (ctx) => { await tag(ctx, 'GUARD BROKEN', at); }, async (ctx) => {
            focus = at;
            await fxRun(ctx, 'effect.guardStrip', { anchors: anchors({ dst: at }), els: { dst: token(e.who, e.space) }, hooks: { land: () => tag(ctx, `${String(g).toUpperCase()} BROKEN`, at) } });
          });
          break;
        }
        // Stage B3: Sanctuary: a holy dome closes over the creature being attacked; the blow will land on it.
        case 'noDamage': {
          const c = next.players[e.who].row[e.space] ?? prevCard(e.who, e.space);
          const at = where(e.who, e.space);
          B('trigger', `${e.name}: ${POSS[e.who].toLowerCase()} ${c?.name ?? 'creature'} takes no damage from this attack.`, async (ctx) => { await tag(ctx, 'SANCTUARY', at); }, async (ctx) => {
            focus = at;
            await fxRun(ctx, 'effect.noDamage', { anchors: anchors({ dst: at }), els: { dst: token(e.who, e.space) }, hooks: { land: () => tag(ctx, 'NO DAMAGE', at) } });
          });
          break;
        }
        case 'healBlocked': {
          const c = next.players[e.who].row[e.space] ?? prevCard(e.who, e.space);
          const at = where(e.who, e.space);
          B('trigger', `${POSS[e.who]} ${c?.name ?? 'creature'} can't be healed here.`, async (ctx) => { await tag(ctx, 'NO HEALING', at); }, async (ctx) => {
            await fxRun(ctx, 'effect.healBlocked', { anchors: anchors({ dst: at }), els: { dst: token(e.who, e.space) }, hooks: { land: () => tag(ctx, 'NO HEALING', at) } });
          });
          break;
        }
        case 'attackBonus': {
          if (e.space == null) break;
          // (Stage NC3-3: the Deadeye's bonus against a Frozen target bursts in ice shards on it.)
          if (e.frozenTarget) { B('trigger', `${e.name}: +${e.amount} damage on this attack (its target is Frozen).`, async (ctx) => { const at = where(e.frozenTarget.who, e.frozenTarget.space); await Promise.all([tag(ctx, `+${e.amount} DAMAGE`, where(e.who, e.space)), bits(ctx, at, 'ice-bit', 12, 'shatter')]); }); break; }
          B('trigger', `${e.name}: +${e.amount} damage on this attack.`, async (ctx) => { await tag(ctx, `+${e.amount} DAMAGE`, where(e.who, e.space)); });
          break;
        }
        // --- Stage NC3-1: position and Levels -------------------------------------------------------------
        // A creature moves: a slide with a soft trail (a move), a shove (a push), a root-tendril tug (a pull), a hop
        // (Nimble). The creature stands where it was until its beat (prepare holds a ghost there).
        case 'moved': {
          const who = e.how === 'push' ? 'is pushed' : e.how === 'pull' ? 'is pulled' : 'moves';
          const say = `${e.by ? `${e.by}: ` : ''}${POSS[e.who]} ${e.name} ${who} from lane ${e.from + 1} to lane ${e.to + 1}${e.how === 'nimble' ? ' (Nimble)' : ''}.`;
          B('trigger', say, (ctx) => moveBeat(ctx, e), (ctx) => moveBeat(ctx, e));
          break;
        }
        case 'honed': {
          B('trigger', `${e.by ? `${e.by}: ` : ''}${NAME[e.who]} Hones a card${e.who === HUMAN ? ` (${e.name}, Level ${e.from} to ${e.to}${e.prime ? ', its Prime' : ''})` : ''}.`, (ctx) => honeBeat(ctx, e));
          break;
        }
        case 'nextPrime':
          B('trigger', `${e.name}: ${POSS[e.who].toLowerCase()} next creature this Round counts as summoned at its Prime.`, async (ctx) => { await tag(ctx, 'NEXT SUMMON: PRIME', warlordEl(e.who) ? box(warlordEl(e.who)) : centre); });
          break;
        case 'countsAsPrime':
          B('trigger', `${e.name} counts as summoned at its Prime.`, async (ctx) => { await tag(ctx, '★ COUNTS AS PRIME', where(e.who, e.space)); });
          break;
        case 'banners': {
          B('trigger', `${e.name}: ${POSS[e.who].toLowerCase()} creatures' Might counts double there at Dusk${e.ties ? ', and ties go to them' : ''}.`, async (ctx) => {
            const lanes = lanesHere(next, e.space);
            await Promise.all([tag(ctx, e.ties ? 'MIGHT ×2 · TIES' : 'MIGHT ×2', where(e.who, e.space)), glowTokens(ctx, e.who, lanes, 'banner-glow', 1200)]);
          });
          break;
        }
        case 'renownCutSet': {
          B('trigger', `${e.name}: at the next Dusk ${NAME[e.who]} ${e.who === HUMAN ? 'gain' : 'gains'} ${e.amount} less Renown from dominance.`, async (ctx) => {
            const d = dialEl(e.who);
            await Promise.all([smoke(ctx, d ? box(d) : centre, 0.7), ink(ctx, `−${e.amount} at Dusk`, d ? box(d) : centre, 'info')]);
          });
          break;
        }
        // The cut itself, at Dusk: violet smoke drops out of the Renown ribbon.
        case 'renownCut': {
          B('renown', `${NAME[e.who]} ${e.who === HUMAN ? 'gain' : 'gains'} ${e.amount} less Renown (${e.source}).`, async (ctx) => {
            const d = dialEl(e.who);
            const at = focus ?? centre;
            await Promise.all([smoke(ctx, { cx: (at.cx + (d ? box(d).cx : at.cx)) / 2, cy: (at.cy + (d ? box(d).cy : at.cy)) / 2 }, 1), ink(ctx, `−${e.amount} Renown`, d ? box(d) : at, 'info')]);
          });
          break;
        }
        case 'renown': {
          if (mergedRenown.has(ei)) break;
          const before = held.renown[e.who];
          held.renown[e.who] += e.amount;
          const after = held.renown[e.who];
          B('renown', `${NAME[e.who]}: +${e.amount} Renown (${e.source}).`, async (ctx) => {
            const dial = dialEl(e.who);
            setText(dial, before);
            await ribbon(ctx, focus, dial, e.who === HUMAN ? '#ffd98a' : '#a9c6ff');
            setText(dial, after);
            ripple(e.who);
            milestone(e.who, before, after);
            if (dial) await Promise.all([pulse(ctx, warlordEl(e.who)), ink(ctx, `+${e.amount} Renown`, box(dial), 'renown')]);
          }, async (ctx) => {
            const dial = dialEl(e.who);
            setText(dial, before);
            await fxRun(ctx, e.kind === 'favour' ? 'renown.favour' : 'renown', {
              anchors: anchors({ src: focus, dial: dial ? box(dial) : centre }), tint: e.who === HUMAN ? '#ffd98a' : '#a9c6ff',
              hooks: { tick: () => { setText(dial, after); ripple(e.who); milestone(e.who, before, after); if (dial) { pulse(ctx, warlordEl(e.who)); ink(ctx, `+${e.amount} Renown`, box(dial), 'renown'); } } },
            });
          });
          break;
        }
        case 'gold': {
          const before = held.gold[e.who];
          held.gold[e.who] += e.amount;
          const after = held.gold[e.who];
          if (e.source === 'Dawn') break;
          B('gold', `${NAME[e.who]}: +${e.amount} Gold (${e.source}).`, async (ctx) => {
            const g = goldEl(e.who);
            if (g) { g.lastChild.textContent = String(before); }
            if (g) await ink(ctx, `+${e.amount} Gold`, box(g), 'gold');
            if (g) g.lastChild.textContent = String(after);
          }, async (ctx) => {
            const g = goldEl(e.who);
            if (g) g.lastChild.textContent = String(before);
            await fxRun(ctx, 'gold.gain', {
              anchors: anchors({ src: focus, gold: g ? box(g) : centre }), vars: { coins: Math.min(6, e.amount * 2) },
              hooks: { tick: () => { if (g) { g.lastChild.textContent = String(after); ink(ctx, `+${e.amount} Gold`, box(g), 'gold'); } } },
            });
          });
          break;
        }
        case 'stratSealed': {
          B('strat', `${NAME[e.who]} sealed a Strat.`, async (ctx) => {
            const to = e.target.none ? (e.who === HUMAN ? { cx: 160, cy: 840 } : { cx: 160, cy: 60 }) : where(e.target.who, e.target.space);
            focus = to;
            await slide(ctx, cardBack('back-ghost'), handPos(e.who, e.uid.replace(/^strat-/, '')), to, { size: 'pile', scaleTo: 1 });
          }, async (ctx) => {
            const to = e.target.none ? (e.who === HUMAN ? { cx: 160, cy: 840 } : { cx: 160, cy: 60 }) : where(e.target.who, e.target.space);
            focus = to;
            // Your own Strat takes its Class colour; the enemy's stays plain red wax (its card is hidden).
            const own = e.who === HUMAN ? cardIn(prev, e.uid.replace(/^strat-/, '')) : null;
            await fxRun(ctx, 'strat.seal', { anchors: anchors({ hand: handPos(e.who, e.uid.replace(/^strat-/, '')), dst: to }), tint: own ? accentOf(own) : '#8a1a1e' });
          });
          break;
        }
        case 'stratResolved': {
          const strat = prev.strats.find((x) => x.uid === e.uid);
          B('stratResolve', `${POSS[e.who]} Strat resolves: ${e.name}.`, async (ctx) => {
            const html = strat ? renderCard(strat.card, { size: 'mini' }) : '';
            const el = add(html, 690, 230, 'ghost reveal');
            await ctx.anim(el, [{ transform: 'perspective(800px) rotateY(90deg) scale(0.8)', opacity: 0 }, { transform: 'perspective(800px) rotateY(0deg) scale(1)', opacity: 1, offset: 0.3 }, { transform: 'perspective(800px) rotateY(0deg) scale(1)', opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 2000 });
            el.remove();
          }, async (ctx) => {
            const t = strat?.target;
            const at = t && !t.none && !t.kind && t.who ? where(t.who, t.space) : { cx: 790, cy: 370, x: 690, y: 230, w: 200, h: 280 };
            const reveal = { cx: 790, cy: 370, x: 690, y: 230, w: 200, h: 280 };
            castFrom = reveal;
            const env = {
              anchors: anchors({ dst: at, reveal }), tint: strat ? accentOf(strat.card) : '#8a1a1e',
              hooks: {
                reveal: async () => {
                  const el = add(strat ? renderCard(strat.card, { size: 'mini' }) : '', 690, 230, 'ghost reveal');
                  await ctx.anim(el, [{ transform: 'perspective(800px) rotateY(90deg) scale(0.8)', opacity: 0 }, { transform: 'perspective(800px) rotateY(0deg) scale(1)', opacity: 1, offset: 0.25 }, { transform: 'perspective(800px) rotateY(0deg) scale(1)', opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 1500 });
                  el.remove();
                },
              },
            };
            await fxRun(ctx, 'strat.resolve', env);
          });
          break;
        }
        case 'react': {
          const c = cardIn(prev, e.uid);
          B('react', `${NAME[e.who]} Reacted with ${e.name}.`, async (ctx) => {
            if (c) await slide(ctx, renderCard(c, { size: 'mini' }), handPos(e.who, e.uid), centre, { hold: 450 });
          }, async (ctx) => {
            castFrom = anchors().centre;
            // Where the blow lands (for Parry): the attacked creature, or the Warlord.
            const pd = prev.reactWindow?.pending;
            const blow = pd?.type === 'attack' ? (pd.target.kind === 'creature' ? where(e.who, pd.target.space) : boxOf(warlordEl(e.who))) : null;
            await fxRun(ctx, 'react', { anchors: anchors({ blow: blow ?? centre }), tint: c ? accentOf(c) : '#c7a15a', flags: blow ? reactFlags(e.name) : {},
              hooks: { slide: () => (c ? slide(ctx, renderCard(c, { size: 'mini' }), handPos(e.who, e.uid), centre, { hold: 450 }) : null) } });
          });
          // Stage PT1, part 1: the interrupt. The action stops where the React lands: the React card large, a sharp
          // "interrupted" flash on what it answered, and expected → actual beside the target. Never grouped; held at
          // least 1.5 s at Normal whoever reacted.
          const ir = interruptOf(prev, events, HUMAN);
          if (ir) {
            const run = (ctx) => interruptBeat(ctx, ir, c);
            B('interrupt', `${e.who === HUMAN ? 'You React' : 'Your opponent Reacts'}: ${e.name}`, run, run, { interrupt: ir });
          }
          break;
        }
        case 'event': {
          const c = cardIn(prev, e.uid);
          B('event', `${NAME[e.who]} played ${e.name}${e.favour ? ' (Favour)' : ''}, Releasing ${e.released.length} card${e.released.length === 1 ? '' : 's'}.`, async (ctx) => {
            const runs = e.released.map((u) => { const r = cardIn(prev, u); return r ? slide(ctx, renderCard(r, { size: 'mini' }), handPos(e.who, u), pileEl(e.who, 3) ? box(pileEl(e.who, 3)) : centre, { scaleTo: 0.3 }) : null; });
            if (c) runs.push(slide(ctx, renderCard(c, { size: 'mini' }), handPos(e.who, e.uid), centre, { hold: 400 }));
            await Promise.all(runs);
          }, async (ctx) => {
            // 5.4: the card rises and a candle flares beside it; the Released cards burn in its light; its touch.
            const cardBox = { cx: 790, cy: 400, x: 690, y: 260, w: 200, h: 280 };
            castFrom = cardBox;
            focus = cardBox;
            const down = e.who === HUMAN;
            const env = {
              anchors: anchors({ card: cardBox, candle: { cx: cardBox.x - 46, cy: cardBox.cy - 20, w: 60, h: 120 }, pile: pileBox(e.who),
                horn: { cx: 790, cy: down ? cardBox.y + cardBox.h + 200 : cardBox.y - 200 } }),
              tint: c ? accentOf(c) : '#7a3b70', flags: { ...eventFlags(e.name), favour: !!e.favour }, vars: { hornRot: down ? 90 : -90 },
              lists: { released: [] }, els: { released: [] },
              hooks: {
                rise: () => {
                  if (!c) return null;
                  const from = handPos(e.who, e.uid);
                  env.cardEl = add(renderCard(c, { size: 'mini' }), cardBox.x, cardBox.y, 'ghost');
                  return ctx.anim(env.cardEl, [{ transform: `translate(${from.cx - cardBox.cx}px, ${from.cy - cardBox.cy}px) scale(0.7) rotate(-4deg)`, opacity: 0.4 }, { transform: 'translate(0, -8px) scale(1.02)', opacity: 1, offset: 0.8 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' });
                },
                released: () => {
                  e.released.forEach((u, i) => {
                    const r = cardIn(prev, u);
                    if (!r) return;
                    const side = i % 2 ? 1 : -1;
                    const cx = cardBox.cx + side * (190 + Math.floor(i / 2) * 130);
                    const el = add(renderCard(r, { size: 'mini' }), cx - 100, cardBox.cy - 140, 'ghost released-ghost');
                    el.style.transform = 'scale(0.6)';
                    env.els.released.push(el);
                    env.lists.released.push({ cx, cy: cardBox.cy, x: cx - 60, y: cardBox.cy - 84, w: 120, h: 168 });
                  });
                },
                drop: () => {
                  for (const el of env.els.released) el.remove();
                  if (!env.cardEl) return null;
                  const to = pileBox(e.who);
                  return ctx.anim(env.cardEl, [{ transform: 'none', opacity: 1 }, { transform: `translate(${to.cx - cardBox.cx}px, ${to.cy - cardBox.cy}px) scale(0.25)`, opacity: 0 }], { duration: 240, easing: 'ease-in' }).then(() => env.cardEl.remove());
                },
              },
            };
            await fxRun(ctx, signatureFor(e.name, e.favour ? 'favour' : 'release') ?? 'event', env);
            for (const el of env.els.released) el.remove();
            env.cardEl?.remove();
          });
          break;
        }
        case 'itemBought': {
          const c = e.from === 'market' ? prev.market.onSale : cardIn(prev, e.uid);
          B('item', `${NAME[e.who]} bought ${e.name}.`, async (ctx) => {
            const from = e.from === 'market' ? (q('.market-card') ? box(q('.market-card')) : { cx: 1750, cy: 700 }) : handPos(e.who, e.uid);
            if (c) await slide(ctx, renderCard(c, { size: 'mini' }), from, centre, { hold: 300 });
          }, async (ctx) => {
            const from = e.from === 'market' ? (q('.market-card') ? box(q('.market-card')) : { cx: 1750, cy: 700 }) : handPos(e.who, e.uid);
            // 5.5: then the Item flies to the creature it's used on (stage U: it's always used at once).
            const used = events.slice(ei + 1).find((x) => x.type === 'itemUsed' && x.uid === e.uid);
            const onCreature = used?.target && !used.target.none && used.target.who ? where(used.target.who, used.target.space) : null;
            const to = onCreature ?? centre;
            castFrom = to;
            const g = goldEl(e.who);
            const price = e.price ?? c?.price ?? 0;
            const before = held.gold[e.who];
            held.gold[e.who] -= price;
            const after = held.gold[e.who];
            if (g) g.lastChild.textContent = String(before);
            await fxRun(ctx, signatureFor(e.name, 'bought') ?? 'item.bought', {
              anchors: anchors({ gold: g ? box(g) : centre, market: from }), vars: { coins: Math.min(6, price * 2) },
              hooks: {
                tick: () => { if (g) { g.lastChild.textContent = String(after); if (price) ink(ctx, `−${price} Gold`, box(g), 'gold'); } },
                // (V5: an Item used on a creature is thrown at it; at the enemy, spinning hard, with a trail.)
                slide: () => (!c ? null : onCreature ? throwCard(ctx, renderCard(c, { size: 'mini' }), from, to, used.target.who === e.who ? { spin: 0, trail: '#ffe1a0', dur: 560 } : {}) : slide(ctx, renderCard(c, { size: 'mini' }), from, to, { hold: 300 })),
              },
            });
          });
          break;
        }
        case 'itemUsed':
          if (e.kind === 'Held') B('item', `${e.name} is now held.`, async (ctx) => { if (e.target && !e.target.none) await tag(ctx, e.name.toUpperCase(), where(e.who, e.target.space)); }, async (ctx) => {
            if (!e.target || e.target.none) return;
            const at = where(e.who, e.target.space);
            const info = cardByName(e.name);
            await fxRun(ctx, signatureFor(e.name, 'held') ?? heldEffectFor(e.name), { anchors: anchors({ dst: at }), tint: info ? accentOf(info.def) : '#9a6a3a', hooks: { tag: () => tag(ctx, e.name.toUpperCase(), at) } });
          });
          break;
        case 'locationPlaced': {
          B('location', e.own ? `${e.name} arrives with its Legendary over lanes ${e.start + 1}–${e.start + e.width}.` : `${NAME[e.who]} placed ${e.name} over lanes ${e.start + 1}–${e.start + e.width}.`, async (ctx) => {
            const els = [...stage.querySelectorAll(`[data-loc="${e.uid}"]`)];
            await Promise.all(els.map((el) => ctx.anim(el, [{ clipPath: 'inset(0 100% 0 0)', opacity: 0.4 }, { clipPath: 'inset(0 0 0 0)', opacity: 1 }], { duration: 950, easing: 'ease-out', fill: 'none' })));
          }, async (ctx) => {
            const a = cell(e.who, e.start); const b = cell(e.who, e.start + e.width - 1);
            const ba = a ? box(a) : centre; const bb = b ? box(b) : centre;
            const dst = { x: ba.x, y: 340, w: bb.x + bb.w - ba.x, h: 160, cx: (ba.x + bb.x + bb.w) / 2, cy: 450 };
            // 5.6: ink spreads across the lanes, the label writes itself in, the art settles in faintly.
            const region = q(`.loc[data-loc="${e.uid}"]`);
            const lbl = q(`.loc-label[data-loc="${e.uid}"]`);
            const rb = region ? box(region) : dst;
            const lb = lbl ? box(lbl) : { ...dst, cy: 440 };
            // (Stage X2: the painted dust burst's soft blob is the mask the Location's ink spreads through.)
            const ink = vfx?.textureUrl?.('vfx-dust-burst');
            await fxRun(ctx, 'location', {
              anchors: anchors({ dst: rb, labelL: { ...lb, cx: lb.x }, labelR: { ...lb, cx: lb.x + lb.w } }),
              hooks: {
                paint: () => {
                  if (lbl) ctx.anim(lbl, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 100% 0 0)' }], { duration: 380, fill: 'none' });
                  if (!region) return null;
                  const art = region.querySelector('.loc-art');
                  if (art) ctx.anim(art, [{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }], { duration: 900, fill: 'none' });
                  if (!ink || settings().lowMotion) return ctx.anim(region, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'none' });
                  for (const k of ['maskImage', 'webkitMaskImage']) region.style[k] = `url(${ink})`;
                  for (const k of ['maskRepeat', 'webkitMaskRepeat']) region.style[k] = 'no-repeat';
                  for (const k of ['maskPosition', 'webkitMaskPosition']) region.style[k] = 'center';
                  return ctx.anim(region, [{ maskSize: '0% 0%', webkitMaskSize: '0% 0%' }, { maskSize: '330% 330%', webkitMaskSize: '330% 330%' }], { duration: 650, easing: 'ease-out', fill: 'none' }).then(() => {
                    for (const k of ['maskImage', 'webkitMaskImage', 'maskRepeat', 'webkitMaskRepeat', 'maskPosition', 'webkitMaskPosition']) region.style[k] = '';
                  });
                },
                write: () => (lbl ? ctx.anim(lbl, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420, easing: 'linear', fill: 'none' }) : null),
              },
            });
            // (Stage N2: Stormbreak Crags strikes its lanes with forked lightning as it's placed.)
            const placed = signatureFor(e.name, 'placed') ?? placedEffectFor(e.name);
            if (placed) await fxRun(ctx, placed, { anchors: anchors({ dst: rb, stormL: { ...rb, cx: rb.x, cy: rb.y + rb.h * 0.4 }, stormR: { ...rb, cx: rb.x + rb.w, cy: rb.y + rb.h * 0.45 }, stormL2: { ...rb, cx: rb.x, cy: rb.y + rb.h * 0.7 }, stormR2: { ...rb, cx: rb.x + rb.w, cy: rb.y + rb.h * 0.62 } }) });
          });
          break;
        }
        case 'campaignOrder': {
          const c = cardIn(prev, e.uid);
          B('card', `${NAME[e.who]} gave ${e.name}'s Campaign Order.`, async (ctx) => { if (c) await slide(ctx, renderCard(c, { size: 'mini' }), handPos(e.who, e.uid), centre, { hold: 400 }); }, async (ctx) => {
            castFrom = anchors().centre;
            await fxRun(ctx, signatureFor(e.name, 'order') ?? 'event', { anchors: anchors(), tint: c ? accentOf(c) : '#6d4aa0', hooks: { slide: () => (c ? slide(ctx, renderCard(c, { size: 'mini' }), handPos(e.who, e.uid), centre, { hold: 400 }) : null) } });
          });
          break;
        }
        case 'questProgress': {
          // Stage U (docs/41, interface 1): a point of progress. A small violet mote flies from where it happened to its
          // Campaign's row in the Quest Log, and the bar fills to the new mark; the subtitle says "The Ember Crown: 4 of 8".
          const pq = prev.players[e.who].quests.find((x) => x.uid === e.uid);
          const qname = [next, prev].map((st) => st.players[e.who].quests?.find((x) => x.uid === e.uid)?.name).find(Boolean);
          const need = e.need;
          const k1 = Math.min(e.progress, need);
          const k0 = Math.min(pq?.progress ?? e.progress - 1, need);
          const src = castFrom ?? focus ?? centre;
          const toBar = async (ctx) => {
            const row = q(`.ql-row[data-quid="${CSS.escape(e.uid)}"]`);
            const bar = row?.querySelector('.ql-bar');
            const fill = bar?.querySelector('i');
            if (fill) fill.style.width = `${(k0 / need) * 100}%`;
            const bb = bar ? box(bar) : (row ? box(row) : centre);
            const to = { ...bb, cx: (bb.x ?? bb.cx) + (bb.w ?? 0) * (k1 / need), cy: bb.cy };
            if (!settings().lowMotion) {
              const mote = add('', src.cx - 9, src.cy - 9, 'quest-mote');
              await fly(ctx, mote, src, to, { weight: 'light', land: false, shadow: false, lowMotion: false });
              mote.remove();
            }
            if (fill) { await ctx.anim(fill, [{ width: `${(k0 / need) * 100}%` }, { width: `${(k1 / need) * 100}%` }], { duration: 380, easing: 'ease-out', fill: 'none' }); fill.style.width = `${(k1 / need) * 100}%`; }
            await pulse(ctx, row, '#a283dc');
            return to;
          };
          B('quest', `${qname ?? 'Quest'}: ${k1} of ${need}.`, async (ctx) => { await toBar(ctx); }, async (ctx) => {
            const to = await toBar(ctx);
            const row = q(`.ql-row[data-quid="${CSS.escape(e.uid)}"]`);
            // 5.8: each step stamps the bar.
            await fxRun(ctx, signatureFor(qname, 'step') ?? 'quest', { anchors: anchors({ dst: row ? box(row) : centre, stamp: { ...to, w: 40, h: 40 } }), hooks: { pulse: () => null } });
          });
          break;
        }
        case 'questComplete': {
          // Does Aldric (or another Campaign Creature with a cinematic) arrive in this same action?
          const aldricNext = !!vfx?.on && false /* (stage U: it joins the hand; it's summoned later) */;
          const rowOf = () => q(`.ql-row[data-quid="${CSS.escape(e.uid)}"]`) ?? q(`[data-region="quest-${e.who}"]`);
          B('quest', `${POSS[e.who]} Quest for ${e.name} is complete!`, async (ctx) => { await Promise.all([pulse(ctx, rowOf(), '#c2a6ee'), banner(ctx, 'QUEST COMPLETE', e.name)]); }, async (ctx) => {
            const qe = rowOf();
            const qb = qe ? box(qe) : centre;
            if (aldricNext) {
              // 5.8 and 5.9: the tracker's final mark opens Aldric's cinematic.
              await fxRun(ctx, settings().lowMotion ? CINEMATICS.aldric.low : CINEMATICS.aldric.opening, { anchors: anchors({ dst: qb }),
                hooks: { cineOpen: () => cineOpen(qb), pulse: () => pulse(ctx, qe, '#c2a6ee'), fadeIn: () => pulse(ctx, qe, '#c2a6ee') } });
              return;
            }
            await fxRun(ctx, signatureFor(e.name, 'complete') ?? 'quest', { anchors: anchors({ dst: qb }), flags: { complete: true }, hooks: { pulse: () => Promise.all([pulse(ctx, qe, '#c2a6ee'), banner(ctx, 'QUEST COMPLETE', e.name)]) } });
          }, aldricNext ? { cine: 'aldric', cineFirst: true } : {});
          if (aldricNext) activeCine = 'aldric';
          break;
        }
        case 'campaignReward': {
          // Stage U (rule 6; docs/41, interface 1): the completion's own moment. The row's wax seal breaks, the Campaign
          // Creature's card lifts out of the row and flies into its owner's hand with its permanent-Retain mark; then
          // the gold line: "The Ember Crown complete: Ysolde joins your hand".
          const lc = next.players[e.who].hand.find((c) => c.uid === e.uid);
          const run = async (ctx) => {
            const low = settings().lowMotion;
            const row = q(`.ql-row[data-quid="${CSS.escape(e.quest)}"]`);
            const seal = row?.querySelector('.ql-seal');
            const face = row?.querySelector('.ql-face') ?? row;
            const sb = seal ? box(seal) : null;
            if (sb) {
              const svg = seal.innerHTML;
              const halves = ['l', 'r'].map((side) => add(`<span class="seal-half ${side}">${svg}</span>`, sb.x - 4, sb.y - 4, `seal-break ${e.who === HUMAN ? '' : 'small'}`));
              const flash = add('', sb.cx - 30, sb.cy - 30, 'seal-flash');
              await Promise.all([
                ...halves.map((h, i) => ctx.anim(h, low ? [{ opacity: 1 }, { opacity: 0 }] : [
                  { transform: 'translate(0,0) rotate(0deg) scale(1.6)', opacity: 1 },
                  { transform: `translate(${i ? 3 : -3}px, -2px) rotate(${i ? 8 : -8}deg) scale(1.75)`, opacity: 1, offset: 0.25 },
                  { transform: `translate(${i ? 26 : -26}px, 30px) rotate(${i ? 70 : -70}deg) scale(1.3)`, opacity: 0 },
                ], { duration: low ? 300 : 700, easing: 'cubic-bezier(.3,.6,.4,1)' })),
                ctx.anim(flash, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: 0.3 }, { opacity: 0, transform: 'scale(1.6)' }], { duration: 650 }),
              ]);
              halves.forEach((h) => h.remove()); flash.remove();
            }
            const fb = face ? box(face) : centre;
            if (e.who === HUMAN) {
              const el = q(`.hand-card[data-uid="${CSS.escape(e.uid)}"]`);
              const to = el ? box(el) : { cx: 800, cy: 940 };
              if (lc && !low) {
                // (It lifts out of the row first, growing, a beat in the air with a gold glow, then flies to its place.)
                const up = { cx: fb.cx + 120, cy: fb.cy - 150 };
                const g = add(renderCard(lc, { size: 'mini' }), fb.cx - 100, fb.cy - 140, 'ghost reward-flight');
                await ctx.anim(g, [
                  { transform: 'translate(0,0) scale(.17)', opacity: 0, filter: 'brightness(2.2)' },
                  { transform: `translate(${up.cx - fb.cx}px, ${up.cy - fb.cy}px) scale(.62)`, opacity: 1, filter: 'brightness(1.4) drop-shadow(0 0 22px rgba(255,205,110,.9))', offset: 0.7 },
                  { transform: `translate(${up.cx - fb.cx}px, ${up.cy - fb.cy}px) scale(.62)`, opacity: 1, filter: 'brightness(1.1) drop-shadow(0 0 16px rgba(255,205,110,.8))' },
                ], { duration: 620, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
                g.remove();
                const g2 = add(renderCard(lc, { size: 'mini' }), up.cx - 100, up.cy - 140, 'ghost reward-flight');
                await fly(ctx, g2, up, to, { weight: 'heavy', scale0: 0.62, scale1: 1, lowMotion: false, fill: 'forwards' });
                g2.remove();
              }
              if (el) {
                el.style.opacity = '';
                const mark = el.querySelector('.reward-mark');
                await Promise.all([
                  ctx.anim(el, [{ filter: 'brightness(1.8) drop-shadow(0 0 18px rgba(255,210,120,.95))' }, { filter: 'brightness(1)' }], { duration: 600, fill: 'none' }),
                  mark ? ctx.anim(mark, [{ transform: 'translateX(-50%) scale(1.6)', opacity: 0 }, { transform: 'translateX(-50%) scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'none' }) : null,
                ]);
              }
            } else {
              const chip = q(`.foe-reward[data-uid="${CSS.escape(e.uid)}"]`);
              const to = chip ? box(chip) : foeHand();
              if (chip) chip.style.opacity = '0';
              if (lc && !low) {
                const g = add(renderCard(lc, { size: 'mini' }), fb.cx - 100, fb.cy - 140, 'ghost reward-flight');
                await fly(ctx, g, fb, to, { weight: 'medium', scale0: 0.2, scale1: 0.16, lowMotion: false, fill: 'forwards' });
                g.remove();
              }
              if (chip) { chip.style.opacity = ''; await pulse(ctx, chip, '#e7b25e'); }
            }
          };
          B('reward', `${e.campaign} complete: ${String(e.name).split(',')[0]} joins ${e.who === HUMAN ? 'your' : `${foe()}’s`} hand.`, run, run);
          break;
        }
        // Cards drawn (by an Event, an Order, a trigger, or at Dawn) fly from the Draw Pile.
        // Stage X1: a mulligan's cards leave the hand: each flies from its place in the fan to the Discard Pile.
        case 'mulliganed': {
          B('draw', `${NAME[e.who]} ${e.who === HUMAN ? 'put' : 'puts'} back ${e.n} card${e.n === 1 ? '' : 's'}.`, async (ctx) => { await ctx.wait(120); }, async (ctx) => {
            const pile = pileEl(e.who, 2);
            const to = pile ? box(pile) : centre;
            const low = settings().lowMotion;
            const runs = [];
            if (e.who === HUMAN) {
              const hand = prev.players[HUMAN].hand;
              const lay = handLayout(hand.length);
              e.uids.forEach((u, i) => {
                const k = hand.findIndex((c) => c.uid === u);
                const c = hand[k];
                if (!c || !lay[k]) return;
                const from = { cx: lay[k].cx, cy: (HAND.y ?? 800) + 140 };
                const el = add(renderCard(c, { size: 'mini' }), from.cx - 100, from.cy - 140, 'ghost');
                runs.push((async () => { await ctx.wait(i * 70); await fly(ctx, el, from, to, { weight: 'light', scale1: 0.3, fadeOut: true, lowMotion: low }); el.remove(); })());
              });
            } else {
              const from = foeHand();
              for (let i = 0; i < e.n; i++) {
                const el = add(cardBack('back-ghost'), from.cx - 23, from.cy - 32, 'ghost');
                runs.push((async () => { await ctx.wait(i * 70); await fly(ctx, el, from, to, { weight: 'light', scale1: 0.8, fadeOut: true, lowMotion: low }); el.remove(); })());
              }
            }
            await Promise.all(runs);
          });
          break;
        }
        case 'drew': {
          const n = e.uids.length;
          B('draw', `${NAME[e.who]} ${e.who === HUMAN ? 'draw' : 'draws'} ${n} card${n === 1 ? '' : 's'}${e.name ? ` (${e.name})` : ''}.`, async () => {
            if (e.who === HUMAN) for (const u of e.uids) { const el = q(`.hand-card[data-uid="${u}"]`); if (el) el.style.opacity = ''; }
          }, async (ctx) => {
            const pile = pileEl(e.who, 1);
            await fxRun(ctx, 'draw', { anchors: anchors({ drawPile: pile ? box(pile) : centre }), hooks: { fly: () => flyDrawn(ctx, e.who, e.uids) } });
          });
          break;
        }
        // Energy gained (Desperate Gambit): sparks fly into the Energy pips.
        case 'energy': {
          B('energy', `${NAME[e.who]}: +${e.amount} Energy (${e.name}).`, async (ctx) => { await ctx.wait(200); }, async (ctx) => {
            // (Stage H: into the crystal of the Energy display, yours or theirs.)
            const pips = boxesOf(`[data-region="energy-${e.who}"] .en-crys`);
            const targets = (pips.length ? pips : [boxOf(warlordEl(e.who)) ?? centre]).map((b) => ({ box: b }));
            await fxRun(ctx, 'energy', { anchors: anchors({ src: castFrom ?? centre, dst: targets[0].box }), targets });
          });
          break;
        }
        // A Location expires at Dusk: it burns away like parchment.
        // Stage X2: the Market. An Item's Stock runs out (it burns away on the stall); a new Item is stocked (it arrives
        // in a flare of light and coins).
        case 'marketStockOut': {
          B('item', `${e.name} leaves the Market: its Stock ran out.`, async (ctx) => { await ctx.wait(200); }, async (ctx) => {
            const mc = q('.market-card');
            await fxRun(ctx, 'market.out', { anchors: anchors({ dst: mc ? box(mc) : { cx: 1750, cy: 700, x: 1650, y: 560, w: 200, h: 280 } }) });
          });
          break;
        }
        case 'marketStocked': {
          B('item', `${e.name} is on sale in the Market (Stock ${e.stock}).`, async (ctx) => { await ctx.wait(200); }, async (ctx) => {
            const panel = q('[data-region="market"]');
            const pb = panel ? box(panel) : { cx: 1750, cy: 700, x: 1650, y: 560, w: 200, h: 280 };
            await fxRun(ctx, 'market.stock', { anchors: anchors({ dst: { ...pb, cy: pb.cy + 20 } }), flags: { restock: e.why === 'restock' } });
          });
          break;
        }
        // Stage X2: a Location counts down at Dusk: its tile breathes light and its Rounds label ticks.
        case 'locationTick': {
          B('location', `${e.name}: ${e.roundsLeft} Round${e.roundsLeft === 1 ? '' : 's'} left.`, async (ctx) => { await ctx.wait(200); }, async (ctx) => {
            const region = q(`.loc[data-loc="${e.uid}"]`);
            const lbl = q(`.loc-label[data-loc="${e.uid}"]`);
            const rb = region ? box(region) : centre;
            await fxRun(ctx, 'location.tick', { anchors: anchors({ dst: rb, label: lbl ? box(lbl) : rb }), flags: { last: e.roundsLeft === 1 }, hooks: { pulse: () => (lbl ? pulse(ctx, lbl, e.roundsLeft === 1 ? '#ff7a4a' : '#e8c890') : null) } });
          });
          break;
        }
        case 'locationRemoved': {
          // (Stage X3: one continuous moment: the tile as it was burns away from its edges inward over the Wilds'
          // map art, its label and line fading with it; then its lanes settle into the Wilds. A Legendary's own
          // Location follows straight on from its defeat.)
          const l = prevLoc.get(e.uid);
          B('locationGone', e.razed ? `${e.by}: ${e.name} is razed: its lanes are the Wilds again.` : e.own ? `${e.name} is gone with its Legendary: its lanes are the Wilds again.` : `${e.name} expires: its lanes are the Wilds again.`,
            async (ctx) => { await (hold?.leaving.get(e.uid) ?? leave(ctx, e.uid, { gl: false })); },
            async (ctx) => {
              if (hold?.leaving.has(e.uid)) return hold.leaving.get(e.uid);
              if (hold?.tiles.has(e.uid)) return leave(ctx, e.uid);
              if (!l) return;
              // (Only if the board wasn't held, e.g. a replay: a copy of the tile burns.)
              const x = 24 + l.start * LANE_W + 4; const w = l.width * LANE_W - 8;
              const dst = { x, y: 136, w, h: 622, cx: x + w / 2, cy: 447 };
              const env = { anchors: anchors({ dst, card: dst }), els: {}, hooks: {} };
              const g = add(tileArt(l.card, w), x, 136, 'loc-ghost');
              g.style.width = `${w}px`;
              env.els.ghost = g;
              await fxRun(ctx, 'location.gone', env);
              g.remove();
            });
          break;
        }
        // --- Stage NC3-2 (docs/82): tokens, Dispel, the Elder's cancel, Close Ranks, Raze, Stand Fast, Exhaust -----------
        // A Sapling sprouts with a puff of leaves; Militia march in (dust at their feet); Militia fade at Dusk.
        case 'tokenCreated': {
          // (Stage NC3-4: a Thrall climbs out of the earth where a creature fell; a Cinderwasp flies out of the wounded Monster.)
          if (e.token === 'thrall' || e.token === 'cinderwasp') {
            const thrall = e.token === 'thrall';
            const src = thrall ? null : Object.entries(next.players[e.who].row).find(([, c]) => c?.id === 'cinderwasp-brood' && c.name === e.by)?.[0];
            B('trigger', thrall ? `A Thrall rises for ${NAME[e.who]} in lane ${e.space + 1}.` : `${e.by ? `${e.by}: ` : ''}a Cinderwasp flies out for ${NAME[e.who]} to lane ${e.space + 1}.`, async (ctx) => {
              const at = where(e.who, e.space);
              const tk = token(e.who, e.space);
              const runs = [bits(ctx, at, thrall ? 'bone-bit' : 'ember-bit', 10, thrall ? 'shatter' : 'puff'), tag(ctx, thrall ? 'THRALL' : 'CINDERWASP', at)];
              if (tk && !settings().lowMotion) runs.push(ctx.anim(tk, thrall ? [{ opacity: 0, transform: 'translateY(30px) scale(.8)' }, { opacity: 1, transform: 'translateY(-4px)', offset: 0.6 }, { opacity: 1, transform: 'none' }] : [{ opacity: 0, transform: 'scale(.4) rotate(-20deg)' }, { opacity: 1, transform: 'scale(1.06)', offset: 0.6 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' }));
              await Promise.all(runs);
            }, async (ctx) => {
              const at = where(e.who, e.space);
              const from = src != null ? where(e.who, Number(src)) : at;
              await Promise.all([fxRun(ctx, thrall ? 'card.gravebind-necromancer.thrall' : 'card.cinderwasp-brood.split', { anchors: anchors({ src: from, dst: at }), els: {}, hooks: {} }), tag(ctx, thrall ? 'THRALL' : 'CINDERWASP', at)]);
            });
            break;
          }
          B('trigger', `${e.by ? `${e.by}: ` : ''}a ${e.name} ${e.token === 'militia' ? 'marches in' : 'sprouts'} for ${NAME[e.who]} in lane ${e.space + 1}.`, async (ctx) => {
            const at = where(e.who, e.space);
            const t = token(e.who, e.space);
            const low = settings().lowMotion;
            const runs = [];
            if (t && !low) runs.push(e.token === 'militia'
              ? ctx.anim(t, [{ opacity: 0, transform: `translateY(${e.who === HUMAN ? 40 : -40}px)` }, { opacity: 1, transform: 'translateY(-4px)', offset: 0.55 }, { transform: 'translateY(2px)', offset: 0.75 }, { opacity: 1, transform: 'none' }], { duration: 560, easing: 'ease-out' })
              : ctx.anim(t, [{ opacity: 0, transform: 'scale(.35)', transformOrigin: '50% 100%' }, { opacity: 1, transform: 'scale(1.06)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.3,1.4,.5,1)' }));
            runs.push(bits(ctx, at, e.token === 'militia' ? 'move-dust' : 'leaf-bit', e.token === 'militia' ? 6 : 10, e.token === 'militia' ? 'dust' : 'puff'));
            runs.push(tag(ctx, e.token === 'militia' ? 'MILITIA' : 'SAPLING', at));
            await Promise.all(runs);
          });
          break;
        }
        case 'tokenRemoved': {
          B('trigger', e.why === 'dusk' ? `${POSS[e.who]} ${e.name} ${e.who === HUMAN ? 'go' : 'goes'} home at Dusk.` : `${POSS[e.who]} ${e.name} is a token: it leaves play.`, async (ctx) => {
            const at = where(e.who, e.space);
            await Promise.all([smoke(ctx, at, 0.4), ink(ctx, e.why === 'dusk' ? 'gone home' : 'leaves play', at, 'info')]);
          });
          break;
        }
        // Dispel: threads of light unravel at what it cancels. The Elder Hushwing's cancel: the sealed Strat shatters.
        case 'spellDispelled': {
          B('react', `${e.name}: ${e.target} is cancelled.`, async (ctx) => {
            const at = focus ?? centre;
            await Promise.all([threads(ctx, at), tag(ctx, 'DISPELLED', at)]);
          });
          break;
        }
        case 'spellCancelled': break;
        case 'stratCancelled': {
          const x = prev.strats?.find((y) => y.uid === e.uid);
          B('react', `${e.by}: ${POSS[e.who]} sealed Strat${e.who === HUMAN ? ` (${e.name})` : ''} is cancelled.`, async (ctx) => {
            const at = x && !x.target?.none ? where(x.target.who, x.target.space) : (e.who === HUMAN ? { cx: 160, cy: 840 } : { cx: 160, cy: 60 });
            await Promise.all([bits(ctx, at, 'strat-shard', 12, 'shatter'), tag(ctx, 'STRAT SHATTERED', at)]);
          });
          break;
        }
        // A creature loses its abilities: its keyword line greys (drawn so), with a short unravelling.
        case 'silenced': {
          B('trigger', `${e.by}: ${POSS[e.who]} ${e.name} loses its abilities ${e.until === 'ever' ? 'for good' : 'until the next Dusk'}.`, async (ctx) => {
            const at = where(e.who, e.space);
            await Promise.all([threads(ctx, at, 0.6), tag(ctx, e.until === 'ever' ? 'NO ABILITIES' : 'NO ABILITIES TILL DUSK', at)]);
          });
          break;
        }
        // Close Ranks: a shield-wall shimmer along its player's line; the attack turns to the chosen creature.
        case 'redirected': {
          B('react', `${e.name}: the attack turns to ${POSS[e.who].toLowerCase()} creature in lane ${e.space + 1}.`, async (ctx) => {
            const at = where(e.who, e.space);
            await Promise.all([shieldWall(ctx, e.who, [e.space]), tag(ctx, 'CLOSE RANKS', at)]);
          });
          break;
        }
        case 'warlordShut': {
          B('trigger', `${e.name}: ${POSS[e.who].toLowerCase()} Warlord can't be attacked${e.lanes ? ' from there' : ''} this Round.`, async (ctx) => {
            const lanes = e.lanes ?? Array.from({ length: 8 }, (_, i) => i);
            const w = warlordEl(e.who);
            await Promise.all([shieldWall(ctx, e.who, lanes), tag(ctx, 'SHIELD WALL', w ? box(w) : where(e.who, lanes[0]))]);
          });
          break;
        }
        // Stand Fast: the Rounds counter ticks up with a stone-thud.
        case 'locationExtended': {
          B('location', `${e.by}: ${e.name} lasts ${e.amount} more Round${e.amount === 1 ? '' : 's'} (${e.roundsLeft} left).`, async (ctx) => {
            const lbl = q(`.loc-label[data-loc="${e.uid}"]`);
            const at = lbl ? box(lbl) : centre;
            const runs = [ink(ctx, `+${e.amount} ROUND${e.amount === 1 ? '' : 'S'}`, at, 'info')];
            if (lbl) {
              runs.push(pulse(ctx, lbl, '#e8c890'));
              if (!settings().lowMotion) runs.push(ctx.anim(lbl, [{ transform: 'translateY(-10px)' }, { transform: 'translateY(2px)', offset: 0.55 }, { transform: 'translateY(-1px)', offset: 0.75 }, { transform: 'none' }], { duration: 420, easing: 'ease-in' }));
              runs.push(bits(ctx, { cx: at.cx, cy: at.cy + 14 }, 'move-dust', 5, 'dust'));
            }
            await Promise.all(runs);
          });
          break;
        }
        case 'exhaustRecovered': {
          B('energy', `${e.by}: ${NAME[e.who]} ${e.who === HUMAN ? 'recover' : 'recovers'} an Exhausted point.`, async (ctx) => {
            const d = q(`[data-region="energy-${e.who}"]`);
            if (d) await pulse(ctx, d, '#ffb347');
          });
          break;
        }
        // --- Stage NC3-3 (docs/86): Release triggers, feeding, Shatter, Light Fingers, the Crown, the Letter, the Hook --------
        // Ysra: a wave of light runs from the hand into her Attack; the Oracle's draw glints like a shell.
        case 'releaseGain': {
          B('trigger', `${e.name}: +${e.amount} Attack for good (${e.cards} card${e.cards === 1 ? '' : 's'} Released).`, async (ctx) => {
            const at = where(e.who, e.space);
            await Promise.all([ribbon(ctx, e.who === HUMAN ? myHand : foeHand(), token(e.who, e.space), '#bfe8ff'), glowTokens(ctx, e.who, [e.space], 'release-glow', 900), ink(ctx, `+${e.amount} Attack`, at, 'info')]);
          });
          break;
        }
        case 'releaseDraw': {
          B('trigger', `${e.name}: ${NAME[e.who]} ${e.who === HUMAN ? 'draw' : 'draws'} a card (the first Release this Round).`, async (ctx) => {
            const from = where(e.who, e.space);
            await Promise.all([bits(ctx, from, 'shell-glint', 8, 'puff'), tag(ctx, 'DRAW 1', from)]);
          });
          break;
        }
        // The Ravener: a violet pulse runs from each defeat to it, and its spine lights flare.
        case 'ravenerFeeds': {
          B('trigger', `${e.name} feeds: +${e.attack} Attack${e.health ? ` and +${e.health} Health` : ''}.`, async (ctx) => {
            const from = where(e.from.who, e.from.space);
            const to = where(e.who, e.space);
            await Promise.all([tendril(ctx, from, to, 'pull-tendril violet-pulse'), ctx.wait(300).then(() => Promise.all([glowTokens(ctx, e.who, [e.space], 'spine-flare', 900), ink(ctx, `+${e.attack}${e.health ? `/+${e.health}` : ''}`, to, 'info')]))]);
          });
          break;
        }
        // Shatter: the React's freeze is set now and lands after the attack; the Adapt and Strat crack a Frozen creature.
        case 'freezeAfterSet': {
          B('react', `${e.name}: the attacker will be Frozen after this attack.`, async (ctx) => { await tag(ctx, 'FROZEN AFTER THE ATTACK', where(e.attacker.who, e.attacker.space)); });
          break;
        }
        case 'frozen': {
          if (!e.after) break;
          B('trigger', `${e.by}: ${POSS[e.who]} attacker is Frozen.`, async (ctx) => {
            const at = where(e.who, e.space);
            await Promise.all([bits(ctx, at, 'ice-bit', 10, 'puff'), tag(ctx, 'FROZEN', at)]);
          });
          break;
        }
        case 'shattered': {
          B('effect', `${e.by}: ${POSS[e.who]} Frozen ${e.name} shatters.`, async (ctx) => {
            const at = where(e.who, e.space);
            await Promise.all([bits(ctx, at, 'ice-bit', 14, 'shatter'), tag(ctx, 'SHATTERED', at)]);
          }, async (ctx) => {
            const at = where(e.who, e.space);
            await Promise.all([fxRun(ctx, 'card.shatter.adapt', { anchors: anchors({ src: at, dst: at }), els: { dst: token(e.who, e.space) }, targets: [{ box: at, el: token(e.who, e.space) }], tint: '#bfe8ff', hooks: {} }), bits(ctx, at, 'ice-bit', 14, 'shatter'), tag(ctx, 'SHATTERED', at)]);
          });
          break;
        }
        // Light Fingers: the Item slides out of the enemy's socket and into one of yours.
        case 'itemTaken': {
          B('effect', `${e.by}: ${NAME[e.who]} ${e.who === HUMAN ? 'take' : 'takes'} the ${e.name} (to lane ${e.to.space + 1}).`, async (ctx) => {
            const from = where(e.from.who, e.from.space);
            const to = where(e.to.who, e.to.space);
            await Promise.all([socketFly(ctx, e.item, from, to), tag(ctx, 'STOLEN', to)]);
          });
          break;
        }
        // The Cursed Crown: its giver gains Renown when the crowned creature falls.
        case 'crownFalls': {
          B('trigger', `${e.name}: ${NAME[e.who]} ${e.who === HUMAN ? 'gain' : 'gains'} ${e.amount} Renown.`, async (ctx) => {
            const at = where(e.of, e.space);
            await Promise.all([smoke(ctx, at, 0.8), ink(ctx, `+${e.amount} Renown`, at, 'info')]);
          });
          break;
        }
        // The Intercepted Letter: their cards turn face up (and back again at your next action).
        case 'handSeen': {
          if (e.who !== HUMAN) { B('effect', `${e.name}: they see your hand.`, async (ctx) => { await tag(ctx, 'YOUR HAND IS SEEN', { cx: myHand.cx, y: myHand.cy - 120 }); }); break; }
          B('effect', `${e.name}: their hand is shown until your next action.`, async (ctx) => {
            const chips = [...stage.querySelectorAll('.foe-peek')];
            if (!settings().lowMotion) await Promise.all(chips.map((c, i) => ctx.anim(c, [{ transform: 'rotateY(90deg)' }, { transform: 'rotateY(0deg)' }], { duration: 320, delay: i * 50, easing: 'ease-out' })));
          });
          break;
        }
        case 'handUnseen': break;
        // The Grappling Hook: the hook flies from the holder to its target, then the rope draws it across.
        case 'hookThrown': {
          B('trigger', `${e.name}: ${POSS[e.who]} creature throws its hook.`, async (ctx) => {
            await hookFly(ctx, where(e.who, e.from), where(e.target.who, e.target.space));
          });
          break;
        }
        case 'hookMissed': {
          B('trigger', 'The hook finds no empty space to pull to.', async (ctx) => { await ink(ctx, 'no room to pull', where(e.target.who, e.target.space), 'info'); });
          break;
        }
        // The Watchtower: the beacon flares at Dawn for the player who draws.
        case 'watchtowerDraw': {
          B('location', `${e.name}: ${NAME[e.who]} ${e.who === HUMAN ? 'draw' : 'draws'} ${e.amount} card${e.amount === 1 ? '' : 's'}.`, async (ctx) => {
            const tile = q(`.loc[data-loc="${e.uid}"]`);
            const at = tile ? box(tile) : centre;
            const runs = [tag(ctx, `BEACON · DRAW ${e.amount}`, at)];
            if (tile) runs.push(pulse(ctx, tile, '#ffcf70'), fxRun(ctx, 'card.the-watchtower.pulse', { anchors: anchors({ dst: at, src: at }), els: {}, hooks: {} }));
            await Promise.all(runs);
          });
          break;
        }
        // --- Stage NC3-4 (docs/87): Vesna's Thralls, Territorial, Hex of Forgetting, Victors' Feast, the Heartwood Seed ------
        case 'thrallRises': break;   // (its tokenCreated beat follows, with the Thrall's own moment)
        case 'territorial': {
          B('trigger', `${e.name} (Territorial): alone in its Location, ${describeOp({ op: 'stats', attack: e.attack, health: e.health })}.`, async (ctx) => {
            const at = where(e.who, e.space);
            await Promise.all([bits(ctx, at, 'move-dust', 8, 'dust'), ink(ctx, `+${e.attack}/+${e.health}`, at, 'info')]);
          }, async (ctx) => {
            const at = where(e.who, e.space);
            await fxRun(ctx, 'card.tor-giant.territorial', { anchors: anchors({ dst: at }), els: { dst: token(e.who, e.space) }, hooks: { land: () => ink(ctx, `+${e.attack}/+${e.health}`, at, 'info') } });
          });
          break;
        }
        // --- Stage NC4 (docs/90): Gold lost, the Ledger, Landslide, an aura lost, A Good Bargain's discount ------------------
        case 'goldLost': {
          const before = held.gold[e.who];
          held.gold[e.who] -= e.amount;
          const after = held.gold[e.who];
          B('gold', e.amount ? `${e.name}: ${NAME[e.who]} ${e.who === HUMAN ? 'lose' : 'loses'} ${e.amount} Gold.` : `${e.name}: ${NAME[e.who]} ${e.who === HUMAN ? 'have' : 'has'} no Gold to lose.`, async (ctx) => {
            const g = goldEl(e.who);
            if (g) await ink(ctx, e.amount ? `−${e.amount} Gold` : 'no Gold', box(g), 'gold');
            if (g) g.lastChild.textContent = String(after);
          }, async (ctx) => {
            const g = goldEl(e.who);
            if (!e.amount) { if (g) await ink(ctx, 'no Gold', box(g), 'gold'); return; }
            if (g) g.lastChild.textContent = String(before);
            await fxRun(ctx, 'gold.lost', {
              anchors: anchors({ dst: focus, gold: g ? box(g) : centre }),
              hooks: { tick: () => { if (g) { g.lastChild.textContent = String(after); ink(ctx, `−${e.amount} Gold`, box(g), 'gold'); } } },
            });
          });
          break;
        }
        case 'ledgerGold': {
          B('trigger', `${e.item}: ${NAME[e.who]} ${e.who === HUMAN ? 'gain' : 'gains'} ${e.amount} Gold at Dawn.`, async (ctx) => { await tag(ctx, 'LEDGER', where(e.who, e.space)); }, async (ctx) => {
            const at = where(e.who, e.space);
            const g = goldEl(e.who);
            await Promise.all([tag(ctx, 'LEDGER', at), fxRun(ctx, 'card.merchants-ledger.dawn', { anchors: anchors({ dst: at, gold: g ? box(g) : centre }), els: {}, hooks: {} })]);
          });
          break;
        }
        case 'landslide': {
          const all = [...e.enemy, ...e.own].map((t) => ({ box: where(t.who, t.space), el: token(t.who, t.space) }));
          B('effect', `${e.name}: the ground breaks under the Location${e.ownSpared ? '; your creatures there are spared' : ''}.`, async (ctx) => { await tag(ctx, 'LANDSLIDE', all[0]?.box ?? focus); }, async (ctx) => {
            const at = all[0]?.box ?? focus;
            await Promise.all([fxRun(ctx, 'card.landslide.quake', { anchors: anchors({ dst: at }), targets: all, els: {}, hooks: {} }), tag(ctx, 'LANDSLIDE', at)]);
          });
          break;
        }
        case 'auraLost': {
          B('trigger', `${POSS[e.who]} ${e.name} loses the Health a Bastion Golem gave it.`, async (ctx) => { await tag(ctx, 'AURA LOST', where(e.who, e.space)); });
          break;
        }
        case 'itemDiscountSet': {
          B('effect', `${e.name}: ${NAME[e.who]}'s next Item this Round costs ${e.amount} less Gold.`, async (ctx) => {
            const g = goldEl(e.who);
            await tag(ctx, `NEXT ITEM −${e.amount} GOLD`, g ? box(g) : { cx: centre.cx, cy: centre.cy, y: centre.cy - 18 });
          });
          break;
        }
        case 'enemyReleased': {
          const mine = e.who === HUMAN;
          B('effect', `${e.name}: ${mine ? 'you Release' : 'the enemy Releases'} ${e.card?.name ?? 'a card'}${e.chosenBy !== e.who ? ` (${e.chosenBy === HUMAN ? 'your' : 'their'} choice)` : ''}.`, async (ctx) => {
            const c = e.card;
            const from = mine ? myHand : foeHand();
            const at = { cx: from.cx, cy: from.cy + (mine ? -160 : 140), x: from.cx - 60, y: from.cy + (mine ? -240 : 60), w: 120, h: 160 };
            const runs = [tag(ctx, 'FORGOTTEN', at)];
            if (c) runs.push(slide(ctx, renderCard(c, { size: 'mini' }), from, at, { hold: 500 }).then(() => smoke(ctx, at, 0.7)));
            await Promise.all(runs);
          });
          break;
        }
        case 'feastSet': {
          B('effect', `${e.name}: at the next Dusk, ${NAME[e.who]} ${e.who === HUMAN ? 'draw' : 'draws'} ${e.amount} for each Location ${e.who === HUMAN ? 'you dominate' : 'they dominate'}.`, async (ctx) => { await tag(ctx, 'THE FEAST IS SET', { cx: centre.cx, cy: centre.cy, y: centre.cy - 18 }); });
          break;
        }
        case 'feast': {
          B('effect', `${e.name}: ${NAME[e.who]} ${e.who === HUMAN ? 'draw' : 'draws'} ${e.amount} card${e.amount === 1 ? '' : 's'} (${e.locations} Location${e.locations === 1 ? '' : 's'} dominated).`, async (ctx) => {
            const at = { cx: centre.cx, cy: centre.cy, y: centre.cy - 18 };
            await tag(ctx, `VICTORS' FEAST · DRAW ${e.amount}`, at);
          }, async (ctx) => {
            const at = { ...centre, y: centre.cy - 18 };
            await Promise.all([fxRun(ctx, 'card.victors-feast.dusk', { anchors: anchors({ dst: centre }), els: {}, hooks: {} }), tag(ctx, `VICTORS' FEAST · DRAW ${e.amount}`, at)]);
          });
          break;
        }
        case 'heartwoodGrows': {
          B('trigger', `${e.item}: ${POSS[e.who].toLowerCase()} ${e.name} grows, +${e.attack}/+${e.health} for good.`, async (ctx) => {
            const at = where(e.who, e.space);
            await Promise.all([bits(ctx, at, 'leaf-bit', 10, 'puff'), ink(ctx, `+${e.attack}/+${e.health}`, at, 'info')]);
          }, async (ctx) => {
            const at = where(e.who, e.space);
            await fxRun(ctx, 'card.heartwood-seed.dawn', { anchors: anchors({ dst: at }), els: { dst: token(e.who, e.space) }, hooks: { land: () => ink(ctx, `+${e.attack}/+${e.health}`, at, 'info') } });
          });
          break;
        }
        case 'fizzled':
          // (Stage NC3-2: hushed by a Hushwing: a misty arc closes over the target first.)
          if (/Hushwing/.test(e.why ?? '')) { B('fizzle', `${e.what} fizzled: ${e.why}.`, async (ctx) => { await Promise.all([mistArc(ctx, focus), tag(ctx, 'HUSHED', focus)]); }); break; }
          B('fizzle', `${e.what} fizzled.`, async (ctx) => { await ink(ctx, 'fizzled', focus, 'info'); }, async (ctx) => { await fxRun(ctx, 'fizzle', { anchors: anchors({ dst: focus }), hooks: { wait: () => ink(ctx, 'fizzled', focus, 'info') } }); });
          break;
        case 'pass':
          B('pass', e.endsPhase ? `${NAME[e.who]} passed: the Battle Phase ends.` : `${NAME[e.who]} passed.`, async (ctx) => { await ctx.wait(300); }, async (ctx) => { await fxRun(ctx, 'quiet', { anchors: anchors(), hooks: { wait: () => ctx.wait(300) } }); });
          break;
        case 'retained':
          // (Stage X2: the card kept is marked in the hand: a wax seal and a ribbon of light; Patient's glows gold.)
          B('retain', `${NAME[e.who]} Retained a card${e.patient ? ' (Patient)' : ''}.`, async (ctx) => { await ctx.wait(300); }, async (ctx) => {
            const at = handPos(e.who, e.uid);
            await fxRun(ctx, 'kw.retain', { anchors: anchors({ dst: { ...at, x: at.cx - 70, y: at.cy - 100, w: 140, h: 200 } }), flags: { patient: !!e.patient } });
          });
          break;
        case 'decline':
          B('decline', `${NAME[e.who]} let it happen.`, async (ctx) => { await ctx.wait(200); }, async (ctx) => { await fxRun(ctx, 'quiet', { anchors: anchors(), hooks: { wait: () => ctx.wait(200) } }); });
          break;
        case 'dusk':
          B('dusk', `Round ${e.round} · Dusk.`, async (ctx) => { await banner(ctx, 'DUSK', `Round ${e.round}`, 'dusk'); }, async (ctx) => {
            await fxRun(ctx, 'dusk', { anchors: anchors(), hooks: { banner: () => banner(ctx, 'DUSK', `Round ${e.round}`, 'dusk'), sweep: () => mapSweep(ctx, 'dusk'), candles: () => stage.querySelector('.ambient')?.classList.add('dusk-bright') } });
          });
          break;
        case 'dominance': {
          const l = prevLoc.get(e.uid) ?? next.locations.find((x) => x.uid === e.uid);
          // Its Renown (the next event) is shown with it.
          const rn = events[ei + 1]?.type === 'renown' && events[ei + 1].kind === 'dominance' && events[ei + 1].who === e.who ? events[ei + 1] : null;
          let rBefore = null; let rAfter = null;
          if (rn && vfx?.on) { mergedRenown.add(ei + 1); rBefore = held.renown[e.who]; held.renown[e.who] += rn.amount; rAfter = held.renown[e.who]; }
          B('dominance', `${NAME[e.who]} ${e.who === HUMAN ? 'dominate' : 'dominates'} ${l?.name ?? 'a Location'}.`, async (ctx) => {
            if (!l) return;
            doubledGlow(ctx, prev, l);
            await mightCount(ctx, prev, Array.from({ length: l.width }, (_, i) => l.start + i), l.uid);
            const a = cell(e.who, l.start); const b = cell(e.who, l.start + l.width - 1);
            if (!a || !b) return;
            const ba = box(a); const bb = box(b);
            const el = add('', ba.x, 136, `dominate ${e.who === HUMAN ? 'mine' : 'theirs'}`);
            el.style.width = `${bb.x + bb.w - ba.x}px`;
            focus = { cx: (ba.x + bb.x + bb.w) / 2, cy: e.who === HUMAN ? 640 : 250 };
            await ctx.anim(el, [{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 900 });
          }, async (ctx) => {
            if (!l) return;
            doubledGlow(ctx, prev, l);
            await mightCount(ctx, prev, Array.from({ length: l.width }, (_, i) => l.start + i), l.uid);
            const a = cell(e.who, l.start); const b = cell(e.who, l.start + l.width - 1);
            if (!a || !b) return;
            const ba = box(a); const bb = box(b);
            focus = { cx: (ba.x + bb.x + bb.w) / 2, cy: e.who === HUMAN ? 640 : 250, w: bb.x + bb.w - ba.x, h: TOKEN_H };
            // 5.7: a banner planted on the Location in the winner's colour; its Renown flows to the dial.
            const dial = dialEl(e.who);
            if (dial && rBefore !== null) setText(dial, rBefore);
            const flag = { cx: ba.x + 34, cy: 452, w: 70, h: 145 };
            await fxRun(ctx, 'dominance.scored', { anchors: anchors({ dst: focus, banner: flag, dial: dial ? box(dial) : centre }), sideTint: BANNER_TINT[e.who], flags: { renown: !!rn },
              hooks: {
                highlight: () => {
                  const el = add('', ba.x, 136, `dominate ${e.who === HUMAN ? 'mine' : 'theirs'}`);
                  el.style.width = `${bb.x + bb.w - ba.x}px`;
                  return ctx.anim(el, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 600 });
                },
                tick: () => { if (rn && dial) { setText(dial, rAfter); ripple(e.who); milestone(e.who, rBefore, rAfter); pulse(ctx, warlordEl(e.who)); ink(ctx, `+${rn.amount} Renown`, box(dial), 'renown'); } },
              } });
          });
          break;
        }
        case 'lastBattleDominance':
          if (e.who) B('dominance', `${NAME[e.who]} ${e.who === HUMAN ? 'dominate' : 'dominates'} the Last Battle.`, async (ctx) => {
            await mightCount(ctx, prev, Array.from({ length: 9 }, (_, i) => i), 'lb');
            const el = add('', 30, 136, `dominate ${e.who === HUMAN ? 'mine' : 'theirs'}`);
            el.style.width = '1520px';
            focus = { cx: 790, cy: e.who === HUMAN ? 640 : 250 };
            await ctx.anim(el, [{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 900 });
          }, async (ctx) => {
            await mightCount(ctx, prev, Array.from({ length: 9 }, (_, i) => i), 'lb');
            focus = { cx: 790, cy: e.who === HUMAN ? 640 : 250, w: 1520, h: TOKEN_H };
            await fxRun(ctx, 'dominance.scored', { anchors: anchors({ dst: focus, banner: { cx: 790, cy: 452, w: 70, h: 145 } }), sideTint: BANNER_TINT[e.who], hooks: { highlight: () => {
              const el = add('', 30, 136, `dominate ${e.who === HUMAN ? 'mine' : 'theirs'}`);
              el.style.width = '1520px';
              return ctx.anim(el, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 600 });
            } } });
          });
          break;
        case 'lastBattle':
          B('lastBattle', 'The Last Battle begins!', async (ctx) => {
            const wash = add('', 24, 128, 'wash');
            await Promise.all([scorch(ctx), ctx.anim(wash, [{ opacity: 0 }, { opacity: 0.85, offset: 0.5 }, { opacity: 0 }], { duration: 2000 }), banner(ctx, 'THE LAST BATTLE', 'All Renown +50% · dominance at Dusk +5', 'last')]);
          }, async (ctx) => {
            // 5.9: the Last Battle begins (a cinematic): a war horn, a crimson sky from the edges, the ember storm, the
            // banner unrolling and settling into the map's label.
            const c0 = { ...centre, w: 400, h: 400, x: 590, y: 250 };
            await fxRun(ctx, settings().lowMotion ? CINEMATICS.last.low : CINEMATICS.last.full, {
              anchors: anchors({ hornL: { cx: 24 + 560, cy: 450 }, skyL0: { cx: -320, cy: 450 }, skyL1: { cx: 360, cy: 450 }, skyR0: { cx: 1880, cy: 450 }, skyR1: { cx: 1200, cy: 450 },
                mapBottom: { cx: 790, cy: 780, x: 40, y: 770, w: 1500, h: 20 }, centre: c0 }),
              hooks: { cineOpen: () => cineOpen(c0), banner: () => lbBanner(ctx), bannerShort: () => lbBanner(ctx, true), scorch: () => { scorch(ctx); } },
            });
            await sweeping;
          }, { cine: 'last', cineFirst: true, cineLast: true });
          break;
        case 'dawn':
          if (e.round > 1) B('dawn', `Round ${e.round} · Dawn.`, async (ctx) => { await banner(ctx, 'DAWN', `Round ${e.round}`, 'dawn'); await readyAll(ctx, true); }, async (ctx) => {
            // 5.7 (stage X3): light sweeps the map from the east, warming it; each creature that readies turns upright
            // with a glint; Energy pips refill with sparks, recovered Exert glints; the Round's number lights and, if
            // initiative passed, a ribbon of gold runs from one Warlord to the other.
            const recovered = Math.max(0, prev.players[HUMAN].exhaust.length - next.players[HUMAN].exhaust.length);
            // (Stage H: the sparks land on your Energy crystal; recovered Exert glints on its ready runes.)
            const exerts = boxesOf(`[data-region="energy-${HUMAN}"] .ex-rune.ready`);
            const readied = readiedTokens().map((t) => box(t));
            const ini = next.initiative; const was = prev.initiative;
            const lordBox = (w) => (warlordEl(w) ? box(warlordEl(w)) : centre);
            const rnd = q('.round-n');
            // (The Round's own moment first, so Dawn is the moment named while they play together.)
            await Promise.all([
              fxRun(ctx, 'round.start', { anchors: anchors({ round: rnd ? box(rnd) : centre, lordFrom: lordBox(was), lordTo: lordBox(ini) }), flags: { swap: ini !== was },
                hooks: { number: () => (rnd ? pulse(ctx, rnd, '#ffd89a') : null) } }),
              fxRun(ctx, 'dawn', { anchors: anchors(), lists: { pips: boxesOf(`[data-region="energy-${HUMAN}"] .en-crys`), exerts: recovered ? exerts.slice(-recovered) : [], readied },
                hooks: { banner: () => banner(ctx, 'DAWN', `Round ${e.round}`, 'dawn'), sweep: () => mapSweep(ctx, 'dawn'), ready: () => readyAll(ctx) } }),
            ]);
          });
          break;
        // (Stage X3: the Battle Phase opens: the side with initiative is lit, steel flares at the centre.)
        case 'battlePhase': {
          const side = e.initiative === HUMAN ? 'You have initiative' : `${foe()} has initiative`;
          B('battle', `Round ${e.round} · Battle Phase. ${side}.`, async (ctx) => { await banner(ctx, 'BATTLE', side, 'battle'); }, async (ctx) => {
            const lord = warlordEl(e.initiative);
            await fxRun(ctx, 'battle', { anchors: anchors({ lordTo: lord ? box(lord) : centre }), hooks: { banner: () => banner(ctx, 'BATTLE', side, 'battle') } });
          });
          break;
        }
        // (Stage X3: the match ends as a cinematic: your Warlord floods with gold, or its light drains.)
        case 'gameOver': {
          const win = e.winner === HUMAN;
          const lord = warlordEl(HUMAN);
          B('gameOver', win ? 'Victory!' : e.winner ? 'Defeat.' : 'A draw.', async (ctx) => { await ctx.wait(400); }, async (ctx) => {
            const lb = e.winner || lord ? box(lord ?? stage) : centre;
            const low = settings().lowMotion;
            await fxRun(ctx, low ? 'match.end.low' : win ? 'match.victory' : 'match.defeat', { anchors: anchors({ lord: lb }), flags: { win },
              hooks: { cineOpen: () => cineOpen(centre), banner: () => banner(ctx, win ? 'VICTORY' : e.winner ? 'DEFEAT' : 'A DRAW', resultWord(e.how), win ? 'victory' : 'defeat', 1900), end: () => null } });
            cineClose();
          }, { gold: true });
          break;
        }
        default: break;
      }
    }
    if (activeCine && beats.length) beats[beats.length - 1].cineLast = true;
    return groupBeats(beats);
  }

  // --- Stage FX1: beats that don't depend on each other play together ---------------------------------------------
  // A run of beats with the same group key becomes one beat: its members start a short ripple apart (RIPPLE ms), so the
  // group reads as a wave, under one merged caption. A member is a list of beats played in order (an On Dusk trigger and
  // the effect it causes). Strict order stays wherever one thing causes the next (an attack, its Riposte, a defeat, an
  // On Defeat), because those beats never share a key with their neighbours.
  const RIPPLE = 70;
  function groupKey(b) {
    const e = b.ev;
    if (!e || b.cine || b.gold || MUST_SEE(b)) return null;
    if (b.kind === 'defeat') return 'defeat';
    if (b.kind === 'dominance') return 'dominance';
    if (b.kind === 'effect' && e.kind === 'passive') return 'passive';
    if (b.kind === 'trigger' && (e.point === 'dusk' || e.point === 'dawn')) return `point:${e.point}`;
    if (b.kind === 'trigger' && ['regrow', 'thaw', 'drain', 'inspire'].includes(e.type)) return `kw:${e.type}`;
    if (b.kind === 'location' && e.type === 'locationTick') return 'tick';
    if (b.kind === 'renown' || b.kind === 'gold') return 'pops';
    if (b.kind === 'effect') return `effect:${e.name}:${e.op}`;
    return null;
  }
  // An effect caused by the On Dawn or On Dusk trigger just before it joins that trigger's member.
  const followsTrigger = (b) => b.kind === 'effect' && b.ev?.kind === 'trigger';
  function mergedCaption(key, members) {
    const all = members.flat();
    const strip = (c) => String(c ?? '').replace(/\.$/, '');
    if (key === 'defeat') {
      const names = members.map((m) => m[0].ev?.name ?? 'a creature');
      return `${names.length} creatures are defeated: ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}.`;
    }
    if (key.startsWith('effect:')) {
      const e = all[0].ev;
      const n = all.reduce((k, b) => k + (b.ev?.targets?.length ?? 1), 0);
      const side = all.every((b) => (b.ev?.targets ?? []).every((t) => t.who !== e.who)) ? 'enemy creatures' : all.every((b) => (b.ev?.targets ?? []).every((t) => t.who === e.who)) ? `${e.who === HUMAN ? 'your' : 'their'} creatures` : 'creatures';
      return `${e.name}: ${describeOp(e)} to ${n} ${side}.`;
    }
    return `${[...new Set(all.map((b) => strip(b.caption)))].join(' · ')}.`;
  }
  function groupBeats(beats) {
    const out = [];
    for (let i = 0; i < beats.length;) {
      const key = groupKey(beats[i]);
      if (!key) { out.push(beats[i]); i += 1; continue; }
      const members = [];
      let j = i;
      while (j < beats.length && groupKey(beats[j]) === key) {
        const member = [beats[j]];
        j += 1;
        while (key.startsWith('point:') && j < beats.length && followsTrigger(beats[j])) { member.push(beats[j]); j += 1; }
        // (A defeat carries what it causes: its Gold and Renown, and its On Defeat with that trigger's effects.)
        if (key === 'defeat') {
          const d = member[0].ev;
          const ownOnDefeat = (b) => b.kind === 'trigger' && b.ev?.type === 'trigger' && b.ev.point === 'defeat' && b.ev.uid === d.uid;
          while (j < beats.length && (((beats[j].kind === 'renown' || beats[j].kind === 'gold') && beats[j].ev?.source === `defeating ${d.name}`) || (beats[j].kind === 'quest' && beats[j].ev?.type === 'questProgress') || ownOnDefeat(beats[j]) || (followsTrigger(beats[j]) && member.some(ownOnDefeat)))) { member.push(beats[j]); j += 1; }
        }
        members.push(member);
      }
      if (members.length === 1) { out.push(...members[0]); i = j; continue; }
      const playAll = (pick) => async (ctx) => {
        await Promise.all(members.map(async (m, k) => {
          if (k) await ctx.wait(RIPPLE * k);
          // (Inside a member, consecutive number pops (Gold, Renown, a Quest's step) also land together.)
          const POP = new Set(['renown', 'gold', 'quest']);
          const steps = [];
          for (const b of m) { const last = steps[steps.length - 1]; if (last && POP.has(b.kind) && last.every((x) => POP.has(x.kind))) last.push(b); else steps.push([b]); }
          for (const step of steps) await Promise.all(step.map((b) => Promise.resolve().then(() => pick(b)(ctx)).catch((err) => console.warn('beat failed', b.kind, err))));
        }));
      };
      out.push({ kind: members[0][0].kind, caption: mergedCaption(key, members), run: playAll((b) => b.run), gl: playAll((b) => b.gl ?? b.run), gold: false, group: members.length, ev: members[0][0].ev, evs: members.flat().map((b) => b.ev).filter(Boolean) });
      i = j;
    }
    return out;
  }
  // Stage PT1, part 1: the interrupt beat (see the 'react' case).
  async function interruptBeat(ctx, ir, card) {
    const lord = (who) => boxOf(warlordEl(who));
    const where = (who, space) => { const el = cell(who, space); return el ? box(el) : centre; };
    const tgt = ir.at ? (ir.at.warlord ? lord(ir.at.who) : where(ir.at.who, ir.at.space)) : null;
    const src = ir.attacker ? where(ir.attacker.who, ir.attacker.space) : null;
    const hit = tgt ?? src ?? centre;
    // The React card, large, with its name and mode.
    // (Out of the way of the exchange: on the far side from the attacker and its target.)
    const mid = src && tgt ? (src.cx + tgt.cx) / 2 : hit.cx;
    const big = add(`<div class="ir-label">REACT · ${esc(ir.name)}</div>${card ? renderCard(card, { size: 'full' }) : ''}`, mid < 790 ? 1180 : 60, 150, 'ghost ir-card');
    const flyIn = ctx.anim(big, [{ opacity: 0, transform: 'translateY(40px) scale(0.6) rotate(-6deg)' }, { opacity: 1, transform: 'translateY(-6px) scale(1.04) rotate(1deg)', offset: 0.6 }, { opacity: 1, transform: 'none' }], { duration: 380 });
    // The sharp flash on what was answered: the attacker (or the target of a card) gets a white-red strike and a tag.
    const flashAt = src ?? tgt;
    const flashes = [];
    if (flashAt) fxRun(ctx, 'impact.hit', { anchors: anchors({ dst: flashAt, src: flashAt }), tint: '#ff4a3a' });
    if (flashAt && flashAt.w) {
      const fl = add('', flashAt.x, flashAt.y, 'ir-flash');
      fl.style.width = `${Math.round(flashAt.w)}px`; fl.style.height = `${Math.round(flashAt.h)}px`;
      flashes.push(fl);
      ctx.anim(fl, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0.35, offset: 0.4 }, { opacity: 0.8, offset: 0.55 }, { opacity: 0 }], { duration: 700, fill: 'none' });
      const t = add('INTERRUPTED', flashAt.cx, flashAt.y + Math.min(40, flashAt.h / 3), 'ir-tag');
      flashes.push(t);
      ctx.anim(t, [{ opacity: 0, transform: 'translate(-50%,0) scale(1.6)' }, { opacity: 1, transform: 'translate(-50%,0) scale(1)', offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1500 });
    }
    // The banner beside the target: expected → actual.
    const right = hit.cx < 1100;
    const bx = right ? hit.x + (hit.w || 0) + 14 : hit.x - 14;
    const bn = add(ir.lines.map((l, i) => `<div class="${i ? 'ir-sub' : 'ir-main'}">${esc(l)}</div>`).join(''), bx, Math.max(20, hit.cy - 30), `ir-banner${right ? '' : ' ir-left'}`);
    const base = right ? '' : 'translateX(-100%) ';
    ctx.anim(bn, [{ opacity: 0, transform: `${base}translateX(${right ? -12 : 12}px)` }, { opacity: 1, transform: base || 'none', offset: 0.1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 3200 });
    await flyIn;
    // (1.5 s real at Normal, whatever Normal's factor is; slow and fast scale it.)
    await ctx.wait(Math.ceil(1500 / SPEED.normal));
    await ctx.anim(big, [{ opacity: 1 }, { opacity: 0, transform: 'scale(0.9)' }], { duration: 220 });
    big.remove();
    for (const f of flashes) f.remove();
    // The banner stays a little longer beside the target, while the outcome plays.
    const ms = ctx.skipping ? 0 : ctx.ms(1400);
    setTimeout(() => bn.remove(), ms);
  }

  function tag(ctx, text, at) {
    const el = add(esc(text), at.cx, at.y + 18, 'trigger-tag');
    return ctx.anim(el, [{ opacity: 0, transform: 'translate(-50%, 6px)' }, { opacity: 1, transform: 'translate(-50%, 0)', offset: 0.25 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 800 });
  }



  // --- Stage NC3-2: small particle runs (leaves, dust, Strat shards), unravelling threads, a shield wall -------------
  function bits(ctx, at, cls, n, how = 'puff') {
    const runs = [];
    const low = settings().lowMotion;
    const y0 = how === 'dust' ? (at.y ?? at.cy) + (at.h ?? 160) - 30 : at.cy;
    for (let i = 0; i < (low ? Math.ceil(n / 3) : n); i++) {
      const el = add('', at.cx + (Math.random() - 0.5) * 30, y0, cls);
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.6;
      const r = how === 'shatter' ? 70 + Math.random() * 60 : how === 'dust' ? 30 + Math.random() * 30 : 45 + Math.random() * 45;
      const dx = Math.cos(a) * r; const dy = how === 'dust' ? -10 - Math.random() * 20 : Math.sin(a) * r + (how === 'shatter' ? 40 : -20);
      const rot = (Math.random() - 0.5) * (how === 'shatter' ? 540 : 360);
      runs.push(ctx.anim(el, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.5) rotate(0deg)' }, { opacity: 1, offset: 0.15 }, { opacity: 0, transform: `translate(calc(-50% + ${dx.toFixed(0)}px), calc(-50% + ${dy.toFixed(0)}px)) scale(1) rotate(${rot.toFixed(0)}deg)` }], { duration: low ? 380 : how === 'shatter' ? 900 : 800, delay: i * 18, easing: 'cubic-bezier(.2,.7,.4,1)' }).then(() => el.remove()));
    }
    return Promise.all(runs);
  }
  // Threads of light drawn across a point, then unravelling (Dispel; a creature losing its abilities).
  function threads(ctx, at, k = 1) {
    const runs = [];
    const n = Math.round(7 * k);
    for (let i = 0; i < n; i++) {
      const el = add('', at.cx, at.cy, 'dispel-thread');
      const ang = -60 + (120 * i) / Math.max(1, n - 1) + (Math.random() - 0.5) * 12;
      const drift = (Math.random() - 0.5) * 50;
      runs.push(ctx.anim(el, [{ opacity: 0, transform: `translate(-50%,-50%) rotate(${ang}deg) scaleX(.1)` }, { opacity: 1, transform: `translate(-50%,-50%) rotate(${ang}deg) scaleX(1)`, offset: 0.35 }, { opacity: 0, transform: `translate(calc(-50% + ${drift.toFixed(0)}px), calc(-50% - 50px)) rotate(${ang + 25}deg) scaleX(.2)` }], { duration: settings().lowMotion ? 400 : 1000, delay: i * 40, easing: 'ease-in-out' }).then(() => el.remove()));
    }
    return Promise.all(runs);
  }
  // A misty arc that closes over a target (the Hushwing's hush).
  function mistArc(ctx, at) {
    const el = add('', at.cx, at.cy, 'hush-arc');
    return ctx.anim(el, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.6) rotate(-40deg)' }, { opacity: 0.9, transform: 'translate(-50%,-50%) scale(1) rotate(0deg)', offset: 0.45 }, { opacity: 0, transform: 'translate(-50%,-60%) scale(1.25) rotate(20deg)' }], { duration: settings().lowMotion ? 450 : 1100, easing: 'ease-out' }).then(() => el.remove());
  }
  // A shimmering wall of shields along a side's cells in some lanes (Close Ranks).
  function shieldWall(ctx, who, lanes) {
    const runs = [glowTokens(ctx, who, lanes, 'shield-glow', 1100)];
    for (const l of lanes) {
      const c = cell(who, l);
      if (!c) continue;
      const b = box(c);
      const el = add('', b.cx, who === HUMAN ? b.y + 14 : b.y + b.h - 14, 'shield-wall');
      el.style.width = `${Math.round(b.w - 10)}px`;
      runs.push(ctx.anim(el, [{ opacity: 0, transform: 'translate(-50%,-50%) scaleX(.2)' }, { opacity: 1, transform: 'translate(-50%,-50%) scaleX(1)', offset: 0.3 }, { opacity: 0.8, offset: 0.7 }, { opacity: 0, transform: 'translate(-50%,-50%) scaleX(1.05)' }], { duration: settings().lowMotion ? 500 : 1200, delay: Math.abs(l - lanes[0]) * 40 }).then(() => el.remove()));
    }
    return Promise.all(runs);
  }

  // --- Stage NC3-1: moves, Hone, Might doubled, the Renown cut ------------------------------------------------------
  let moveGhosts = new Map();
  const where = (who, space) => { const el = cell(who, space); return el ? box(el) : centre; };
  // The creature's ghost (as it was) goes from one space to the other; on its last move the real token shows.
  async function moveBeat(ctx, e) {
    const m = moveGhosts.get(e.uid);
    const a = where(e.who, e.from); const b = where(e.who, e.to);
    const low = settings().lowMotion;
    const done = () => { if (!m) return; m.left -= 1; if (m.left <= 0) { m.g.remove(); if (m.t) m.t.style.opacity = ''; moveGhosts.delete(e.uid); } };
    if (!m) { await tag(ctx, e.how === 'nimble' ? 'NIMBLE' : e.how.toUpperCase(), b); return; }
    const x0 = m.dx; const x1 = m.dx + (b.cx - a.cx);
    m.dx = x1;
    const tr = (x, y = 0) => `${x.toFixed(1)}px ${y}px`;
    const g = m.g;
    if (low) { g.style.translate = tr(x1); await ctx.wait(120); done(); return; }
    const runs = [];
    if (e.how === 'push') {
      runs.push(ctx.anim(g, [{ translate: tr(x0) }, { translate: tr(x0 - (x1 - x0) * 0.06), offset: 0.18 }, { translate: tr(x1 + (x1 - x0) * 0.08), offset: 0.7 }, { translate: tr(x1) }], { duration: 420, easing: 'ease-out', fill: 'forwards' }));
      runs.push(dust(ctx, a, x1 > x0 ? -1 : 1));
      runs.push(tag(ctx, 'PUSHED', b));
    } else if (e.how === 'pull') {
      const src = where(opponentOf(e.who), e.to);
      const t = tendril(ctx, src, a);
      await ctx.wait(220);
      runs.push(t, ctx.anim(g, [{ translate: tr(x0) }, { translate: tr(x0 + (x1 - x0) * 0.1), offset: 0.15 }, { translate: tr(x1) }], { duration: 520, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }));
      runs.push(tag(ctx, 'PULLED', b));
    } else if (e.how === 'nimble') {
      runs.push(ctx.anim(g, [{ translate: tr(x0) }, { translate: tr((x0 + x1) / 2, -46), offset: 0.5 }, { translate: tr(x1, 4), offset: 0.85 }, { translate: tr(x1) }], { duration: 460, easing: 'ease-in-out', fill: 'forwards' }));
      runs.push(tag(ctx, 'NIMBLE', b));
    } else {
      // A slide with a soft trail: two fading copies follow it.
      for (const [k, op] of [[1, 0.35], [2, 0.18]]) {
        const c = g.cloneNode(true);
        c.style.opacity = String(op); c.style.pointerEvents = 'none'; c.style.filter = 'blur(2px)';
        g.parentNode.insertBefore(c, g);
        runs.push(ctx.anim(c, [{ translate: tr(x0) }, { translate: tr(x1) }], { duration: 520, delay: 50 * k, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).then(() => c.remove()));
      }
      runs.push(ctx.anim(g, [{ translate: tr(x0) }, { translate: tr(x1) }], { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }));
    }
    await Promise.all(runs);
    g.style.translate = tr(x1);
    done();
  }
  // Dust kicked up behind a shoved creature.
  function dust(ctx, at, dir) {
    const runs = [];
    for (let i = 0; i < 6; i++) {
      const el = add('', at.cx + dir * 20, (at.y ?? at.cy) + (at.h ?? 200) - 30, 'move-dust');
      const dx = dir * (30 + Math.random() * 60); const dy = -10 - Math.random() * 30;
      runs.push(ctx.anim(el, [{ opacity: 0.8, transform: 'translate(-50%,-50%) scale(.5)' }, { opacity: 0, transform: `translate(calc(-50% + ${dx.toFixed(0)}px), calc(-50% + ${dy.toFixed(0)}px)) scale(1.6)` }], { duration: 600, delay: i * 30 }).then(() => el.remove()));
    }
    return Promise.all(runs);
  }
  // A root-tendril from the puller's space to the pulled creature: it lashes out, holds, and drags back.
  function tendril(ctx, from, to, cls = 'pull-tendril') {
    const len = Math.hypot(to.cx - from.cx, to.cy - from.cy);
    const ang = (Math.atan2(to.cy - from.cy, to.cx - from.cx) * 180) / Math.PI;
    const el = add('<i></i>', from.cx, from.cy, cls);
    el.style.width = `${len.toFixed(0)}px`;
    el.style.transform = `rotate(${ang.toFixed(1)}deg)`;
    return ctx.anim(el, [{ clipPath: 'inset(0 100% 0 0)', opacity: 1 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: 0.3 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: 0.55 }, { clipPath: 'inset(0 0 0 100%)', opacity: 0.6 }], { duration: 900, easing: 'ease-in-out' }).then(() => el.remove());
  }
  // Stage NC3-3: an Item flying from one socket to another (Light Fingers).
  function socketFly(ctx, id, from, to) {
    const el = add(`<img src="assets/cards-v3/${esc(id)}.jpg" alt="" draggable="false">`, from.cx, from.y + 20, 'socket-fly');
    const dx = to.cx - from.cx; const dy = to.y - from.y;
    return ctx.anim(el, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.8)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.15)', offset: 0.2 }, { opacity: 1, transform: `translate(calc(-50% + ${dx.toFixed(0)}px), calc(-50% + ${dy.toFixed(0)}px)) scale(1.15)`, offset: 0.8 }, { opacity: 0, transform: `translate(calc(-50% + ${dx.toFixed(0)}px), calc(-50% + ${dy.toFixed(0)}px)) scale(1)` }], { duration: settings().lowMotion ? 400 : 900, easing: 'cubic-bezier(.4,0,.3,1)' }).then(() => el.remove());
  }
  // Stage NC3-3: the Grappling Hook flies out on its rope, then the rope goes taut.
  function hookFly(ctx, from, to) {
    const dx = to.cx - from.cx; const dy = to.cy - from.cy;
    const len = Math.hypot(dx, dy);
    const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
    const rope = add('', from.cx, from.cy, 'hook-rope');
    rope.style.width = `${len.toFixed(0)}px`;
    rope.style.transform = `rotate(${ang.toFixed(1)}deg)`;
    const hook = add('', from.cx, from.cy, 'hook-head');
    const low = settings().lowMotion;
    return Promise.all([
      ctx.anim(rope, [{ clipPath: 'inset(0 100% 0 0)', opacity: 1 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: 0.45 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: low ? 400 : 900, easing: 'ease-out' }).then(() => rope.remove()),
      ctx.anim(hook, [{ opacity: 1, transform: `translate(-50%,-50%) rotate(${ang.toFixed(0)}deg)` }, { opacity: 1, transform: `translate(calc(-50% + ${dx.toFixed(0)}px), calc(-50% + ${dy.toFixed(0)}px)) rotate(${(ang + 360).toFixed(0)}deg)`, offset: 0.45 }, { opacity: 1, transform: `translate(calc(-50% + ${dx.toFixed(0)}px), calc(-50% + ${dy.toFixed(0)}px)) rotate(${(ang + 360).toFixed(0)}deg)`, offset: 0.85 }, { opacity: 0, transform: `translate(calc(-50% + ${dx.toFixed(0)}px), calc(-50% + ${dy.toFixed(0)}px)) rotate(${(ang + 360).toFixed(0)}deg)` }], { duration: low ? 400 : 900, easing: 'ease-out' }).then(() => hook.remove()),
    ]);
  }
  // Hone: the card flashes in the hand and its Level ticks over; gold at its Prime. (The other player's hand: a glint
  // over its backs.)
  async function honeBeat(ctx, e) {
    if (e.who !== HUMAN) { await ink(ctx, 'HONED', foeHand(), 'info'); return; }
    const hc = q(`.hand-card[data-uid="${CSS.escape(e.uid)}"]`);
    if (!hc) return;
    const lv = hc.querySelector('.cv-level span');
    const cls = e.prime ? 'hone-flash prime' : 'hone-flash';
    const flash = document.createElement('div');
    flash.className = cls;
    hc.appendChild(flash);
    if (lv) lv.textContent = String(e.from);
    const low = settings().lowMotion;
    const runs = [ctx.anim(flash, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: low ? 300 : 800 }).then(() => flash.remove())];
    await ctx.wait(low ? 0 : 240);
    if (lv) {
      lv.textContent = String(e.to);
      if (!low) runs.push(ctx.anim(lv.parentElement, [{ transform: 'scale(1)', filter: 'none' }, { transform: 'scale(1.5)', filter: `brightness(2) drop-shadow(0 0 6px ${e.prime ? '#ffd27a' : '#9fd8ff'})`, offset: 0.35 }, { transform: 'scale(1)', filter: 'none' }], { duration: 520 }));
    }
    await Promise.all(runs);
  }
  // Glow on a side's tokens in some lanes for a moment (Raise the Banners).
  function glowTokens(ctx, who, lanes, cls, ms) {
    const els = lanes.map((l) => token(who, l)).filter(Boolean);
    for (const t of els) t.classList.add(cls);
    return ctx.wait(ms).then(() => { for (const t of els) t.classList.remove(cls); });
  }
  // At Dusk, a Location's creatures whose Might counts double glow gold with a banner while it's counted.
  function doubledGlow(ctx, prev, l) {
    for (const who of [HUMAN, AI]) {
      const lanes = Array.from({ length: l.width }, (_, i) => l.start + i).filter((i) => prev.players[who].row[i] && mightDoubled(prev, who, i));
      if (lanes.length) glowTokens(ctx, who, lanes, 'banner-glow', 1400);
    }
  }
  // Violet smoke, falling (the Renown cut).
  function smoke(ctx, at, k = 1) {
    const runs = [];
    const n = Math.round(9 * k);
    for (let i = 0; i < n; i++) {
      const el = add('', at.cx + (Math.random() - 0.5) * 60, at.cy, 'cut-smoke');
      const dx = (Math.random() - 0.5) * 70; const dy = 60 + Math.random() * 90;
      runs.push(ctx.anim(el, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.4)' }, { opacity: 0.85, offset: 0.2 }, { opacity: 0, transform: `translate(calc(-50% + ${dx.toFixed(0)}px), calc(-50% + ${dy.toFixed(0)}px)) scale(1.8)` }], { duration: settings().lowMotion ? 400 : 1100, delay: i * 50, easing: 'ease-in' }).then(() => el.remove()));
    }
    return Promise.all(runs);
  }

  // --- Stage X3: what leaves the board leaves it in one continuous moment -----------------------------------------
  // The board is drawn from the new state before the beats play, so a Location that expires (or goes with its
  // Legendary, or is swept away by the Last Battle) would vanish at once, with its label, its dominance line and its
  // creatures' bonuses, and a copy would come back later to burn. Instead, what leaves stays exactly as it was drawn
  // (the tile, its label and line, the cells on its lanes) until its own beat: the tile then burns away along painted
  // noise from its edges inward, over the Wilds' map art already beneath it, and only as the burn ends do the lanes
  // settle into the Wilds (their labels fade in, the creatures' stats cross-fade to their new values).
  let hold = null;
  let prevMapEl = null;
  // The map as the state before the action drew it (built once per action, off the page).
  function prevMap(prev) {
    if (!prevMapEl) { const d = document.createElement('div'); d.innerHTML = mapHtml(prev); prevMapEl = d.firstElementChild; }
    return prevMapEl;
  }
  const laneOfLeft = (el) => Math.round(parseFloat(el.style.left) / LANE_W);
  // A defeated creature's ghost is its slot card exactly as it was drawn, at its own size and place: a Legendary stays
  // 3 lanes wide, a Spent card keeps its tilt and dimming. (Measured in the live map, then lifted out.)
  function slotGhost(prev, who, space) {
    const map = q('[data-region="map"]');
    const old = prevMap(prev).querySelector(`[data-cell="${who}:${space}"]`)?.cloneNode(true);
    const sc = old?.querySelector('.slot-card');
    if (!map || !sc) return null;
    old.style.visibility = 'hidden';
    map.appendChild(old);
    const mb = box(map);
    const x = mb.x + old.offsetLeft + sc.offsetLeft; const y = mb.y + old.offsetTop + sc.offsetTop;
    const w = sc.offsetWidth; const h = sc.offsetHeight;
    old.remove();
    sc.removeAttribute('data-hover');
    for (const el of sc.querySelectorAll('[data-hover], [title]')) { el.removeAttribute('data-hover'); el.removeAttribute('title'); }
    const g = add('', x, y, `ghost ghost-slot${sc.classList.contains('wide') ? ' ghost-wide' : ''}`);
    g.style.width = `${w}px`; g.style.height = `${h}px`;
    g.appendChild(sc);
    return g;
  }
  function holdBoard(prev, next, events) {
    hold = { tiles: new Map(), cells: new Map(), lb: null, leaving: new Map() };
    const removed = events.filter((e) => e.type === 'locationRemoved').map((e) => e.uid);
    const lb = events.some((e) => e.type === 'lastBattle') && !prev.lastBattle;
    if (lb) for (const l of prev.locations) if (!removed.includes(l.uid)) removed.push(l.uid);
    if (!removed.length) return;
    const map = q('[data-region="map"]');
    if (!map) return;
    const om = prevMap(prev);
    const defeated = new Set(events.filter((e) => e.type === 'defeated').map((e) => e.uid));
    const anchor = map.querySelector('.wilds, .lb-label, .lane-num');
    for (const uid of removed) {
      const l = prev.locations.find((x) => x.uid === uid);
      if (!l) continue;
      const lanes = Array.from({ length: l.width }, (_, i) => l.start + i);
      const tile = om.querySelector(`.loc[data-loc="${uid}"]`);
      const label = om.querySelector(`.loc-label[data-loc="${uid}"]`)?.closest('.loc-label-wrap') ?? null;
      for (const el of [tile, label]) if (el) { el.classList.add('loc-hold'); map.insertBefore(el, anchor); }
      const wilds = [...map.querySelectorAll('.wilds')].filter((w) => lanes.includes(laneOfLeft(w)));
      for (const w of wilds) w.style.opacity = '0';
      hold.tiles.set(uid, { tile, label, wilds, lanes });
      for (const who of [HUMAN, AI]) for (const lane of lanes) holdCell(map, om, prev, next, who, lane, defeated, uid);
    }
    if (lb) {
      // The Last Battle's own look waits for its beat: the scorched map, its label and line, the embers; the Wilds'
      // labels it replaces stay until then.
      map.classList.remove('last-battle');
      const late = [...map.querySelectorAll('.lb-label, .lb-dom, .embers')];
      for (const el of late) el.style.opacity = '0';
      const wilds = [...om.querySelectorAll('.wilds')];
      for (const w of wilds) { w.classList.add('loc-hold'); map.insertBefore(w, anchor); }
      hold.lb = { map, late, wilds };
    }
  }
  // A cell on a leaving Location's lanes keeps the creature as it was drawn (its stats with the Location's bonus) until
  // the lanes settle; an empty one keeps the tile's dark glass. A creature defeated in this action has its own ghost.
  function holdCell(map, om, prev, next, who, lane, defeated, uid) {
    const row = prev.players[who].row;
    let start = lane;
    for (let i = lane; i >= 0; i--) if (row[i] && i + (row[i].width ?? 1) > lane) { start = i; break; }
    const key = `${who}:${start}`;
    if (hold.cells.has(key)) return;
    const was = row[start] && start + (row[start].width ?? 1) > lane ? row[start] : null;
    const now = next.players[who].row[start];
    const neu = map.querySelector(`[data-cell="${key}"]`);
    const old = om.querySelector(`[data-cell="${key}"]`);
    if (was && !defeated.has(was.uid) && now?.uid === was.uid && neu && old) {
      neu.replaceWith(old);
      hold.cells.set(key, { uid, old, neu });
    } else if (neu && !neu.querySelector('.slot-card')) {
      const slot = neu.querySelector('.empty-slot');
      if (slot && !slot.classList.contains('on-tile')) { slot.classList.add('on-tile', 'held-tile'); hold.cells.set(key, { uid, slot }); }
    }
  }
  // The lanes of these Locations settle into the Wilds: their labels fade in, the held cells cross-fade to the new.
  function settleLanes(ctx, uids) {
    const runs = [];
    const fade = settings().lowMotion ? 200 : 420;
    for (const uid of uids) {
      const h = hold?.tiles.get(uid);
      for (const w of h?.wilds ?? []) { w.style.opacity = ''; runs.push(ctx.anim(w, [{ opacity: 0 }, { opacity: 1 }], { duration: fade, fill: 'none' })); }
    }
    for (const [key, c] of hold?.cells ?? []) {
      if (!uids.includes(c.uid)) continue;
      hold.cells.delete(key);
      if (c.slot) { c.slot.classList.remove('on-tile', 'held-tile'); continue; }
      if (!c.old.isConnected) continue;
      c.neu.style.opacity = '0';
      c.old.after(c.neu);
      c.old.style.pointerEvents = 'none';
      runs.push(ctx.anim(c.neu, [{ opacity: 0 }, { opacity: 1 }], { duration: fade, fill: 'none' }).then(() => { c.neu.style.opacity = ''; }));
      runs.push(ctx.anim(c.old, [{ opacity: 1 }, { opacity: 0 }], { duration: fade }).then(() => c.old.remove()));
    }
    return Promise.all(runs);
  }
  // A held Location leaves: its tile burns away from its edges inward (with the effects layer: the painted burn; in
  // low motion or without it, a fade), its label and line fade with it, then its lanes settle.
  async function leave(ctx, uid, { gl = true } = {}) {
    const h = hold?.tiles.get(uid);
    if (!h) return;
    const low = !gl || settings().lowMotion || !vfx?.on;
    const label = h.label;
    const runs = [];
    if (label) runs.push(ctx.anim(label, [{ opacity: 1 }, { opacity: 0 }], { duration: low ? 300 : 520, delay: low ? 0 : 120 }));
    if (h.tile) {
      if (low) runs.push(ctx.anim(h.tile, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 }));
      else {
        const b = box(h.tile);
        const env = { anchors: anchors({ dst: b, card: b }), els: { ghost: h.tile }, hooks: {} };
        runs.push(fxRun(ctx, 'location.gone', env));
      }
    }
    await Promise.all(runs);
    if (h.tile) h.tile.style.opacity = '0';
    await settleLanes(ctx, [uid]);
    h.tile?.remove(); label?.remove();
    hold.tiles.delete(uid);
  }

  // Before the first beat: numbers still show their old values (Renown, Gold, Health) and new creatures are
  // hidden, until their beats land. The final redraw shows the state as it is.
  function prepare(prev, next, events = []) {
    // Stage F: a creature defeated in this action stays fully visible through the hit and its whole burn-away: a
    // ghost of it (as it was) stands in its place from the start, and only its defeat beat removes it, when the burn
    // ends. Every way a card can leave by defeat (an attack, hitting back, Riposte, On Defeat damage, effects) goes
    // through the 'defeated' event.
    prevMapEl = null;
    holdBoard(prev, next, events);
    // (Stage NC3-1: a creature that moves in this action stands where it was, as a ghost, until its move beat.)
    for (const m of moveGhosts.values()) m.g.remove();
    moveGhosts = new Map();
    for (const e of events) {
      if (e.type !== 'moved' || moveGhosts.has(e.uid) || prev.players[e.who].row[e.from]?.uid !== e.uid) continue;
      const g = slotGhost(prev, e.who, e.from);
      if (!g) continue;
      const fin = next.players[e.who].row.findIndex((c) => c?.uid === e.uid);
      moveGhosts.set(e.uid, { g, t: fin >= 0 ? token(e.who, fin) : null, dx: 0, left: events.filter((x) => x.type === 'moved' && x.uid === e.uid).length });
    }
    readying = [];
    if (events.some((e) => e.type === 'dawn' && e.round > 1)) {
      for (const who of [HUMAN, AI]) next.players[who].row.forEach((c, lane) => {
        const was = prev.players[who].row[lane];
        if (!c || !was || was.uid !== c.uid || !was.spent || c.spent) return;
        const t = token(who, lane);
        if (!t) return;
        t.dataset.wasReady = t.classList.contains('ready') ? '1' : '';
        t.classList.remove('ready');
        t.classList.add('spent', 'held-spent');
        readying.push(t);
      });
    }
    for (const e of events) {
      if (e.type !== 'defeated') continue;
      const was = prev.players[e.who].row[e.space];
      if (!was || q(`[data-ghost="${e.who}:${e.space}"]`)) continue;
      const g = slotGhost(prev, e.who, e.space);
      if (!g) continue;
      g.dataset.ghost = `${e.who}:${e.space}`;
      g.dataset.burn = 'waiting';
    }
    // The scorched map waits for the Last Battle beat to crossfade in.
    if (!prev.lastBattle && next.lastBattle) { const sc = q('.map-scorch'); if (sc) sc.style.opacity = '0'; }
    // Cards drawn in this action wait in the Draw Pile until their 'draw' beat (with the effects layer).
    if (vfx?.on) for (const e of events) if (e.type === 'drew' && e.who === HUMAN) for (const u of e.uids) { const el = q(`.hand-card[data-uid="${u}"]`); if (el) el.style.opacity = '0'; }
    // (Stage U: a Campaign reward lands in the hand in its own beat.)
    for (const e of events) if (e.type === 'campaignReward') { const el = q(e.who === HUMAN ? `.hand-card[data-uid="${CSS.escape(e.uid)}"]` : `.foe-reward[data-uid="${CSS.escape(e.uid)}"]`); if (el) el.style.opacity = '0'; }
    for (const who of [HUMAN, AI]) {
      const d = dialEl(who);
      if (d) d.textContent = String(prev.players[who].renown);
      const g = goldEl(who);
      if (g?.lastChild) g.lastChild.textContent = String(prev.players[who].gold);
      next.players[who].row.forEach((c, lane) => {
        if (!c) return;
        const was = prev.players[who].row[lane];
        const t = token(who, lane);
        if (!t) return;
        if (!was || was.uid !== c.uid) t.style.opacity = '0';
        else if (was.currentHealth !== c.currentHealth) { const sp = t.querySelector('.tab-h span'); if (sp) sp.textContent = String(was.currentHealth); }
      });
    }
  }

  // Plays the beats for one action; resolves when all have played (or been skipped).
  // --- Stage WY1 (docs/96 part 2): effect labels ------------------------------------------------------------
  // Each beat shows the labels of its own events ("Bastion Golem: +1 Health", "Venom: Spent") by the creatures they
  // change, about 1.5 s at Normal (longer at Slow); an event with no beat of its own (an aura arriving) shows with the
  // beat just before it. A creature shows at most three at once; a new beat's labels replace the old ones there.
  const LABEL_MS = 1500;
  const PLAYED = new Set(['summoned', 'adapt', 'react', 'event', 'itemUsed', 'campaignOrder', 'locationPlaced', 'stratResolved']);
  function labelPlan(beats, events) {
    const played = events.find((e) => PLAYED.has(e.type))?.name ?? null;
    const idx = new Map(events.map((e, i) => [e, i]));
    const plan = beats.map(() => []);
    const lastAt = beats.map((b) => Math.max(-1, ...(b.evs ?? [b.ev]).map((e) => idx.get(e) ?? -1)));
    const covered = new Set(beats.flatMap((b) => b.evs ?? [b.ev]));
    events.forEach((e, i) => {
      const labs = labelsFor([e], played);
      if (!labs.length) return;
      let k = beats.findIndex((b) => (b.evs ?? [b.ev]).includes(e));
      if (k < 0 || !covered.has(e)) { k = -1; for (let j = 0; j < beats.length; j++) if (lastAt[j] <= i && lastAt[j] >= 0) k = j; if (k < 0) k = 0; }
      for (const l of labs) if (!plan[k].some((x) => x.text === l.text && x.who === l.who && x.space === l.space)) plan[k].push(l);
    });
    return plan;
  }
  function showLabels(labels) {
    const layer = q('#fx-labels') ?? (() => { const el = document.createElement('div'); el.id = 'fx-labels'; el.setAttribute('aria-hidden', 'true'); stage.appendChild(el); return el; })();
    const by = new Map();
    for (const l of labels) { const k = `${l.who}:${l.space}`; if (!by.has(k)) by.set(k, []); by.get(k).push(l); }
    const speed = { slow: 1.5, normal: 1, fast: 0.6 }[settings().speed] ?? 1;
    const ms = Math.round(LABEL_MS * speed);
    const low = settings().lowMotion;
    for (const [k, list] of by) {
      const [who, space] = k.split(':');
      layer.querySelectorAll(`[data-label-at="${k}"]`).forEach((x) => x.remove());
      const el = cell(who, Number(space));
      if (!el) continue;
      const r = box(el.querySelector('.slot-card') ?? el);
      const shown = list.slice(0, 3);
      if (list.length > 3) shown[2] = { text: `+${list.length - 2} more`, term: null };
      shown.forEach((l, i) => {
        const d = document.createElement('div');
        d.className = 'fx-label';
        d.dataset.labelAt = k;
        if (l.term) d.style.setProperty('--kw', termStyle(l.term).color);
        const [name, ...rest] = l.text.split(': ');
        d.innerHTML = rest.length ? `<b>${esc(name)}:</b> ${esc(rest.join(': '))}` : esc(l.text);
        layer.appendChild(d);
        const w = d.offsetWidth; const h = d.offsetHeight;
        // Over the token's top edge (enemy side: under its bottom edge, toward the middle of the board), stacked away.
        const top = who === AI ? r.y + r.h - 6 + i * (h + 3) : r.y - 12 - (i + 1) * (h + 3);   // (clear of a SPENT tag)
        d.style.left = `${Math.round(Math.max(6, Math.min(1920 - w - 6, r.cx - w / 2)))}px`;
        d.style.top = `${Math.round(Math.max(6, Math.min(1080 - h - 6, top)))}px`;
        const frames = low ? [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }]
          : [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none', offset: 0.1 }, { opacity: 1, transform: 'none', offset: 0.85 }, { opacity: 0, transform: 'translateY(-4px)' }];
        const a = d.animate(frames, { duration: ms, delay: i * (low ? 0 : 60), fill: 'both' });
        const entry = { text: l.text, at: k, ms, low, t: Math.round(performance.now()), life: null };
        // (Dev aid: ?labelhold keeps the labels up at full strength, for the layout check.)
        if (labelHold) { a.pause(); a.currentTime = ms * 0.5; }
        a.finished.then(() => { entry.life = Math.round(performance.now() - entry.t); d.remove(); }, () => d.remove());
        labelLog.push(entry);
        if (labelLog.length > 300) labelLog.shift();
      });
    }
  }
  const labelLog = [];
  const labelHold = typeof location !== 'undefined' && gameParams(location.search).has('labelhold');

  async function play(prev, next, events) {
    const beats = beatsFor(prev, next, events);
    if (beats.length) prepare(prev, next, events);
    const labelsAt = settings().effectLabels !== false ? labelPlan(beats, events ?? []) : beats.map(() => []);
    for (const [bi, b] of beats.entries()) {
      if (labelsAt[bi]?.length) { try { showLabels(labelsAt[bi]); } catch (err) { console.warn('labels failed', err); } }
      const ctx = beatCtx(!!b.cine || ['legendary', 'lastBattle'].includes(b.kind));
      // A cinematic: skipped (a click) or in low motion, its later beats only land their results.
      if (vfx?.on && b.cine) {
        if (b.cineFirst) cine = { name: b.cine, skip: false };
        if (cine?.skip || (settings().lowMotion && !b.cineFirst)) ctx.skipping = true;
      }
      current = ctx;
      started += 1;
      lastCaption = b.caption;
      // (Stage X3: no caption in the cinematic's bars: the subtitle line says it, in gold, once it has landed.)
      onBeat?.({ kind: b.kind, caption: b.caption, started, done, cine: vfx?.on ? b.cine ?? null : null });
      const t0 = performance.now();
      try { await (vfx?.on && b.gl ? b.gl(ctx) : b.run(ctx)); } catch (err) { console.warn('beat failed', b.kind, err); }
      if (MUST_SEE(b) && !ctx.skipping) { const left = ctx.ms(MIN_SEEN) - (performance.now() - t0); if (left > 0) await new Promise((res) => { const t = setTimeout(res, left); ctx.timers.push(t); ctx.wakers.push(res); }); }
      beatLog.push({ kind: b.kind, caption: b.caption, group: b.group ?? 1, ms: Math.round(performance.now() - t0) });
      if (beatLog.length > 200) beatLog.shift();
      done += 1;
      current = null;
      if (vfx?.on && b.cine && b.cineLast) { cineClose(); cine = null; }
      onBeat?.({ kind: null, caption: b.caption, started, done, gold: !!b.gold });
    }
    if (cine) { cineClose(); cine = null; }
    const layer = fx();
    if (layer) layer.innerHTML = '';
    return beats.length;
  }
  return {
    play,
    // A click skips the current beat; within a cinematic, it skips to the cinematic's result.
    skip: () => { if (cine) cine.skip = true; if (current) current.skip(); },
    get busy() { return !!current; },
    get counts() { return { started, done }; },
    beatLog: () => beatLog.slice(),
    labelLog: () => labelLog.slice(),
    // Stage X2: a small painted moment outside the beats (Energy and Exert spent as a card is paid for): it runs on its
    // own, holding nothing up.
    flourish: (id, env = {}) => (vfx?.on && !settings().lowMotion ? runEffect(beatCtx(), vfx, id, { anchors: { centre: { cx: 960, cy: 540, x: 860, y: 440, w: 200, h: 200 }, ...(env.anchors ?? {}) }, lists: env.lists ?? {} }).catch(() => {}) : null),
    // (V5: for the effects check.)
    layering: () => ({ n: layering.n, bad: layering.bad.slice(), by: { ...layering.by } }),
  };
}

// A short phrase for an effect op ("3 damage", "heal 4").
// Stage NC3-4: a grant's keywords and stats, as a short label ("Undying, +1 Health").
function grantLabel(e) {
  const kw = (Array.isArray(e.keywords) ? e.keywords : Object.keys(e.keywords ?? {})).map((k) => k.replace(/^./, (c) => c.toUpperCase()));
  return [...kw, e.attack ? `+${e.attack} Attack` : null, e.health ? `+${e.health} Health` : null].filter(Boolean).join(', ') || 'granted';
}
function describeOp(e) {
  const n = e.amount;
  switch (e.op) {
    case 'damage': return `${n} damage`;
    case 'heal': return `heal ${n}`;
    case 'tempAttack': return `+${n} Attack until Dusk`;
    case 'attack': return `+${n} Attack`;
    case 'health': return `+${n} Health`;
    case 'tempHealth': return `+${n} Health until Dusk`;
    case 'spend': return 'made Spent';
    case 'activate': return 'made Active';
    case 'returnHand': return 'returned to hand';
    // Stage B1.
    case 'keyword': return `${e.keyword ? e.keyword.replace(/^./, (c) => c.toUpperCase()) : 'a keyword'}${n ? ` ${n}` : ''} for good`;
    case 'freeze': return 'made Frozen';
    case 'veil': return 'made Veiled';
    // Stage B3.
    case 'tempGuard': return `a ${e.guard ?? 'guard'} until Dusk`;
    case 'stripGuard': return 'loses Shield and Ward until Dusk';
    case 'recall': return 'returned from the Released Pile';
    // Stage NC3-4.
    case 'grant': return `${grantLabel(e)} ${e.until === 'dusk' ? 'until Dusk' : 'for good'}`;
    case 'gainTrigger': return 'gains "On Defeat: Draw 2 cards" for good';
    // Stage NC3-3.
    case 'stats': return `+${e.attack ?? n} Attack and +${e.health ?? n} Health for good`;
    default: return e.op;
  }
}
