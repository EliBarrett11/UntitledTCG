// Stage BP1a: the balance audit. Scores every card in docs/cards.json against the value model of
// docs/58-balance-model.md, whose numbers live in docs/balance/values.json, and writes docs/balance/audit.md and
// docs/balance/audit.json. It changes no card: it only measures.
//
// Usage: node tools/balance-audit.mjs
//
// Anything docs/58 doesn't price (values.json has null for it) is counted as 0 and listed as "unpriced", with every card
// that uses it, so the design chat can give it a value. A card line with an unpriced part is marked "partial".
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RULES, SERIES_RANGE, costFor } from '../src/engine/rules.js';
import { baseEnergyFor } from '../src/engine/energy.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const loadValues = () => JSON.parse(readFileSync(join(ROOT, 'docs', 'balance', 'values.json'), 'utf8'));
export const loadCards = () => JSON.parse(readFileSync(join(ROOT, 'docs', 'cards.json'), 'utf8')).cards;
// (Stage NC3-4: a token's own keywords count with it: the Cinderwasp's Venom.)
let TOKENS = null;
const tokenOf = (id) => { TOKENS ??= Object.fromEntries((JSON.parse(readFileSync(join(ROOT, 'docs', 'cards.json'), 'utf8')).tokens ?? []).map((t) => [t.id, t])); return TOKENS[id] ?? null; };

const r2 = (x) => Math.round(x * 100) / 100;
export const TOLERANCE = 0.5;   // docs/70 section 3: every line should be within ±0.5 VP

// --- Scopes: how many creatures an op reaches ------------------------------------------------------------------------
const SCOPE_OF_TO = {
  self: 'single', attacker: 'single', acrossEnemy: 'single', rallied: 'single',
  eachEnemyHere: 'location', eachOwnHere: 'location', eachEnemyThere: 'location', eachOwnThere: 'location', eachOtherEnemyThere: 'location', eachEnemyAcross: 'location',
  eachOwn: 'side', eachOwnOther: 'side', eachEnemy: 'side',
  eachBeside: 'beside', besideChosen: 'beside',
  pickOwn: 'single',   // (stage NC3-1: one of your creatures, picked as it resolves)
  otherEnemyInArea: 'location',   // (stage NC3-3: Shatter's Strat, each other enemy creature there)
  // (Stage NC4: Pip's holder(s), Orra's creature(s) in its Location, the Gloamsprite's target.)
  ownHolding: 'single', eachOwnHolding: 'location', otherOwnHere: 'single', eachOwnOtherHere: 'location', attackTarget: 'single',
};
const SCOPE_OF_SPEC = {
  enemy: 'single', own: 'single', attacked: 'single', attacker: 'single', enemyOrWarlord: 'single', otherEnemy: 'single', ownSpent: 'single', otherEnemyThere: 'single', acrossEnemy: 'single', attack: 'single',
  ownReleasedCreature: 'single', ownReleasedCharacter: 'single',
  honeable: 'single',
  pendingSpell: 'single', ownInAttackerLocation: 'single', placedLocation: 'single', countdownLocation: 'single',
  enemyLocation: 'location', ownLocation: 'location', ownSpentLocation: 'location', anyLocation: 'location',
  // (Stage NC3-3.)
  enemyFrozen: 'single', enemyFrozenLocation: 'location', attackedWithRoom: 'single', enemyHolding: 'single',
  // (Stage NC3-4: Last Rites.)
  ownNoToken: 'single',
};
export function scopeOf(op, spec) {
  if (op.to) return SCOPE_OF_TO[op.to] ?? `unknown:${op.to}`;
  if (spec && /^enemyUpTo\d+$/.test(spec)) return 'single';
  if (!spec || spec === 'none') return 'single';
  return SCOPE_OF_SPEC[spec] ?? `unknown:${spec}`;
}
const PLAYER_OPS = new Set(['draw', 'gold', 'energy', 'renown', 'foresee', 'recall', 'goldLoss', 'nextItemDiscount']);

// --- One op's value -----------------------------------------------------------------------------------------------------
// Returns { vp, unpriced: [labels] }. held: an Item's bonus on its holder ("for good", × the Held factor later).
const ENEMY = /enemy|Enemy|^attack(er)?$/;
export function opValue(op, spec, V, { held = false } = {}) {
  const E = V.effects;
  let n = typeof op.amount === 'number' ? op.amount : 1;
  // A minus on an enemy counts at its size, like a plus; on your own creatures it counts against the card (docs/58 end).
  if (n < 0 && (ENEMY.test(op.to ?? '') || (!op.to && ENEMY.test(spec ?? '')))) n = -n;
  const miss = (label) => ({ vp: 0, unpriced: [label] });
  if (PLAYER_OPS.has(op.op)) {
    const rate = E[op.op];
    if (rate == null) return miss(`effect: ${op.op}`);
    return { vp: rate * n, unpriced: [] };
  }
  const scope = scopeOf(op, spec);
  const mult = V.scopes[scope];
  const scoped = (perTarget, label) => {
    if (perTarget == null) return miss(label);
    if (mult == null) return miss(`scope: ${scope}${op.to ? ` (${op.to})` : spec ? ` (${spec})` : ''}`);
    return { vp: perTarget * mult, unpriced: [] };
  };
  switch (op.op) {
    case 'damage': {
      if (scope === 'location') return { vp: E.damage.location * n, unpriced: [] };
      if (scope === 'single') return { vp: E.damage.single * n, unpriced: [] };
      if (scope === 'beside' && E.damage.beside != null) return { vp: E.damage.beside * n, unpriced: [] };
      if (scope === 'side' && E.damage.side != null) return { vp: E.damage.side * n, unpriced: [] };
      return miss(`scope: ${scope} damage${op.to ? ` (${op.to})` : ''}`);
    }
    // (Stage NC3-2, Heirloom Blade: "+1 Attack. In the Last Battle, +3 Attack instead": the extra counts x 0.5.)
    case 'attack': if (op.lastBattle != null) return scoped(E.attack * (n + (op.lastBattle - n) * (V.conditions.lastBattle ?? 0)), 'effect: attack');
    // falls through
    case 'heal': case 'health': case 'tempAttack': case 'tempHealth':
      return scoped(E[op.op] == null ? null : E[op.op] * n, `effect: ${op.op}`);
    case 'freeze': case 'activate': case 'stripGuard':
      return scoped(E[op.op], `effect: ${op.op}`);
    case 'keyword': {
      const kv = keywordValue(op.keyword, op.amount, V);
      return kv.unpriced.length ? kv : scoped(kv.vp, `keyword: ${op.keyword}`);
    }
    case 'guard': {
      const kv = keywordValue(String(op.guard).toLowerCase(), true, V);
      return kv.unpriced.length ? kv : scoped(kv.vp, `guard: ${op.guard}`);
    }
    // Stage NC3-1 (docs/77 section 3): position and Levels.
    case 'move': return scoped(E.move, 'effect: move');
    case 'moveOwn': return E.move == null ? miss('effect: move') : { vp: E.move * (op.count ?? 1), unpriced: [] };
    case 'push': return scoped(E.push, 'effect: push');
    case 'pull': return E.pull == null ? miss('effect: pull') : { vp: E.pull * (op.count ?? 1), unpriced: [] };
    case 'hone': return E.hone == null ? miss('effect: hone') : { vp: E.hone * (op.amount ?? 1) * (op.count ?? 1), unpriced: [] };
    case 'nextPrime': case 'renownCut': return E[op.op] == null ? miss(`effect: ${op.op}`) : { vp: E[op.op] * n, unpriced: [] };
    case 'mightDouble': {
      const r = scoped(E.mightDouble, 'effect: mightDouble');
      if (op.ties) { if (E.ties == null) r.unpriced.push('effect: ties'); else r.vp += E.ties; }
      return r;
    }
    case 'tempStats': return scoped(E.tempAttack == null ? null : E.tempAttack * ((op.attack ?? 0) + (op.health ?? 0)), 'effect: tempStats');
    // Stage NC3-2 (docs/80 section 3): tokens, answers to spells, Close Ranks, Locations, Exhaust.
    case 'createToken': {
      const T = E.createToken;
      if (T?.perToken == null) return miss('effect: createToken');
      const count = op.each ? 2 : op.count ?? 1;   // ("each empty space beside it": up to 2)
      const kws = Object.entries(tokenOf(op.token)?.keywords ?? {}).map(([k, a]) => keywordValue(k, a, V));
      return { vp: (T.perToken + kws.reduce((x, k) => x + k.vp, 0)) * count * (op.dusk ? T.removedAtDusk : 1), unpriced: kws.flatMap((k) => k.unpriced) };
    }
    // (Stage NC4: "until Dusk" from an attack reads thisDusk; the Monarch's "and each enemy creature beside it" adds
    // effects.silenceBeside creatures, about 1 on average.)
    case 'silence': {
      const until = op.until === 'thisDusk' ? 'dusk' : op.until;
      const r = scoped(E.silence?.[until], `effect: silence (${op.until})`);
      if (op.beside) { if (typeof E.silenceBeside !== 'number') r.unpriced.push('effect: silenceBeside'); else r.vp *= 1 + E.silenceBeside; }
      return r;
    }
    // Stage NC4 (docs/90 section 4): Forced March, Landslide, the Ledger, The Silver Market.
    case 'readySpent': return typeof E.activate !== 'number' ? miss('effect: readySpent') : { vp: (E.activate + (op.attack ?? 0) * E.tempAttack) * (op.count ?? 1), unpriced: [] };
    case 'landslide': return { vp: E.damage.location * (op.enemy ?? 0) - E.damage.location * (op.own ?? 0), unpriced: [] };
    case 'dawnGold': return V.triggers.dawn == null ? miss('trigger: dawn') : { vp: E.gold * V.triggers.dawn * n, unpriced: [] };
    case 'holdingAttack': return { vp: E.attack * n, unpriced: [] };
    case 'shutWarlord': { const v = E.shutWarlord?.[op.area ? 'area' : 'all']; return v == null ? miss('effect: shutWarlord') : { vp: v, unpriced: [] }; }
    case 'cancelStrat': case 'cancelSpell': case 'redirect': case 'removeLocation': case 'extendLocation': case 'recoverExhaust':
      return typeof E[op.op] !== 'number' ? miss(`effect: ${op.op}`) : { vp: E[op.op] * (op.op === 'extendLocation' || op.op === 'recoverExhaust' ? n : 1), unpriced: [] };
    // Stage NC3-3 (docs/84 section 3): Shatter, Tamber, the Crown, the Hook, Light Fingers, the Letter.
    // (Defeating a Frozen creature 4; each Frozen creature in a Location 4 too: not scaled by the Location.)
    case 'destroy': return typeof E.destroy !== 'number' ? miss('effect: destroy') : { vp: E.destroy, unpriced: [] };
    case 'freezeAfter': return typeof E.freeze !== 'number' ? miss('effect: freezeAfter') : { vp: E.freeze, unpriced: [] };
    case 'stats': return scoped(E.attack == null || E.health == null ? null : E.attack * (op.attack ?? 0) + E.health * (op.health ?? 0), 'effect: stats');
    case 'pullTarget': return E.pull == null || V.triggers.attack == null ? miss('effect: pullTarget') : { vp: E.pull * V.triggers.attack, unpriced: [] };
    case 'takeItem': case 'seeHand': case 'defeatRenown':
      return typeof E[op.op] !== 'number' ? miss(`effect: ${op.op}`) : { vp: E[op.op] * (op.op === 'defeatRenown' ? n : 1), unpriced: [] };
    // Stage NC3-4 (docs/87 section 3): keywords and stats together; a keyword until Dusk at half its value.
    case 'grant': {
      // (Stage NC4: "until the next Dusk" (Orra) lasts about a Round, priced as until Dusk; a guard at its keyword value;
      // +N Health for good alongside; a minus given to an enemy creature counts at its size.)
      const dusk = op.until === 'dusk' || op.until === 'nextDusk';
      const sgn = ENEMY.test(op.to ?? '') || (!op.to && ENEMY.test(spec ?? '')) ? -1 : 1;
      const half = V.conditions.untilDusk;
      const kws = Object.entries(op.keywords ?? {}).map(([k, a]) => keywordValue(k, a, V));
      if (op.guard) kws.push(keywordValue(String(op.guard).toLowerCase(), true, V));
      const un = kws.flatMap((k) => k.unpriced);
      if (dusk && half == null) un.push('condition: untilDusk');
      const vp = kws.reduce((x, k) => x + k.vp, 0) * (dusk ? half ?? 0 : 1) + (op.attack ?? 0) * E[dusk ? 'tempAttack' : 'attack'] + (op.health ?? 0) * E[dusk ? 'tempHealth' : 'health'];
      const stat = (op.attack ?? 0) * E[dusk ? 'tempAttack' : 'attack'] + (op.health ?? 0) * E[dusk ? 'tempHealth' : 'health'];
      const r = scoped(vp - stat + (sgn < 0 && stat < 0 ? -stat : stat) + (op.healthGood ?? 0) * E.health, 'effect: grant');
      r.unpriced.push(...un);
      return r;
    }
    case 'enemyRelease': {
      if (typeof E.enemyRelease !== 'number') return miss('effect: enemyRelease');
      if (op.youChoose && typeof E.enemyReleaseChoose !== 'number') return miss('effect: enemyReleaseChoose');
      return { vp: E.enemyRelease + (op.youChoose ? E.enemyReleaseChoose : 0), unpriced: [] };
    }
    case 'gainTrigger': return scoped(triggerValue(op.trigger, V).vp, 'effect: gainTrigger');
    case 'feastDraw': return typeof E.feastDraw !== 'number' ? miss('effect: feastDraw') : { vp: E.feastDraw * n, unpriced: [] };
    case 'dawnGrow': return V.triggers.dawn == null ? miss('trigger: dawn') : { vp: ((op.attack ?? 0) * E.attack + (op.health ?? 0) * E.health) * V.triggers.dawn, unpriced: [] };
    case 'returnHand': {
      if (spec === 'attacked' || /^own/.test(spec ?? '')) return { vp: E.returnHand?.own ?? 0, unpriced: E.returnHand?.own == null ? ['effect: returnHand (your own)'] : [] };
      const m = /^enemyUpTo(\d+)$/.exec(spec ?? '');
      if (!m || E.returnHand?.perLevel == null) return miss('effect: returnHand (the creature\'s Level isn\'t fixed)');
      return { vp: E.returnHand.perLevel * Number(m[1]), unpriced: [], note: `a Level ${m[1]} creature at most` };
    }
    default: {
      if (E[op.op] == null || typeof E[op.op] !== 'number') return miss(`effect: ${op.op}`);
      return scoped(E[op.op] * n, `effect: ${op.op}`);
    }
  }
  void held;
}
export function keywordValue(kw, amount, V) {
  const v = V.keywords[kw];
  if (v == null) return { vp: 0, unpriced: [`keyword: ${kw}`] };
  if (typeof v === 'object') {
    if (v.per == null) return { vp: 0, unpriced: [`keyword: ${kw}`] };
    return { vp: v.per * (typeof amount === 'number' ? amount : 1), unpriced: [] };
  }
  return { vp: v, unpriced: [] };
}
const opsValue = (ops, spec, V, opts) => (ops ?? []).reduce((acc, o) => { const r = opValue(o, spec, V, opts); acc.vp += r.vp; acc.unpriced.push(...r.unpriced); return acc; }, { vp: 0, unpriced: [] });

// A trigger's value: its effect × the trigger's multiplier (× Exerted's). "Choose one": the best option + 0.5.
export function triggerValue(t, V, { prime = false } = {}) {
  if (!t) return { vp: 0, unpriced: [] };
  const mult = V.triggers[t.on];
  const unpriced = [];
  if (mult == null) unpriced.push(`trigger: ${t.on}`);
  let base;
  const options = t.modes ?? t.choose;
  if (options?.length) {
    const opts = options.map((m) => opsValue(m.ops, m.target ?? t.target, V));
    for (const o of opts) unpriced.push(...o.unpriced);
    base = Math.max(...opts.map((o) => o.vp)) + V.triggers.chooseOneBonus;
  } else {
    const o = opsValue(t.ops, t.target, V);
    unpriced.push(...o.unpriced);
    base = o.vp;
  }
  let vp = base * (mult ?? 0);
  if (t.exerted) vp *= V.conditions.exerted;
  if (prime) vp *= V.conditions.prime;
  return { vp, unpriced };
}

// --- Creatures ------------------------------------------------------------------------------------------------------------
const stageOf = (def, level) => (def.series === 'Legendary' || def.series === 'Campaign Creature' ? 'prime' : level < def.prime ? 'rising' : level === def.prime ? 'prime' : 'waning');
const roundOf = (def, level, V) => level - (V.creature.roundOffset[def.series] ?? 0);

export function creatureLine(def, form, level, V) {
  const entry = form.levels[level];
  const isMonster = def.cardType === 'Monster';
  const legendary = def.series === 'Legendary';
  // Printed stats: there is no Monster stat bonus (stage BP1b, rule 2).
  const atk = entry.attack;
  const hp = entry.health;
  const stage = stageOf(def, level);
  const atPrime = stage === 'prime';   // (a Legendary is always at its Prime: reading BP1a-3)
  const parts = [];
  const unpriced = [];
  const add = (label, r) => { parts.push([label, r2(r.vp)]); unpriced.push(...r.unpriced); };
  parts.push(['stats', atk + hp]);
  // Keywords: the form's, a Level's own, and its guard (Shield or Ward).
  const kws = { ...(form.keywords ?? {}), ...(entry.keywords ?? {}) };
  for (const [k, a] of Object.entries(kws)) add(k, keywordValue(k, a, V));
  const guard = form.guard ?? def.guard;
  if (guard) add(String(guard).toLowerCase(), keywordValue(String(guard).toLowerCase(), true, V));
  // Triggers: the Level's or the form's, and a second one.
  const trig = entry.trigger !== undefined ? entry.trigger : form.trigger;
  const trig2 = entry.trigger2 !== undefined ? entry.trigger2 : form.trigger2;
  // (A trigger marked prime is a "Prime:" line written on the trigger itself: at the Prime Level only, × 0.5.)
  for (const t of [trig, trig2]) {
    if (!t) continue;
    if (t.prime) { if (stage === 'prime') add(`Prime: On ${t.on}`, triggerValue(t, V, { prime: true })); }
    else add(`On ${t.on}`, triggerValue(t, V));
  }
  // A standing "the creatures beside it also have +N Health": +N Health × the beside scope (2 creatures).
  const standingHealth = entry.inspireHealth ?? form.inspireHealth ?? 0;
  // Stage NC4 (docs/90 section 4): the Bastion Golem's aura, its Health and guard to your creatures beside it, x 2.
  const aura = entry.besideAura ?? form.besideAura;
  if (aura) {
    const g = aura.guard ? keywordValue(String(aura.guard).toLowerCase(), true, V) : { vp: 0, unpriced: [] };
    add('aura beside', V.standing?.aura == null ? { vp: 0, unpriced: ['standing: aura'] } : { vp: ((aura.health ?? 0) * V.effects.health + g.vp) * V.standing.aura, unpriced: g.unpriced });
  }
  if (standingHealth) add('beside +Health', { vp: standingHealth * V.effects.health * V.scopes.beside, unpriced: [] });
  // Stage NC3-1: standing lines (Warlord protection, Might counted double, "can't move" across from it).
  const S = V.standing ?? {};
  const prot = entry.protectWarlord ?? form.protectWarlord;
  if (prot) add(`protects Warlord (${prot})`, S.protectWarlord?.[prot] == null ? { vp: 0, unpriced: [`standing: protectWarlord ${prot}`] } : { vp: S.protectWarlord[prot], unpriced: [] });
  if (entry.mightDouble ?? form.mightDouble) add('Might double', S.mightDouble == null ? { vp: 0, unpriced: ['standing: mightDouble'] } : { vp: S.mightDouble, unpriced: [] });
  if (entry.rootsAcross ?? form.rootsAcross) add("can't move across", S.rootsAcross == null ? { vp: 0, unpriced: ['standing: rootsAcross'] } : { vp: S.rootsAcross, unpriced: [] });
  // Stage NC3-2: Grimble's discount, Ketta's Exhaust Attack, the Hushwing's protection; Ketta's Last Battle line (x 0.5).
  for (const k of ['itemDiscount', 'exhaustAttack', 'hushBeside']) if (entry[k] ?? form[k]) add(k, S[k] == null ? { vp: 0, unpriced: [`standing: ${k}`] } : { vp: S[k], unpriced: [] });
  // Stage NC3-3 (docs/84 section 3): Ysra's "each time you Release" lines (x 1.5) and the Ravener's feeding (x 0.75).
  const relA = entry.releaseAttack ?? form.releaseAttack;
  if (relA) add('each Release: +Attack', V.triggers.release == null ? { vp: 0, unpriced: ['trigger: release'] } : { vp: relA * V.effects.attack * V.triggers.release, unpriced: [] });
  const relD = entry.releaseDraw ?? form.releaseDraw;
  if (relD) add('first Release: draw', V.triggers.release == null ? { vp: 0, unpriced: ['trigger: release'] } : { vp: relD * V.effects.draw * V.triggers.release, unpriced: [] });
  const feed = entry.feedOnDefeat ?? form.feedOnDefeat;
  if (feed) add('feeds on defeats', V.triggers.feed == null ? { vp: 0, unpriced: ['trigger: feed'] } : { vp: ((feed.attack ?? 0) * V.effects.attack + (feed.health ?? 0) * V.effects.health) * V.triggers.feed, unpriced: [] });
  // Stage NC3-4 (docs/87 section 3): Vesna's Thralls (an On Defeat on the Thrall's stats and keywords, no discount for
  // "once each Round"); the Tor Giant's Territorial (a Dusk line on its stats, x 0.5 for "alone in its Location").
  const thr = entry.thrallOnDefeat ?? form.thrallOnDefeat;
  if (thr) add('Thrall on defeat', V.triggers.thrall == null ? { vp: 0, unpriced: ['trigger: thrall'] } : { vp: ((thr.attack ?? 0) + (thr.health ?? 0) + (thr.undying ? keywordValue('undying', true, V).vp : 0)) * V.triggers.thrall, unpriced: [] });
  const terr = entry.territorial ?? form.territorial;
  if (terr) add('Territorial', V.conditions.alone == null ? { vp: 0, unpriced: ['condition: alone'] } : { vp: ((terr.attack ?? 0) * V.effects.attack + (terr.health ?? 0) * V.effects.health) * V.triggers.dusk * V.conditions.alone, unpriced: [] });
  const lb = entry.lastBattle ?? form.lastBattle;
  if (lb) {
    const kv = Object.entries(lb.keywords ?? {}).map(([k, a]) => keywordValue(k, a, V));
    const vp = (kv.reduce((n, x) => n + x.vp, 0) + (lb.attack ?? 0) * V.effects.attack) * (V.conditions.lastBattle ?? 0);
    add('in the Last Battle', { vp, unpriced: [...kv.flatMap((x) => x.unpriced), ...(V.conditions.lastBattle == null ? ['condition: lastBattle'] : [])] });
  }
  // "Prime:" lines, at the Prime Level only (× 0.5).
  const prime = entry.prime ?? form.prime ?? null;
  if (stage === 'prime' && prime) {
    for (const [k, a] of Object.entries(prime.keywords ?? {})) { const kv = keywordValue(k, a, V); add(`Prime: ${k}`, { vp: kv.vp * V.conditions.prime, unpriced: kv.unpriced }); }
    if (prime.trigger) add(`Prime: On ${prime.trigger.on}`, triggerValue(prime.trigger, V, { prime: true }));
    const P = V.conditions.prime;
    const trigMult = V.triggers[trig?.on] ?? 1;
    if (prime.summonDraw) { const extra = prime.summonDraw - (trig?.ops?.find((o) => o.op === 'draw')?.amount ?? 0); add('Prime: draws more', { vp: extra * V.effects.draw * trigMult * P, unpriced: [] }); }
    if (prime.alsoDamage) add('Prime: also damage', { vp: prime.alsoDamage * V.effects.damage.single * trigMult * P, unpriced: [] });
    if (prime.summonDamage) add('Prime: On Summon damage', { vp: (typeof prime.summonDamage === 'number' ? prime.summonDamage : prime.summonDamage.amount ?? 0) * V.effects.damage.single * V.triggers.summon * P, unpriced: [] });
    if (prime.recallCount) add('Prime: returns more', { vp: (prime.recallCount - 1) * V.effects.recall * trigMult * P, unpriced: [] });
    // The rest from values.json primeExtras (flat VP, at the Prime only).
    const X = V.primeExtras ?? {};
    const flat = (k, vp) => (typeof vp === 'number' ? add(`Prime: ${k}`, { vp, unpriced: [] }) : (parts.push([`Prime: ${k}`, 0]), unpriced.push(`Prime extra: ${k}`)));
    for (const k of ['besideToo', 'drainWarlord', 'forGood', 'drainRenown']) if (prime[k]) flat(k, X[k]);
    if (prime.inspireHealth) flat('inspireHealth', typeof X.inspireHealth === 'number' ? X.inspireHealth * Math.max(0, prime.inspireHealth - standingHealth) : null);
    if (prime.chooseBoth) {
      const opts = (trig?.choose ?? trig?.modes ?? []).map((m) => opsValue(m.ops, m.target ?? trig.target, V).vp).sort((a, b) => b - a);
      flat('chooseBoth', opts.length > 1 ? opts[1] * trigMult * P : null);
    }
  }
  const value = parts.reduce((a, [, v]) => a + v, 0);
  const round = roundOf(def, level, V);
  const cost = entry.cost ?? costFor(level, legendary);   // per-Level costs on the card (stage BP1b, rule 1)
  const C = V.creature;
  const bonus = (atPrime ? C.primeBonus : 0) + (isMonster ? C.monsterBonus : 0);
  const budgetAt = (c) => C.budgetBase + C.budgetPerCost * c + bonus;
  const budget = budgetAt(cost);
  const maxCost = Math.min(baseEnergyFor(Math.max(1, round)), C.baseEnergyCap) + C.maxCostAboveEnergy;
  let fits = 0;
  for (let c = 0; c <= maxCost; c++) if (Math.abs(budgetAt(c) - value) < Math.abs(budgetAt(fits) - value)) fits = c;
  const abilities = parts.filter(([l]) => l !== 'stats').length;
  return {
    type: def.cardType, id: def.id, form: form.id, name: form.name, firstName: def.firstName ?? null, series: def.series, level, round, stage, cost, attack: atk, health: hp,
    value: r2(value), budget, diff: r2(value - budget), fits, maxCost, abilities, parts, unpriced: [...new Set(unpriced)], partial: unpriced.length > 0,
    keywords: Object.keys(kws).concat(guard ? [String(guard).toLowerCase()] : []), triggers: [trig?.on, trig2?.on].filter(Boolean),
  };
}

// --- The other cards ------------------------------------------------------------------------------------------------------
export function actionLines(def, V) {
  const A = V.actions;
  const modes = Object.entries(def.modes).map(([mode, m]) => {
    const o = opsValue(m.ops, m.target, V);
    const budget = A.perCost * m.cost - (mode === 'react' ? A.reactDiscount : 0);
    const unpriced = [...o.unpriced];
    if (m.exerted) {   // "Exerted: ... instead": the extra over the normal mode × 0.6 (docs/58 end)
      const x = opsValue(m.exerted.ops, m.exerted.target ?? m.target, V);
      unpriced.push(...x.unpriced);
      o.vp += Math.max(0, x.vp - o.vp) * V.conditions.exertedAlternative;
    }
    return { mode, cost: m.cost, value: r2(o.vp), budget, diff: r2(o.vp - budget), unpriced: [...new Set(unpriced)], partial: unpriced.length > 0 };
  });
  const diffs = modes.map((x) => x.diff);
  return { type: 'Action', id: def.id, name: def.name, modes, spread: r2(Math.max(...diffs) - Math.min(...diffs)), partial: modes.some((m) => m.partial) };
}
export function eventLine(def, V) {
  const N = def.release ?? 0;
  const budget = N === 0 ? V.events.releaseZero : V.events.perRelease * N;
  const o = opsValue(def.ops, def.target, V);
  const f = def.favour ? opsValue(def.favour.ops, def.favour.target ?? def.target, V) : { vp: 0, unpriced: [] };
  const favour = r2(f.vp * V.conditions.favour);
  const unpriced = [...new Set([...o.unpriced, ...f.unpriced])];
  return { type: 'Event', id: def.id, name: def.name, release: N, value: r2(o.vp), budget, diff: r2(o.vp - budget), favour, favourBudget: r2(budget * V.events.favourShare), unpriced, partial: unpriced.length > 0 };
}
export function itemLine(def, V) {
  const held = def.kind === 'Held';
  // (Stage NC3-3: an Item given to an enemy creature, the Cursed Crown: its minus counts at its size.)
  const o = opsValue(def.ops, def.giveToEnemy ? 'enemy' : def.target, V, { held });
  const value = held ? o.vp * V.items.heldFactor : o.vp;
  const budget = V.items.perPrice * def.price;
  return { type: 'Item', id: def.id, name: def.name, kind: def.kind, price: def.price, value: r2(value), budget, diff: r2(value - budget), unpriced: [...new Set(o.unpriced)], partial: o.unpriced.length > 0 };
}
export function orderLine(def, V) {
  const O = V.orders;
  const o = opsValue(def.order.ops, def.order.target, V);
  const budget = O.base + O.perCost * def.order.cost + (O.length[def.length] ?? 0);
  return { type: 'Campaign', id: def.id, name: def.name, length: def.length, cost: def.order.cost, value: r2(o.vp), budget, diff: r2(o.vp - budget), unpriced: [...new Set(o.unpriced)], partial: o.unpriced.length > 0 };
}
// A Location: passive per creature × 0.5 × (width ÷ 2) × Rounds, against a budget of 4 (docs/58 end, docs/69). Its Dawn
// heal counts like Regrow. A Legendary's own Location (no Round count) has no budget.
export function locationLine(def, V) {
  const L = V.locations;
  // (Stage NC3-3: "the player who dominated it draws at Dawn" counts per Round, not per creature: 2 x 0.5 a Round.)
  const perRound = (def.passive?.ops ?? []).filter((o) => o.op === 'dominatedDraw');
  const ops = (def.passive?.ops ?? []).filter((o) => o.op !== 'dominatedDraw').map((o) => (o.op === 'dawnHeal' ? { op: 'keyword', keyword: 'regrow', amount: o.amount } : o));
  const o = opsValue(ops, null, V);
  if (perRound.length && def.rounds != null) {
    const D = V.effects.dominatedDraw;
    if (typeof D !== 'number') o.unpriced.push('effect: dominatedDraw');
    const vp = perRound.reduce((n, x) => n + (D ?? 0) * (x.amount ?? 1), 0) * L.perCreatureRound * def.rounds;
    return { type: 'Location', id: def.id, name: def.name, width: def.width, rounds: def.rounds, perCreature: r2(o.vp), value: r2(vp + o.vp * L.perCreatureRound * (def.width / 2) * def.rounds), budget: L.budget, diff: r2(vp + o.vp * L.perCreatureRound * (def.width / 2) * def.rounds - L.budget), unpriced: [...new Set(o.unpriced)], partial: o.unpriced.length > 0 };
  }
  const per = o.vp;
  if (def.rounds == null) return { type: 'Location', id: def.id, name: def.name, width: def.width, rounds: null, perCreature: r2(per), value: null, budget: null, diff: null, unpriced: [...new Set(o.unpriced)], partial: o.unpriced.length > 0 };
  const value = per * L.perCreatureRound * (def.width / 2) * def.rounds;
  return { type: 'Location', id: def.id, name: def.name, width: def.width, rounds: def.rounds, perCreature: r2(per), value: r2(value), budget: L.budget, diff: r2(value - L.budget), unpriced: [...new Set(o.unpriced)], partial: o.unpriced.length > 0 };
}

// --- The whole pool --------------------------------------------------------------------------------------------------------
export function audit(cards = loadCards(), V = loadValues()) {
  const creatures = [];
  const others = [];
  for (const def of cards) {
    if (def.cardType === 'Character' || def.cardType === 'Monster') {
      for (const f of def.forms) for (const lv of Object.keys(f.levels).map(Number)) creatures.push(creatureLine(def, f, lv, V));
    } else if (def.cardType === 'Action') others.push(actionLines(def, V));
    else if (def.cardType === 'Event') others.push(eventLine(def, V));
    else if (def.cardType === 'Item') others.push(itemLine(def, V));
    else if (def.cardType === 'Campaign') {
      others.push(orderLine(def, V));
      // Its Campaign Creature: budget 2 + 2 × Level + 2, +3 for Monsters (docs/70 section 3).
      const cc = def.campaignCreature;
      const ccDef = { ...cc, series: 'Campaign Creature', cardType: cc.cardType, guard: cc.guard ?? null };
      const lv = cc.level ?? 8;
      const line = creatureLine(ccDef, { id: cc.id, name: cc.name, keywords: cc.keywords, trigger: cc.trigger, trigger2: cc.trigger2, prime: cc.prime, levels: { [lv]: { ...cc, cost: 0 } } }, lv, V);
      const B = V.creature.campaignCreature;
      const budget = B.budgetBase + B.budgetPerLevel * lv + B.bonus + (cc.cardType === 'Monster' ? V.creature.monsterBonus : 0);
      others.push({ ...line, type: 'Campaign Creature', of: def.id, cost: 0, budget, diff: r2(line.value - budget), fits: null });
    } else if (def.cardType === 'Location') others.push(locationLine(def, V));
  }
  // Unpriced: every label, with the cards that use it.
  const unpriced = {};
  const note = (labels, who) => { for (const l of labels) { unpriced[l] ??= new Set(); unpriced[l].add(who); } };
  for (const c of creatures) note(c.unpriced, c.firstName ?? c.name);
  for (const o of others) { note(o.unpriced ?? [], o.name); for (const m of o.modes ?? []) note(m.unpriced, o.name); }
  return { creatures, others, unpriced: Object.fromEntries(Object.entries(unpriced).map(([k, v]) => [k, [...v].sort()])) };
}

// --- The report -------------------------------------------------------------------------------------------------------------
const sign = (x) => (x == null ? '–' : x > 0 ? `+${x}` : `${x}`);
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
const label = (c) => (c.firstName ? `${c.firstName}, ${c.name}` : c.name);

export function report(A, V) {
  const out = [];
  out.push('# Balance audit (stage BP1b)', '');
  out.push('Written by `tools/balance-audit.mjs` from `docs/cards.json` and `docs/balance/values.json` (the value model of `docs/58-balance-model.md`). It changes no card. VP: value points (1 Attack or 1 Health = 1 VP). **diff** = value − budget: plus is over budget, minus under. A line marked **partial** has a part docs/58 doesn\'t price yet (counted as 0; see the unpriced list at the end).', '');
  out.push('**Creatures:** each form at each Level, at the cost printed for that Level (Legendaries 5) and its printed stats (no Monster stat bonus since stage BP1b). Budget = 2 + 2 × cost, +2 at the Prime Level, +3 for Monsters. **Fits** is the cost, from 0 to the Round\'s Base Energy + 1, whose budget is nearest the value. Round = Level for Light, Level − 1 for Mid, Level − 2 for Heavy (and Legendary).', '');
  // Every line outside the tolerance.
  const lines = [
    ...A.creatures.map((c) => [c.type, `${label(c)} (L${c.level}${c.stage === 'prime' ? ', Prime' : ''})`, c.value, c.budget, c.diff]),
    ...A.others.flatMap((o) => (o.modes ? o.modes.map((m) => ['Action', `${o.name} · ${m.mode}`, m.value, m.budget, m.diff]) : o.diff == null ? [] : [[o.type, o.name, o.value, o.budget, o.diff]])),
  ].filter((l) => Math.abs(l[4]) > TOLERANCE);
  out.push(`## Lines outside ±${TOLERANCE} VP (${lines.length})`, '');
  out.push(lines.length ? table(['Type', 'Card', 'Value', 'Budget', 'Diff'], lines.map((l) => [l[0], l[1], l[2], l[3], sign(l[4])])) : 'None.', '');
  // Over and under, by type.
  const groups = {
    Creature: A.creatures.map((c) => ({ name: `${label(c)} (L${c.level}${c.stage === 'prime' ? ', Prime' : ''})`, value: c.value, budget: c.budget, diff: c.diff, partial: c.partial, extra: `cost ${c.cost}, fits ${c.fits}` })),
    Action: A.others.filter((o) => o.type === 'Action').flatMap((o) => o.modes.map((m) => ({ name: `${o.name} · ${m.mode} (${m.cost})`, value: m.value, budget: m.budget, diff: m.diff, partial: m.partial, extra: '' }))),
    Event: A.others.filter((o) => o.type === 'Event').map((o) => ({ name: `${o.name} (Release ${o.release})`, value: o.value, budget: o.budget, diff: o.diff, partial: o.partial, extra: `Favour ${o.favour} of ${o.favourBudget}` })),
    Item: A.others.filter((o) => o.type === 'Item').map((o) => ({ name: `${o.name} (${o.kind}, ${o.price} Gold)`, value: o.value, budget: o.budget, diff: o.diff, partial: o.partial, extra: '' })),
    Location: A.others.filter((o) => o.type === 'Location' && o.budget != null).map((o) => ({ name: `${o.name} (${o.width} lanes, ${o.rounds} Rounds)`, value: o.value, budget: o.budget, diff: o.diff, partial: o.partial, extra: '' })),
    'Campaign Creature': A.others.filter((o) => o.type === 'Campaign Creature').map((o) => ({ name: `${o.name} (L${o.level})`, value: o.value, budget: o.budget, diff: o.diff, partial: o.partial, extra: '' })),
    'Campaign Order': A.others.filter((o) => o.type === 'Campaign').map((o) => ({ name: `${o.name} (${o.length}, cost ${o.cost})`, value: o.value, budget: o.budget, diff: o.diff, partial: o.partial, extra: '' })),
  };
  out.push('## The 25 most over budget and the 25 most under, by type', '');
  for (const [type, rows] of Object.entries(groups)) {
    const sorted = [...rows].sort((a, b) => b.diff - a.diff);
    const n = Math.min(25, Math.ceil(sorted.length / 2));
    const row = (r) => [r.name + (r.partial ? ' *(partial)*' : ''), r.value, r.budget, sign(r.diff), r.extra];
    out.push(`### ${type}s (${rows.length} lines)`, '');
    out.push('**Most over:**', '', table(['Card', 'Value', 'Budget', 'Diff', ''], sorted.slice(0, n).map(row)), '');
    out.push('**Most under:**', '', table(['Card', 'Value', 'Budget', 'Diff', ''], sorted.slice(-n).reverse().map(row)), '');
  }
  // Every line.
  out.push('## Every card', '');
  out.push('### Creatures', '');
  const cr = [...A.creatures].sort((a, b) => a.type.localeCompare(b.type) || label(a).localeCompare(label(b)) || a.level - b.level);
  out.push(table(['Type', 'Card', 'Series', 'Level', 'Round', 'Cost', 'Stats', 'Abilities (VP)', 'Value', 'Budget', 'Diff', 'Fits'],
    cr.map((c) => [c.type, label(c), c.series, `${c.level}${c.stage === 'prime' ? ' ★' : ''}`, c.round, c.cost, `${c.attack}/${c.health}`, c.parts.filter(([l]) => l !== 'stats').map(([l, v]) => `${l} ${v}`).join(', ') || '–', c.value + (c.partial ? '*' : ''), c.budget, sign(c.diff), c.fits])), '');
  out.push('### Actions', '');
  const acts = A.others.filter((o) => o.type === 'Action').sort((a, b) => a.name.localeCompare(b.name));
  out.push(table(['Action', 'React', 'Adapt', 'Strat', 'Spread'], acts.map((o) => [o.name, ...['react', 'adapt', 'strat'].map((k) => { const m = o.modes.find((x) => x.mode === k); return m ? `${m.value}${m.partial ? '*' : ''} / ${m.budget} (${sign(m.diff)})` : '–'; }), o.spread])), '');
  out.push('### Events', '');
  out.push(table(['Event', 'Release', 'Value', 'Budget', 'Diff', 'Favour (× 0.75)', 'Favour budget (50%)'], A.others.filter((o) => o.type === 'Event').sort((a, b) => a.name.localeCompare(b.name)).map((o) => [o.name, o.release, o.value + (o.partial ? '*' : ''), o.budget, sign(o.diff), o.favour, o.favourBudget])), '');
  out.push('### Items', '');
  out.push(table(['Item', 'Kind', 'Price', 'Value', 'Budget', 'Diff'], A.others.filter((o) => o.type === 'Item').sort((a, b) => a.name.localeCompare(b.name)).map((o) => [o.name, o.kind, o.price, o.value + (o.partial ? '*' : ''), o.budget, sign(o.diff)])), '');
  out.push('### Campaign Orders', '');
  out.push(table(['Campaign', 'Length', 'Order cost', 'Value', 'Budget', 'Diff'], A.others.filter((o) => o.type === 'Campaign').sort((a, b) => a.name.localeCompare(b.name)).map((o) => [o.name, o.length, o.cost, o.value + (o.partial ? '*' : ''), o.budget, sign(o.diff)])), '');
  out.push('### Campaign Creatures (budget 2 + 2 × Level + 2, +3 for Monsters)', '');
  out.push(table(['Creature', 'Campaign', 'Level', 'Stats', 'Abilities (VP)', 'Value', 'Budget', 'Diff'], A.others.filter((o) => o.type === 'Campaign Creature').map((o) => [o.name, o.of, o.level, `${o.attack}/${o.health}`, o.parts.filter(([l]) => l !== 'stats').map(([l, v]) => `${l} ${v}`).join(', ') || '–', o.value + (o.partial ? '*' : ''), o.budget, sign(o.diff)])), '');
  out.push('### Locations (passive per creature × 0.5 × (width ÷ 2) × Rounds, budget 4; a Legendary\'s own Location has none)', '');
  out.push(table(['Location', 'Width', 'Rounds', 'Per creature', 'Value', 'Budget', 'Diff'], A.others.filter((o) => o.type === 'Location').sort((a, b) => a.name.localeCompare(b.name)).map((o) => [o.name, o.width, o.rounds ?? '–', o.perCreature, (o.value ?? '–') + (o.partial ? '*' : ''), o.budget ?? '–', sign(o.diff)])), '');
  // The spread.
  out.push('## The spread across the pool', '');
  out.push('### Creature costs by Round, against the new range (0 to the Round\'s Base Energy + 1)', '');
  const rounds = [...new Set(A.creatures.map((c) => c.round))].sort((a, b) => a - b);
  const costs = [...new Set(A.creatures.flatMap((c) => [c.cost, c.fits]))].sort((a, b) => a - b);
  out.push('Today\'s costs (count of forms at each Level):', '');
  out.push(table(['Round', 'New range', ...costs.map((c) => `cost ${c}`)], rounds.map((r) => { const cs = A.creatures.filter((c) => c.round === r); return [r, `0–${Math.min(baseEnergyFor(Math.max(1, r)), 10) + 1}`, ...costs.map((k) => cs.filter((c) => c.cost === k).length || '')]; })), '');
  out.push('The cost that fits each form\'s value:', '');
  out.push(table(['Round', 'New range', ...costs.map((c) => `cost ${c}`)], rounds.map((r) => { const cs = A.creatures.filter((c) => c.round === r); return [r, `0–${Math.min(baseEnergyFor(Math.max(1, r)), 10) + 1}`, ...costs.map((k) => cs.filter((c) => c.fits === k).length || '')]; })), '');
  out.push('### Attack against Health', '');
  const ratio = (c) => c.attack - c.health;
  const buckets = [['Health 3+ over Attack', (d) => d <= -3], ['Health 1–2 over', (d) => d < 0 && d > -3], ['Even', (d) => d === 0], ['Attack 1–2 over', (d) => d > 0 && d < 3], ['Attack 3+ over Health', (d) => d >= 3]];
  out.push(table(['Lean', 'Forms', 'Swift', 'Steady', 'Slow'], buckets.map(([n, f]) => { const cs = A.creatures.filter((c) => f(ratio(c))); return [n, cs.length, ...['Swift', 'Steady', 'Slow'].map((sp) => cs.filter((c) => speedOf(c) === sp).length)]; })), '');
  const tot = A.creatures.reduce((a, c) => [a[0] + c.attack, a[1] + c.health], [0, 0]);
  out.push(`Across all ${A.creatures.length} creature lines: ${tot[0]} Attack and ${tot[1]} Health (${(tot[0] / tot[1]).toFixed(2)} Attack per Health).`, '');
  out.push('### Abilities per form', '');
  const abil = [...new Set(A.creatures.map((c) => c.abilities))].sort((a, b) => a - b);
  out.push(table(['Abilities', 'Forms'], abil.map((n) => [n, A.creatures.filter((c) => c.abilities === n).length])), '');
  out.push('### How often each keyword and trigger appears (creature lines)', '');
  const freq = {};
  for (const c of A.creatures) for (const k of [...c.keywords, ...c.triggers.map((t) => `On ${t}`)]) freq[k] = (freq[k] ?? 0) + 1;
  out.push(table(['Keyword or trigger', 'Lines'], Object.entries(freq).sort((a, b) => b[1] - a[1])), '');
  // Unpriced.
  out.push('## Unpriced: docs/58 gives these no value yet', '');
  out.push('Each counts as 0 VP in the lines above. Give it a value in `docs/balance/values.json` and run the audit again.', '');
  out.push(table(['What', 'Cards that use it'], Object.entries(A.unpriced).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => [k, `${v.length}: ${v.join(', ')}`])), '');
  return out.join('\n');
}
let SPEEDS = null;
function speedOf(c) {
  if (!SPEEDS) { SPEEDS = {}; for (const d of loadCards()) SPEEDS[d.id] = d.speed ?? null; }
  return SPEEDS[c.id];
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const V = loadValues();
  const A = audit(loadCards(), V);
  const dir = join(ROOT, 'docs', 'balance');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'audit.json'), JSON.stringify(A, null, 1));
  writeFileSync(join(dir, 'audit.md'), report(A, V) + '\n');
  const all = [...A.creatures, ...A.others.filter((o) => o.budget != null && o.diff != null), ...A.others.filter((o) => o.modes).flatMap((o) => o.modes)];
  console.log(`Audited ${A.creatures.length} creature lines and ${A.others.length} other cards; ${all.filter((x) => x.diff > V.creature.overUnderAllowed).length} lines more than 1 VP over, ${all.filter((x) => x.diff < -V.creature.overUnderAllowed).length} more than 1 VP under; ${Object.keys(A.unpriced).length} unpriced things.`);
  console.log('Wrote docs/balance/audit.md and docs/balance/audit.json.');
}
void SERIES_RANGE;
