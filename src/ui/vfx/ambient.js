// The quiet table between moments (storyboard K): dust motes drifting through the candlelight, a faint fog
// over the Wilds, candles glowing at the map's corners and, in the Last Battle, embers, ash and the ember storm
// blowing across the map. Drawn with CSS (the GPU composites it), so the WebGL loop can stop when no moment is playing.
// It is redrawn with the board; each piece's animation delay follows one clock, so redraws never make it jump.
// Off in low motion.

const T0 = performance.now();
let manifest = {};
const url = (id) => manifest[id]?.file ?? null;

// A piece of an atlas as a CSS background, at width w (px).
function frameStyle(id, i, w) {
  const m = manifest[id];
  if (!m?.frames?.length) return null;
  const f = m.frames[i % m.frames.length];
  const k = w / f.w;
  return `background-image:url(${m.file});background-size:${Math.round(m.w * k)}px ${Math.round(m.h * k)}px;background-position:${Math.round(-f.x * k)}px ${Math.round(-f.y * k)}px;width:${Math.round(w)}px;height:${Math.round(f.h * k)}px`;
}
// A soft dot drawn in code, for when a texture is missing.
const dot = (w, col) => `width:${w}px;height:${w}px;border-radius:50%;background:radial-gradient(circle, ${col}, transparent 70%)`;
const delay = (dur, phase) => `animation-delay:${-(((performance.now() - T0) / 1000 + phase) % dur).toFixed(2)}s;animation-duration:${dur}s`;

export function createAmbient({ missing = new Set() } = {}) {
  const has = (id) => !!url(id) && !missing.has(id);
  // Fixed pseudo-random layout, so the dust is in the same places after every redraw.
  const motes = Array.from({ length: 14 }, (_, i) => ({ x: (i * 397) % 1500, y: 40 + ((i * 211) % 560), w: 8 + ((i * 7) % 12), dur: 26 + ((i * 13) % 22), ph: i * 3.7 }));
  const embers = Array.from({ length: 18 }, (_, i) => ({ y: 20 + ((i * 149) % 600), w: 8 + ((i * 5) % 12), dur: 5 + ((i * 7) % 6), ph: i * 1.3, ash: i % 3 === 0 }));

  function html(s) {
    const parts = [];
    // Dust motes.
    motes.forEach((m, i) => {
      const look = has('vfx-holy-motes') ? frameStyle('vfx-holy-motes', i, m.w * 2) : dot(m.w, 'rgba(255,226,170,0.8)');
      parts.push(`<i class="amb-mote" style="left:${m.x}px;top:${m.y}px;${look};${delay(m.dur, m.ph)}"></i>`);
    });
    // Candles at the four corners of the map.
    for (const [x, y, flip] of [[6, 4, 0], [1478, 4, 1], [6, 560, 0], [1478, 560, 1]]) {
      // (Stage X2: the painted kit's flame tongue, one frame of its sheet.)
      const flame = has('vfx-fire-tongues') ? frameStyle('vfx-fire-tongues', (x + y) % 16, 30) : dot(30, 'rgba(255,190,110,0.9)');
      parts.push(`<i class="amb-candle" style="left:${x}px;top:${y}px;${delay(3.2, x * 0.01 + y * 0.003)}${flip ? ';animation-direction:reverse' : ''}"><b style="${flame}"></b></i>`);
    }
    // In the Last Battle: embers and ash blow across the map, with sheets of the ember storm behind them.
    if (s?.lastBattle) {
      if (has('vfx-fire-trail')) for (let i = 0; i < 3; i++) parts.push(`<i class="amb-storm" style="top:${60 + i * 190}px;background-image:url(${url('vfx-fire-trail')});background-size:100% 100%;${delay(9 + i * 2, i * 3.1)}"></i>`);
      embers.forEach((e, i) => {
        const id = e.ash ? 'vfx-ash' : 'vfx-sparks';
        const look = has(id) ? frameStyle(id, i, e.w * 2) : dot(e.w, e.ash ? 'rgba(90,80,70,0.8)' : 'rgba(255,150,60,0.95)');
        parts.push(`<i class="amb-ember${e.ash ? ' ash' : ''}" style="top:${e.y}px;${look};${delay(e.dur, e.ph)}"></i>`);
      });
    }
    return parts.join('');
  }
  // Fog over each run of Wilds lanes (where no Location stands).
  function fog(map) {
    const wilds = [...map.querySelectorAll('.wilds')];
    if (!wilds.length) return '';
    const runs = [];
    for (const w of wilds) {
      const l = parseFloat(w.style.left); const wd = parseFloat(w.style.width);
      const last = runs[runs.length - 1];
      if (last && Math.abs(last.r - l) < 2) last.r = l + wd; else runs.push({ l, r: l + wd });
    }
    const look = has('vfx-fog-bank') ? `background-image:url(${url('vfx-fog-bank')});background-size:100% 100%` : 'background:radial-gradient(ellipse, rgba(230,220,200,0.6), transparent 70%)';
    return runs.map((r, i) => `<i class="amb-fog" style="left:${r.l}px;width:${r.r - r.l}px;${look};${delay(18, i * 5)}"></i>`).join('');
  }

  // --- Stage FX1, part 4: each Location tile's own ambience -------------------------------------------------------------
  // A few CSS particles inside the tile, under its name, its dominance display and the cards: what drifts, rises or falls
  // there by its theme. Motions: rise, fall (with a sway), drift (sideways), mist (slow soft banks), glint (a twinkle in
  // place). Each piece follows the same clock, so a redraw never makes it jump. A newly placed Location fades its layer
  // in over 0.5 s. In low motion the layer shows still; while the tab is hidden it pauses.
  const LOC_THEMES = {
    'emberfall-ruins': [['rise', 10, 'vfx-sparks', 'rgba(255,150,60,0.95)', 9], ['fall', 6, 'vfx-ash', 'rgba(90,80,70,0.8)', 10]],
    'the-rimefields': [['fall', 16, null, 'rgba(245,250,255,0.95)', 5], ['glint', 6, null, 'rgba(220,240,255,1)', 7]],
    'mistveil-marshes': [['mist', 3, 'vfx-fog-bank', 'rgba(210,225,215,0.55)', 0], ['rise', 5, null, 'rgba(190,240,200,0.8)', 5]],
    'the-sunlit-shrine': [['rise', 12, 'vfx-holy-motes', 'rgba(255,226,150,0.9)', 9]],
    'the-glass-dunes': [['drift', 14, null, 'rgba(235,205,150,0.85)', 4], ['glint', 5, null, 'rgba(255,245,210,1)', 6]],
    'ironroot-pass': [['fall', 8, 'vfx-leaves', 'rgba(200,120,50,0.9)', 14], ['drift', 4, null, 'rgba(180,160,130,0.6)', 4]],
    'gallows-hill': [['mist', 2, 'vfx-fog-bank', 'rgba(150,140,150,0.45)', 0], ['rise', 5, 'vfx-shadow-wisps', 'rgba(120,110,130,0.6)', 14]],
    'stormbreak-crags': [['rain', 16, null, 'rgba(200,215,235,0.55)', 2], ['glint', 3, null, 'rgba(230,240,255,1)', 10]],
    'the-hollow-hills': [['rise', 10, null, 'rgba(150,255,210,0.85)', 6]],
    'the-thundering-plains': [['drift', 12, null, 'rgba(220,200,150,0.75)', 4]],
    'the-ashfall': [['fall', 12, 'vfx-ash', 'rgba(80,70,65,0.85)', 10], ['rise', 8, 'vfx-sparks', 'rgba(255,130,50,0.95)', 8]],
    'the-drowned-reach': [['mist', 3, 'vfx-fog-bank', 'rgba(170,205,225,0.5)', 0], ['rise', 8, null, 'rgba(200,235,255,0.8)', 5]],
    'the-weeping-mere': [['rain', 10, null, 'rgba(190,215,235,0.5)', 2], ['mist', 2, 'vfx-fog-bank', 'rgba(190,210,225,0.45)', 0]],
  };
  const DUR = { rise: 9, fall: 10, drift: 14, mist: 26, glint: 4, rain: 1.4 };
  const seenLocs = new Set();
  let firstAttach = true;
  function locAmbience(id, w, h) {
    const theme = LOC_THEMES[id];
    if (!theme) return '';
    const parts = [];
    theme.forEach(([motion, n, tex, col, size], t) => {
      for (let i = 0; i < n; i++) {
        const k = i * 7 + t * 31;
        const x = Math.round(((k * 137) % 1000) / 1000 * (w - 20)) + 4;
        const y = Math.round(((k * 251) % 1000) / 1000 * (h - 30)) + 8;
        const dur = DUR[motion] * (0.8 + ((k * 13) % 9) / 20);
        if (motion === 'mist') {
          const look = has(tex) ? `background-image:url(${url(tex)});background-size:100% 100%` : `background:radial-gradient(ellipse, ${col}, transparent 70%)`;
          parts.push(`<i class="la la-mist" style="left:${Math.round(-w * 0.2 + i * w * 0.35)}px;top:${Math.round(h * (0.2 + 0.25 * i))}px;width:${Math.round(w * 0.9)}px;height:${Math.round(h * 0.3)}px;${look};${delay(dur, k)}"></i>`);
          continue;
        }
        if (motion === 'rain') { parts.push(`<i class="la la-rain" style="left:${x}px;top:${y - h}px;height:${18 + (k % 3) * 6}px;--c:${col};${delay(dur, k * 0.37)}"></i>`); continue; }
        const sz = size * 1.8;
        const look = tex && has(tex) ? frameStyle(tex, k, sz * 2) : dot(sz, col);
        const glow = /sparks|holy|null/.test(String(tex)) && !/fall/.test(motion) ? ' lit' : '';
        parts.push(`<i class="la la-${motion}${glow}" style="left:${x}px;top:${y}px;${look};${delay(dur, k * 1.7)}"></i>`);
      }
    });
    return parts.join('');
  }
  function attachLocations(map, lowMotion) {
    const now = new Set();
    for (const el of map.querySelectorAll('.loc[data-loc][data-id]')) {
      const uid = el.dataset.loc;
      now.add(uid);
      if (el.querySelector('.loc-amb')) continue;
      const w = el.offsetWidth || parseFloat(el.style.width) || 200;
      const h = el.offsetHeight || 622;
      const inner = locAmbience(el.dataset.id, w, h);
      if (!inner) continue;
      const amb = document.createElement('div');
      // (A Location seen for the first time, after the first draw, has just been placed: its layer fades in.)
      amb.className = `loc-amb${lowMotion ? ' still' : ''}${!firstAttach && !seenLocs.has(uid) ? ' fresh' : ''}`;
      amb.setAttribute('aria-hidden', 'true');
      amb.innerHTML = inner;
      const art = el.querySelector('.tile-art, .loc-art, img');
      if (art) art.after(amb); else el.prepend(amb);
    }
    for (const uid of now) seenLocs.add(uid);
    firstAttach = false;
  }
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => document.body.classList.toggle('tab-hidden', document.hidden));

  return {
    setManifest(m) { manifest = m ?? {}; },
    // Puts the ambient layer into the freshly drawn map.
    attach(stage, s, { lowMotion }) {
      const map = stage.querySelector('[data-region="map"]');
      if (map) attachLocations(map, lowMotion);
      if (!map || lowMotion) return;
      const el = document.createElement('div');
      el.className = 'ambient';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = fog(map) + html(s);
      const rings = map.querySelector('.map-rings');
      if (rings) rings.after(el); else map.prepend(el);
    },
  };
}
