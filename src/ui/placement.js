// Stage U (docs/41, interface 2): the placement preview for anything wider than one lane: a Location, a Monster (2
// lanes) or a Legendary (2 lanes, with its own Location). While you choose where it goes (by clicking or by
// dragging), the board shows exactly where it would land before it's committed: a ghost of the card (or tile) across
// every lane it would cover, following the pointer; the lanes where it can go are lit; a position it can't take is
// refused with a short reason (the engine's own words: wideRefusal, locationRefusal). The legal positions are the
// legal actions themselves, so the preview can never offer what the rules don't allow.
import { RULES } from '../engine/rules.js';
import { wideRefusal, locationRefusal } from '../engine/game.js';
import { esc, artOf } from './text.js';
import { LANE_W, ROW_Y } from './view.js';
import { TOKEN_H, wideOutline } from './cards.js';

export const MAP_X = 24;   // (the map's place on the stage: board.css .map)
const TILE_TOP = 8;
const TILE_H = 622;
const CELL_H = 230;

// cands: one card's legal actions that differ only by where it goes (all summon, or all placeLocation).
export function placementFor(s, who, cands, card) {
  const kind = cands[0].type === 'placeLocation' ? 'location' : card.ownLocation && !s.lastBattle ? 'legendary' : 'summon';
  const key = kind === 'location' ? 'start' : 'space';
  const width = card.width ?? 1;
  const legal = new Map();
  for (const a of cands) { if (!legal.has(a[key])) legal.set(a[key], []); legal.get(a[key]).push(a); }
  return { kind, key, width, legal, uid: card.uid, name: card.name, who, card, ownLocation: card.ownLocation ?? null };
}

// The refusal for a position the card can't take (null when it can).
export function refusalAt(s, place, start) {
  if (place.legal.has(start)) return null;
  const r = place.kind === 'location' ? locationRefusal(s, place.card, start) : wideRefusal(s, place.who, place.card, start);
  return r ?? 'It can\'t go there';
}

// The position under the pointer (x in stage px): the ghost is centred on it, kept on the board.
export function startAt(x, width) {
  const lanes = (x - MAP_X) / LANE_W;
  return Math.max(0, Math.min(RULES.lanes - width, Math.round(lanes - width / 2)));
}

export const lanesWord = (start, width) => (width > 1 ? `lanes ${start + 1}–${start + width}` : `lane ${start + 1}`);

// The layer drawn over the map while choosing: the lit lanes, and the ghost (moved by showGhost).
export function placeLayerHtml(s, place, { dragging = false } = {}) {
  const ok = new Set();
  for (const st of place.legal.keys()) for (let k = 0; k < place.width; k++) ok.add(st + k);
  const tall = place.kind !== 'summon';
  const top = tall ? TILE_TOP : ROW_Y[place.who];
  const h = tall ? TILE_H : CELL_H;
  const lanes = Array.from({ length: RULES.lanes }, (_, i) => `<div class="place-lane ${ok.has(i) ? 'ok' : 'no'}" style="left:${(i * LANE_W).toFixed(1)}px;top:${top}px;width:${LANE_W.toFixed(1)}px;height:${h}px"></div>`).join('');
  const starts = [...place.legal.keys()].sort((a, b) => a - b);
  // (Each legal position's centre carries a diamond, the click target for it: the ghost is centred on the pointer, so
  // a click on the diamond is always exactly that position.)
  const marks = starts.map((st) => `<i class="place-start" data-pick="place:${st}" data-start="${st}" title="${lanesWord(st, place.width)}" style="left:${((st + place.width / 2) * LANE_W).toFixed(1)}px;top:${top + h - 22}px"></i>`).join('');
  const art = artOf(place.card);
  const tileArt = place.kind === 'location' ? art : place.ownLocation ? artOf({ id: place.ownLocation, cardType: 'Location' }) : null;
  const tokTop = ROW_Y[place.who] - (tall ? TILE_TOP : top);
  const token = place.kind !== 'location' ? `<div class="pg-token" style="top:${tokTop}px;height:${TOKEN_H}px">${art ? `<span class="pg-art" style="background-image:url('${esc(art)}')"></span>` : '<span class="pg-art pending"></span>'}<span class="pg-name">${esc(place.name.split(',')[0])}</span></div>${place.width > 1 ? `<svg class="pg-rim" style="top:${tokTop}px" height="${TOKEN_H}" aria-hidden="true"><path d="" fill="none" stroke-width="3"/></svg>` : ''}` : '';
  const tile = tall ? `<div class="pg-tile">${tileArt ? `<span class="pg-art" style="background-image:url('${esc(tileArt)}')"></span>` : '<span class="pg-art pending"></span>'}${place.kind === 'location' ? `<span class="pg-name big">${esc(place.name.toUpperCase())}</span>` : ''}</div>` : '';
  return `<div class="place-layer kind-${place.kind} who-${place.who}${dragging ? ' dragging' : ''}" data-region="place" data-width="${place.width}">
    ${lanes}${marks}
    <div class="place-ghost" hidden style="top:${top}px;height:${h}px">${tile}${token}<div class="pg-say"></div></div>
  </div>`;
}

// Moves the ghost to a position and says whether it can go there. Returns { start, ok, reason }.
export function showGhost(layer, s, place, start) {
  const g = layer?.querySelector('.place-ghost');
  if (!g) return null;
  const reason = refusalAt(s, place, start);
  g.hidden = false;
  g.style.left = `${(start * LANE_W + 4).toFixed(1)}px`;
  g.style.width = `${(place.width * LANE_W - 8).toFixed(1)}px`;
  g.classList.toggle('ok', !reason);
  g.classList.toggle('bad', !!reason);
  g.dataset.start = String(start);
  // (Stage U2: a Monster's ghost has the Monster's own outline, made for its width, and its rim follows that edge.)
  const tok = g.querySelector('.pg-token');
  if (tok && place.width > 1) {
    const tw = place.width * LANE_W - 8;
    if (tok.dataset.w !== String(tw)) {
      const o = wideOutline(tw, TOKEN_H);
      tok.dataset.w = String(tw);
      tok.style.clipPath = `path('${o}')`;
      const rim = g.querySelector('.pg-rim');
      if (rim) { rim.setAttribute('viewBox', `0 0 ${tw} ${TOKEN_H}`); rim.setAttribute('width', tw); rim.querySelector('path').setAttribute('d', o); }
    }
  }
  const say = g.querySelector('.pg-say');
  say.textContent = reason ? `✕ ${reason}` : `✓ ${place.kind === 'location' ? 'Place it over' : 'Summon it into'} ${lanesWord(start, place.width)}`;
  for (const m of layer.querySelectorAll('.place-start')) m.classList.toggle('on', Number(m.dataset.start) === start);
  return { start, ok: !reason, reason };
}
export function hideGhost(layer) {
  const g = layer?.querySelector('.place-ghost');
  if (g) g.hidden = true;
}
