// The card library the engine plays with. Definitions come from src/data/cards.js (generated from
// docs/cards.json by tools/buildcards.mjs); tests add their own fixtures. defineCards() adds definitions;
// the engine looks them up by id. The state holds card instances.
//
// A Character or Monster definition: { id, cardType, series, speed, attackKind, guard, prime, traits, forms },
// each form { id, name, art, levels: { Level: { attack, health, trigger?, text? } }, keywords, trigger, text }.
import { levelFor, costFor, stockFor, STOCK_BY_RARITY, COPIES_BY_RARITY, RULES, SERIES_RANGE } from './rules.js';
import { TOKENS } from '../data/cards.js';

const LIBRARY = new Map();

// (Stage U2: which call defined each card, so "every Item in the game" means the game's own cards, never a test's.)
const SET_OF = new Map();
let sets = 0;
export function defineCards(defs) {
  sets += 1;
  for (const d of defs) { LIBRARY.set(d.id, Object.freeze(structuredClone(d))); SET_OF.set(d.id, sets); }
}
// Every Item in the game the given deck cards come from (rule 10: the Market's pool starts with one copy of each).
export function gameItems(deckIds) {
  const from = new Set(deckIds.map((id) => SET_OF.get(id)));
  return [...LIBRARY.values()].filter((d) => d.cardType === 'Item' && from.has(SET_OF.get(d.id))).map((d) => d.id).sort();
}
export const cardDef = (id) => {
  const d = LIBRARY.get(id) ?? TOKEN_DEFS.get(id);
  if (!d) throw new Error(`Unknown card ${id}`);
  return d;
};
// Stage NC3-2 (docs/80, rulebook 12.4): tokens, the creatures cards create. Never in a deck, a hand or the Library; no
// Level, Realm, cost or rarity. A token on the battlefield, as a card instance (it arrives like a summoned creature).
const TOKEN_DEFS = new Map(TOKENS.map((t) => [t.id, Object.freeze(structuredClone(t))]));
export const tokenDef = (id) => TOKEN_DEFS.get(id) ?? null;
export function tokenCard(id, uid) {
  const t = tokenDef(id);
  if (!t) throw new Error(`Unknown token ${id}`);
  return {
    uid, id: t.id, form: t.id, cardType: t.cardType, token: true, name: t.name, art: t.art ?? null, series: 'Token', level: null, prime: null, primeRound: null,
    stage: null, cost: 0, legendary: false, width: 1, ownLocation: null, attack: t.attack, health: t.health, speed: t.speed, attackKind: t.attackKind,
    guard: t.guard ?? null, traits: structuredClone(t.traits ?? {}), keywords: structuredClone(t.keywords ?? {}), primeKeywords: [], trigger: null, triggers: [], chooseBoth: false,
  };
}
export const hasCard = (id) => LIBRARY.has(id);
// Every definition (the Codex finds a Campaign Creature's Campaign this way).
export const allDefs = () => [...LIBRARY.values()];

export const CREATURE_TYPES = Object.freeze(['Character', 'Monster']);
export const isCreature = (c) => !!c && CREATURE_TYPES.includes(c.cardType);

// The form that holds a Level, and that Level's entry.
export function formAt(def, level) {
  const f = def.forms.find((x) => Object.keys(x.levels).map(Number).includes(level));
  if (!f) throw new Error(`${def.id} has no Level ${level}`);
  return { form: f, entry: f.levels[level] };
}
// The Levels a series covers.
export const levelsOf = (def) => def.forms.flatMap((f) => Object.keys(f.levels).map(Number)).sort((a, b) => a - b);

// Stage P: a series' Prime. Its stage at a Level: 'rising' below the Prime Level, 'prime' at it, 'waning' above.
// Legendary cards (and Campaign Creatures) are always Prime. The Prime as a Round: the Round in which cards off the
// battlefield are at the Prime Level (the same for every copy and both players).
export function stageAt(def, level) {
  if (def.series === 'Legendary' || def.series === 'Campaign Creature') return 'prime';
  return level < def.prime ? 'rising' : level === def.prime ? 'prime' : 'waning';
}
export const primeRoundOf = (def) => (def.series === 'Legendary' || def.prime == null ? null : def.prime - SERIES_RANGE[def.series][0] + 1);

// Stage N: a card's triggers. Its main trigger (a Level may change it) and its "Prime:" trigger, if any (on the form, or
// on the Prime Level's entry). A "Prime:" trigger works only if it was summoned at its Prime (game.js checks that).
export function triggersOf(trigger, prime, trigger2 = null) {
  return [trigger, trigger2, prime?.trigger ? { ...prime.trigger, prime: true } : null].filter(Boolean).map((t) => structuredClone(t));
}
// Its keywords: the form's, plus its "Prime:" keywords when it's at its Prime Level (so they come with it when summoned).
const keywordsAt = (keywords, prime, stage) => ({ ...structuredClone(keywords ?? {}), ...(stage === 'prime' ? structuredClone(prime?.keywords ?? {}) : {}) });

// A Character or Monster card at a Level. (Stage NC3-1: asPrime: it counts as at its Prime, Loremaster's "the next creature
// you summon this Round counts as summoned at its Prime": its "Prime:" lines are on, its stats stay those of its Level.)
export function creatureAtLevel(def, level, uid, { asPrime = false } = {}) {
  const { form, entry } = formAt(def, level);
  const trigger = entry.trigger ?? form.trigger ?? null;
  // (Counting as Prime at another Level: the series' "Prime:" lines are the Prime Level's.)
  const atP = asPrime && def.prime != null && level !== def.prime ? formAt(def, def.prime) : null;
  const prime = atP ? atP.entry.prime ?? atP.form.prime ?? null : entry.prime ?? form.prime ?? null;
  const stage = asPrime ? 'prime' : stageAt(def, level);
  // (Stage B3: a form or Level may have a second trigger of its own.)
  const trigger2 = entry.trigger2 ?? form.trigger2 ?? null;
  const triggers = triggersOf(trigger, prime, trigger2);
  return {
    uid, id: def.id, form: form.id, cardType: def.cardType, name: form.name, art: form.art ?? null, series: def.series, level,
    prime: def.series === 'Legendary' ? level : def.prime ?? null, primeRound: primeRoundOf(def), stage,
    ...(asPrime && stageAt(def, level) !== 'prime' ? { countsAsPrime: true } : {}),
    // (Stage BP1b, rule 1: each Level of each form has its own cost on the card; ⌈Level ÷ 2⌉ only if a card has none.)
    cost: entry.cost ?? costFor(level, def.series === 'Legendary'), legendary: def.series === 'Legendary',
    // Stage R (7.2): a Legendary brings its own Location. Stage U (7.3): every Monster (Legendaries included) takes 2
    // spaces; a Character takes one.
    width: def.cardType === 'Monster' ? RULES.monsterWidth : 1, ownLocation: def.series === 'Legendary' ? def.location ?? null : null,
    attack: entry.attack, health: entry.health, speed: def.speed, attackKind: def.attackKind, guard: def.guard ?? null,
    traits: structuredClone(def.traits ?? {}), keywords: keywordsAt(form.keywords, prime, stage),
    // (Stage N: the keywords that come from its "Prime:" lines, since it's at its Prime.)
    primeKeywords: stage === 'prime' ? Object.keys(prime?.keywords ?? {}) : [],
    // (trigger: the first, for the interface's labels; triggers: all of them. chooseBoth: "Prime: Choose both".)
    trigger: triggers[0] ?? null, triggers, chooseBoth: stage === 'prime' && !!prime?.chooseBoth,
    // (Stage B1: the "Prime:" abilities that are neither keywords nor triggers: Hester's Drain heals her Warlord too;
    // Brakka's Inspire gives +1 Health; the Gloamtide's −2 Attack is for good.)
    // (Stage BP1b, Brakka, docs/61: a standing bonus to the creatures beside it, on a form; her Prime raises it.)
    ...((entry.inspireHealth ?? form.inspireHealth) ? { inspireHealth: entry.inspireHealth ?? form.inspireHealth } : {}),
    ...primeExtrasAt(prime, stage),
    // (Stage NC3-1: a form's standing lines: Ghazra's Warlord protection and doubled Might, the Strangleroot's roots.)
    ...standingAt(form, entry),
  };
}
function standingAt(form, entry) {
  const out = {};
  for (const k of ['protectWarlord', 'mightDouble', 'rootsAcross', 'itemDiscount', 'exhaustAttack', 'hushBeside', 'lastBattle', 'releaseAttack', 'releaseDraw', 'feedOnDefeat', 'thrallOnDefeat', 'territorial', 'besideAura']) if (entry[k] ?? form[k]) out[k] = structuredClone(entry[k] ?? form[k]);
  return out;
}
// Stage NC3-1 (Hone N, docs/77 rule 5): a card in hand that can be Honed: a Character or Monster with more than one Level
// (not a Legendary, a Campaign reward or a Campaign Creature). The Levels it could be Honed to by N.
export const honeable = (c) => isCreature(c) && !c.legendary && !c.reward && !c.campaignCreature && c.series !== 'Legendary' && c.series !== 'Campaign Creature';
export function honeLevels(c, n) {
  if (!honeable(c)) return [];
  const levels = levelsOf(cardDef(c.id));
  return [c.level + n, c.level - n].filter((lv) => levels.includes(lv));
}
// The card as it would be at another Level this Round (Hone): its form, cost and stage follow the Level.
export function honedCard(c, level) {
  const x = creatureAtLevel(cardDef(c.id), level, c.uid);
  const base = c.honed?.base ?? c.level;
  return { ...x, ...(c.retained ? { retained: true } : {}), ...(level === base ? {} : { honed: { base, round: c.honed?.round } }) };
}
// The card counting as at its Prime (Loremaster): its Level's stats with its "Prime:" lines.
export function asPrimeCard(c) {
  if (!isCreature(c) || c.stage === 'prime' || c.reward || c.campaignCreature) return c;
  return { ...creatureAtLevel(cardDef(c.id), c.level, c.uid, { asPrime: true }), ...(c.honed ? { honed: c.honed } : {}), ...(c.retained ? { retained: true } : {}) };
}
function primeExtrasAt(prime, stage) {
  if (stage !== 'prime' || !prime) return {};
  const out = {};
  if (prime.drainWarlord) out.drainWarlord = true;
  if (prime.drainRenown) out.drainRenown = true;
  if (prime.inspireHealth) out.inspireHealth = prime.inspireHealth;
  if (prime.forGood) out.forGood = true;
  if (prime.summonDamage) out.summonDamage = prime.summonDamage;
  for (const k of ['summonDraw', 'alsoDamage', 'recallCount', 'besideToo']) if (prime[k]) out[k] = prime[k];
  return out;
}

// A card instance as it is this Round (off the battlefield, Characters and Monsters take this Round's Level).
export function cardAtRound(id, round, uid) {
  const def = cardDef(id);
  if (isCreature(def)) return creatureAtLevel(def, def.series === 'Legendary' ? RULES.legendaryLevel : levelFor(def.series, round), uid);
  const { text, ...rest } = structuredClone(def);
  const c = { ...rest, uid };
  // (Stage U: its Stock comes from its rarity.)
  if (c.cardType === 'Item') c.stock = STOCK_BY_RARITY[c.rarity] ?? stockFor(c.price);
  return c;
}

// A Campaign's Campaign Creature (not a deck card): at the Level its Campaign names (stage N: 4, 6 or 8 by the
// Campaign's length; Aldric is 8), always Prime, free, a snapshot.
export function campaignCreatureOf(campaignDef, uid) {
  const lc = campaignDef.campaignCreature;
  const level = lc.level ?? RULES.legendaryLevel;
  return {
    uid, id: lc.id ?? `${campaignDef.id}:lc`, form: lc.id ?? null, cardType: lc.cardType, name: lc.name, art: lc.art ?? null, series: 'Campaign Creature', rarity: campaignDef.rarity,
    level, prime: level, primeRound: null, stage: 'prime', cost: 0, campaignCreature: true, width: lc.cardType === 'Monster' ? RULES.monsterWidth : 1, ownLocation: null, attack: lc.attack, health: lc.health, speed: lc.speed, attackKind: lc.attackKind,
    guard: lc.guard ?? null, traits: structuredClone(lc.traits ?? {}), keywords: structuredClone(lc.keywords ?? {}),
    trigger: lc.trigger ? structuredClone(lc.trigger) : null, triggers: triggersOf(lc.trigger, null), chooseBoth: false,
  };
}

// 4: the deck rules. Returns a list of problems (empty when the deck is legal).
// Rulebook section 4, in plain words (stage L): each problem with the card it's about (when it's about one), so the
// deck builder can mark that card. deckProblems() gives the words alone.
//   "38 of 40 cards" · "Firebolt: 3 copies, the most is 2" · "The Ashen Wyrm: 2 copies, the most is 1 (a Legendary)"
//   "Lady Corwen's Commission: 2 copies, the most is 1 (a Campaign card)" · "4 Campaign cards, the most is 3"
//   "The Ashfall is The Ashen Wyrm's own Location, never in a deck" · "“zz-card” isn't a card in this game"
// 4 (stage PT1): the most copies of a card a deck may hold: by its rarity (Common 3, Rare 2, Epic 1, Legendary 1),
// a Campaign card 1, a Legendary's own Location 0 (it only arrives in play).
export function copyLimit(d) {
  if (d.cardType === 'Location' && d.legendaryOf) return 0;
  if (d.cardType === 'Campaign') return 1;
  return COPIES_BY_RARITY[d.rarity] ?? 1;
}
const aOrAn = (w) => (/^[AEIOU]/.test(w) ? 'an' : 'a');
export function deckIssues(ids) {
  const out = [];
  if (ids.length !== RULES.deckSize) out.push({ kind: 'size', text: `${ids.length} of ${RULES.deckSize} cards` });
  const counts = {};
  for (const id of ids) counts[id] = (counts[id] ?? 0) + 1;
  let campaigns = 0;
  for (const [id, n] of Object.entries(counts)) {
    if (!LIBRARY.has(id)) { out.push({ kind: 'unknown', id, text: `“${id}” isn't a card in this game` }); continue; }
    const d = cardDef(id);
    if (d.cardType === 'Location' && d.legendaryOf) { out.push({ kind: 'notInDeck', id, text: `${nameOf(d)} is ${nameOf(cardDef(d.legendaryOf))}'s own Location, never in a deck` }); continue; }
    const why = d.cardType === 'Campaign' ? ' (a Campaign card)' : ` (${aOrAn(d.rarity)} ${d.rarity} card)`;
    const max = copyLimit(d);
    if (n > max) out.push({ kind: 'copies', id, text: `${nameOf(d)}: ${n} copies, the most is ${max}${why}` });
    if (d.cardType === 'Campaign') campaigns += 1;
  }
  if (campaigns > RULES.maxCampaigns) out.push({ kind: 'campaigns', text: `${campaigns} Campaign cards, the most is ${RULES.maxCampaigns}` });
  return out;
}
export const deckProblems = (ids) => deckIssues(ids).map((x) => x.text);
// A card's name: a series is named after its first form.
export const nameOf = (d) => d.name ?? d.forms?.[0]?.name ?? d.id;
// A deck list [{ id, copies }] as card ids.
export const expandDeck = (list) => list.flatMap(({ id, copies }) => Array(copies).fill(id));
