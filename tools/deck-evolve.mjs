// Stage BP2 (docs/93 part B): DS1, the deck-evolution study. An evolutionary search for strong decks, to see which cards
// competitive decks choose, which they leave out and which they pair. Every match is the game's AI on both sides, through
// legalActions and applyAction. It changes nothing in the game.
//
// One run:
//   1. A population of random legal decks (rulebook 4: 40 cards, copies by rarity, 0–3 Campaigns, 1 copy each).
//   2. Each generation, every deck plays `opponents` others (random pairings), each pairing twice with the seats swapped,
//      with new seeds. Fitness is its win rate. A deck that survives keeps its record, so the longer it lives the
//      surer its fitness (a reading of "fitness is its win rate": over all its games, not only this generation's), and
//      the rate is drawn toward 50% by 8 games' worth, so a new deck's lucky streak doesn't outrank a proven survivor.
//   3. The top half survive; the bottom half are replaced by mutated copies of survivors (1–3 cards swapped, staying
//      legal), a quarter of them from a crossover of two survivors first.
//   4. It ends after `generations`, or earlier if the top half's decks are the same for `stable` generations in a row.
// Many runs: independent, with their own seeds, each from fresh random decks. The unit of study is the final evolved
// deck: the top half of each run's last generation. Runs go to worker threads (one run per worker at a time); the same
// seeds give the same result, whatever the number of workers.
//
// Usage:
//   node tools/deck-evolve.mjs time                        time one match (and a few more), to size the study
//   node tools/deck-evolve.mjs run [--runs 20] [--pop 32] [--opponents 4] [--generations 16] [--seed 1] [--workers 4] [--out file]
//   node tools/deck-evolve.mjs report <runs.json> [--stats card-stats.json]   writes docs/balance/deck-evolution.md and .json
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isMainThread } from 'node:worker_threads';
import { defineCards, cardDef, deckProblems, copyLimit, nameOf, isCreature } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { createGame, applyAction, legalActions, actor } from '../src/engine/game.js';
import { chooseAction } from '../src/ai/ai.js';
import { makeRng } from '../src/engine/random.js';
import { RULES } from '../src/engine/rules.js';
import { MAX_ACTIONS_PER_ROUND, MAX_ROUNDS } from './simulate.mjs';
import { runInWorkers, cores } from './parallel.mjs';

defineCards(CARDS);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DECKABLE = CARDS.filter((d) => !d.legendaryOf).map((d) => d.id);
const limit = (id) => copyLimit(cardDef(id));
const isCampaign = (id) => cardDef(id).cardType === 'Campaign';

// --- Decks ------------------------------------------------------------------------------------------------------------
const counts = (deck) => { const c = {}; for (const id of deck) c[id] = (c[id] ?? 0) + 1; return c; };
const canAdd = (c, id, campaigns) => (c[id] ?? 0) < limit(id) && !(isCampaign(id) && campaigns >= RULES.maxCampaigns);
const sorted = (deck) => [...deck].sort();
export const legal = (deck) => deckProblems(deck).length === 0;

// A random legal deck (as tools/randomdecks.mjs builds them).
export function randomDeck(rng) {
  const deck = []; const c = {}; let campaigns = 0;
  while (deck.length < RULES.deckSize) {
    const id = DECKABLE[Math.floor(rng() * DECKABLE.length)];
    if (!canAdd(c, id, campaigns)) continue;
    c[id] = (c[id] ?? 0) + 1; if (isCampaign(id)) campaigns += 1; deck.push(id);
  }
  return sorted(deck);
}

// Swap n cards: take out a random card, put in a random different card that keeps the deck legal.
export function mutate(deck, rng, n = 1 + Math.floor(rng() * 3)) {
  const d = [...deck];
  for (let k = 0; k < n; k++) {
    const out = d.splice(Math.floor(rng() * d.length), 1)[0];
    const c = counts(d); const campaigns = d.filter(isCampaign).length;
    for (let tries = 0; ; tries++) {
      const id = DECKABLE[Math.floor(rng() * DECKABLE.length)];
      if (id !== out && canAdd(c, id, campaigns)) { d.push(id); break; }
      if (tries > 10000) throw new Error('no legal card to add');
    }
  }
  const r = sorted(d);
  if (!legal(r)) throw new Error(`a mutation isn't legal: ${deckProblems(r).join('; ')}`);
  return r;
}

// Crossover: the child takes cards in random order from both parents' lists, while they stay legal, up to 40.
export function crossover(a, b, rng) {
  const pool = [...a, ...b];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const d = []; const c = {}; let campaigns = 0;
  for (const id of pool) {
    if (d.length >= RULES.deckSize) break;
    if (!canAdd(c, id, campaigns)) continue;
    c[id] = (c[id] ?? 0) + 1; if (isCampaign(id)) campaigns += 1; d.push(id);
  }
  while (d.length < RULES.deckSize) {   // (Only if the parents' copies ran out.)
    const id = DECKABLE[Math.floor(rng() * DECKABLE.length)];
    if (canAdd(c, id, campaigns)) { c[id] = (c[id] ?? 0) + 1; if (isCampaign(id)) campaigns += 1; d.push(id); }
  }
  const r = sorted(d);
  if (!legal(r)) throw new Error(`a crossover isn't legal: ${deckProblems(r).join('; ')}`);
  return r;
}

// --- Matches ----------------------------------------------------------------------------------------------------------
// One AI-versus-AI match; returns the winning seat ('p1', 'p2' or null) and its length.
export function playOne(seed, decks) {
  let s = createGame(seed, { decks });
  const ai = makeRng(seed * 7919);
  let round = s.round; let actions = 0;
  while (s.phase !== 'gameOver') {
    const who = actor(s);
    if (!who || !legalActions(s, who).length) throw new Error(`seed ${seed}: nobody can act`);
    s = applyAction(s, chooseAction(s, who, ai));
    if (s.round !== round) { round = s.round; actions = 0; }
    if (++actions > MAX_ACTIONS_PER_ROUND || s.round > MAX_ROUNDS) throw new Error(`seed ${seed}: stall`);
  }
  return { winner: s.winner ?? null, rounds: s.round };
}

const key = (deck) => deck.join(',');
export const PRIOR = 8;
const fit = (x) => (x.wins + PRIOR / 2) / (x.games + PRIOR);

// One run of the evolution. Returns the final population (with records), the starting decks, and a line per generation.
export function evolve({ seed = 1, pop = 32, opponents = 4, generations = 16, stable = 4, crossoverShare = 0.25 } = {}) {
  const rng = makeRng(seed * 15485863 + 7);
  let population = Array.from({ length: pop }, () => ({ deck: randomDeck(rng), wins: 0, games: 0, born: 0 }));
  const start = population.map((x) => x.deck);
  const history = [];
  let lastTop = null; let same = 0; let matches = 0; let rounds = 0;
  let g = 0;
  for (g = 1; g <= generations; g++) {
    // Pairings: `opponents` random perfect matchings (each deck meets that many others, perhaps one twice).
    const games = [];
    for (let r = 0; r < opponents; r++) {
      const order = population.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      for (let i = 0; i + 1 < order.length; i += 2) games.push([order[i], order[i + 1]]);
    }
    for (const [x, y] of games) {
      for (const swap of [false, true]) {
        const mseed = seed * 1000003 + g * 10007 + matches + 1;
        const A = population[x]; const B = population[y];
        const decks = swap ? { p1: B.deck, p2: A.deck } : { p1: A.deck, p2: B.deck };
        const { winner, rounds: n } = playOne(mseed, decks);
        matches += 1; rounds += n;
        A.games += 1; B.games += 1;
        if (winner) ((winner === 'p1') !== swap ? A : B).wins += 1;
      }
    }
    // Rank by win rate over every game the deck has played, drawn toward 50% by PRIOR games' worth (so a new deck's lucky
    // 8 games don't outrank a survivor's 40); ties: more games, then the older deck.
    population.sort((a, b) => fit(b) - fit(a) || b.games - a.games || a.born - b.born);
    const half = pop / 2;
    const top = population.slice(0, half);
    const topKey = top.map((x) => key(x.deck)).sort().join('|');
    same = topKey === lastTop ? same + 1 : 0;
    lastTop = topKey;
    history.push({ generation: g, best: top[0].wins / top[0].games, bestGames: top[0].games, topMean: top.reduce((k, x) => k + x.wins / x.games, 0) / half, newInTop: top.filter((x) => x.born === g - 1 && g > 1).length });
    if (g === generations || same >= stable) break;
    // The bottom half: mutated copies of survivors (some from a crossover of two survivors first).
    const children = [];
    for (let i = 0; i < pop - half; i++) {
      const p1 = top[Math.floor(rng() * half)].deck;
      let d = p1;
      if (rng() < crossoverShare) d = crossover(p1, top[Math.floor(rng() * half)].deck, rng);
      children.push({ deck: mutate(d, rng), wins: 0, games: 0, born: g });
    }
    population = [...top, ...children];
  }
  const half = pop / 2;
  return {
    seed, pop, opponents, generations: g > generations ? generations : g, stoppedEarly: same >= stable, matches, avgRounds: rounds / matches,
    final: population.slice(0, half).map((x) => ({ deck: x.deck, wins: x.wins, games: x.games, born: x.born })), start, history,
  };
}

// --- The report -------------------------------------------------------------------------------------------------------
const pct = (x) => (x == null || Number.isNaN(x) ? '–' : `${(x * 100).toFixed(1)}%`);
const pts = (x) => (x == null ? '–' : `${x >= 0 ? '+' : ''}${(x * 100).toFixed(1)}`);
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
const jaccard = (a, b) => { const A = new Set(a); const B = new Set(b); let i = 0; for (const x of A) if (B.has(x)) i += 1; return i / (A.size + B.size - i); };
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const TYPES = ['Character', 'Monster', 'Action', 'Event', 'Item', 'Location', 'Campaign'];

// The shape of a set of decks: average counts by type, the creatures by series, the Actions' lowest cost, the Items'
// price, the Campaigns.
function shape(decks) {
  const n = decks.length;
  const byType = Object.fromEntries(TYPES.map((t) => [t, 0]));
  const series = {}; const actionCost = {}; const itemPrice = {}; const campaignsPer = {}; const campaignIds = {};
  for (const d of decks) {
    let camps = 0;
    for (const id of d) {
      const def = cardDef(id);
      byType[def.cardType] += 1 / n;
      if (isCreature(def)) series[def.series] = (series[def.series] ?? 0) + 1 / n;
      if (def.cardType === 'Action') { const c = Math.min(...Object.values(def.modes ?? {}).map((m) => m.cost ?? 0)); actionCost[c] = (actionCost[c] ?? 0) + 1 / n; }
      if (def.cardType === 'Item') itemPrice[def.price] = (itemPrice[def.price] ?? 0) + 1 / n;
      if (def.cardType === 'Campaign') { camps += 1; campaignIds[id] = (campaignIds[id] ?? 0) + 1; }
    }
    campaignsPer[camps] = (campaignsPer[camps] ?? 0) + 1;
  }
  return { decks: n, byType, series, actionCost, itemPrice, campaignsPer, campaignIds };
}

export function analyse(runs, stats = null) {
  const finals = runs.flatMap((r) => r.final.map((x, i) => ({ ...x, run: r.seed, rank: i })));
  const starts = runs.flatMap((r) => r.start);
  const N = finals.length;
  // 1. Inclusion per card.
  const cards = DECKABLE.map((id) => {
    const inDecks = finals.filter((f) => f.deck.includes(id)).length;
    const copies = finals.reduce((k, f) => k + f.deck.filter((x) => x === id).length, 0);
    const startIn = starts.filter((d) => d.includes(id)).length;
    const lim = limit(id);
    return { id, name: nameOf(cardDef(id)), type: cardDef(id).cardType, rarity: cardDef(id).rarity, limit: lim, inclusion: inDecks / N, copiesShare: copies / (N * lim), avgCopiesWhenIn: inDecks ? copies / inDecks : 0, startInclusion: startIn / starts.length, runs: new Set(finals.filter((f) => f.deck.includes(id)).map((f) => f.run)).size };
  }).sort((a, b) => b.inclusion - a.inclusion || b.copiesShare - a.copiesShare);
  // 3. Pairs: lift = P(both) / (P(a) P(b)), over final decks.
  const incl = new Map(cards.map((c) => [c.id, c.inclusion]));
  const sets = finals.map((f) => new Set(f.deck));
  const ids = cards.filter((c) => c.inclusion > 0).map((c) => c.id);
  const MIN = Math.max(10, Math.round(N * 0.05));
  const MIN_RUNS = Math.max(3, Math.ceil(runs.length / 5));
  const pairs = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = ids[i]; const b = ids[j];
    let both = 0; for (const s of sets) if (s.has(a) && s.has(b)) both += 1;
    if (both < MIN) continue;
    const lift = both / N / (incl.get(a) * incl.get(b));
    const runsWith = new Set(finals.filter((f, k) => sets[k].has(a) && sets[k].has(b)).map((f) => f.run)).size;
    // (A run's final decks are near-copies of each other, so a pair found in one or two runs is that lineage, not a
    // pairing evolution keeps finding: it must recur in MIN_RUNS independent runs.)
    if (runsWith < MIN_RUNS) continue;
    pairs.push({ a, b, both, lift, runs: runsWith });
  }
  pairs.sort((x, y) => y.lift - x.lift || y.both - x.both);
  // Clusters: three or more cards whose every pair has a lift of 1.5 or more and the minimum count, and that appear
  // all together in at least the minimum number of decks.
  const strong = new Map();
  for (const p of pairs) if (p.lift >= 1.5) { (strong.get(p.a) ?? strong.set(p.a, new Set()).get(p.a)).add(p.b); (strong.get(p.b) ?? strong.set(p.b, new Set()).get(p.b)).add(p.a); }
  const clusters = [];
  const grow = (group, cands) => {
    if (group.length >= 3) {
      const together = sets.filter((s) => group.every((x) => s.has(x))).length;
      const runsWith = new Set(finals.filter((f, k) => group.every((x) => sets[k].has(x))).map((f) => f.run)).size;
      if (together >= MIN && runsWith >= MIN_RUNS) clusters.push({ cards: [...group], together, runs: runsWith });
      else return;
    }
    for (const c of cands) if (c > group[group.length - 1]) grow([...group, c], [...cands].filter((x) => strong.get(c)?.has(x)));
  };
  for (const [a, ns] of strong) grow([a], [...ns]);
  // Keep the largest clusters (a cluster inside a bigger one that's as common is dropped).
  clusters.sort((x, y) => y.cards.length - x.cards.length || y.together - x.together);
  const kept = [];
  for (const c of clusters) if (!kept.some((k) => c.cards.every((x) => k.cards.includes(x)) && k.together >= c.together * 0.8)) kept.push(c);
  // 4. Shapes.
  const shapes = { evolved: shape(finals.map((f) => f.deck)), start: shape(starts) };
  // 5. Convergence: Jaccard (on card sets) within a run's finals, across runs' finals, and between random decks.
  const within = []; const across = []; const randomJ = [];
  for (let i = 0; i < finals.length; i++) for (let j = i + 1; j < finals.length; j++) (finals[i].run === finals[j].run ? within : across).push(jaccard(finals[i].deck, finals[j].deck));
  for (let i = 0; i < Math.min(starts.length, 200); i++) for (let j = i + 1; j < Math.min(starts.length, 200); j++) randomJ.push(jaccard(starts[i], starts[j]));
  const bests = runs.map((r) => ({ run: r.seed, deck: r.final[0].deck, rate: r.final[0].wins / r.final[0].games, games: r.final[0].games }));
  const bestAcross = []; for (let i = 0; i < bests.length; i++) for (let j = i + 1; j < bests.length; j++) bestAcross.push(jaccard(bests[i].deck, bests[j].deck));
  // The core: cards in the best deck of at least half the runs.
  const core = DECKABLE.map((id) => ({ id, name: nameOf(cardDef(id)), runs: bests.filter((b) => b.deck.includes(id)).length })).filter((c) => c.runs >= Math.ceil(bests.length / 2)).sort((a, b) => b.runs - a.runs);
  const convergence = { within: mean(within), across: mean(across), random: mean(randomJ), bestAcross: mean(bestAcross), core, bests };
  // 6. Cross-check with part A's statistics.
  let cross = null;
  if (stats) {
    const edge = new Map(stats.cards.filter((r) => r.plays >= 100 && r.edge != null).map((r) => [r.id, r]));
    const row = (c) => ({ ...c, edge: edge.get(c.id)?.edge ?? null, plays: edge.get(c.id)?.plays ?? 0 });
    const withEdge = cards.map(row).filter((c) => c.edge != null);
    cross = {
      blindSpot: withEdge.filter((c) => c.edge >= 0.03 && c.inclusion < 0.10).sort((a, b) => b.edge - a.edge),
      design: withEdge.filter((c) => c.edge <= -0.03 && c.inclusion < 0.10).sort((a, b) => a.edge - b.edge),
      everywhere: cards.map(row).filter((c) => c.inclusion >= 0.6).sort((a, b) => b.inclusion - a.inclusion),
    };
  }
  return { N, runs: runs.length, settings: { pop: runs[0].pop, opponents: runs[0].opponents }, matches: runs.reduce((k, r) => k + r.matches, 0), cards, ignored: cards.filter((c) => c.inclusion < 0.02), pairs: pairs.slice(0, 25), pairsMin: MIN, pairsMinRuns: MIN_RUNS, clusters: kept.slice(0, 15), shapes, convergence, cross };
}

export function reportMd(A, runs, { stats = null, timing = null } = {}) {
  const nm = (id) => nameOf(cardDef(id));
  const o = [];
  o.push('# DS1: the deck-evolution study (stage BP2)', '');
  o.push('> **Read with care.** The decks evolve against each other with the game\'s AI playing both sides, so "strong" means strong *for this AI against these decks*. A card the AI plays badly will look weak here whatever its real strength. These figures point to where to look; they aren\'t verdicts.', '');
  o.push(`Written by \`tools/deck-evolve.mjs\`. **${A.runs} independent runs**, each from ${A.settings.pop} fresh random legal decks; each generation every deck played ${A.settings.opponents} random opponents, twice each with the seats swapped (${A.settings.opponents * 2} games), and the top half survived (fitness: win rate over all the deck's games so far, drawn toward 50% by 8 games' worth). The bottom half were replaced by mutated survivors (1–3 cards swapped; a quarter from a crossover of two survivors first). ${A.matches.toLocaleString('en-GB')} matches in all${timing ? `, ${timing}` : ''}. **${A.N} final decks**: the top half of each run's last generation.`, '');
  o.push(table(['Run (seed)', 'Generations', 'Stopped early', 'Matches', 'Best deck\'s win rate (games)', 'Top half\'s mean win rate'], runs.map((r) => [r.seed, r.generations, r.stoppedEarly ? 'yes' : 'no', r.matches, `${pct(r.final[0].wins / r.final[0].games)} (${r.final[0].games})`, pct(r.history.at(-1).topMean)])), '');
  o.push('## 1. Inclusion rate per card', '');
  o.push(`*Inclusion*: the share of the ${A.N} final decks that hold the card. *Copies*: its copies in all final decks, as a share of its rarity limit in every deck. *Random*: the inclusion in the random starting decks, for comparison (about ${pct(mean(A.cards.map((c) => c.startInclusion)))} on average). *Runs*: in how many of the ${A.runs} runs' final decks it appears.`, '');
  o.push(table(['#', 'Card', 'Type', 'Rarity (limit)', 'Inclusion', 'Copies', 'Random', 'Runs'], A.cards.map((c, i) => [i + 1, c.name, c.type, `${c.rarity} (${c.limit})`, pct(c.inclusion), pct(c.copiesShare), pct(c.startInclusion), c.runs])), '');
  o.push('## 2. Ignored cards (in under 2% of final decks)', '');
  o.push(A.ignored.length ? table(['Card', 'Type', 'Inclusion', 'Random'], A.ignored.map((c) => [c.name, c.type, pct(c.inclusion), pct(c.startInclusion)])) : 'None.', '');
  o.push('## 3. Pairs and clusters', '');
  o.push(`*Lift*: how much more often the two appear together than their inclusion rates alone predict (1 = chance). Pairs found together in at least ${A.pairsMin} final decks *and in at least ${A.pairsMinRuns} different runs*: a run's final decks are close relatives (section 5), so a pair seen in only one or two runs is one lineage's habit, not a pairing evolution keeps finding.`, '');
  o.push(table(['Card', 'Card', 'Together', 'Lift', 'Runs'], A.pairs.map((p) => [nm(p.a), nm(p.b), p.both, p.lift.toFixed(2), p.runs])), '');
  o.push(`**Clusters** (three or more cards, every pair with a lift of 1.5 or more, all together in at least ${A.pairsMin} final decks and ${A.pairsMinRuns} runs):`, '');
  o.push(A.clusters.length ? table(['Cards', 'Together', 'Runs'], A.clusters.map((c) => [c.cards.map(nm).join(' · '), c.together, c.runs])) : 'None.', '');
  o.push('## 4. Deck shape: evolved against random', '');
  const se = A.shapes.evolved; const ss = A.shapes.start;
  o.push(table(['Cards per deck', 'Random starting decks', 'Evolved decks', 'Change'], TYPES.map((t) => [t, ss.byType[t].toFixed(1), se.byType[t].toFixed(1), `${se.byType[t] - ss.byType[t] >= 0 ? '+' : ''}${(se.byType[t] - ss.byType[t]).toFixed(1)}`])), '');
  const keys = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].sort((x, y) => (Number(x) - Number(y)) || x.localeCompare(y));
  o.push('**The curve.** Creatures by series (Light starts at Level 1, Mid at 2, Heavy at 3, Legendary at 8), Actions by their cheapest mode\'s Energy, Items by their Gold price:', '');
  o.push(table(['', 'Random', 'Evolved'], [
    ...keys(ss.series, se.series).map((k) => [`${k} creatures`, (ss.series[k] ?? 0).toFixed(1), (se.series[k] ?? 0).toFixed(1)]),
    ...keys(ss.actionCost, se.actionCost).map((k) => [`Actions costing ${k}`, (ss.actionCost[k] ?? 0).toFixed(1), (se.actionCost[k] ?? 0).toFixed(1)]),
    ...keys(ss.itemPrice, se.itemPrice).map((k) => [`Items priced ${k}`, (ss.itemPrice[k] ?? 0).toFixed(1), (se.itemPrice[k] ?? 0).toFixed(1)]),
  ]), '');
  o.push('**Campaigns.** Decks by how many Campaigns they hold, and each Campaign\'s share of decks:', '');
  o.push(table(['', 'Random', 'Evolved'], [
    ...[0, 1, 2, 3].map((k) => [`${k} Campaign${k === 1 ? '' : 's'}`, pct((ss.campaignsPer[k] ?? 0) / ss.decks), pct((se.campaignsPer[k] ?? 0) / se.decks)]),
    ...Object.keys({ ...ss.campaignIds, ...se.campaignIds }).sort((a, b) => (se.campaignIds[b] ?? 0) - (se.campaignIds[a] ?? 0)).map((id) => [nm(id), pct((ss.campaignIds[id] ?? 0) / ss.decks), pct((se.campaignIds[id] ?? 0) / se.decks)]),
  ]), '');
  o.push('## 5. Convergence', '');
  const C = A.convergence;
  o.push('*Jaccard similarity* of two decks: the cards they share over the cards either holds (on distinct cards; 1 = the same card list, 0 = nothing shared).', '');
  o.push(table(['Pairs of decks', 'Mean Jaccard'], [['Two random starting decks', C.random.toFixed(3)], ['Two final decks from the same run', C.within.toFixed(3)], ['Two final decks from different runs', C.across.toFixed(3)], ['The best decks of two different runs', C.bestAcross.toFixed(3)]]), '');
  o.push(`**The core**: cards in the best deck of at least half the runs: ${C.core.length ? C.core.map((c) => `${c.name} (${c.runs} of ${A.runs})`).join(', ') : 'none'}.`, '');
  o.push('');
  o.push('## 6. Cross-check with part A', '');
  if (A.cross) {
    const line = (c) => [c.name, c.type, pct(c.inclusion), pts(c.edge), c.plays];
    o.push('Edges from `docs/balance/card-stats.json` (part A: random decks, 1,000 matches; 100 plays or more).', '');
    o.push('**Wins when played, but rarely chosen** (edge +3 or more, in under 10% of final decks): *likely an AI blind spot* (the AI wins with it, but evolution, which also runs on the AI, doesn\'t keep it; or it wins only alongside cards it doesn\'t evolve toward).', '');
    o.push(A.cross.blindSpot.length ? table(['Card', 'Type', 'Inclusion', 'Edge', 'Plays'], A.cross.blindSpot.map(line)) : 'None.', '');
    o.push('**Rarely chosen, and loses when played** (edge −3 or less, in under 10%): *likely a design problem*.', '');
    o.push(A.cross.design.length ? table(['Card', 'Type', 'Inclusion', 'Edge', 'Plays'], A.cross.design.map(line)) : 'None.', '');
    o.push('**Chosen everywhere** (in 60% or more of final decks): *possibly too strong*.', '');
    o.push(A.cross.everywhere.length ? table(['Card', 'Type', 'Inclusion', 'Edge', 'Plays'], A.cross.everywhere.map(line)) : 'None.', '');
  } else o.push('No part A statistics given.', '');
  return o.join('\n');
}

// --- Command line -----------------------------------------------------------------------------------------------------
if (isMainThread && process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : d; };
  const cmd = args.shift();
  if (cmd === 'time') {
    const rng = makeRng(99);
    const t0 = Date.now(); const one = playOne(1, { p1: randomDeck(rng), p2: randomDeck(rng) }); const t1 = Date.now();
    let r = 0; for (let i = 0; i < 10; i++) r += playOne(100 + i, { p1: randomDeck(rng), p2: randomDeck(rng) }).rounds;
    const t2 = Date.now();
    console.log(`One match: ${t1 - t0} ms (${one.rounds} Rounds). Ten more: ${((t2 - t1) / 10).toFixed(0)} ms each on average (${(r / 10).toFixed(1)} Rounds). ${cores()} cores.`);
  } else if (cmd === 'run') {
    const runs = Number(opt('--runs', 20)); const pop = Number(opt('--pop', 32)); const opponents = Number(opt('--opponents', 4));
    const generations = Number(opt('--generations', 20)); const seed = Number(opt('--seed', 1)); const workers = Number(opt('--workers', cores()));
    const out = opt('--out', join(ROOT, 'docs', 'balance', 'deck-evolution-runs.json'));
    const t0 = Date.now();
    // (Runs already in the output file, from an earlier start, are kept and not run again.)
    const have = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : [];
    const todo = Array.from({ length: runs }, (_, i) => seed + i).filter((sd) => !have.some((r) => r.seed === sd));
    const results = [...have];
    await runInWorkers(import.meta.url, 'evolve', todo.map((sd) => [{ seed: sd, pop, opponents, generations }]), {
      workers,
      onResult: (r) => {
        results.push(r); results.sort((a, b) => a.seed - b.seed);
        writeFileSync(out, JSON.stringify(results));
        console.log(`run ${r.seed}: ${r.generations} generations${r.stoppedEarly ? ' (stopped early)' : ''}, ${r.matches} matches, best ${pct(r.final[0].wins / r.final[0].games)} over ${r.final[0].games} games (${((Date.now() - t0) / 60000).toFixed(1)} min; ${results.length} of ${runs})`);
      },
    });
    console.log(`Done: ${results.length} runs in ${((Date.now() - t0) / 60000).toFixed(1)} min; wrote ${out}.`);
  } else if (cmd === 'report') {
    const file = args.shift() ?? join(ROOT, 'docs', 'balance', 'deck-evolution-runs.json');
    const statsFile = opt('--stats', join(ROOT, 'docs', 'balance', 'card-stats.json'));
    const timing = opt('--timing', null);
    const runs = JSON.parse(readFileSync(file, 'utf8'));
    const stats = existsSync(statsFile) ? JSON.parse(readFileSync(statsFile, 'utf8')) : null;
    const A = analyse(runs, stats);
    writeFileSync(join(ROOT, 'docs', 'balance', 'deck-evolution.md'), reportMd(A, runs, { stats, timing }) + '\n');
    const raw = { runs: A.runs, finalDecks: A.N, matches: A.matches, settings: A.settings, inclusion: A.cards, pairs: A.pairs, clusters: A.clusters, shapes: A.shapes, convergence: { ...A.convergence }, cross: A.cross && Object.fromEntries(Object.entries(A.cross).map(([k, v]) => [k, v.map((c) => c.id)])) };
    writeFileSync(join(ROOT, 'docs', 'balance', 'deck-evolution.json'), JSON.stringify(raw, null, 1));
    console.log(`Wrote docs/balance/deck-evolution.md and deck-evolution.json (${A.N} final decks from ${A.runs} runs).`);
  } else {
    console.log('Usage: node tools/deck-evolve.mjs time | run [--runs N --pop N --opponents N --generations N --seed N --workers N --out file] | report [runs.json] [--stats file]');
  }
}
