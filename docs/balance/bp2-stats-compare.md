# Card statistics: stage BP1c → stage BP2, the full pool

Both runs: 1000 AI-versus-AI matches, seeds 1–1000, the same random decks (each pair played twice with the seats swapped). **Before** is stage BP1c (120 cards with figures); **after** is today's full pool (196: Batches 3 and 4 added since, with NC3-1 to NC4's AI work). The decks are drawn from each run's own pool, so "the same decks" holds only for the seeds, not the cards. Edges are in points (win rate when played − that seat's rate); only cards with 100 plays or more count in the spreads.

## Seat win rates and match length

|  | Before | After |
|---|---|---|
| Seat 1 won | 480 (48.0%) | 505 (50.5%) |
| Seat 2 won | 520 (52.0%) | 495 (49.5%) |
| Draws | 0 | 0 |
| Average match length (Rounds) | 7.98 | 8.14 |

## The spread of win-rate edges, by type

Narrower is better: a smaller spread means fewer cards win or lose games on their own. *Within ±5* counts the cards whose edge is within 5 points.

| Type | Cards (before → after) | Range before | Range after | Middle half before | Middle half after | Std. dev. before → after | Within ±5 before → after |
|---|---|---|---|---|---|---|---|
| Action | 17 → 30 | -8.0 … +6.9 | -21.4 … +7.5 | -5.8 … -1.8 | -5.3 … +1.1 | 4.1 → 5.9 | 9 → 20 |
| Campaign | 9 → 9 | -7.3 … +19.4 | -8.5 … +20.0 | +0.5 … +8.7 | -0.3 … +9.7 | 7.5 → 8.0 | 5 → 3 |
| Character | 35 → 50 | -12.3 … +5.0 | -16.7 … +2.7 | -6.6 … -0.8 | -7.7 … -1.2 | 4.4 → 5.0 | 22 → 30 |
| Event | 11 → 25 | -5.2 … +5.0 | -13.8 … +14.7 | -2.7 … +0.1 | -6.6 … +1.4 | 2.8 → 5.7 | 10 → 15 |
| Item | 14 → 26 | -10.3 … +7.2 | -8.9 … +11.2 | -3.7 … +3.9 | -5.4 … +2.0 | 5.1 → 5.7 | 9 → 15 |
| Location | 10 → 16 | +4.3 … +14.6 | +1.0 … +12.6 | +8.0 … +10.0 | +7.3 … +10.8 | 2.5 → 2.9 | 1 → 2 |
| Monster | 23 → 32 | -7.7 … +7.8 | -10.6 … +5.5 | -3.4 … +0.9 | -5.2 … +0.2 | 3.8 → 3.8 | 18 → 22 |
| All | 119 → 188 | -12.3 … +19.4 | -21.4 … +20.0 | -4.5 … +2.6 | -5.8 … +1.6 | 5.8 → 6.5 | 74 → 107 |

## Campaign Quest completion, by Campaign

| Campaign | Length | In a Quest Log (before → after) | Completed before | Completed after | Won after completing (before → after) |
|---|---|---|---|---|---|
| Lady Corwen's Commission | Long | 538 → 374 | 133 (24.7%) | 93 (24.9%) | 94.0% → 91.4% |
| The Barrow Vigil | Side-Quest | 526 → 380 | 310 (58.9%) | 160 (42.1%) | 54.2% → 61.9% |
| The Bounty Board | Side-Quest | 490 → 350 | 295 (60.2%) | 209 (59.7%) | 74.2% → 80.9% |
| The Drowned Fleet | Mid-length | 484 → 338 | 304 (62.8%) | 208 (61.5%) | 71.1% → 74.0% |
| The Ember Crown | Long | 522 → 426 | 183 (35.1%) | 164 (38.5%) | 76.5% → 89.0% |
| The Grove Accord | Mid-length | 526 → 396 | 266 (50.6%) | 207 (52.3%) | 87.2% → 88.4% |
| The Realms United | Long | 504 → 370 | 122 (24.2%) | 83 (22.4%) | 59.0% → 55.4% |
| The Siege of Greywater | Mid-length | 506 → 390 | 249 (49.2%) | 167 (42.8%) | 81.9% → 92.2% |
| The Smuggler's Run | Side-Quest | 474 → 356 | 278 (58.6%) | 249 (69.9%) | 55.8% → 52.2% |

## The biggest edges now (100 plays or more)

| Card | Type | Plays | Edge before | Edge after |
|---|---|---|---|---|
| Close Ranks | Action | 200 | – | -21.4 |
| The Grove Accord | Campaign | 290 | +19.4 | +20.0 |
| Dispel | Action | 174 | – | -16.9 |
| Grimble, the Ashpot Brewer | Character | 110 | – | -16.7 |
| Orra, the Cinderstone Tender | Character | 139 | – | -14.8 |
| Stand Fast | Event | 261 | – | +14.7 |
| Posy, the Tealeaf Reader | Character | 136 | -10.2 | -14.7 |
| Skreel, the Brinepact Initiate | Character | 216 | – | -14.1 |
| Raze | Event | 247 | – | -13.8 |
| Ghazra, the Warbanner Bodyguard | Character | 105 | – | -13.5 |
| The Hollow Hills | Location | 166 | +9.2 | +12.6 |
| Lioren, the Moonreed Lyrist | Character | 140 | – | -12.6 |
| The Drowned Fleet | Campaign | 343 | +13.2 | +12.6 |
| Muster | Action | 445 | – | -12.1 |
| Tamber, the Hillhold Sentry | Character | 178 | – | -12.0 |


## By type: mean edge and Energy per play

*Mean edge*: the average of the type's card edges (100 plays or more). *Side edge*: the win rate of every side that played at least one card of the type, against its seat's rate (each match side counts once, so it isn't an average of cards). *Energy per play*: Energy spent on the play, Exert included (a Location costs none: rulebook 9; an Item costs Gold, not Energy; an Event Releases cards).

| Type | Mean edge (BP1c → BP2) | Median (BP2) | Side edge (BP2) | Energy per play (BP2) | Plays (BP2) |
|---|---|---|---|---|---|
| Character | -4.1 → -4.9 | -3.8 | -0.2 | 3.15 | 10525 |
| Monster | -1.2 → -2.2 | -2.5 | +0.1 | 3.22 | 8457 |
| Action | -2.6 → -2.7 | -1.7 | -0.4 | 1.48 | 9456 |
| Event | -1.0 → -2.5 | -2.1 | -0.6 | 0.00 | 5973 |
| Item | -0.2 → -0.8 | -1.1 | -0.0 | 0.00 | 16539 |
| Location | +9.1 → +8.5 | +8.4 | +3.3 | 0.00 | 3367 |
| Campaign | +4.6 → +5.3 | +5.8 | +2.9 | 0.83 | 3625 |

## The Batch 3 and 4 cards (76 cards new since BP1c)

Sorted by edge. **Flagged** (⚑): an edge beyond ±8 points with 100 plays or more: Stand Fast (+14.7), The Drovers' Road (+10.9), The Silver Market (+10.8), Heartwood Seed (+9.8), Brewmaster's Stout (-8.2), Cursed Crown (-8.9), Thalen, the Rimeshot Scout (-9.7), Bright Omens (-10.2), Whispered Slander (-10.3), Tamber, the Hillhold Sentry (-12.0), Muster (-12.1), Lioren, the Moonreed Lyrist (-12.6), Ghazra, the Warbanner Bodyguard (-13.5), Raze (-13.8), Skreel, the Brinepact Initiate (-14.1), Orra, the Cinderstone Tender (-14.8), Grimble, the Ashpot Brewer (-16.7), Dispel (-16.9), Close Ranks (-21.4). *Stuck*: times held in hand at a Dusk, per draw.

| Card | Type | Plays | Edge | Stuck/draw (unplayable · held) |
|---|---|---|---|---|
| ⚑ Stand Fast | Event | 261 | +14.7 | 0.45 (87 · 114) |
| ⚑ The Drovers' Road | Location | 196 | +10.9 | 0.94 (266 · 151) |
| ⚑ The Silver Market | Location | 173 | +10.8 | 0.92 (222 · 135) |
| ⚑ Heartwood Seed | Item | 231 | +9.8 | 1.14 (154 · 361) |
| The Stormspire | Location | 272 | +8.0 | 0.67 (90 · 188) |
| The Watchtower | Location | 282 | +7.7 | 0.63 (90 · 184) |
| The Riven Spire | Location | 278 | +6.4 | 0.73 (107 · 242) |
| Duelist's Rapier | Item | 682 | +3.2 | 0.52 (128 · 90) |
| War Chant | Action | 383 | +3.0 | 0.57 (2 · 274) |
| Pip, the Copperkettle Peddler | Character | 174 | +2.3 | 0.99 (16 · 448) |
| Landslide | Event | 320 | +1.6 | 0.28 (5 · 117) |
| Manoeuvre | Action | 320 | +1.5 | 0.73 (72 · 240) |
| The Barrow Mounds | Location | 225 | +1.0 | 0.66 (93 · 146) |
| Grave Pact | Action | 292 | +0.8 | 0.80 (99 · 226) |
| Living Stone | Action | 375 | +0.2 | 0.73 (80 · 251) |
| Merchant's Ledger | Item | 408 | -0.7 | 1.08 (35 · 403) |
| Veteran's Counsel | Event | 131 | -0.7 | 0.82 (26 · 327) |
| Ketta, the Emberforge Hothead | Character | 248 | -0.8 | 0.56 (35 · 187) |
| Torva, the Runeforge Apprentice | Character | 214 | -1.0 | 0.79 (13 · 296) |
| Ravener Spawn | Monster | 286 | -1.0 | 0.72 (59 · 236) |
| Forced March | Event | 201 | -1.0 | 0.59 (0 · 256) |
| Marching Song | Event | 307 | -1.4 | 0.27 (0 · 109) |
| Updraft | Action | 272 | -1.5 | 0.88 (50 · 315) |
| Light Fingers | Event | 245 | -1.5 | 0.54 (171 · 65) |
| Hushwing Owlet | Monster | 277 | -1.7 | 0.67 (50 · 225) |
| Runeburst | Action | 380 | -1.7 | 0.65 (74 · 182) |
| Granite Charm | Item | 648 | -1.8 | 0.90 (32 · 335) |
| Hexfire | Action | 470 | -1.8 | 0.47 (64 · 130) |
| Gloamsprite Wisp | Monster | 177 | -2.3 | 0.82 (46 · 225) |
| Vesna, the Gravebind Acolyte | Character | 167 | -2.4 | 0.98 (12 · 381) |
| Steel Answer | Action | 354 | -2.7 | 0.54 (69 · 166) |
| Bastion Golemling | Monster | 154 | -2.8 | 1.12 (77 · 424) |
| Last Rites | Event | 128 | -3.0 | 0.73 (18 · 296) |
| Strangleroot Sapling | Monster | 247 | -3.0 | 0.82 (74 · 272) |
| Rusk, the Saltbrush Cutpurse | Character | 143 | -3.6 | 0.91 (19 · 365) |
| Shatter | Action | 359 | -3.8 | 0.72 (224 · 65) |
| Vastwing Calf | Monster | 257 | -4.2 | 0.71 (59 · 219) |
| Smoke Pellet | Item | 829 | -4.3 | 0.60 (21 · 199) |
| Ysra, the Tidemark Augur | Character | 139 | -4.4 | 1.23 (14 · 520) |
| Heirloom Blade | Item | 624 | -4.5 | 0.59 (37 · 230) |
| Grappling Hook | Item | 552 | -4.7 | 1.14 (45 · 448) |
| Tor Giant Youngling | Monster | 266 | -5.0 | 0.80 (67 · 271) |
| Viper's Kiss | Item | 987 | -5.6 | 0.37 (22 · 137) |
| Thunderhead Gust | Monster | 206 | -5.7 | 0.90 (50 · 323) |
| Call the Militia | Event | 303 | -5.8 | 0.08 (0 · 30) |
| Hex of Forgetting | Event | 245 | -5.8 | 0.51 (0 · 230) |
| Cinderwasp Brood | Monster | 160 | -6.2 | 1.07 (64 · 416) |
| Drillmaster's Whistle | Item | 361 | -6.4 | 1.09 (101 · 314) |
| A Good Bargain *(low)* | Event | 70 | -6.5 | 0.99 (0 · 442) |
| Shoulder Charge | Action | 277 | -6.6 | 0.91 (26 · 378) |
| Raise the Banners | Event | 269 | -6.6 | 0.44 (21 · 169) |
| Fleetfoot Boots | Item | 591 | -6.6 | 0.95 (47 · 341) |
| Intercepted Letter | Event | 112 | -7.3 | 0.88 (0 · 370) |
| Scrying Pool | Event | 111 | -7.6 | 0.82 (0 · 322) |
| Bryony, the Bramblewick Gardener | Character | 170 | -7.6 | 0.90 (20 · 351) |
| Sarrow, the Brushfang Prowler | Character | 215 | -7.6 | 0.88 (12 · 361) |
| ⚑ Brewmaster's Stout | Item | 927 | -8.2 | 0.55 (27 · 236) |
| ⚑ Cursed Crown | Item | 712 | -8.9 | 0.56 (117 · 119) |
| ⚑ Thalen, the Rimeshot Scout | Character | 252 | -9.7 | 0.65 (15 · 255) |
| ⚑ Bright Omens | Event | 104 | -10.2 | 0.86 (0 · 362) |
| ⚑ Whispered Slander | Event | 135 | -10.3 | 0.83 (0 · 377) |
| Victors' Feast *(low)* | Event | 82 | -11.7 | 0.95 (0 · 402) |
| ⚑ Tamber, the Hillhold Sentry | Character | 178 | -12.0 | 0.84 (16 · 342) |
| ⚑ Muster | Action | 445 | -12.1 | 0.59 (5 · 270) |
| ⚑ Lioren, the Moonreed Lyrist | Character | 140 | -12.6 | 1.04 (10 · 414) |
| ⚑ Ghazra, the Warbanner Bodyguard | Character | 105 | -13.5 | 0.81 (26 · 284) |
| ⚑ Raze | Event | 247 | -13.8 | 0.47 (92 · 106) |
| ⚑ Skreel, the Brinepact Initiate | Character | 216 | -14.1 | 0.83 (24 · 363) |
| ⚑ Orra, the Cinderstone Tender | Character | 139 | -14.8 | 0.87 (10 · 324) |
| ⚑ Grimble, the Ashpot Brewer | Character | 110 | -16.7 | 0.98 (31 · 368) |
| ⚑ Dispel | Action | 174 | -16.9 | 1.05 (86 · 299) |
| ⚑ Close Ranks | Action | 200 | -21.4 | 1.12 (42 · 452) |
| Sapling *(low)* | Character | 0 | – | – (0 · 0) |
| Thrall *(low)* | Character | 0 | – | – (0 · 0) |
| Cinderwasp *(low)* | Character | 0 | – | – (0 · 0) |
| Militia *(low)* | Character | 0 | – | – (0 · 0) |

## Seat, length and Quests

Seat 1 won 50.5%, seat 2 49.5% (BP1c: 48.0% and 52.0%). Matches lasted 8.14 Rounds on average (BP1c 7.98); the middle half 7–9 Rounds, the longest 12.

Quest completion against the approved bands (docs/71: Side-Quest 60–70%, Mid-length 40–50%, Long 25–35%):

| Campaign | Length | Quest | BP1c | BP2 | Band | In band? |
|---|---|---|---|---|---|---|
| Lady Corwen's Commission | Long | Dominate at Dusk 7 times. | 24.7% | 24.9% (93 of 374) | 25–35% | below by 0.1 |
| The Barrow Vigil | Side-Quest | Summon 4 creatures at their Prime. | 58.9% | 42.1% (160 of 380) | 60–70% | below by 17.9 |
| The Bounty Board | Side-Quest | Defeat 7 enemy creatures. | 60.2% | 59.7% (209 of 350) | 60–70% | below by 0.3 |
| The Drowned Fleet | Mid-length | Place 2 Locations. | 62.8% | 61.5% (208 of 338) | 40–50% | above by 11.5 |
| The Ember Crown | Long | Defeat 9 enemy creatures. | 35.1% | 38.5% (164 of 426) | 25–35% | above by 3.5 |
| The Grove Accord | Mid-length | Dominate at Dusk 5 times. | 50.6% | 52.3% (207 of 396) | 40–50% | above by 2.3 |
| The Realms United | Long | Summon creatures from 8 different Realms. | 24.2% | 22.4% (83 of 370) | 25–35% | below by 2.6 |
| The Siege of Greywater | Mid-length | Deal 22 damage to the enemy Warlord. | 49.2% | 42.8% (167 of 390) | 40–50% | yes |
| The Smuggler's Run | Side-Quest | Buy 8 Items from the Market. | 58.6% | 69.9% (249 of 356) | 60–70% | yes |

