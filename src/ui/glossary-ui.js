// Stage RC1 (docs/94 part 4): the glossary, one hover away. Card text marks its game terms (a keyword, trigger, token,
// status, position or timing word, a trait) with a faint dotted underline; hovering one, or tapping it on a touch
// screen, shows its glossary entry in a small panel (the V5 keyword tip's look). A board creature, hovered, shows a row
// of chips for its keywords and statuses, each with its own entry. The entries' text is quoted from the rulebook
// (src/engine/glossary.js); a token's entry shows its stats and a crop of its art. src/ui/app.js places the panel.
import { GLOSSARY, TERM_NAMES } from '../engine/glossary.js';
import { KEYWORDS } from '../engine/abilities.js';
import { TOKENS } from '../data/cards.js';
import { TIP_TERMS, tipSentences } from './tips.js';
import { esc } from './text.js';

// Words that are on every card, with wells and labels of their own, aren't marked: marking them would mark everything.
const UNMARKED = new Set(['attack', 'health', 'speed', 'energy', 'level', 'cost', 'creature', 'series', 'form', 'curve', 'lane', 'round',
  'item', 'event', 'location', 'renown', 'gold', 'warlord', 'market', 'modes', 'traits', 'dawn', 'dusk', 'summon', 'defeat', 'attackKind',
  'releasedPile', 'drawPile', 'discardPile', 'campaign', 'stock', 'rarity', 'affiliation', 'realm', 'prime', 'order', 'quest', 'react',
  'adapt', 'strat', 'release', 'favour', 'battlePhase', 'pass', 'exert', 'dominance', 'might', 'legendary', 'held', 'consumed', 'construct']);

const PATTERN = (() => {
  const names = TERM_NAMES.filter((t) => !UNMARKED.has(t.key)).map((t) => t.name);
  const alt = [...new Set(names)].map((n) => esc(n).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return new RegExp(`(?<![A-Za-z])(${alt})(?![A-Za-z])`, 'g');
})();
const KEY_OF = new Map(TERM_NAMES.map((t) => [esc(t.name), t.key]));

// Mark the terms in a piece of card HTML: only in its text, never inside a tag.
export function markTerms(html) {
  return String(html).split(/(<[^>]+>)/).map((part) => (part.startsWith('<') ? part
    : part.replace(PATTERN, (m) => `<span class="gl-t" data-gl="${KEY_OF.get(m)}">${m}</span>`))).join('');
}

// A term's kind and colour: the keyword tips' own where it has one, else by what it is.
const TIP_OF = new Map(TIP_TERMS.map((t) => [t.key, t]));
const STATUS = new Set(['spent', 'active', 'frozen', 'veiled', 'exhaust', 'losesAbilities', 'ready']);
const POSITION = new Set(['beside', 'across', 'inLocation', 'wilds']);
const TIMING = new Set(['untilDusk', 'untilNextDusk', 'forGood']);
const TRAIT = new Set(['monsterKind', 'characterClass', 'ancestry', 'merchant', 'necromancer', 'stoneborn', 'fey', 'leviathan', 'swarm', 'verdant', 'construct']);
const TRIGGER_KEYS = new Set(['onSummon', 'onDefeat', 'onRetain', 'onAttack', 'onDawn', 'onDusk', 'triumph', 'onWounded', 'conquest', 'rally', 'onAction', 'primeAbility', 'exerted', 'chooseOne']);
const KEYWORD_KEYS = new Set(Object.keys(KEYWORDS).concat(['shield', 'ward']));
export function termStyle(key) {
  const e = GLOSSARY[key];
  if (e?.token) return { kind: 'token', color: '#b9e38a' };
  if (TIP_OF.has(key)) return { kind: TIP_OF.get(key).kind, color: TIP_OF.get(key).color };
  if (STATUS.has(key)) return { kind: 'status', color: '#bfefff' };
  if (POSITION.has(key)) return { kind: 'position', color: '#e8dcc0' };
  if (TIMING.has(key)) return { kind: 'duration', color: '#e8dcc0' };
  if (TRAIT.has(key)) return { kind: 'trait', color: '#c9b58e' };
  if (TRIGGER_KEYS.has(key)) return { kind: 'trigger', color: '#ffad6b' };
  if (KEYWORD_KEYS.has(key)) return { kind: 'keyword', color: '#f0c86e' };
  return { kind: 'rule', color: '#e8dcc0' };
}

const TOKEN_OF = new Map(TOKENS.map((t) => [t.id, t]));
const traitWords = (t) => [t.traits?.race, t.traits?.class, t.traits?.kind].filter(Boolean).join(' ');
function tokenBlock(id) {
  const t = TOKEN_OF.get(id);
  if (!t) return '';
  const kw = Object.keys(t.keywords ?? {}).map((k) => KEYWORDS[k]?.name ?? k);
  return `<div class="gl-token"><span class="gl-art" style="background-image:url('${esc(t.art)}')"></span>
    <span class="gl-stats"><b>${t.attack}/${t.health}</b> · ${esc(t.speed)} · ${esc(t.attackKind)}<br>${esc(traitWords(t))}${kw.length ? ` · ${esc(kw.join(', '))}` : ''}</span></div>`;
}

// The panel: the term in its colour, its kind, a token's stats and art, one or two sentences quoted from the rulebook,
// and where the rule lives.
export function glossaryTipHtml(key, { touch = false } = {}) {
  const e = GLOSSARY[key];
  if (!e) return '';
  const st = termStyle(key);
  const foot = touch ? `Rulebook ${e.section} · tap elsewhere to close` : `Rulebook ${e.section} · right-click a card for the Codex`;
  return `<div class="kw-tip gl-panel" data-region="keyword-tip" data-gl-panel="${esc(key)}" role="tooltip" style="--kw:${st.color}">
    <div class="kw-head"><b>${esc(e.term.toUpperCase())}</b><span>${esc(st.kind)}</span></div>
    ${e.token ? tokenBlock(e.token) : ''}
    <div class="kw-text">${esc(tipSentences(key))}</div>
    <div class="kw-foot">${esc(foot)}</div>
  </div>`;
}

// A board creature's keywords and statuses, as chips (each one a glossary term).
const KEY_BY_NAME = new Map(TERM_NAMES.map((t) => [t.name.toLowerCase(), t.key]));
const keyOfKeyword = (k) => (k === 'Shield' || k === 'shield' ? 'shield' : k === 'Ward' || k === 'ward' ? 'ward' : KEY_BY_NAME.get((KEYWORDS[k]?.name ?? k).toLowerCase()) ?? null);
export function boardChips(c) {
  if (!c) return [];
  const out = [];
  const add = (key, label) => { if (key && GLOSSARY[key] && !out.some((x) => x.label === label)) out.push({ key, label }); };
  if (c.token) add(c.id, c.name ?? GLOSSARY[c.id]?.term);
  add(c.spent ? 'spent' : 'active', c.spent ? 'Spent' : 'Active');
  if (c.frozen) add('frozen', 'Frozen');
  if (c.silenced) add('losesAbilities', 'Lost its abilities');
  for (const g of [c.guard, ...(c.held?.ops ?? []).filter((o) => o.op === 'guard').map((o) => o.guard)]) if (g) add(keyOfKeyword(g), g);
  const kws = [c.keywords, c.locKw, c.tempKw, Object.fromEntries((c.held?.ops ?? []).filter((o) => o.op === 'keyword').map((o) => [o.keyword, o.amount ?? true]))];
  for (const set of kws) for (const [k, v] of Object.entries(set ?? {})) {
    if (!v) continue;
    if (k === 'undying' && c.undyingUsed) continue;
    const name = KEYWORDS[k]?.hasAmount ? `${KEYWORDS[k].name} ${v}` : KEYWORDS[k]?.name ?? k;
    add(keyOfKeyword(k), set === c.tempKw ? `${name} until Dusk` : name);
  }
  return out;
}
export const boardChipsHtml = (c) => {
  const chips = boardChips(c);
  return chips.length ? `<div class="gl-chips" data-region="glossary-chips">${chips.map((x) => `<span class="gl-chip" data-gl="${esc(x.key)}" style="--kw:${termStyle(x.key).color}">${esc(x.label)}</span>`).join('')}</div>` : '';
};
