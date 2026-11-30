# Fixes after stage U (stage U2 prompt)

Stage U2. Elliott's three bugs from play-testing come first, then four small fixes from the design chat's review of stage U. Fix each with a test (engine) or a real-input check (interface), add a layout scene where one is missing, and report with before/after screenshots at all three sizes.

## A. Elliott's bugs (30 November 2026)

**A1. A Campaign reward in the hand can't be played.** The engine is right (`legalActions` offers its Summon, and the AI plays it), but the player's click fails. Cause, found by the design chat: `openHand()` in `src/ui/app.js` builds every menu row's text before checking it's needed, and the "Play" row calls `cardDef(card.id).text`. A reward's id (for example `rook-the-bounty-hunter`) isn't a deck card, so `cardDef` throws "Unknown card" and the click dies.
- Fix `openHand()` so rows are only built when they have actions, and never look a hand card up with `cardDef` when the card itself carries what's needed.
- Search the interface for every other `cardDef(c.id)` on a card that could be a reward (hover tips, the Codex link, drag, the preview, the Chronicle) and make each safe.
- The rule (Elliott): **a reward can be played for free on the same Round its Campaign is completed** (on the player's next turn that Round, reading c) **or in any later Round**.
- **Real-input check:** complete a Quest, then on the next turn click the reward, choose its space (a Character, and Oakheart at 2 lanes) and see it summoned; and again a Round later; also by drag. At all three sizes.

**A2. Monsters lose their card shape on the board.** A Monster card has its own outline (the jagged crown edge along the top and the corner sockets: `outline('monster')` in `src/ui/cards.js`), but the 2-lane token (`card-wide`, in `src/ui/r.css`) is a plain rounded rectangle.
- Draw the wide token with the Monster outline made for its 2-lane width: the corner sockets at each corner, and the jagged crown edge along the top (repeated or spaced to suit the wider card, not stretched), with the rim following that shape.
- The same for Legendaries (they're Monsters) and Monster Campaign Creatures, and for their drag ghost and placement-preview ghost.
- Check the stat tabs, the Level badge, the name and the Spent and Ready states still sit right inside the new edge.

**A3. The Market only sells the same few Items.** Not a coding slip: the Market's pool starts with one copy of each Item **in either deck** (rulebook 10), so with the first deck it only ever holds its 5 Items.
- **New rule (Elliott, 30 November 2026): the Market's pool starts with one copy of every Item in the game** (today all 8), whatever the decks hold. Items used or lost still go to the pool, as now.
- An Item in your deck is still bought from your hand as before.
- Update the rulebook (section 10 and its reading on the pool), the Codex, and the tests. A test: over many Market restocks, every Item in `docs/cards.json` comes up.
- Check that every Item can be bought and used by the player and the AI (targets, Held and Consumed) in a quick scripted pass, and report which ones were seen.

## B. Fixes from the review of stage U

1. **The "Prime next round" tabs overlap in the hand.** With two such cards side by side, the first tab is cut off ("PRIME NEXT R") under the second (scenes `u-quests`, `u-market-*` at 1366). No tab may cover another: shorten the tab when the hand is crowded (a star and "NEXT ROUND", or the star alone with the full text in the tip), or let tabs sit at staggered heights. The layout check should catch overlapping hand tabs.
2. **Names are cut short on 2-lane Monster tokens.** "STONEHIDE HATC…" on a token 2 lanes wide (`u-reward`, `u-market-*`). A wide token has room for the full name: fit it (a step down in size, then a second line), never an ellipsis.
3. **A refused placement says its reason twice.** The reason shows in the pill at the pointer and again in the toast below, and the pill touches the prompt bar (`u-place-monster-refused`). Show it once, in the pill, kept clear of the prompt bar; keep the shake.
4. **The Market card's price badge shows the standard price** (Healer's Salve shows 2 while Clearance sells it for 1). The badge shows the price you pay now; in Fresh Stock and Clearance, the standard price sits beside it, struck through and smaller. The same in the card's tip.

Not a bug: **The Smuggler's Run was never played** in the 300 random-deck matches. Its Quest (buy 2 Items) usually completes before the card is drawn, so the card leaves the deck first. Leave as is; Balance Patch 1 will look at it.

## C. Polish for a later stage (from the design chat's review of stage U2)
- **The Market's phase strip:** the struck-through standard price beside "1 Gold" is so small it reads as "≠" at 1366×768. Give it the same size as the price, or drop it from the strip (the card's badge already shows it).
