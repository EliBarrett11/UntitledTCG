# The Character-versus-Location gap (stage BP2, part C)

> A study, not a patch: **nothing here changes the game.** The variants below are simulator-only (`tools/variants.mjs`); the live rules and cards are untouched. Elliott decides; a later stage builds what he approves.

Every figure comes from 1000 AI-versus-AI matches (seeds 1–1000, random legal decks from the full pool, each pair twice with the seats swapped). Each variant replays the same seeds and decks. *Edge* is in points: a group's win rate less its seats' rate. Side-level figures count each match side once.

## 1. Measurements (live rules)

### Edge by the Round a card was played

Each cell: the edge of sides that played at least one card of the type in that Round (sides in brackets).

| Type | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 | R10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Character | -3.7 (859) | -1.8 (1335) | -4.6 (927) | -2.8 (1050) | -3.7 (1205) | -2.5 (1056) | -2.8 (928) | -4.6 (714) | -3.1 (401) | -7.5 (153) |
| Monster | +4.1 (1137) | +3.3 (1110) | +2.9 (994) | -0.9 (1092) | -3.0 (955) | -4.0 (859) | -12.2 (638) | -9.6 (522) | -15.4 (260) | -12.1 (111) |
| Location | +2.2 (693) | +3.9 (497) | +8.5 (439) | +8.0 (350) | +13.3 (395) | +18.0 (384) | +10.0 (265) | +15.4 (124) | *+19.5 (49)* | – |
| Action | -8.0 (95) | -2.8 (682) | -1.6 (770) | -0.0 (784) | -2.0 (989) | -3.5 (1112) | -4.0 (1114) | -3.1 (784) | -3.0 (466) | -3.9 (243) |
| Event | -0.9 (770) | -0.0 (820) | -0.6 (843) | -3.5 (789) | -1.3 (826) | -4.2 (652) | +0.5 (354) | -1.2 (246) | -8.6 (99) | *-14.6 (34)* |
| Item | +1.7 (956) | -1.3 (1448) | -1.0 (1495) | -1.5 (1531) | -2.2 (1524) | -4.5 (1496) | -5.3 (1172) | -5.9 (787) | -6.4 (413) | -7.8 (161) |

*(Italic: fewer than 50 sides.)*

### Characters by form and by Level

The edge of sides that summoned a Character in that form, or at that Level (the Level it was summoned at).

| Form | Sides | Edge |
|---|---|---|
| Form 1 (first) | 1604 | -1.9 |
| Form 2 | 1482 | -2.0 |
| Form 3 | 1843 | -1.3 |

| Level | L1 | L2 | L3 | L4 | L5 | L6 | L7 | L8 |
|---|---|---|---|---|---|---|---|---|
| Sides | 522 | 1024 | 874 | 994 | 954 | 1357 | 1153 | 701 |
| Edge | -2.5 | -3.6 | -1.8 | -2.9 | -5.6 | -4.1 | -1.8 | -0.4 |
| First form at this Level | -2.5 (522) | -3.6 (1024) | +0.1 (578) | -1.8 (282) | – | – | – | – |

### Renown by source

All Renown gained in the 1000 matches (148,183), by where it came from: Location and Last Battle dominance at Dusk, Quests (each completed Quest's Renown), and the rest by the type of the card whose attack or effect gained it (*warlord*: damage to the Warlord; *defeat*: defeating a creature; *prime*: a Prime summon; *drain*, *effect*, *crown*: card effects).

| Source | Renown | Share | Per match | Of which |
|---|---|---|---|---|
| Location dominance | 42440 | 28.6% | 42.4 | dominance 42440 |
| Monster | 32382 | 21.9% | 32.4 | warlord 20848, defeat 8446, prime 2799, crown 289 |
| Character | 24731 | 16.7% | 24.7 | warlord 13137, defeat 8126, prime 3170, crown 276, drain 22 |
| Campaign Creatures | 10797 | 7.3% | 10.8 | warlord 4972, defeat 2319, effect 1862, prime 1589, crown 55 |
| Action | 10441 | 7.0% | 10.4 | warlord 5773, defeat 4513, crown 140, drain 15 |
| Event | 9188 | 6.2% | 9.2 | favour 7561, defeat 1566, crown 32, effect 29 |
| Other (Strats resolving, Dawn and Dusk triggers) | 8970 | 6.1% | 9.0 | warlord 4866, defeat 3964, crown 128, drain 12 |
| Last Battle dominance | 3731 | 2.5% | 3.7 | lastBattle 3731 |
| Quests | 3361 | 2.3% | 3.4 | quest 3361 |
| Item | 1599 | 1.1% | 1.6 | defeat 1541, crown 58 |
| Token | 463 | 0.3% | 0.5 | warlord 331, defeat 126, crown 6 |
| Location | 80 | 0.1% | 0.1 | defeat 76, crown 4 |

### Energy spent, and the spare-Energy control

| Type | Plays | Energy per play | Energy per side per Round |
|---|---|---|---|
| Character | 10525 | 3.15 | 2.03 |
| Monster | 8457 | 3.22 | 1.68 |
| Action | 9456 | 1.48 | 0.86 |
| Event | 5973 | 0.00 | 0.00 |
| Item | 16539 | 0.00 | 0.00 |
| Location | 3367 | 0.00 | 0.00 |
| Campaign | 3625 | 0.83 | 0.18 |

*Spare Energy*: a side's average Energy left unspent at each Dusk (Base and available Exert). The median side had 1.33. Splitting the sides there: sides with less spare Energy won 55.6%, sides with more won 44.4%. Within each half, the win rate of sides that played the type against sides that didn't:

| Type | Low spare: played (sides) | Low spare: didn't (sides) | Low spare: gap | High spare: played (sides) | High spare: didn't (sides) | High spare: gap |
|---|---|---|---|---|---|---|
| Location | 58.4% (886) | 33.3% (108) | +25.0 | 47.9% (849) | 25.5% (157) | +22.5 |
| Character | 55.5% (988) | 83.3% (6) | -27.9 | 44.2% (997) | 66.7% (9) | -22.4 |
| Monster | 55.6% (986) | 62.5% (8) | -6.9 | 44.7% (1000) | 0.0% (6) | +44.7 |
| Campaign | 58.4% (788) | 45.1% (206) | +13.2 | 47.3% (766) | 35.4% (240) | +11.8 |

*(A gap resting on fewer than 50 sides that didn't play the type means little: nearly every side plays a Character and a Monster.)*

### Win rate by how many different cards of a type a side played

Each side counted once, by how many different cards of the type it played in the match (each copy of a card counts once). If playing a type *caused* wins, more would be better for every type. Instead, more Characters goes with losing (a losing side keeps summoning new ones as its creatures fall), and more Locations goes with winning (the AI places a Location where its creatures already hold the lanes).

| Type | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8+ |
|---|---|---|---|---|---|---|---|---|---|
| Character | 73.3% (15) | 84.9% (53) | 69.9% (153) | 60.1% (278) | 52.5% (335) | 46.8% (374) | 44.9% (350) | 38.4% (211) | 35.1% (231) |
| Monster | 35.7% (14) | 51.2% (86) | 55.5% (254) | 53.6% (457) | 53.1% (520) | 49.2% (364) | 35.5% (203) | 41.3% (75) | 25.9% (27) |
| Action | 63.2% (57) | 55.1% (207) | 54.0% (396) | 53.2% (436) | 48.5% (375) | 42.5% (285) | 41.4% (133) | 42.5% (80) | 38.7% (31) |
| Event | 70.4% (54) | 51.4% (290) | 54.0% (485) | 50.0% (548) | 44.5% (373) | 43.9% (187) | 51.1% (47) | 35.7% (14) | 0.0% (2) |
| Item | 100.0% (1) | 100.0% (6) | 77.4% (31) | 63.3% (60) | 56.3% (126) | 52.5% (255) | 47.1% (327) | 50.0% (380) | 46.9% (814) |
| Location | 28.7% (265) | 41.4% (765) | 58.7% (688) | 71.6% (243) | 75.7% (37) | 50.0% (2) | – | – | – |

## 2. The variants

Each variant ran the same 1,000 seeds and decks. *Type edge*: the mean of card edges (100 plays or more); *side edge* in brackets. *Spread*: the standard deviation of all card edges, and how many are within ±5.

| Variant | Character | Monster | Action | Event | Item | Location | Campaign |
|---|---|---|---|---|---|---|---|
| Live rules | -4.9 (-0.2) | -2.2 (+0.1) | -2.7 (-0.4) | -2.5 (-0.6) | -0.8 (-0.0) | +8.5 (+3.3) | +5.3 (+2.9) |
| First forms cost 1 less | -2.2 (+0.0) | -4.1 (-0.1) | -3.0 (-0.2) | -1.3 (-0.3) | -0.0 (+0.0) | +6.5 (+3.2) | +5.7 (+3.6) |
| First forms +1 Health | -4.2 (-0.2) | -2.1 (+0.1) | -2.6 (-0.4) | -1.6 (+0.1) | -0.5 (-0.0) | +6.5 (+2.9) | +4.5 (+2.8) |
| Passives at half | -4.2 (-0.3) | -2.4 (+0.1) | -2.3 (-0.3) | -2.4 (-0.4) | -0.9 (-0.1) | +8.4 (+3.3) | +5.0 (+3.3) |
| Locations cost 1 Energy | -6.2 (-0.2) | -1.2 (+0.1) | -2.6 (-0.5) | -1.5 (-0.5) | -0.4 (+0.0) | +7.3 (+3.9) | +4.9 (+2.9) |
| Dominance −1 Renown | -5.0 (-0.2) | -2.7 (-0.0) | -2.0 (-0.1) | -1.3 (-0.2) | -0.1 (+0.0) | +8.1 (+3.2) | +6.3 (+3.4) |
| Diagnostic: no dominance Renown | -5.0 (-0.1) | -4.3 (-0.0) | -0.3 (+0.1) | +2.0 (+0.1) | +2.5 (+0.0) | +8.1 (+2.7) | +4.6 (+2.5) |
| Diagnostic: no passives | -5.0 (-0.1) | -1.7 (+0.1) | -3.2 (-0.4) | -2.5 (-0.3) | -0.6 (-0.1) | +8.6 (+3.6) | +4.7 (+3.0) |

| Variant | Seat 1 won | Rounds | Spread (sd) | Within ±5 | Location dominance Renown per match | Location − Character mean edge |
|---|---|---|---|---|---|---|
| Live rules | 50.5% | 8.14 | 6.5 | 107 of 188 | 42.4 | +13.4 |
| First forms cost 1 less | 49.9% | 7.50 | 5.8 | 120 of 189 | 39.9 | +8.7 |
| First forms +1 Health | 50.1% | 8.05 | 5.9 | 110 of 189 | 42.3 | +10.8 |
| Passives at half | 48.8% | 8.19 | 6.2 | 108 of 188 | 42.9 | +12.6 |
| Locations cost 1 Energy | 47.3% | 8.55 | 6.0 | 109 of 188 | 38.6 | +13.5 |
| Dominance −1 Renown | 49.9% | 8.39 | 6.0 | 109 of 189 | 35.2 | +13.1 |
| Diagnostic: no dominance Renown | 51.4% | 9.54 | 6.3 | 109 of 192 | 0.0 | +13.1 |
| Diagnostic: no passives | 48.4% | 8.17 | 6.4 | 107 of 187 | 42.9 | +13.6 |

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

