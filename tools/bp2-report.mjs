// Stage BP2 (docs/93 parts A and C): the reports from the card-stats runs. Reads the base run and the five variant runs
// (tools/card-stats.mjs --variant X --out file, all on seeds 1–1000 with the same random decks) and BP1c's statistics,
// and writes:
//   docs/balance/card-stats.md and card-stats.json   the full-pool statistics (part A), as every stage before
//   docs/balance/bp2-stats-compare.md                BP1c → BP2: seats, length, type spreads and means, Energy per play,
//                                                    the Batch 3 and 4 cards, Quests against docs/71's bands
//   docs/balance/bp2-type-gap.md                     part C: the measurements, the variants and the recommendation table
//   docs/balance/bp2-variants.json                   the variants' figures, raw
//
// Usage: node tools/bp2-report.mjs <dir with stats-<variant>.json> [bp1c.json]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineCards, cardDef } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { compare, spread } from './card-stats-compare.mjs';
import { report } from './card-stats.mjs';
import { VARIANTS } from './variants.mjs';

defineCards(CARDS);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOW = 100;
const pct = (x) => (x == null || Number.isNaN(x) ? '–' : `${(x * 100).toFixed(1)}%`);
const pts = (x) => (x == null || Number.isNaN(x) ? '–' : `${x >= 0 ? '+' : ''}${(x * 100).toFixed(1)}`);
const f2 = (x) => (x == null || Number.isNaN(x) ? '–' : x.toFixed(2));
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const TYPES = ['Character', 'Monster', 'Action', 'Event', 'Item', 'Location', 'Campaign'];
const BANDS = { 'Side-Quest': [0.6, 0.7], 'Mid-length': [0.4, 0.5], Long: [0.25, 0.35] };

// --- Side-level edges (from each match's two sides) ------------------------------------------------------------------
// The edge of a group of sides: their win rate, less the average seat rate of the same seats.
function edgeOf(J, sides) {
  if (!sides.length) return { n: 0, edge: null, rate: null };
  const won = sides.filter((s) => s.won).length;
  return { n: sides.length, rate: won / sides.length, edge: won / sides.length - mean(sides.map((s) => J.seatRate[s.seat])) };
}
const playedType = (s, type) => s.tags.some((t) => t.startsWith(`${type}@`));
const playedTag = (s, tag) => s.tags.includes(tag);

// Mean of card edges by type (100 plays or more), and each type's side-level edge (played any card of that type).
function typeFigures(J) {
  const out = {};
  const sp = spread(J);
  for (const t of TYPES) {
    const cards = J.cards.filter((r) => r.type === t && r.plays >= LOW && r.edge != null);
    const e = J.energyByType?.[t];
    out[t] = { cards: cards.length, meanEdge: mean(cards.map((r) => r.edge)), median: sp[t]?.median ?? null, sd: sp[t]?.sd ?? null, q1: sp[t]?.q1, q3: sp[t]?.q3, min: sp[t]?.min, max: sp[t]?.max, within5: sp[t]?.within5,
      sideEdge: J.sides ? edgeOf(J, J.sides.filter((s) => playedType(s, t))).edge : null, sideNot: J.sides ? edgeOf(J, J.sides.filter((s) => !playedType(s, t))).edge : null,
      energyPerPlay: e ? e.energy / e.plays : null, plays: e?.plays ?? 0 };
  }
  out.All = { sd: sp.All?.sd, within5: sp.All?.within5, n: sp.All?.n, q1: sp.All?.q1, q3: sp.All?.q3 };
  return out;
}

// --- Part A: BP1c → BP2 ------------------------------------------------------------------------------------------------
function partA(B, A) {
  let md = compare(B, A);
  md = md.replace('# Card statistics: before → after Balance Patch 1 (stage BP1b)', '# Card statistics: stage BP1c → stage BP2, the full pool')
    .replace(/\*\*Before\*\* is the BP1a pool \(main before this stage\); \*\*after\*\* is the patched pool\. The AI is the same\./, `**Before** is stage BP1c (${B.cards.length} cards with figures); **after** is today's full pool (${A.cards.length}: Batches 3 and 4 added since, with NC3-1 to NC4's AI work). The decks are drawn from each run's own pool, so "the same decks" holds only for the seeds, not the cards.`)
    .replace('## The biggest edges after the patch (100 plays or more)', '## The biggest edges now (100 plays or more)');
  const o = [md, ''];
  const tb = typeFigures(B); const ta = typeFigures(A);
  o.push('## By type: mean edge and Energy per play', '');
  o.push('*Mean edge*: the average of the type\'s card edges (100 plays or more). *Side edge*: the win rate of every side that played at least one card of the type, against its seat\'s rate (each match side counts once, so it isn\'t an average of cards). *Energy per play*: Energy spent on the play, Exert included (a Location costs none: rulebook 9; an Item costs Gold, not Energy; an Event Releases cards).', '');
  o.push(table(['Type', 'Mean edge (BP1c → BP2)', 'Median (BP2)', 'Side edge (BP2)', 'Energy per play (BP2)', 'Plays (BP2)'], TYPES.map((t) => [t, `${pts(tb[t].meanEdge)} → ${pts(ta[t].meanEdge)}`, pts(ta[t].median), pts(ta[t].sideEdge), f2(ta[t].energyPerPlay), ta[t].plays])), '');
  // New cards.
  const old = new Set(B.cards.map((r) => r.id));
  const fresh = A.cards.filter((r) => !old.has(r.id)).sort((x, y) => (y.edge ?? -9) - (x.edge ?? -9));
  const flagged = fresh.filter((r) => r.plays >= LOW && r.edge != null && Math.abs(r.edge) > 0.08);
  o.push(`## The Batch 3 and 4 cards (${fresh.length} cards new since BP1c)`, '');
  o.push(`Sorted by edge. **Flagged** (⚑): an edge beyond ±8 points with 100 plays or more: ${flagged.length ? flagged.map((r) => `${r.name} (${pts(r.edge)})`).join(', ') : 'none'}. *Stuck*: times held in hand at a Dusk, per draw.`, '');
  o.push(table(['Card', 'Type', 'Plays', 'Edge', 'Stuck/draw (unplayable · held)'], fresh.map((r) => [`${flagged.includes(r) ? '⚑ ' : ''}${r.name}${r.plays < LOW ? ' *(low)*' : ''}`, r.type, r.plays, pts(r.edge), `${f2(r.stuckPerDraw)} (${r.stuckUnplayable} · ${r.stuckHeld})`])), '');
  // Seats, length, Quests against the bands.
  o.push('## Seat, length and Quests', '');
  const L = [...(A.roundsByMatch ?? [])].sort((x, y) => x - y);
  const q = (p) => L[Math.floor((L.length - 1) * p)];
  o.push(`Seat 1 won ${pct(A.seatRate.p1)}, seat 2 ${pct(A.seatRate.p2)} (BP1c: ${pct(B.seatRate.p1)} and ${pct(B.seatRate.p2)}). Matches lasted ${A.avgRounds.toFixed(2)} Rounds on average (BP1c ${B.avgRounds.toFixed(2)})${L.length ? `; the middle half ${q(0.25)}–${q(0.75)} Rounds, the longest ${L.at(-1)}` : ''}.`, '');
  o.push('Quest completion against the approved bands (docs/71: Side-Quest 60–70%, Mid-length 40–50%, Long 25–35%):', '');
  const ids = Object.keys(A.quests).sort((x, y) => cardDef(x).name.localeCompare(cardDef(y).name));
  o.push(table(['Campaign', 'Length', 'Quest', 'BP1c', 'BP2', 'Band', 'In band?'], ids.map((id) => {
    const d = cardDef(id); const a = A.quests[id]; const b = B.quests?.[id]; const [lo, hi] = BANDS[d.length];
    const r = a.completed / a.inLog;
    return [d.name, d.length, d.quest.text, b ? pct(b.completed / b.inLog) : '–', `${pct(r)} (${a.completed} of ${a.inLog})`, `${lo * 100}–${hi * 100}%`, r < lo ? `below by ${((lo - r) * 100).toFixed(1)}` : r > hi ? `above by ${((r - hi) * 100).toFixed(1)}` : 'yes'];
  })), '');
  return o.join('\n');
}

// --- Part C ----------------------------------------------------------------------------------------------------------
function partC(V, B) {
  const A = V.base;
  const o = [];
  o.push('# The Character-versus-Location gap (stage BP2, part C)', '');
  o.push('> A study, not a patch: **nothing here changes the game.** The variants below are simulator-only (`tools/variants.mjs`); the live rules and cards are untouched. Elliott decides; a later stage builds what he approves.', '');
  o.push(`Every figure comes from ${A.matches} AI-versus-AI matches (seeds ${A.firstSeed}–${A.firstSeed + A.matches - 1}, random legal decks from the full pool, each pair twice with the seats swapped). Each variant replays the same seeds and decks. *Edge* is in points: a group's win rate less its seats' rate. Side-level figures count each match side once.`, '');
  // 1. Measure first.
  o.push('## 1. Measurements (live rules)', '');
  o.push('### Edge by the Round a card was played', '');
  o.push('Each cell: the edge of sides that played at least one card of the type in that Round (sides in brackets).', '');
  const rounds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const cell = (J, type, r) => { const e = edgeOf(J, J.sides.filter((s) => playedTag(s, `${type}@${r}`))); return e.n >= 50 ? `${pts(e.edge)} (${e.n})` : e.n ? `*${pts(e.edge)} (${e.n})*` : '–'; };
  o.push(table(['Type', ...rounds.map((r) => `R${r}`)], ['Character', 'Monster', 'Location', 'Action', 'Event', 'Item'].map((t) => [t, ...rounds.map((r) => cell(A, t, r))])), '');
  o.push('*(Italic: fewer than 50 sides.)*', '');
  o.push('### Characters by form and by Level', '');
  o.push('The edge of sides that summoned a Character in that form, or at that Level (the Level it was summoned at).', '');
  o.push(table(['Form', 'Sides', 'Edge'], [1, 2, 3].map((f) => { const e = edgeOf(A, A.sides.filter((s) => playedTag(s, `form${f}`))); return [`Form ${f}${f === 1 ? ' (first)' : ''}`, e.n, pts(e.edge)]; })), '');
  o.push(table(['Level', ...[1, 2, 3, 4, 5, 6, 7, 8].map((l) => `L${l}`)], [
    ['Sides', ...[1, 2, 3, 4, 5, 6, 7, 8].map((l) => edgeOf(A, A.sides.filter((s) => playedTag(s, `L${l}`))).n)],
    ['Edge', ...[1, 2, 3, 4, 5, 6, 7, 8].map((l) => pts(edgeOf(A, A.sides.filter((s) => playedTag(s, `L${l}`))).edge))],
    ['First form at this Level', ...[1, 2, 3, 4, 5, 6, 7, 8].map((l) => { const e = edgeOf(A, A.sides.filter((s) => playedTag(s, `form1L${l}`))); return e.n ? `${pts(e.edge)} (${e.n})` : '–'; })],
  ]), '');
  o.push('### Renown by source', '');
  const tot = Object.values(A.renownBy).reduce((k, g) => k + Object.values(g).reduce((a, b) => a + b, 0), 0);
  const groups = Object.entries(A.renownBy).map(([g, ks]) => ({ g, total: Object.values(ks).reduce((a, b) => a + b, 0), ks })).sort((a, b) => b.total - a.total);
  o.push(`All Renown gained in the ${A.matches} matches (${Math.round(tot).toLocaleString('en-GB')}), by where it came from: Location and Last Battle dominance at Dusk, Quests (each completed Quest's Renown), and the rest by the type of the card whose attack or effect gained it (*warlord*: damage to the Warlord; *defeat*: defeating a creature; *prime*: a Prime summon; *drain*, *effect*, *crown*: card effects).`, '');
  const label = (g) => ({ Campaign: 'Campaign Creatures', 'Dawn and Dusk effects': 'Other (Strats resolving, Dawn and Dusk triggers)' }[g] ?? g);
  o.push(table(['Source', 'Renown', 'Share', 'Per match', 'Of which'], groups.map(({ g, total, ks }) => [label(g), Math.round(total), pct(total / tot), (total / A.matches).toFixed(1), Object.entries(ks).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ')])), '');
  o.push('### Energy spent, and the spare-Energy control', '');
  const sideRounds = A.roundsByMatch.reduce((a, b) => a + b, 0) * 2;
  o.push(table(['Type', 'Plays', 'Energy per play', 'Energy per side per Round'], TYPES.map((t) => { const e = A.energyByType[t]; return [t, e?.plays ?? 0, f2(e ? e.energy / e.plays : null), f2(e ? e.energy / sideRounds : null)]; })), '');
  const sp = [...A.sides.map((s) => s.spare)].sort((a, b) => a - b);
  const med = sp[Math.floor(sp.length / 2)];
  const lowS = A.sides.filter((s) => s.spare < med); const highS = A.sides.filter((s) => s.spare >= med);
  const inHalf = (H, t) => { const yes = H.filter((s) => playedType(s, t)); const no = H.filter((s) => !playedType(s, t)); const ry = yes.filter((s) => s.won).length / yes.length; const rn = no.filter((s) => s.won).length / no.length; return { yes: yes.length, no: no.length, ry, rn, gap: ry - rn }; };
  o.push(`*Spare Energy*: a side's average Energy left unspent at each Dusk (Base and available Exert). The median side had ${med.toFixed(2)}. Splitting the sides there: sides with less spare Energy won ${pct(lowS.filter((s) => s.won).length / lowS.length)}, sides with more won ${pct(highS.filter((s) => s.won).length / highS.length)}. Within each half, the win rate of sides that played the type against sides that didn't:`, '');
  o.push(table(['Type', 'Low spare: played (sides)', 'Low spare: didn\'t (sides)', 'Low spare: gap', 'High spare: played (sides)', 'High spare: didn\'t (sides)', 'High spare: gap'], ['Location', 'Character', 'Monster', 'Campaign'].map((t) => { const l = inHalf(lowS, t); const h = inHalf(highS, t); return [t, `${pct(l.ry)} (${l.yes})`, `${pct(l.rn)} (${l.no})`, pts(l.gap), `${pct(h.ry)} (${h.yes})`, `${pct(h.rn)} (${h.no})`, pts(h.gap)]; })), '');
  o.push('*(A gap resting on fewer than 50 sides that didn\'t play the type means little: nearly every side plays a Character and a Monster.)*', '');
  o.push('### Win rate by how many different cards of a type a side played', '');
  o.push('Each side counted once, by how many different cards of the type it played in the match (each copy of a card counts once). If playing a type *caused* wins, more would be better for every type. Instead, more Characters goes with losing (a losing side keeps summoning new ones as its creatures fall), and more Locations goes with winning (the AI places a Location where its creatures already hold the lanes).', '');
  const typeOf = new Map(A.cards.map((c) => [c.id, c.type]));
  const byCount = (t, cap) => { const b = {}; for (const sd of A.sides) { const k = Math.min(sd.played.filter((i) => typeOf.get(i) === t).length, cap); (b[k] ??= [0, 0]); b[k][0] += 1; b[k][1] += sd.won ? 1 : 0; } return b; };
  const counts = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  o.push(table(['Type', ...counts.map((k) => (k === 8 ? '8+' : String(k)))], ['Character', 'Monster', 'Action', 'Event', 'Item', 'Location'].map((t) => { const b = byCount(t, 8); return [t, ...counts.map((k) => (b[k] ? `${pct(b[k][1] / b[k][0])} (${b[k][0]})` : '–'))]; })), '');
  // 2. Variants.
  o.push('## 2. The variants', '');
  o.push('Each variant ran the same 1,000 seeds and decks. *Type edge*: the mean of card edges (100 plays or more); *side edge* in brackets. *Spread*: the standard deviation of all card edges, and how many are within ±5.', '');
  const names = Object.keys(V);
  const F = Object.fromEntries(names.map((n) => [n, typeFigures(V[n])]));
  o.push(table(['Variant', ...TYPES], names.map((n) => [VARIANTS[n].short, ...TYPES.map((t) => `${pts(F[n][t].meanEdge)} (${pts(F[n][t].sideEdge)})`)])), '');
  o.push(table(['Variant', 'Seat 1 won', 'Rounds', 'Spread (sd)', 'Within ±5', 'Location dominance Renown per match', 'Location − Character mean edge'], names.map((n) => {
    const J = V[n]; const dom = Object.values(J.renownBy['Location dominance'] ?? {}).reduce((a, b) => a + b, 0);
    return [VARIANTS[n].short, pct(J.seatRate.p1), J.avgRounds.toFixed(2), F[n].All.sd != null ? (F[n].All.sd * 100).toFixed(1) : '–', `${F[n].All.within5} of ${F[n].All.n}`, (dom / J.matches).toFixed(1), pts(F[n].Location.meanEdge - F[n].Character.meanEdge)];
  })), '');
  return { md: o.join('\n'), F, med };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const [dir, bp1c = join(ROOT, 'docs', 'balance', 'card-stats-bp1c.json')] = process.argv.slice(2);
  const V = {};
  for (const n of Object.keys(VARIANTS)) { const f = join(dir, `stats-${n}.json`); if (existsSync(f)) V[n] = JSON.parse(readFileSync(f, 'utf8')); }
  const A = V.base; const B = JSON.parse(readFileSync(bp1c, 'utf8'));
  const { sides, ...cardStats } = A;
  writeFileSync(join(ROOT, 'docs', 'balance', 'card-stats.json'), JSON.stringify(cardStats, null, 1));
  writeFileSync(join(ROOT, 'docs', 'balance', 'card-stats.md'), report(A, { rows: A.cards, abilities: A.abilities }).replace('# Card statistics (stage BP1b)', '# Card statistics (stage BP2, the full pool)') + '\n');
  writeFileSync(join(ROOT, 'docs', 'balance', 'bp2-stats-compare.md'), partA(B, A) + '\n');
  const C = partC(V, B);
  const recFile = join(ROOT, 'docs', 'balance', 'bp2-recommendations.md');
  const rec = existsSync(recFile) ? readFileSync(recFile, 'utf8') : '';
  writeFileSync(join(ROOT, 'docs', 'balance', 'bp2-type-gap.md'), C.md + (rec ? `\n${rec}` : '') + '\n');
  writeFileSync(join(ROOT, 'docs', 'balance', 'bp2-variants.json'), JSON.stringify(Object.fromEntries(Object.entries(V).map(([n, J]) => [n, { name: VARIANTS[n].name, seatRate: J.seatRate, avgRounds: J.avgRounds, quests: J.quests, renownBy: J.renownBy, energyByType: J.energyByType, types: C.F[n] }])), null, 1));
  console.log(`Wrote card-stats.md/.json, bp2-stats-compare.md, bp2-type-gap.md and bp2-variants.json (variants: ${Object.keys(V).join(', ')}).`);
}
