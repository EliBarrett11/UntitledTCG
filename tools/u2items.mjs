// Stage U2 (docs/44 A3): every Item in the game can be bought from the Market and used, with each kind of target,
// Held and Consumed. For each Item, from a real mid-match position (first deck, AI against AI to Round 4): it's put on
// sale, the buyer gets the Gold, and every legal purchase is made through legalActions and applyAction; the check
// says where the Item went (held by its creature, or used and back in the pool). (That the AI buys each one in real
// matches: node tools/simulate.mjs, its "bought from the Market" counts.) Usage: node tools/u2items.mjs
import { readFileSync } from 'node:fs';
import { defineCards, cardAtRound } from '../src/engine/cards.js';
import { CARDS, FIRST_DECK } from '../src/data/cards.js';
import { createGame, applyAction, legalActions, actor } from '../src/engine/game.js';
import { chooseAction } from '../src/ai/ai.js';

defineCards(CARDS);
const ITEMS = JSON.parse(readFileSync(new URL('../docs/cards.json', import.meta.url), 'utf8')).cards.filter((c) => c.cardType === 'Item');
let s = createGame(5, { decks: { p1: FIRST_DECK, p2: FIRST_DECK } });
for (let i = 0; i < 4000 && !(s.round >= 4 && s.phase === 'battle' && !s.reactWindow && s.players.p1.row.some(Boolean) && s.players.p2.row.some(Boolean)); i++) s = applyAction(s, chooseAction(s, actor(s)));
let fails = 0;
const target = (t, who) => (!t || t.none ? 'no target' : t.warlord ? `${t.who === who ? 'own' : 'enemy'} Warlord` : t.area ? `${t.who === who ? 'own' : 'enemy'} area at ${t.space + 1}` : `${t.who === who ? 'own' : 'enemy'} creature`);
for (const def of ITEMS) {
  const lines = [];
  for (const who of ['p1', 'p2']) {
    const base = structuredClone(s);
    base.turn = who;
    base.market.onSale = cardAtRound(def.id, base.round, `check-${def.id}`);
    base.market.stock = 3; base.market.full = base.market.onSale.stock; base.market.soldOut = null;
    base.players[who].gold = 9;
    const buys = legalActions(base, who, 'buyItem').filter((a) => a.from === 'market');
    if (!buys.length) { lines.push(`${who}: no legal purchase`); fails += 1; continue; }
    const kinds = new Set();
    for (const a of buys) {
      let t;
      try { t = applyAction(structuredClone(base), a); } catch (e) { lines.push(`${who}: ${target(a.target, who)} threw ${e.message}`); fails += 1; continue; }
      const heldBy = PLAYERS(t).flatMap((p) => p.row.filter(Boolean)).find((c) => c.held?.id === def.id);
      const pooled = t.market.pool.some((c) => c.id === def.id && c.uid === `check-${def.id}`);
      const ok = def.kind === 'Held' ? !!heldBy : pooled;
      if (!ok) { lines.push(`${who}: ${target(a.target, who)}: not ${def.kind === 'Held' ? 'held' : 'used and back in the pool'}`); fails += 1; }
      kinds.add(target(a.target, who));
    }
    lines.push(`${who}: ${buys.length} legal purchase(s) (${[...kinds].join(', ')}), all ${def.kind === 'Held' ? 'held by their creature' : 'used, then back in the pool'}`);
  }
  console.log(`${def.name} (${def.kind}, ${def.price} Gold):\n  ${lines.join('\n  ')}`);
}
function PLAYERS(t) { return [t.players.p1, t.players.p2]; }
console.log(fails ? `${fails} problem(s).` : `All ${ITEMS.length} Items can be bought and used by either player.`);
process.exit(fails ? 1 : 0);
