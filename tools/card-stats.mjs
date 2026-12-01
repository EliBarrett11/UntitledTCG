// Stage BP1a: card statistics from AI-versus-AI matches (docs/59 section 3). Plays matches with random legal decks from
// the whole pool, each pair of decks twice with the seats swapped (and a new seed each match), and writes
// docs/balance/card-stats.md and docs/balance/card-stats.json. It changes nothing in the game: it only watches
// applyAction's results.
//
// Usage: node tools/card-stats.mjs [matches=1000] [firstSeed=1]
//
// What it counts, per card (by series id):
//   in a deck, drawn, played (each play; Items bought from the Market or from hand);
//   the win rate of the side that played it (once per match and side), against that seat's win rate over all matches;
//   Renown per play: from its own attacks and effects (Warlord damage, Favours, a Prime summon), and from its defeats of
//     enemies (an attack's defeats go to the attacker; an effect's to the card played);
//   stuck in hand: each card held at a Dusk, either never playable that Round (no legal action used it) or playable but
//     not played (not worth playing, to the AI);
//   creatures: how many Rounds it stayed on the field (defeated ones; and how many were still there at the end);
//   for each keyword and trigger, the same figures over all the cards that carry it.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineCards, cardDef, isCreature } from '../src/engine/cards.js';
import { CARDS } from '../src/data/cards.js';
import { createGame, applyAction, legalActions, actor, PLAYERS } from '../src/engine/game.js';
import { chooseAction } from '../src/ai/ai.js';
import { makeRng } from '../src/engine/random.js';
import { randomDeck } from './randomdecks.mjs';
import { MAX_ACTIONS_PER_ROUND, MAX_ROUNDS } from './simulate.mjs';

defineCards(CARDS);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOW = 100;
const PLAY_TYPES = new Set(['summon', 'action', 'react', 'event', 'buyItem', 'placeLocation', 'campaignOrder']);   // fewer plays than this: low confidence

// Every name a card can show (each form at each Level, a Campaign's Creature), back to its series id.
const ID_OF_NAME = new Map();
for (const d of CARDS) {
  ID_OF_NAME.set(d.name, d.id);
  for (const f of d.forms ?? []) { ID_OF_NAME.set(f.name, d.id); if (f.title) ID_OF_NAME.set(f.title, d.id); }
  if (d.campaignCreature) ID_OF_NAME.set(d.campaignCreature.name, d.id);
}
// (A Campaign Creature counts for its Campaign card: it's the Campaign's reward.)
const CAMPAIGN_OF = new Map(CARDS.filter((d) => d.campaignCreature).map((d) => [d.campaignCreature.id, d.id]));
const canon = (id) => CAMPAIGN_OF.get(id) ?? id;
const idOfSource = (src) => {
  if (!src) return null;
  for (const re of [/^(.*)'s attack$/, /^(.*)'s Overrun$/, /^(.*)'s Favour$/, /^summoning (.*) at its Prime$/]) { const m = re.exec(src); if (m) return ID_OF_NAME.get(m[1]) ?? null; }
  return ID_OF_NAME.get(src) ?? null;
};

// What an action plays (as tools/simulate.mjs counts it).
function playedBy(s, a) {
  const p = s.players[a.who];
  if (a.type === 'buyItem' && a.from === 'market') return { id: s.market.onSale.id, how: 'market' };
  const card = p.hand.find((c) => c.uid === a.uid);
  if (!card || !['summon', 'action', 'react', 'event', 'buyItem', 'placeLocation', 'campaignOrder'].includes(a.type)) return null;
  return { id: canon(card.id), how: a.type === 'buyItem' ? 'hand' : a.type };
}

function blankStats() {
  return { decks: 0, drawn: 0, plays: 0, sides: 0, wins: 0, base: 0, renownOwn: 0, renownDefeat: 0, stuckUnplayable: 0, stuckHeld: 0, lifetimes: [], survived: 0, boughtMarket: 0, boughtHand: 0 };
}

export function runStats(matches, firstSeed = 1, { log = () => {}, from = 0 } = {}) {
  const stats = {};
  const S = (id) => (stats[id] ??= blankStats());
  const seatWins = { p1: 0, p2: 0 };
  let draws = 0;
  let rounds = 0;
  const sideRecords = [];   // { seat, won, played: Set }
  const quests = {};   // Campaign id → { inLog, completed, wonWith } (stage BP1b)
  for (let i = from; i < matches; i++) {
    const seed = firstSeed + i;
    // (Each pair of matches shares its two decks, with the seats swapped.)
    const pair = Math.floor(i / 2);
    const rng = makeRng((firstSeed + pair) * 104729);
    const A = randomDeck(rng); const B = randomDeck(rng);
    const decks = i % 2 === 0 ? { p1: A, p2: B } : { p1: B, p2: A };
    for (const w of PLAYERS) for (const id of new Set(decks[w])) S(canon(id)).decks += 1;
    let s = createGame(seed, { decks });
    const ai = makeRng(seed * 7919);
    const playedIds = { p1: new Set(), p2: new Set() };
    const seenInHand = new Set();
    const idOfUid = new Map();
    const summonedAt = new Map();   // uid → { id, round }
    let playable = { p1: new Set(), p2: new Set() };
    let round = s.round;
    let actions = 0;
    const noteHands = (st) => { for (const w of PLAYERS) for (const c of st.players[w].hand) { idOfUid.set(c.uid, canon(c.id)); if (!seenInHand.has(c.uid)) { seenInHand.add(c.uid); S(idOfUid.get(c.uid)).drawn += 1; } } };
    noteHands(s);
    while (s.phase !== 'gameOver') {
      const who = actor(s);
      const legal = legalActions(s, who);
      if (!who || !legal.length) throw new Error(`match ${i + 1} (seed ${seed}): nobody can act`);
      // (Playable: a legal action plays it. Retaining it doesn't count.)
      for (const x of legal) { if (x.uid && PLAY_TYPES.has(x.type)) playable[who].add(x.uid); }
      const a = chooseAction(s, who, ai);
      const pl = playedBy(s, a);
      // The source card of what this action does (for Renown from defeats).
      let source = pl?.id ?? null;
      if (a.type === 'attack') source = canon(s.players[who].row[a.from]?.id) ?? null;
      const prev = s;
      s = applyAction(s, a);
      if (pl) {
        const st = S(pl.id);
        st.plays += 1;
        if (pl.how === 'market') st.boughtMarket += 1;
        if (pl.how === 'hand') st.boughtHand += 1;
        playedIds[who].add(pl.id);
      }
      for (const e of s.events ?? []) {
        if (e.type === 'renown') {
          if (e.kind === 'defeat') { if (source) S(source).renownDefeat += e.amount; }
          else if (['warlord', 'favour', 'prime'].includes(e.kind)) { const id = idOfSource(e.source); if (id) S(id).renownOwn += e.amount; }
        } else if (e.type === 'summoned') {
          const c = s.players[e.who].row[e.space];
          if (c) summonedAt.set(e.uid, { id: canon(c.id), round: s.round });
        } else if (e.type === 'defeated') {
          const sm = summonedAt.get(e.uid);
          if (sm) { S(sm.id).lifetimes.push(s.round - sm.round); summonedAt.delete(e.uid); }
        } else if (e.type === 'dusk') {
          // The hands as they were going into Dusk.
          for (const w of PLAYERS) for (const c of prev.players[w].hand) {
            const id = idOfUid.get(c.uid) ?? canon(c.id);
            if (playable[w].has(c.uid)) S(id).stuckHeld += 1; else S(id).stuckUnplayable += 1;
          }
        }
      }
      noteHands(s);
      if (s.round !== round) { round = s.round; actions = 0; playable = { p1: new Set(), p2: new Set() }; }
      if (++actions > MAX_ACTIONS_PER_ROUND || s.round > MAX_ROUNDS) throw new Error(`match ${i + 1} (seed ${seed}): stall`);
    }
    for (const sm of summonedAt.values()) S(sm.id).survived += 1;
    rounds += s.round;
    if (!s.winner) draws += 1; else seatWins[s.winner] += 1;
    for (const w of PLAYERS) sideRecords.push({ seat: w, won: s.winner === w, played: playedIds[w] });
    for (const w of PLAYERS) for (const q of s.players[w].quests ?? []) {
      const r = (quests[q.id] ??= { inLog: 0, completed: 0, wonWith: 0 });
      r.inLog += 1; if (q.complete) { r.completed += 1; if (s.winner === w) r.wonWith += 1; }
    }
    if ((i + 1) % 50 === 0) log(`  ${i + 1} matches played`);
  }
  const seatRate = { p1: seatWins.p1 / matches, p2: seatWins.p2 / matches };
  for (const r of sideRecords) for (const id of r.played) { const st = S(id); st.sides += 1; st.wins += r.won ? 1 : 0; st.base += seatRate[r.seat]; }
  return { matches, firstSeed, avgRounds: rounds / matches, seatWins, draws, seatRate, stats, quests };
}

// --- Keywords and triggers each card carries (any form, any Level, its "Prime:" lines too) ------------------------------
function abilitiesOf(def) {
  const out = new Set();
  const trig = (t) => { if (t?.on) out.add(`On ${t.on}`); };
  const forms = def.forms ?? (def.campaignCreature ? [{ ...def.campaignCreature, levels: { 8: def.campaignCreature } }] : []);
  for (const f of forms) {
    for (const k of Object.keys(f.keywords ?? {})) out.add(k);
    if (f.guard ?? def.guard) out.add(String(f.guard ?? def.guard).toLowerCase());
    trig(f.trigger); trig(f.trigger2); trig(f.prime?.trigger);
    for (const k of Object.keys(f.prime?.keywords ?? {})) out.add(k);
    for (const e of Object.values(f.levels ?? {})) { trig(e.trigger); trig(e.trigger2); trig(e.prime?.trigger); for (const k of Object.keys(e.prime?.keywords ?? {})) out.add(k); for (const k of Object.keys(e.keywords ?? {})) out.add(k); }
  }
  return [...out];
}

// --- The report ------------------------------------------------------------------------------------------------------------
const pct = (x) => (x == null || Number.isNaN(x) ? '–' : `${(x * 100).toFixed(1)}%`);
const f2 = (x) => (x == null || Number.isNaN(x) ? '–' : x.toFixed(2));
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');

export function summarise(R) {
  const rows = [];
  for (const [id, st] of Object.entries(R.stats)) {
    const def = cardDef(id);
    const winRate = st.sides ? st.wins / st.sides : null;
    const baseline = st.sides ? st.base / st.sides : null;
    const duskHeld = st.stuckUnplayable + st.stuckHeld;
    rows.push({
      id, name: def.name ?? def.forms?.[0]?.name ?? id, type: def.cardType, decks: st.decks, drawn: st.drawn, plays: st.plays, sides: st.sides,
      winRate, baseline, edge: winRate == null ? null : winRate - baseline,
      renownOwnPerPlay: st.plays ? st.renownOwn / st.plays : null, renownDefeatPerPlay: st.plays ? st.renownDefeat / st.plays : null,
      stuckUnplayable: st.stuckUnplayable, stuckHeld: st.stuckHeld, stuckPerDraw: st.drawn ? duskHeld / st.drawn : null,
      avgLife: st.lifetimes.length ? st.lifetimes.reduce((a, b) => a + b, 0) / st.lifetimes.length : null, defeated: st.lifetimes.length, survived: st.survived,
      boughtMarket: st.boughtMarket, boughtHand: st.boughtHand, low: st.plays < LOW, abilities: abilitiesOf(def),
    });
  }
  // Keywords and triggers: summed over the cards that carry them.
  const ab = {};
  for (const r of rows) for (const k of r.abilities) {
    const st = R.stats[r.id];
    const a = (ab[k] ??= { cards: 0, plays: 0, sides: 0, wins: 0, base: 0, renownOwn: 0, renownDefeat: 0, drawn: 0, stuck: 0, lifetimes: [] });
    a.cards += 1; a.plays += st.plays; a.sides += st.sides; a.wins += st.wins; a.base += st.base; a.renownOwn += st.renownOwn; a.renownDefeat += st.renownDefeat; a.drawn += st.drawn; a.stuck += st.stuckUnplayable + st.stuckHeld; a.lifetimes.push(...st.lifetimes);
  }
  const abilities = Object.entries(ab).map(([k, a]) => ({ ability: k, cards: a.cards, plays: a.plays, winRate: a.sides ? a.wins / a.sides : null, baseline: a.sides ? a.base / a.sides : null, edge: a.sides ? (a.wins - a.base) / a.sides : null, renownOwnPerPlay: a.plays ? a.renownOwn / a.plays : null, renownDefeatPerPlay: a.plays ? a.renownDefeat / a.plays : null, stuckPerDraw: a.drawn ? a.stuck / a.drawn : null, avgLife: a.lifetimes.length ? a.lifetimes.reduce((x, y) => x + y, 0) / a.lifetimes.length : null, low: a.plays < LOW }));
  return { rows, abilities };
}

export function report(R, { rows, abilities }) {
  const out = [];
  out.push('# Card statistics (stage BP1b)', '');
  out.push('> **Read these with care.** They come from the AI playing itself with random decks. The AI\'s own choices skew them: what it likes to play, what it holds back, how it aims. **They point to where to look; they aren\'t verdicts.** A figure resting on fewer than 100 plays is marked *low* (low confidence).', '');
  out.push(`Written by \`tools/card-stats.mjs\`: ${R.matches} AI-versus-AI matches (seeds ${R.firstSeed}–${R.firstSeed + R.matches - 1}), random legal decks from the whole pool, each pair of decks played twice with the seats swapped. ${R.avgRounds.toFixed(1)} Rounds on average. Seat 1 won ${R.seatWins.p1}, seat 2 won ${R.seatWins.p2}${R.draws ? `, ${R.draws} drawn` : ''}.`, '');
  out.push('**Columns.** *Win rate*: how often the side that played the card won (once per match and side). *Edge*: that, minus the same side\'s seat win rate over all matches. *Renown/play*: Renown from the card\'s own attacks and effects (Warlord damage, Favours, a Prime summon), and from defeats of enemies (an attack\'s go to the attacker, an effect\'s to the card played). *Stuck*: each time it was in hand at a Dusk, per draw; *unplayable* means no legal action used it that Round, *held* means it was playable but the AI didn\'t play it. *Life*: Rounds on the field, for those defeated (the number in brackets were still there at the end). Characters and Monsters are named by their first form; their figures cover every form of the series. A Campaign Creature counts for its Campaign.', '');
  const byType = {};
  for (const r of rows) (byType[r.type] ??= []).push(r);
  // Highest and lowest win rates, by type, among cards with enough plays.
  if (R.quests) {
    out.push('## Campaign Quests', '');
    out.push(table(['Campaign', 'In a Quest Log', 'Completed', 'Completion', 'Won after completing'], Object.entries(R.quests).sort((x, y) => y[1].completed / y[1].inLog - x[1].completed / x[1].inLog).map(([id, q]) => [cardDef(id).name, q.inLog, q.completed, pct(q.completed / q.inLog), q.completed ? pct(q.wonWith / q.completed) : '–'])), '');
  }
  out.push('## Highest and lowest win rates when played, by type (100 plays or more)', '');
  for (const [type, rs] of Object.entries(byType).sort()) {
    const ok = rs.filter((r) => !r.low && r.edge != null).sort((a, b) => b.edge - a.edge);
    if (!ok.length) { out.push(`### ${type}s`, '', 'No card of this type has 100 plays.', ''); continue; }
    const n = Math.min(10, Math.floor(ok.length / 2));
    const line = (r) => [r.name, r.plays, pct(r.winRate), pct(r.baseline), `${r.edge >= 0 ? '+' : ''}${(r.edge * 100).toFixed(1)}`];
    out.push(`### ${type}s`, '', '**Highest:**', '', table(['Card', 'Plays', 'Win rate', 'Seat rate', 'Edge (points)'], ok.slice(0, n).map(line)), '', '**Lowest:**', '', table(['Card', 'Plays', 'Win rate', 'Seat rate', 'Edge (points)'], ok.slice(-n).reverse().map(line)), '');
  }
  out.push('## Every card', '');
  for (const [type, rs] of Object.entries(byType).sort()) {
    out.push(`### ${type}s`, '');
    const creature = type === 'Character' || type === 'Monster';
    const item = type === 'Item';
    const head = ['Card', 'In decks', 'Drawn', 'Plays', 'Win rate', 'Edge', 'Renown/play (own · defeats)', 'Stuck/draw (unplayable · held)', ...(creature ? ['Life, Rounds'] : []), ...(item ? ['Bought (Market · hand)'] : [])];
    out.push(table(head, rs.sort((a, b) => a.name.localeCompare(b.name)).map((r) => [
      r.name + (r.low ? ' *(low)*' : ''), r.decks, r.drawn, r.plays, pct(r.winRate), r.edge == null ? '–' : `${r.edge >= 0 ? '+' : ''}${(r.edge * 100).toFixed(1)}`,
      `${f2(r.renownOwnPerPlay)} · ${f2(r.renownDefeatPerPlay)}`, `${f2(r.stuckPerDraw)} (${r.stuckUnplayable} · ${r.stuckHeld})`,
      ...(creature ? [`${f2(r.avgLife)} (${r.survived})`] : []), ...(item ? [`${r.boughtMarket} · ${r.boughtHand}`] : []),
    ])), '');
  }
  out.push('## Keywords and triggers', '', 'Over all the cards that carry each (in any form, at any Level, or on a "Prime:" line).', '');
  out.push(table(['Keyword or trigger', 'Cards', 'Plays', 'Win rate', 'Edge', 'Renown/play (own · defeats)', 'Stuck/draw', 'Life, Rounds'], abilities.sort((a, b) => (b.edge ?? -9) - (a.edge ?? -9)).map((a) => [
    a.ability + (a.low ? ' *(low)*' : ''), a.cards, a.plays, pct(a.winRate), a.edge == null ? '–' : `${a.edge >= 0 ? '+' : ''}${(a.edge * 100).toFixed(1)}`, `${f2(a.renownOwnPerPlay)} · ${f2(a.renownDefeatPerPlay)}`, f2(a.stuckPerDraw), f2(a.avgLife)])), '');
  return out.join('\n');
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const n = Number(process.argv[2] ?? 1000);
  const first = Number(process.argv[3] ?? 1);
  const t0 = Date.now();
  const R = runStats(n, first, { log: (l) => console.log(`${l} (${((Date.now() - t0) / 1000).toFixed(0)} s)`) });
  const sum = summarise(R);
  const dir = join(ROOT, 'docs', 'balance');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'card-stats.json'), JSON.stringify({ matches: R.matches, firstSeed: R.firstSeed, avgRounds: R.avgRounds, seatWins: R.seatWins, draws: R.draws, seatRate: R.seatRate, quests: R.quests, cards: sum.rows, abilities: sum.abilities }, null, 1));
  writeFileSync(join(dir, 'card-stats.md'), report(R, sum) + '\n');
  console.log(`${n} matches in ${((Date.now() - t0) / 1000).toFixed(0)} s; wrote docs/balance/card-stats.md and docs/balance/card-stats.json.`);
}
void isCreature;
