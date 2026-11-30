// Stage U (docs/41, interface 1): the Quest Log. All of a player's Campaigns (up to 3), as compact stacked rows: the
// Campaign's name and length, a progress bar with its goal in words ("3 of 8 enemy creatures defeated") and a small
// portrait of its Campaign Creature. Hovering a row shows the full card. Yours sits under your Warlord; the other
// player's, smaller, in their band. The presenter's moments find a row by its Quest (data-quid): a point of
// progress flies to its bar; a completion breaks its wax seal and lifts the creature's card out into the hand.
import { HUMAN, esc } from './text.js';
import { chipFor } from './cards.js';
import { cardDef, campaignCreatureOf } from '../engine/cards.js';

export const QUEST_LOG_MAX = 3;

// The goal in words, with the progress in it. `you`: whose side reads it (the other player's Warlord is "the enemy").
export function questWords(q) {
  const n = q.quest.need;
  const k = Math.min(q.progress, n);
  switch (q.quest.kind) {
    case 'defeat': return `${k} of ${n} enemy creatures defeated`;
    case 'dominate': return `Dominated at Dusk ${k} of ${n} times`;
    case 'itemsBought': return `${k} of ${n} Items bought`;
    case 'warlordDamage': return `${k} of ${n} damage to the enemy Warlord`;
    default: return `${k} of ${n}`;
  }
}
// The short line the subtitle says for a point of progress: "The Ember Crown: 4 of 8".
export const progressLine = (name, k, n) => `${name}: ${Math.min(k, n)} of ${n}`;

const LENGTH = { 'Side-Quest': 'SIDE-QUEST', 'Mid-length': 'MID-LENGTH', Long: 'LONG' };
const SEAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="wax" d="M12 1.8l2.2 1.6 2.7-.3 1.1 2.5 2.5 1.1-.3 2.7 1.6 2.2-1.6 2.2.3 2.7-2.5 1.1-1.1 2.5-2.7-.3L12 22.2l-2.2-1.6-2.7.3-1.1-2.5-2.5-1.1.3-2.7L2.2 12l1.6-2.2-.3-2.7 2.5-1.1 1.1-2.5 2.7.3z"/><path class="mark" d="M12 6.6l1.5 3.1 3.4.5-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5z"/></svg>';

function row(s, who, q, compact) {
  const def = cardDef(q.id);
  const n = q.quest.need;
  const k = Math.min(q.progress, n);
  const lc = def.campaignCreature.name;
  const short = lc.split(',')[0];
  const done = q.complete;
  const whose = who === HUMAN ? 'your' : 'their';
  const line = done ? `Complete · ${short} joined ${whose} hand` : questWords(q);
  // (Stage U2: a long creature name steps down to shorter forms rather than running past the panel; app.js fits it.)
  const forms = done ? [line, `Complete · ${short} in ${whose} hand`, `Complete · in ${whose} hand`].join('|') : '';
  const pct = ((k / n) * 100).toFixed(1);
  const attrs = `data-quid="${esc(q.uid)}" data-hover="quest" data-id="${esc(q.id)}" data-who="${who}" title="${esc(`${q.name} · ${def.length ?? ''} · ${q.quest.text}`)}"`;
  if (compact) {
    return `<div class="ql-row mini${done ? ' complete' : ''}" ${attrs}>
      <span class="ql-seal">${SEAL}</span><span class="ql-name">${esc(q.name)}</span>
      <span class="ql-bar" aria-label="${k} of ${n}"><i style="width:${pct}%"></i></span><span class="ql-n">${done ? '✓' : `${k}/${n}`}</span>
    </div>`;
  }
  // (The wax seal is stamped on the portrait's corner: the completion breaks it.)
  return `<div class="ql-row${done ? ' complete' : ''}" ${attrs}>
    <span class="ql-face">${chipFor(campaignCreatureOf(def, `chip-${q.uid}`), 34)}<span class="ql-seal">${SEAL}</span></span>
    <div class="ql-main">
      <div class="ql-name">${esc(q.name)}</div>
      <div class="ql-mid"><span class="ql-bar" aria-label="${k} of ${n}"><i style="width:${pct}%"></i></span><span class="ql-len">${LENGTH[def.length] ?? ''}</span></div>
      <div class="ql-line"${forms ? ` data-forms="${esc(forms)}"` : ''}>${esc(line)}</div>
    </div>
  </div>`;
}

export function questLogHtml(s, who, { compact = false } = {}) {
  const qs = s.players[who].quests.slice(0, QUEST_LOG_MAX);
  const head = `<span class="cap">${qs.length > 1 ? 'QUEST LOG' : 'QUEST'}</span>`;
  const body = qs.length ? qs.map((q) => row(s, who, q, compact)).join('') : '<span class="sub">No Campaign in this deck</span>';
  return `<div class="quest-log${compact ? ' compact' : ''} n${qs.length}" data-region="quest-${who}">${head}<div class="ql-rows">${body}</div></div>`;
}
