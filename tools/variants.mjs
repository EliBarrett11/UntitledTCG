// Stage BP2 (docs/93 part C): candidate rule changes, as simulator-only variants. Each variant is a change to the card
// definitions (applied to a copy of the pool, in the tool's own process) and/or a rules switch carried on the match
// state (createGame's `variant` option, read by src/engine/game.js). Nothing here changes the live game: the game never
// loads this file, and without a variant the engine plays exactly as before (tests/bp2.test.js checks both).
//
// Usage from a tool: `const v = VARIANTS[name]; defineCards(v.cards(CARDS)); createGame(seed, { decks, variant: v.state })`.

const clone = (x) => structuredClone(x);

// 1. Characters' first-form Levels cost 1 less (never below 0).
function cheapFirstForms(cards) {
  return cards.map((d) => {
    if (d.cardType !== 'Character' || !d.forms?.length) return d;
    const c = clone(d);
    for (const e of Object.values(c.forms[0].levels ?? {})) if (e.cost != null) e.cost = Math.max(0, e.cost - 1);
    return c;
  });
}

// 2. Characters' first-form Levels get +1 Health.
function sturdyFirstForms(cards) {
  return cards.map((d) => {
    if (d.cardType !== 'Character' || !d.forms?.length) return d;
    const c = clone(d);
    for (const e of Object.values(c.forms[0].levels ?? {})) if (e.health != null) e.health += 1;
    return c;
  });
}

// 3. Location passives at half strength. A passive's numbers are halved, rounding toward 0 (+1 Attack goes, +2 Health
// becomes +1, Riposte 2 becomes Riposte 1, a Dawn heal of 1 goes). A passive with no number (Shroud, Overrun, Nimble,
// Undying, "can't be healed", Arcane attacks) can't be halved and stays. A Legendary's own Location is a Location too.
function halfPassives(cards) {
  const half = (ops) => ops.map((o) => (typeof o.amount === 'number' ? { ...o, amount: Math.trunc(o.amount / 2) } : o)).filter((o) => o.amount !== 0);
  return cards.map((d) => {
    if (d.cardType === 'Location' && d.passive?.ops) return { ...clone(d), passive: { ...clone(d.passive), ops: half(d.passive.ops) } };
    if (d.location?.passive?.ops) { const c = clone(d); c.location.passive.ops = half(c.location.passive.ops); return c; }
    return d;
  });
}

export const VARIANTS = {
  base: { name: 'Live rules (no change)', short: 'Live rules', cards: (cs) => cs, state: null },
  cheapChars: { name: 'Characters\' first-form Levels cost 1 less', short: 'First forms cost 1 less', cards: cheapFirstForms, state: null },
  sturdyChars: { name: 'Characters\' first-form Levels get +1 Health', short: 'First forms +1 Health', cards: sturdyFirstForms, state: null },
  halfPassives: { name: 'Location passives at half strength', short: 'Passives at half', cards: halfPassives, state: null },
  // 4. Placing a Location costs no Energy today (rulebook 9), so "1 more" is 1 Energy.
  locationCost: { name: 'Locations cost 1 more to place (1 Energy; today they cost none)', short: 'Locations cost 1 Energy', cards: (cs) => cs, state: { locationCost: 1 } },
  // 5. Dominating a Location at Dusk gives 4, 5 or 6 Renown by its width (rulebook 2, 9); this gives 3, 4 or 5. The Last
  // Battle's own dominance (5) is a separate rule and stays.
  dominance: { name: 'Location dominance gives 1 less Renown (3/4/5 by width, not 4/5/6)', short: 'Dominance −1 Renown', cards: (cs) => cs, state: { dominanceDelta: -1 } },
  // Diagnostics (stage BP2): not candidates, but tests of where the Location edge comes from. If it survives with no
  // dominance Renown and no passives at all, placing a Location marks a side that is already winning the board.
  noDominance: { name: 'Diagnostic: Location dominance gives no Renown at all', short: 'Diagnostic: no dominance Renown', diagnostic: true, cards: (cs) => cs, state: { dominanceDelta: -99 } },
  noPassives: { name: 'Diagnostic: Locations have no passives at all', short: 'Diagnostic: no passives', diagnostic: true, cards: (cs) => cs.map((d) => (d.cardType === 'Location' ? { ...d, passive: { ops: [] } } : d.location?.passive ? { ...d, location: { ...d.location, passive: { ops: [] } } } : d)), state: null },
};
