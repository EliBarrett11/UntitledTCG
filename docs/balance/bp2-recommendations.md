## 3. The cause

**Most of the gap is in how the figures are measured, not in the cards.** A card's edge compares the sides that played it with the sides that didn't, and *when* a type gets played depends on who is already winning:

- **Characters are what a losing side plays.** As its creatures fall, it keeps summoning new ones, so it plays more different Characters. A side that played 1 Character won 85% of the time; one that played 8 or more won 35% (the table above). Monsters show the same slope more gently (they're bigger and last longer). It isn't the early forms: sides that summoned a first form (−1.9), a second (−2.0) or a third (−1.3) are alike, and no Level stands out. At the side level, "played any Character" is −0.2: neutral.
- **Locations are what a winning side plays.** The AI places a Location where its own creatures already hold the lanes, because it scores the dominance it would gain at once (`src/ai/ai.js`, the dominance term in its evaluation). A side that placed no Location won 29%; three, 72%. Their edge also grows with the Round they're placed in, from +2 in Round 1 to +18 in Round 6: by Round 6 the side that can place one is usually the side that's ahead.
- **The diagnostics settle it.** With **no dominance Renown at all**, playing a Location still shows +8.1 (and matches run 1.4 Rounds longer, so that Renown really matters to the game). With **no passives at all**, +8.6. Taking away everything a Location does barely moves its edge. So the edge mostly measures "this side was already winning", not "this card wins".
- **The spare-Energy control** doesn't separate the two either way: Locations cost no Energy (rulebook 9). Within both halves, sides that placed a Location won 22–25 points more often than sides that didn't. Spare Energy marks the *losing* side (less spare: 55.6% wins; more: 44.4%), probably because a side with nothing worth playing ends Rounds with Energy unspent.

**What is real:** Location dominance is the biggest single source of Renown (28.6% of all of it, 42 a match), placing costs nothing, and a Location can't be answered except by Might in its lanes. Those are design facts worth knowing, but these figures can't say they make Locations too strong, because the AI only places one when it's already ahead.

**What would measure it better:** an edge controlled for the state of the match when the card is played (say, the Renown difference at that moment), or matches where the AI places Locations by a fixed rule. Neither is in this stage; both are cheap to add to `tools/card-stats.mjs` if Elliott wants a firmer answer.

## 4. Recommendation table

Each variant ran the same 1,000 seeds and decks as the live rules. With 1,000 matches a seat rate moves about ±1.6 points by chance alone, and a type's mean edge about ±1.

| Variant | What it changes | Effect on type edges (mean; Location − Character) | Side effects | Recommendation |
|---|---|---|---|---|
| 1. First forms cost 1 less | Every Level of a Character's first form costs 1 Energy less (never below 0) | Characters −4.9 → −2.2, Locations +8.5 → +6.5, Monsters −2.2 → −4.1; the gap 13.4 → 8.7 | Matches 8.14 → 7.50 Rounds (faster). Spread narrows the most of any variant (sd 6.5 → 5.8; within ±5: 107 → 120 of 188). Seats 49.9%. Monsters fall behind. | **The only one worth a look, but not for this gap.** It's a real power change for every Character (some first forms become free), and Monsters pay for it. If Elliott wants Characters stronger or matches shorter, a card-by-card patch on the weakest Characters (Part A's flagged list) is the safer route. |
| 2. First forms +1 Health | Every Level of a Character's first form gets +1 Health | Characters −4.9 → −4.2, Locations → +6.5; gap → 10.8 | Length and seats unchanged (8.05; 50.1%). Spread sd 5.9. | **Not recommended as a rule.** A small, safe change with a small effect; nothing here says first forms are the weak point. |
| 3. Location passives at half | Each passive's numbers halved, rounding toward 0 (+1 Attack goes, +2 Health → +1); passives without a number stay | Locations +8.5 → +8.4; gap → 12.6 | None worth naming (8.19 Rounds; seat 1 48.8%, within chance). | **No.** It doesn't touch the edge (with no passives at all it's +8.6). |
| 4. Locations cost 1 Energy | Placing a Location costs 1 Energy (today: none) | Locations → +7.3, Characters → −6.2 (they lose the Energy); gap 13.5 | Longer matches (8.55). Seat 1 47.3%: the most tilted (about 2 standard errors). 10% fewer Locations placed. Drowned Fleet completion 61.5% → 50.9%. | **No.** It doesn't close the gap, makes Characters worse and may tilt the seats. |
| 5. Dominance −1 Renown | Dominating a Location at Dusk gives 3/4/5 Renown by width (today 4/5/6); the Last Battle's 5 stays | Locations → +8.1; gap → 13.1 | Dominance's share of Renown 28.6% → 23.6%; matches 8.14 → 8.39 Rounds. | **No, not for the gap.** It would be a pacing lever (Renown from dominance vs from fighting), not a balance fix. |
| Diagnostic: no dominance Renown | Dominance gives none (not a candidate) | Locations still +8.1 | Matches 9.54 Rounds | Shows the edge isn't the Renown. |
| Diagnostic: no passives | Locations do nothing but take up lanes (not a candidate) | Locations still +8.6 | None | Shows the edge isn't the passives. |

**Overall: don't change a rule to close the Character-versus-Location gap.** It's mostly the yardstick: Characters are what a losing side summons and Locations are what a winning side places. If Elliott wants to act on the type figures anyway, look at:
1. **Card-level fixes from part A's flagged list** (`bp2-stats-compare.md`): the Characters and Actions at −12 or worse (Close Ranks, Dispel, Grimble, Orra, Skreel), and Stand Fast at +14.7.
2. **A better measure first:** a state-controlled edge (above) before any type-wide rule.
3. **Variant 1** only if faster matches and stronger Characters are wanted for their own sake.
