# Fixes after stage U (stage U2 prompt)

Stage U2. Small fixes from the design chat's review of stage U (its own screenshots at 1366×768). Fix each, add the scene to the layout check where one is missing, and report with before/after screenshots at all three sizes.

1. **The "Prime next round" tabs overlap in the hand.** With two such cards side by side, the first tab is cut off ("PRIME NEXT R") under the second (scenes `u-quests`, `u-market-*` at 1366). No tab may cover another: shorten the tab when the hand is crowded (a star and "NEXT ROUND", or the star alone with the full text in the tip), or let tabs sit at staggered heights. The layout check should catch overlapping hand tabs.
2. **Names are cut short on 2-lane Monster tokens.** "STONEHIDE HATC…" on a token 2 lanes wide (`u-reward`, `u-market-*`). A wide token has room for the full name: fit it (a step down in size, then a second line), never an ellipsis.
3. **A refused placement says its reason twice.** The reason shows in the pill at the pointer and again in the toast below, and the pill touches the prompt bar (`u-place-monster-refused`). Show it once, in the pill, kept clear of the prompt bar; keep the shake.
4. **The Market card's price badge shows the standard price** (Healer's Salve shows 2 while Clearance sells it for 1). The badge shows the price you pay now; in Fresh Stock and Clearance, the standard price sits beside it, struck through and smaller. The same in the card's tip.

Not a bug: **The Smuggler's Run was never played** in the 300 random-deck matches. Its Quest (buy 2 Items) usually completes before the card is drawn, so the card leaves the deck first. Leave as is; Balance Patch 1 will look at it.
