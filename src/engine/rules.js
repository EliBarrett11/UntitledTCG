// The rulebook's numbers in one place (docs/01-rulebook.md). All are starting values.

export const RULES = Object.freeze({
  lanes: 8,                 // 3: 8 lanes, one space per player each (9 until stage R)
  deckSize: 40,             // 4
  maxCampaigns: 3,          // 4
  handDraw: 7,              // 5.1 step 8
  win: 100,                 // 1
  perWarlordDamage: 1,      // 2
  perDefeat: 2,             // 2
  perFavour: 3,             // 2
  perQuest: 2,              // 2
  perLastBattleDominance: 5,// 2
  perPrimeSummon: 1,        // 2 (stage P): summoning a creature at its Prime Level
  passEnergy: 1,            // 5.2
  retainCost: 1,            // 8
  goldPerDawn: 1,           // 5.1 step 5, 10
  goldPerDefeat: 1,         // 8.1, 10
  legendaryCost: 5,         // 7
  legendaryLevel: 8,        // 7
  legendaryWidth: 2,        // 7.2 (stage U): a Legendary takes 2 spaces, with its own 2-lane Location (3 in stage R)
  monsterWidth: 2,          // 7.3 (stage U, decided by Elliott, 29 November 2026): every Monster takes 2 spaces
  lastBattleRound: 10,      // 11
  lastBattleRenown: 70,     // 11
});

// 7: the three series, by Level range. Legendary cards are Level 8 from the start.
export const SERIES_RANGE = Object.freeze({ Light: [1, 6], Mid: [2, 7], Heavy: [3, 8], Legendary: [8, 8] });

// 8.4 (stage N): a Campaign's length, and the Level of its Campaign Creature (it arrives at its Prime).
export const CAMPAIGN_LENGTHS = Object.freeze({ 'Side-Quest': 4, 'Mid-length': 6, Long: 8 });

// Speeds, slowest first (a higher index is faster).
// 2, 9 (stage R, decided by Elliott, 23 November 2026): dominating a Location at Dusk gives Renown by its width.
export const DOMINANCE_BY_WIDTH = Object.freeze({ 2: 4, 3: 5, 4: 6 });
export const dominanceRenown = (width) => DOMINANCE_BY_WIDTH[width] ?? DOMINANCE_BY_WIDTH[3];

export const SPEED_ORDER = Object.freeze(['Slow', 'Steady', 'Swift']);

// 7: Level off the battlefield: the series' first Level in Round 1, +1 each Round, up to its maximum.
export const levelFor = (series, round) => Math.min(SERIES_RANGE[series][0] + round - 1, SERIES_RANGE[series][1]);

// 7: the old cost curve, ceil(Level / 2), kept only as a fallback: since Balance Patch 1 each Level has its own cost on the
// card (levels[L].cost). Legendary cards cost 5.
export const costFor = (level, legendary = false) => (legendary ? RULES.legendaryCost : Math.ceil(level / 2));

// 10: Stock (turns on sale) by price (until stage U).
export const STOCK_BY_PRICE = Object.freeze({ 1: 8, 2: 6, 3: 4, 4: 3 });
export const stockFor = (price) => STOCK_BY_PRICE[price] ?? 3;
// 4 (stage PT1, decided by Elliott, 6 December 2026): every card has a rarity, which sets how many copies a deck may
// hold (Locations too). A Campaign card is always 1 copy, whatever its rarity.
export const RARITIES = Object.freeze(['Common', 'Rare', 'Epic', 'Legendary']);
export const COPIES_BY_RARITY = Object.freeze({ Common: 3, Rare: 2, Epic: 1, Legendary: 1 });
// 10 (stage U; new tiers in stage PT1, Elliott, 6 December 2026): an Item's rarity sets how long it stays (its Stock).
export const STOCK_BY_RARITY = Object.freeze({ Common: 8, Rare: 5, Epic: 3 });
export const ITEM_RARITIES = Object.freeze(Object.keys(STOCK_BY_RARITY));
// The three phases while in Stock: Fresh Stock (the first 2 turns; 1 with Short Stock, 3 or 4 turns) at +50%, Market
// Price between, Clearance (the last 2 turns; 1 with Short Stock) at −50%. Prices round down, and never below 1.
export const MARKET_PHASES = Object.freeze({
  fresh: { name: 'Fresh Stock', change: '+50%' },
  market: { name: 'Market Price', change: '' },
  clearance: { name: 'Clearance', change: '−50%' },
});
export const phaseTurns = (full) => (full <= 4 ? 1 : 2);
// The phase with `left` turns of a `full` Stock to go (left counts this turn), and the turns left in it.
export function marketPhaseAt(full, left) {
  const edge = phaseTurns(full);
  const used = full - left;
  if (used < edge) return { phase: 'fresh', turnsLeft: edge - used };
  if (left <= edge) return { phase: 'clearance', turnsLeft: left };
  return { phase: 'market', turnsLeft: left - edge };
}
export const phasePrice = (price, phase) => Math.max(1, phase === 'fresh' ? Math.floor(price * 1.5) : phase === 'clearance' ? Math.floor(price * 0.5) : price);
