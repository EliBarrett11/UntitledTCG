// 6: Base Energy, Exert and Exhaust. Pure functions on a player object.
// A player always has as many Exert points as their Exert maximum; each is either available or
// Exhausted, so available Exert = Exert maximum − Exhaust points.

export const BASE_ENERGY_LIMIT = 10;
export const EXERT_LIMIT = 3;
// Recovery Positions 1, 2 and 3: how many Rounds after the Round it was spent a point recovers.
export const RECOVERY_DELAYS = Object.freeze([2, 3, 4]);

export const baseEnergyFor = (round) => Math.min(round, BASE_ENERGY_LIMIT);
// (Stage U, decided by Elliott, 29 November 2026: Exert unlocks gradually: 0 in Round 1, 1 in Rounds 2–4, 2 in Rounds
// 5–7, 3 from Round 8.)
export const exertMaxFor = (round) => (round <= 1 ? 0 : round <= 4 ? 1 : round <= 7 ? 2 : EXERT_LIMIT);

export function newEnergy() {
  return { baseEnergy: 0, exertMax: 0, exhaust: [] };
}

export const availableExert = (p) => p.exertMax - p.exhaust.length;
export const energyLeft = (p) => p.baseEnergy + availableExert(p);
export const canPay = (p, cost) => energyLeft(p) >= cost;

// Dawn steps 2–3: Exhaust due this Round recovers, then Base Energy and the Exert maximum are set.
// Returns the number of points recovered.
export function refreshEnergy(p, round) {
  const before = p.exhaust.length;
  p.exhaust = p.exhaust.filter((x) => x.recoversRound > round);
  p.baseEnergy = baseEnergyFor(round);
  p.exertMax = exertMaxFor(round);
  return before - p.exhaust.length;
}

// Base Energy first; Exert only covers the shortfall. (Stage B1, reading a: when a card with an "Exerted:" line is played
// "Exerted", 1 point of its cost is paid with Exert even if Base Energy would cover it.)
export function splitCost(p, cost, exert = false) {
  const fromBase = Math.min(cost, p.baseEnergy, exert && cost > 0 ? cost - 1 : cost);
  return { fromBase, fromExert: cost - fromBase };
}
// Stage B1: whether this cost would spend Exert anyway (a shortfall), and whether it could be played "Exerted" by choice.
export const coversWithBase = (p, cost) => p.baseEnergy >= cost;
export const canExert = (p, cost) => cost > 0 && availableExert(p) >= 1 && canPay(p, cost);

// Pays a cost. Each Exert point spent becomes Exhausted in the fastest free Recovery Position.
export function payCost(p, cost, round, exert = false) {
  if (!canPay(p, cost)) throw new Error(`Not enough Energy: cost ${cost}`);
  const { fromBase, fromExert } = splitCost(p, cost, exert);
  p.baseEnergy -= fromBase;
  for (let i = 0; i < fromExert; i++) {
    const taken = p.exhaust.map((x) => x.position);
    const position = [1, 2, 3].find((n) => !taken.includes(n));
    p.exhaust.push({ position, spentRound: round, recoversRound: round + RECOVERY_DELAYS[position - 1] });
  }
  return { fromBase, fromExert };
}
