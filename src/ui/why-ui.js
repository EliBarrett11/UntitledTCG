// Stage WY1 (docs/96): "why" on the battlefield. Three panels in the RC1 glossary panel's look:
//   - the attack forecast, by a target while you choose one (src/engine/forecast.js does the reckoning);
//   - the effect labels, "Bastion Golem: +1 Health", near the creature an effect changes, in the presenter's beats;
//   - "This Round", under a creature's stat breakdown: what changed it since Dawn, where from, and for how long.
// Every "applies" line and source names its glossary entry, so hovering it opens that entry.
import { forecastWords } from '../engine/forecast.js';
import { sourceLabel, sourceOf } from '../engine/sources.js';
import { GLOSSARY } from '../engine/glossary.js';
import { termStyle } from './glossary-ui.js';
import { esc } from './text.js';

const term = (key, html) => (key && GLOSSARY[key] ? `<span class="gl-t" data-gl="${esc(key)}" style="--kw:${termStyle(key).color}">${html}</span>` : html);

// The forecast panel for one target.
export function forecastPanelHtml(f) {
  if (!f) return '';
  const { lines, notes } = forecastWords(f);
  const head = f.warlord ? 'ATTACK THE WARLORD' : 'IF YOU ATTACK';
  const applies = f.applies.length
    ? `<div class="fc-sub">Applies</div><ul class="fc-applies">${f.applies.map((a) => `<li>${term(a.term, esc(a.text))}</li>`).join('')}</ul>` : '';
  return `<div class="kw-tip fc-panel" data-region="forecast" role="tooltip" style="--kw:#f0c86e">
    <div class="kw-head"><b>${head}</b><span>${esc(f.warlord ? f.attacker : f.targetName)}</span></div>
    <ul class="fc-lines">${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
    ${applies}
    ${notes.length ? `<div class="fc-notes">${notes.map((n) => `<div>${esc(n)}</div>`).join('')}</div>` : ''}
  </div>`;
}

// A short badge for the target itself (under the token), from the same forecast.
export function forecastBadge(f) {
  if (!f) return '';
  if (f.fizzles) return 'fizzles';
  if (f.choice) return 'you choose…';
  const parts = [];
  const t = f.targetFate;
  if (f.warlord) parts.push(`${f.dealt} to the Warlord`);
  else if (t?.state === 'defeated') parts.push('defeated');
  else if (t?.state === 'survives') parts.push(`${f.dealt} dmg · ${t.health} left`);
  else if (t) parts.push('unharmed');
  if (f.attackerFate?.state === 'defeated') parts.push('yours dies');
  else if (f.back + f.riposte) parts.push(`takes ${f.back + f.riposte}`);
  if (f.renown) parts.push(`+${f.renown} Renown`);
  return parts.join(' · ');
}

// --- Effect labels -------------------------------------------------------------------------------------------
// The events of a beat that are worth a label: one with a source that isn't the card being played itself, and a change
// to show. Each label goes by the creature (or Warlord) it changes.
const KW_TERM = { Venom: 'venom', Chill: 'chill', Drain: 'drain', Armour: 'armour', Undying: 'undying', Regrow: 'regrow', Riposte: 'riposte', Cleave: 'cleave', Overrun: 'overrun', Tinker: 'tinker', Inspire: 'inspire', aura: 'beside', Location: 'location', Item: 'held', 'On Attack': 'onAttack', 'On Summon': 'onSummon', 'On Defeat': 'onDefeat', 'On Dawn': 'onDawn', 'On Dusk': 'onDusk', Triumph: 'triumph', 'On Wounded': 'onWounded', Rally: 'rally', Conquest: 'conquest' };
export const termOfSource = (src) => KW_TERM[src?.ability] ?? null;
export function labelsFor(events, played = null) {
  const out = [];
  for (const e of events ?? []) {
    const src = sourceOf(e);
    if (!src || src.rule && !e.item) continue;
    // (The spell being played: its own effect is the action, already in the caption. A creature's trigger or aura shows.)
    if (played && src.name === played && ['Adapt', 'React', 'Strat', 'Event', 'Item', 'Campaign Order', 'Favour'].includes(src.ability)) continue;
    if (['attack', 'renown', 'gold', 'defeated', 'questProgress', 'trigger', 'drew', 'moved', 'marketStocked', 'marketStockOut', 'pickChoice'].includes(e.type)) continue;
    const text = sourceLabel(e);
    if (!text || text === src.name) continue;
    const targets = e.type === 'effect' ? (e.targets ?? []).filter((t) => !t.warlord).map((t) => ({ who: t.who, space: t.space }))
      : e.space != null && e.who ? [{ who: e.who, space: e.space }] : [];
    for (const t of targets.length ? targets : [null]) {
      if (!t) continue;
      if (!out.some((x) => x.text === text && x.who === t.who && x.space === t.space)) out.push({ text, who: t.who, space: t.space, term: termOfSource(src) });
    }
  }
  return out;
}

// --- This Round ----------------------------------------------------------------------------------------------
export function thisRoundHtml(entries) {
  if (!entries?.length) return '';
  return `<div class="tr-block"><div class="fc-sub">This Round</div><ul class="tr-list">${entries.map((x) =>
    `<li><span>${esc(x.text)}</span>${x.until ? `<i>${term(x.until === 'until Dusk' ? 'untilDusk' : x.until === 'for good' ? 'forGood' : x.until === 'until next Dusk' ? 'untilNextDusk' : x.until === 'while beside' ? 'beside' : x.until === 'while held' ? 'held' : x.until === 'while there' ? 'location' : null, esc(x.until))}</i>` : ''}</li>`).join('')}</ul></div>`;
}

// The same labels as lines for the full log: "↳ Bastion Golem: +1 Health (Hilde)".
export function whyLines(events, prev, next) {
  return labelsFor(events).map((l) => {
    const c = next?.players?.[l.who]?.row?.[l.space] ?? prev?.players?.[l.who]?.row?.[l.space];
    return `↳ ${l.text}${c ? ` (${String(c.name).split(',')[0]})` : ''}`;
  });
}

// A changed stat's panel: its breakdown (each part with its glossary entry) and This Round's list under it.
export function statPanelHtml(row, entries, name) {
  if (!row) return '';
  const sign = (p) => (p.signed && p.value > 0 ? `+${p.value}` : p.signed && p.value < 0 ? `−${-p.value}` : `${p.value}`);
  const parts = row.parts.map((p) => `<li><span>${term(p.term, esc(p.label))}</span><i>${sign(p)}</i></li>`).join('');
  const mine = (entries ?? []).filter((x) => (row.stat === 'attack' ? !/Health|damage|heals/.test(x.text) || /Attack/.test(x.text) : !/^[^:]*: [+−-]\d+ Attack$/.test(x.text)));
  return `<div class="kw-tip fc-panel tr-panel" data-region="stat-panel" role="tooltip" style="--kw:#f0c86e">
    <div class="kw-head"><b>${esc(row.label.toUpperCase())} ${row.total}</b><span>${esc(String(name).split(',')[0])}</span></div>
    <ul class="tr-list tr-parts">${parts}</ul>
    ${thisRoundHtml(mine) || '<div class="fc-notes">Nothing has changed it since Dawn.</div>'}
  </div>`;
}
