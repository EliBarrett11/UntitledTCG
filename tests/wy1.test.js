// Stage WY1 (docs/96): the attack forecast, the sources of events, and This Round.
//   - The forecast matches the real outcome when no React happens (AI matches on random decks, and set positions).
//   - The forecast reads nothing hidden: changing the enemy's hand, Draw Piles or face-down Strats changes nothing in it.
//   - Every event that changes a creature, Gold, Renown or a hand carries its source, or is the action itself.
//   - This Round starts again at Dawn and names how long each change lasts.
import { test, run, assert, blank, put, give, act, applyAction, legalActions } from './helpers.js';
import { createGame, actor, opponentOf } from '../src/engine/game.js';
import { chooseAction } from '../src/ai/ai.js';
import { makeRng } from '../src/engine/random.js';
import { randomDeck } from '../tools/randomdecks.mjs';
import { forecastAttack, forecastWords } from '../src/engine/forecast.js';
import { ACTION_EVENTS, SHOW_EVENTS, sourceOf, sourceLabel, roundLogAdd, roundLogFor } from '../src/engine/sources.js';
import { labelsFor } from '../src/ui/why-ui.js';

// AI matches on random decks: each state before an action, the action and the state after.
function* matches(n, from = 1) {
  for (let seed = from; seed < from + n; seed++) {
    const rngD = makeRng(seed * 31);
    let s;
    try { s = createGame(seed, { decks: { p1: randomDeck(rngD), p2: randomDeck(rngD) } }); } catch { s = createGame(seed, {}); }
    const rng = makeRng(seed);
    for (let k = 0; s.phase !== 'gameOver' && k < 900; k++) {
      const who = actor(s);
      const a = chooseAction(s, who, rng);
      const next = applyAction(s, a);
      yield { seed, prev: s, a, next };
      s = next;
    }
  }
}

test('the forecast matches the real outcome when no React happens (AI matches)', () => {
  let n = 0;
  for (const { prev, a, next, seed } of matches(6)) {
    if (a.type !== 'attack') continue;
    const f = forecastAttack(prev, a.who, a.from, a.target, a.aux);
    assert.ok(f, `seed ${seed}: a legal attack has a forecast`);
    if (next.reactWindow || f.choice) continue;
    const foe = opponentOf(a.who);
    const atk = next.events.find((e) => e.type === 'attack');
    assert.equal(f.dealt, atk?.amount ?? null, `seed ${seed}: damage`);
    assert.equal(f.back, atk?.back ?? 0, `seed ${seed}: damage back`);
    const renown = next.events.filter((e) => e.type === 'renown' && e.who === a.who).reduce((x, e) => x + e.amount, 0);
    assert.equal(f.renown, renown, `seed ${seed}: Renown`);
    if (a.target.kind === 'creature') {
      const d = prev.players[foe].row[a.target.space];
      const now = next.players[foe].row.find((c) => c?.uid === d.uid);
      if (f.targetFate.state === 'defeated') assert.ok(!now, `seed ${seed}: the target is defeated`);
      else assert.equal(now?.currentHealth, f.targetFate.health, `seed ${seed}: the target's Health`);
    }
    n++;
  }
  assert.ok(n >= 40, `${n} attacks checked`);
});

test('the forecast in a set position: damage, hit back, Riposte, Armour, Renown on the Warlord, and "applies" lines', () => {
  const s = blank(3);
  const a = put(s, 'p1', 0, 'ironhide-brawler', { level: 5 });
  put(s, 'p2', 0, 'stonehide-basilisk', { level: 3 });
  give(s, 'p2', 'parry');
  const f = forecastAttack(s, 'p1', 0, { kind: 'creature', space: 0 });
  const after = act(s, legalActions(s, 'p1', 'attack').find((x) => x.target.kind === 'creature'));
  const t = after.reactWindow ? null : after.players.p2.row[0];
  assert.ok(f.mayReact, 'the enemy holds a card: "The enemy may React."');
  assert.ok(forecastWords(f).notes.includes('The enemy may React.'));
  assert.ok(f.applies.some((l) => /^Armour 1/.test(l.text) && l.term === 'armour'), JSON.stringify(f.applies));
  // Riposte: Gorran hits back after, if he survives.
  const s3 = blank(3);
  put(s3, 'p1', 0, 'thornwood-scout', { level: 4 });
  put(s3, 'p2', 0, 'ironhide-brawler', { level: 5 });
  const r = forecastAttack(s3, 'p1', 0, { kind: 'creature', space: 0 });
  assert.ok(r.applies.some((l) => /^Riposte/.test(l.text) && l.term === 'riposte'), JSON.stringify(r.applies));
  const rr = act(s3, legalActions(s3, 'p1', 'attack').find((x) => x.target.kind === 'creature'));
  assert.equal(r.riposte, rr.events.filter((e) => e.type === 'riposte').reduce((x, e) => x + e.amount, 0));
  // (With the Parry left out, the real attack matches.)
  s.players.p2.hand = [];
  const real = act(s, legalActions(s, 'p1', 'attack').find((x) => x.target.kind === 'creature'));
  const d = real.players.p2.row[0];
  assert.equal(d ? d.currentHealth : 'defeated', f.targetFate.state === 'defeated' ? 'defeated' : f.targetFate.health);
  assert.equal(real.players.p1.row[0]?.currentHealth ?? 'defeated', f.attackerFate.state === 'defeated' ? 'defeated' : f.attackerFate.health);
  void t; void a;
  // The Warlord: its Renown.
  const s2 = blank(3);
  put(s2, 'p1', 0, 'ironhide-brawler', { level: 5 });
  const w = forecastAttack(s2, 'p1', 0, { kind: 'warlord' });
  assert.ok(w.warlord && w.renown > 0 && w.targetFate.state === 'warlord', JSON.stringify(w));
  assert.ok(forecastWords(w).lines.some((l) => /Renown/.test(l)));
  assert.ok(!w.mayReact, 'an empty hand and no Strats: no React note');
});

test('the forecast reads nothing hidden: the enemy hand, the Draw Piles and face-down Strats change nothing', () => {
  let checked = 0;
  for (const { prev, a } of matches(3, 40)) {
    if (a.type !== 'attack') continue;
    const f1 = forecastAttack(prev, a.who, a.from, a.target, a.aux);
    const foe = opponentOf(a.who);
    const alt = structuredClone(prev);
    // Other cards in the enemy's hand (as many), both Draw Piles reversed, their Strats' cards swapped.
    alt.players[foe].hand = alt.players[foe].hand.map((c, i) => (c.reward ? c : { ...alt.players[foe].drawPile[i % Math.max(1, alt.players[foe].drawPile.length)] ?? c, uid: c.uid }));
    for (const w of ['p1', 'p2']) alt.players[w].drawPile.reverse();
    alt.strats = alt.strats.map((x) => (x.owner === foe ? { ...x, card: { ...x.card, name: 'something else', ops: [] } } : x));
    alt.rng = (alt.rng ?? 0) + 12345;
    const f2 = forecastAttack(alt, a.who, a.from, a.target, a.aux);
    assert.deepEqual(f2, f1, 'the same forecast');
    if (++checked >= 25) break;
  }
  assert.ok(checked >= 10, `${checked} forecasts`);
});

test('every event that changes a creature, Gold, Renown or a hand has a source, or is the action itself', () => {
  const missing = {};
  let n = 0;
  for (const { next } of matches(8, 100)) {
    for (const e of next.events) {
      n++;
      if (ACTION_EVENTS.has(e.type) || SHOW_EVENTS.has(e.type)) continue;
      if (!sourceOf(e)) missing[e.type] = (missing[e.type] ?? 0) + 1;
    }
  }
  assert.deepEqual(missing, {}, `events without a source: ${JSON.stringify(missing)}`);
  assert.ok(n > 2000, `${n} events`);
});

test('sources read as labels: aura, keyword, ability, Location, and a Thrall', () => {
  assert.equal(sourceLabel({ type: 'bonus', attack: 0, health: 1, src: { name: 'Bastion Golem', ability: 'aura' } }), 'Bastion Golem: +1 Health');
  assert.equal(sourceLabel({ type: 'bonus', attack: 1, health: 0, src: { name: 'The Silver Market', ability: 'Location' } }), 'The Silver Market: +1 Attack');
  assert.equal(sourceLabel({ type: 'venom', src: { name: 'Cinderwasp', ability: 'Venom' } }), 'Venom: Spent');
  assert.equal(sourceLabel({ type: 'thrallRises', src: { name: 'Vesna', ability: 'a Thrall rises' } }), 'Vesna: a Thrall rises');
  // A Golem beside a creature, put there by a real summon: its bonus event names the Golem.
  const s = blank(3);
  put(s, 'p1', 0, 'ironhide-brawler', { level: 5 });
  const g = give(s, 'p1', 'bastion-golem');
  const sm = legalActions(s, 'p1', 'summon').find((x) => x.uid === g && x.space === 1);
  const next = act(s, sm);
  const bonus = next.events.find((e) => e.type === 'bonus');
  assert.ok(bonus && bonus.src.ability === 'aura' && bonus.health === 1 && bonus.until === 'while beside', JSON.stringify(bonus));
  // Its label goes on the creature it changed, not the Golem being played.
  const labs = labelsFor(next.events, next.players.p1.row[1]?.name);
  assert.ok(labs.some((l) => l.who === 'p1' && l.space === 0 && /\+1 Health/.test(l.text)), JSON.stringify(labs));
});

test('This Round: changes since Dawn with their durations, and a Dawn starts it again', () => {
  const s = blank(3);
  const c = put(s, 'p1', 0, 'ironhide-brawler', { level: 5 });
  const wc = give(s, 'p1', 'war-chant');
  let st = act(s, legalActions(s, 'p1', 'action').find((x) => x.uid === wc && x.mode === 'adapt'));
  if (st.reactWindow) st = act(st, { type: 'decline', who: st.reactWindow.reactor });
  let log = roundLogAdd([], st.events, s, st);
  const mine = roundLogFor(log, c.uid);
  assert.ok(mine.some((x) => x.text === 'War Chant: +1 Attack' && x.until === 'until Dusk'), JSON.stringify(mine));
  // A for-good change says so; a Held Item's bonus, while held.
  log = roundLogAdd(log, [{ type: 'effect', op: 'attack', amount: 1, targets: [{ who: 'p1', space: 0, uid: c.uid }], src: { name: 'Torva', ability: 'each time you play an Action' } },
    { type: 'bonus', who: 'p1', space: 0, uid: c.uid, attack: 2, health: 0, until: 'while held', src: { name: 'Venomglass Dagger', ability: 'Item' } }], st, st);
  assert.ok(roundLogFor(log, c.uid).some((x) => x.until === 'for good'));
  assert.ok(roundLogFor(log, c.uid).some((x) => x.text === 'Venomglass Dagger: +2 Attack' && x.until === 'while held'));
  // Dawn: the list starts again.
  log = roundLogAdd(log, [{ type: 'dusk' }, { type: 'dawn', round: 4 }], st, st);
  assert.deepEqual(roundLogFor(log, c.uid), []);
  // Damage taken this Round, from an attack, is listed with its attacker.
  const s2 = blank(3);
  const t = put(s2, 'p2', 0, 'stonehide-basilisk', { level: 3 });
  put(s2, 'p1', 0, 'ironhide-brawler', { level: 5 });
  const n2 = act(s2, legalActions(s2, 'p1', 'attack').find((x) => x.target.kind === 'creature'));
  const l2 = roundLogFor(roundLogAdd([], n2.events, s2, n2), t.uid);
  assert.ok(l2.some((x) => /attack: \d+ damage$/.test(x.text)), JSON.stringify(l2));
});

run();
