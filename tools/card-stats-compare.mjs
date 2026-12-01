// Stage BP1b (docs/70 section 4): card statistics before → after Balance Patch 1. Reads two card-stats.json files (the
// same 1,000 seeds and decks, one from the BP1a pool and one from the patched pool) and writes a comparison:
// seat win rates, the spread of win-rate edges by type, average match length and Campaign Quest completion by Campaign.
//
// Usage: node tools/card-stats-compare.mjs <before.json> <after.json> [out.md]
import { readFileSync, writeFileSync } from 'node:fs';
import { defineCards, cardDef } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';

defineCards(CARDS);
const LOW = 100;
const pct = (x) => (x == null || Number.isNaN(x) ? '–' : `${(x * 100).toFixed(1)}%`);
const pts = (x) => (x == null || Number.isNaN(x) ? '–' : `${x >= 0 ? '+' : ''}${(x * 100).toFixed(1)}`);
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
const quantile = (xs, q) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const i = (s.length - 1) * q; const lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
const sd = (xs) => { if (!xs.length) return null; const m = xs.reduce((a, b) => a + b, 0) / xs.length; return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length); };

export function spread(J) {
  const out = {};
  for (const r of J.cards) {
    if (r.plays < LOW || r.edge == null) continue;
    (out[r.type] ??= []).push(r.edge);
  }
  const all = Object.values(out).flat();
  const sum = (xs) => ({ n: xs.length, min: Math.min(...xs), q1: quantile(xs, 0.25), median: quantile(xs, 0.5), q3: quantile(xs, 0.75), max: Math.max(...xs), sd: sd(xs), within5: xs.filter((x) => Math.abs(x) <= 0.05).length });
  return { ...Object.fromEntries(Object.entries(out).map(([t, xs]) => [t, sum(xs)])), All: sum(all) };
}

export function compare(B, A) {
  const out = [];
  out.push('# Card statistics: before → after Balance Patch 1 (stage BP1b)', '');
  out.push(`Both runs: ${A.matches} AI-versus-AI matches, seeds ${A.firstSeed}–${A.firstSeed + A.matches - 1}, the same random decks (each pair played twice with the seats swapped). **Before** is the BP1a pool (main before this stage); **after** is the patched pool. The AI is the same. Edges are in points (win rate when played − that seat's rate); only cards with ${LOW} plays or more count in the spreads.`, '');
  out.push('## Seat win rates and match length', '');
  out.push(table(['', 'Before', 'After'], [
    ['Seat 1 won', `${B.seatWins.p1} (${pct(B.seatRate.p1)})`, `${A.seatWins.p1} (${pct(A.seatRate.p1)})`],
    ['Seat 2 won', `${B.seatWins.p2} (${pct(B.seatRate.p2)})`, `${A.seatWins.p2} (${pct(A.seatRate.p2)})`],
    ['Draws', B.draws, A.draws],
    ['Average match length (Rounds)', B.avgRounds.toFixed(2), A.avgRounds.toFixed(2)],
  ]), '');
  out.push('## The spread of win-rate edges, by type', '');
  out.push('Narrower is better: a smaller spread means fewer cards win or lose games on their own. *Within ±5* counts the cards whose edge is within 5 points.', '');
  const sb = spread(B); const sa = spread(A);
  const types = [...new Set([...Object.keys(sb), ...Object.keys(sa)])].sort((x, y) => (x === 'All') - (y === 'All') || x.localeCompare(y));
  const cell = (s) => (s ? `${pts(s.min)} … ${pts(s.max)}` : '–');
  out.push(table(['Type', 'Cards (before → after)', 'Range before', 'Range after', 'Middle half before', 'Middle half after', 'Std. dev. before → after', 'Within ±5 before → after'], types.map((t) => {
    const b = sb[t]; const a = sa[t];
    return [t, `${b?.n ?? 0} → ${a?.n ?? 0}`, cell(b), cell(a), b ? `${pts(b.q1)} … ${pts(b.q3)}` : '–', a ? `${pts(a.q1)} … ${pts(a.q3)}` : '–', `${b ? (b.sd * 100).toFixed(1) : '–'} → ${a ? (a.sd * 100).toFixed(1) : '–'}`, `${b?.within5 ?? 0} → ${a?.within5 ?? 0}`];
  })), '');
  out.push('## Campaign Quest completion, by Campaign', '');
  const ids = [...new Set([...Object.keys(B.quests ?? {}), ...Object.keys(A.quests ?? {})])].sort((x, y) => cardDef(x).name.localeCompare(cardDef(y).name));
  const q = (Q, id) => Q?.[id];
  out.push(table(['Campaign', 'Length', 'In a Quest Log (before → after)', 'Completed before', 'Completed after', 'Won after completing (before → after)'], ids.map((id) => {
    const b = q(B.quests, id); const a = q(A.quests, id);
    return [cardDef(id).name, cardDef(id).length ?? '–', `${b?.inLog ?? 0} → ${a?.inLog ?? 0}`, b ? `${b.completed} (${pct(b.completed / b.inLog)})` : '–', a ? `${a.completed} (${pct(a.completed / a.inLog)})` : '–', `${b?.completed ? pct(b.wonWith / b.completed) : '–'} → ${a?.completed ? pct(a.wonWith / a.completed) : '–'}`];
  })), '');
  out.push('## The biggest edges after the patch (100 plays or more)', '');
  const before = new Map(B.cards.map((r) => [r.id, r]));
  const rows = A.cards.filter((r) => r.plays >= LOW && r.edge != null).sort((x, y) => Math.abs(y.edge) - Math.abs(x.edge)).slice(0, 15);
  out.push(table(['Card', 'Type', 'Plays', 'Edge before', 'Edge after'], rows.map((r) => [r.name, r.type, r.plays, pts(before.get(r.id)?.edge), pts(r.edge)])), '');
  return out.join('\n');
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const [b, a, o = 'docs/balance/bp1-stats-compare.md'] = process.argv.slice(2);
  const md = compare(JSON.parse(readFileSync(b, 'utf8')), JSON.parse(readFileSync(a, 'utf8')));
  writeFileSync(o, md + '\n');
  console.log(`Wrote ${o}.`);
}
