# Card statistics (stage BP2, the full pool)

> **Read these with care.** They come from the AI playing itself with random decks. The AI's own choices skew them: what it likes to play, what it holds back, how it aims. **They point to where to look; they aren't verdicts.** A figure resting on fewer than 100 plays is marked *low* (low confidence).

Written by `tools/card-stats.mjs`: 1000 AI-versus-AI matches (seeds 1–1000), random legal decks from the whole pool, each pair of decks played twice with the seats swapped. 8.1 Rounds on average. Seat 1 won 505, seat 2 won 495.

**Columns.** *Win rate*: how often the side that played the card won (once per match and side). *Edge*: that, minus the same side's seat win rate over all matches. *Renown/play*: Renown from the card's own attacks and effects (Warlord damage, Favours, a Prime summon), and from defeats of enemies (an attack's go to the attacker, an effect's to the card played). *Stuck*: each time it was in hand at a Dusk, per draw; *unplayable* means no legal action used it that Round, *held* means it was playable but the AI didn't play it. *Life*: Rounds on the field, for those defeated (the number in brackets were still there at the end). Characters and Monsters are named by their first form; their figures cover every form of the series. A Campaign Creature counts for its Campaign.

## Campaign Quests

| Campaign | In a Quest Log | Completed | Completion | Won after completing |
|---|---|---|---|---|
| The Smuggler's Run | 356 | 249 | 69.9% | 52.2% |
| The Drowned Fleet | 338 | 208 | 61.5% | 74.0% |
| The Bounty Board | 350 | 209 | 59.7% | 80.9% |
| The Grove Accord | 396 | 207 | 52.3% | 88.4% |
| The Siege of Greywater | 390 | 167 | 42.8% | 92.2% |
| The Barrow Vigil | 380 | 160 | 42.1% | 61.9% |
| The Ember Crown | 426 | 164 | 38.5% | 89.0% |
| Lady Corwen's Commission | 374 | 93 | 24.9% | 91.4% |
| The Realms United | 370 | 83 | 22.4% | 55.4% |

## Highest and lowest win rates when played, by type (100 plays or more)

### Actions

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Wild Growth | 104 | 57.4% | 50.0% | +7.5 |
| Firebolt | 419 | 54.2% | 50.0% | +4.2 |
| Shield Wall | 326 | 53.7% | 50.0% | +3.7 |
| Second Wind | 224 | 53.2% | 50.0% | +3.2 |
| War Chant | 383 | 52.9% | 50.0% | +3.0 |
| Sanctuary | 184 | 51.6% | 50.0% | +1.6 |
| Manoeuvre | 320 | 51.4% | 50.0% | +1.5 |
| Night Raid | 160 | 51.1% | 50.0% | +1.1 |
| Grave Pact | 292 | 50.9% | 50.0% | +0.8 |
| Living Stone | 375 | 50.2% | 50.0% | +0.2 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Close Ranks | 200 | 28.7% | 50.0% | -21.4 |
| Dispel | 174 | 33.1% | 50.0% | -16.9 |
| Muster | 445 | 37.9% | 50.0% | -12.1 |
| Chain Lightning | 314 | 43.0% | 50.0% | -7.0 |
| Shoulder Charge | 277 | 43.4% | 50.0% | -6.6 |
| Parry | 426 | 44.2% | 50.0% | -5.8 |
| Foresight | 202 | 44.4% | 50.0% | -5.6 |
| Hunter's Snare | 477 | 44.7% | 50.0% | -5.3 |
| Glass Veil | 308 | 44.8% | 50.0% | -5.2 |
| Shatter | 359 | 46.2% | 50.0% | -3.8 |

### Campaigns

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| The Grove Accord | 290 | 70.0% | 50.0% | +20.0 |
| The Drowned Fleet | 343 | 62.6% | 50.0% | +12.6 |
| The Bounty Board | 473 | 59.7% | 50.0% | +9.7 |
| The Ember Crown | 603 | 58.7% | 50.0% | +8.7 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Lady Corwen's Commission | 316 | 41.6% | 50.0% | -8.5 |
| The Smuggler's Run | 240 | 49.4% | 50.0% | -0.7 |
| The Barrow Vigil | 417 | 49.7% | 50.0% | -0.3 |
| The Siege of Greywater | 519 | 50.7% | 50.0% | +0.7 |

### Characters

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Durgan, the Hammerchant Drummer | 215 | 52.7% | 50.0% | +2.7 |
| Caddoc, the Gallant Squire | 249 | 52.5% | 50.0% | +2.5 |
| Pip, the Copperkettle Peddler | 174 | 52.4% | 50.0% | +2.3 |
| Grizzik, the Cinderfuse Tinkerer | 256 | 52.3% | 50.0% | +2.2 |
| Ruk, the Dustrunner Scout | 248 | 51.5% | 50.0% | +1.5 |
| Pell, the Cogwright Apprentice | 243 | 51.1% | 50.0% | +1.1 |
| Brakka, the Rimeguard Shieldbearer | 179 | 50.3% | 50.0% | +0.3 |
| Gorran, the Ironhide Brawler | 201 | 49.7% | 50.0% | -0.3 |
| Nessa, the Deepdelver Tunneller | 175 | 49.7% | 50.0% | -0.3 |
| Garrick, the Oathsworn Recruit | 134 | 49.6% | 50.0% | -0.4 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Grimble, the Ashpot Brewer | 110 | 33.3% | 50.0% | -16.7 |
| Orra, the Cinderstone Tender | 139 | 35.1% | 50.0% | -14.8 |
| Posy, the Tealeaf Reader | 136 | 35.3% | 50.0% | -14.7 |
| Skreel, the Brinepact Initiate | 216 | 35.9% | 50.0% | -14.1 |
| Ghazra, the Warbanner Bodyguard | 105 | 36.5% | 50.0% | -13.5 |
| Lioren, the Moonreed Lyrist | 140 | 37.4% | 50.0% | -12.6 |
| Tamber, the Hillhold Sentry | 178 | 38.0% | 50.0% | -12.0 |
| Tobin, the Hearthbell Acolyte | 208 | 38.3% | 50.0% | -11.7 |
| Grusha, the Redmaw Bonecaster | 112 | 38.7% | 50.0% | -11.3 |
| Thalen, the Rimeshot Scout | 252 | 40.3% | 50.0% | -9.7 |

### Events

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Stand Fast | 261 | 64.8% | 50.0% | +14.7 |
| Spring Tide | 270 | 53.3% | 50.0% | +3.4 |
| Knives in the Dark | 239 | 52.4% | 50.0% | +2.4 |
| Landslide | 320 | 51.7% | 50.0% | +1.6 |
| Harvest Festival | 140 | 51.5% | 50.0% | +1.5 |
| War Drums | 306 | 51.4% | 50.0% | +1.4 |
| Call to Arms | 186 | 51.4% | 50.0% | +1.4 |
| Eruption | 284 | 50.7% | 50.0% | +0.7 |
| Veteran's Counsel | 131 | 49.2% | 50.0% | -0.7 |
| Forced March | 201 | 49.0% | 50.0% | -1.0 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Raze | 247 | 36.2% | 50.0% | -13.8 |
| Whispered Slander | 135 | 39.7% | 50.0% | -10.3 |
| Bright Omens | 104 | 39.8% | 50.0% | -10.2 |
| The Long Winter | 273 | 41.4% | 50.0% | -8.7 |
| Scrying Pool | 111 | 42.5% | 50.0% | -7.6 |
| Intercepted Letter | 112 | 42.6% | 49.9% | -7.3 |
| Raise the Banners | 269 | 43.4% | 50.0% | -6.6 |
| Hex of Forgetting | 245 | 44.2% | 50.0% | -5.8 |
| Call the Militia | 303 | 44.2% | 50.0% | -5.8 |
| Last Rites | 128 | 47.1% | 50.1% | -3.0 |

### Items

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Hoarfrost Wand | 407 | 61.2% | 50.0% | +11.2 |
| Heartwood Seed | 231 | 59.8% | 50.0% | +9.8 |
| Banner of the Crownlands | 509 | 59.2% | 50.0% | +9.2 |
| Runed Blade | 630 | 58.9% | 50.0% | +8.9 |
| Cinderfeather Amulet | 445 | 53.4% | 50.0% | +3.3 |
| Duelist's Rapier | 682 | 53.2% | 50.0% | +3.2 |
| Wraithbone Charm | 700 | 52.1% | 50.0% | +2.2 |
| Healer's Salve | 590 | 51.6% | 50.0% | +1.6 |
| Warhorn of the Vanguard | 878 | 51.2% | 50.0% | +1.2 |
| Flask of Wildfire | 870 | 50.4% | 50.0% | +0.4 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Cursed Crown | 712 | 41.1% | 50.0% | -8.9 |
| Brewmaster's Stout | 927 | 41.8% | 50.0% | -8.2 |
| Scroll of Recall | 303 | 42.7% | 50.0% | -7.3 |
| Fleetfoot Boots | 591 | 43.4% | 50.0% | -6.6 |
| Tidebrew Tonic | 765 | 43.5% | 50.0% | -6.5 |
| Drillmaster's Whistle | 361 | 43.6% | 50.0% | -6.4 |
| Viper's Kiss | 987 | 44.4% | 50.0% | -5.6 |
| Whetstone | 947 | 45.3% | 50.0% | -4.7 |
| Grappling Hook | 552 | 45.4% | 50.0% | -4.7 |
| Heirloom Blade | 624 | 45.6% | 50.0% | -4.5 |

### Locations

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| The Hollow Hills | 166 | 62.7% | 50.0% | +12.6 |
| The Thundering Plains | 133 | 61.9% | 50.0% | +11.9 |
| Ironroot Pass | 246 | 61.1% | 50.0% | +11.1 |
| The Drovers' Road | 196 | 60.9% | 50.0% | +10.9 |
| The Silver Market | 173 | 60.9% | 50.0% | +10.8 |
| The Rimefields | 212 | 60.5% | 50.0% | +10.6 |
| Mistveil Marshes | 140 | 58.7% | 50.0% | +8.7 |
| Stormbreak Crags | 174 | 58.7% | 50.0% | +8.7 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| The Barrow Mounds | 225 | 51.0% | 50.0% | +1.0 |
| The Sunlit Shrine | 193 | 54.8% | 50.0% | +4.8 |
| The Riven Spire | 278 | 56.3% | 50.0% | +6.4 |
| Gallows Hill | 256 | 57.0% | 50.0% | +7.0 |
| Emberfall Ruins | 226 | 57.4% | 50.0% | +7.4 |
| The Watchtower | 282 | 57.7% | 50.0% | +7.7 |
| The Stormspire | 272 | 58.0% | 50.0% | +8.0 |
| The Glass Dunes | 195 | 58.1% | 50.0% | +8.1 |

### Monsters

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Fathomless Spawn | 272 | 55.5% | 50.0% | +5.5 |
| Cinderborn Spark | 296 | 54.0% | 50.0% | +4.0 |
| Gloomfang Whelp | 394 | 53.1% | 50.0% | +3.1 |
| Brassbound Windup | 290 | 52.9% | 50.0% | +2.9 |
| Cairnlight Wisp | 302 | 51.9% | 50.0% | +1.9 |
| Ironclaw Cub | 308 | 51.6% | 50.0% | +1.6 |
| Cogforged Sentry | 259 | 51.3% | 49.9% | +1.4 |
| Mirefang Spiderling | 339 | 51.0% | 50.0% | +1.0 |
| Rimebound Thrall | 268 | 50.0% | 50.0% | -0.0 |
| Gloamtide Lurker | 328 | 49.8% | 50.0% | -0.2 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Barrow Wisp | 279 | 39.4% | 50.0% | -10.6 |
| Mossback Sapling | 236 | 41.6% | 50.0% | -8.4 |
| Cairn Risen | 229 | 43.4% | 50.0% | -6.6 |
| The Mere-Queen | 183 | 43.4% | 50.0% | -6.6 |
| Bramblehog Hoglet | 309 | 43.5% | 50.0% | -6.5 |
| Cinderwasp Brood | 160 | 43.9% | 50.1% | -6.2 |
| The Ashen Wyrm | 170 | 43.8% | 49.9% | -6.2 |
| Thunderhead Gust | 206 | 44.3% | 50.0% | -5.7 |
| Tor Giant Youngling | 266 | 44.9% | 50.0% | -5.0 |
| Stormcrest Hatchling | 374 | 45.7% | 50.0% | -4.3 |

## Every card

### Actions

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Blood Pact | 384 | 384 | 319 | 48.3% | -1.7 | 0.00 · 0.23 | 0.71 (72 · 200) |
| Chain Lightning | 360 | 359 | 314 | 43.0% | -7.0 | 0.00 · 1.56 | 0.80 (84 · 203) |
| Close Ranks | 396 | 442 | 200 | 28.7% | -21.4 | 0.00 · 0.64 | 1.12 (42 · 452) |
| Dispel | 368 | 368 | 174 | 33.1% | -16.9 | 0.00 · 0.05 | 1.05 (86 · 299) |
| Firebolt | 392 | 425 | 419 | 54.2% | +4.2 | 0.00 · 1.47 | 0.62 (90 · 174) |
| Foresight | 398 | 438 | 202 | 44.4% | -5.6 | 0.00 · 0.04 | 0.99 (73 · 359) |
| Frost Lance | 388 | 432 | 478 | 48.5% | -1.5 | 0.00 · 0.93 | 0.53 (101 · 129) |
| Glass Veil | 350 | 350 | 308 | 44.8% | -5.2 | 0.00 · 0.03 | 0.63 (78 · 141) |
| Grave Pact | 410 | 408 | 292 | 50.9% | +0.8 | 0.00 · 0.05 | 0.80 (99 · 226) |
| Hexfire | 382 | 411 | 470 | 48.2% | -1.8 | 0.00 · 0.30 | 0.47 (64 · 130) |
| Hunter's Snare | 396 | 448 | 477 | 44.7% | -5.3 | 0.00 · 0.73 | 0.53 (74 · 163) |
| Living Stone | 408 | 454 | 375 | 50.2% | +0.2 | 0.00 · 0.17 | 0.73 (80 · 251) |
| Manoeuvre | 380 | 428 | 320 | 51.4% | +1.5 | 0.00 · 0.04 | 0.73 (72 · 240) |
| Mending Prayer | 402 | 462 | 209 | 50.0% | -0.0 | 0.00 · 0.41 | 1.05 (87 · 400) |
| Muster | 430 | 463 | 445 | 37.9% | -12.1 | 0.00 · 0.44 | 0.59 (5 · 270) |
| Night Raid | 364 | 402 | 160 | 51.1% | +1.1 | 0.00 · 0.00 | 0.93 (24 · 349) |
| Parry | 368 | 397 | 426 | 44.2% | -5.8 | 0.00 · 0.17 | 0.36 (58 · 86) |
| Runeburst | 354 | 396 | 380 | 48.3% | -1.7 | 0.00 · 0.81 | 0.65 (74 · 182) |
| Sanctuary | 336 | 336 | 184 | 51.6% | +1.6 | 0.00 · 0.10 | 0.94 (100 · 216) |
| Second Wind | 404 | 444 | 224 | 53.2% | +3.2 | 0.00 · 0.07 | 0.82 (95 · 270) |
| Shatter | 402 | 401 | 359 | 46.2% | -3.8 | 0.00 · 1.09 | 0.72 (224 · 65) |
| Shield Wall | 384 | 421 | 326 | 53.7% | +3.7 | 0.00 · 0.20 | 0.61 (93 · 162) |
| Shoulder Charge | 404 | 445 | 277 | 43.4% | -6.6 | 0.00 · 0.06 | 0.91 (26 · 378) |
| Siege Ladders | 362 | 400 | 464 | 48.7% | -1.2 | 0.00 · 0.31 | 0.36 (55 · 91) |
| Smoke and Mirrors | 354 | 398 | 262 | 46.3% | -3.7 | 0.00 · 0.25 | 0.72 (66 · 220) |
| Steel Answer | 394 | 439 | 354 | 47.3% | -2.7 | 0.00 · 0.27 | 0.54 (69 · 166) |
| Updraft | 374 | 414 | 272 | 48.5% | -1.5 | 0.00 · 0.25 | 0.88 (50 · 315) |
| Volley | 386 | 419 | 279 | 47.0% | -3.0 | 0.00 · 1.76 | 0.86 (73 · 289) |
| War Chant | 438 | 484 | 383 | 52.9% | +3.0 | 0.00 · 0.31 | 0.57 (2 · 274) |
| Wild Growth | 384 | 428 | 104 | 57.4% | +7.5 | 0.00 · 0.12 | 1.28 (99 · 447) |

### Campaigns

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Lady Corwen's Commission | 374 | 463 | 316 | 41.6% | -8.5 | 0.88 · 0.10 | 0.69 (81 · 239) |
| The Barrow Vigil | 380 | 532 | 417 | 49.7% | -0.3 | 0.98 · 0.11 | 0.40 (95 · 119) |
| The Bounty Board | 350 | 555 | 473 | 59.7% | +9.7 | 2.44 · 1.34 | 0.30 (38 · 128) |
| The Drowned Fleet | 338 | 469 | 343 | 62.6% | +12.6 | 7.42 · 1.04 | 0.34 (52 · 107) |
| The Ember Crown | 426 | 589 | 603 | 58.7% | +8.7 | 1.71 · 1.61 | 0.34 (99 · 103) |
| The Grove Accord | 396 | 579 | 290 | 70.0% | +20.0 | 2.00 · 0.26 | 0.72 (112 · 303) |
| The Realms United | 370 | 453 | 424 | 55.7% | +5.8 | 0.33 · 0.03 | 0.45 (8 · 195) |
| The Siege of Greywater | 390 | 552 | 519 | 50.7% | +0.7 | 2.06 · 0.10 | 0.36 (15 · 181) |
| The Smuggler's Run | 356 | 603 | 240 | 49.4% | -0.7 | 3.70 · 0.60 | 0.66 (19 · 380) |

### Characters

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) | Life, Rounds |
|---|---|---|---|---|---|---|---|---|
| Aveline, the Dawnlight Novice *(low)* | 422 | 454 | 78 | 46.8% | -3.2 | 1.24 · 0.91 | 1.08 (23 · 466) | 0.93 (18) |
| Brakka, the Rimeguard Shieldbearer | 352 | 374 | 179 | 50.3% | +0.3 | 0.85 · 0.36 | 0.80 (40 · 261) | 0.72 (32) |
| Bramwell, the Hedgewarden Slinger | 408 | 465 | 320 | 47.1% | -2.9 | 1.00 · 1.61 | 0.57 (17 · 250) | 0.87 (40) |
| Brenna, the Deepforge Acolyte | 406 | 440 | 167 | 46.3% | -3.8 | 1.22 · 0.38 | 1.06 (27 · 438) | 1.18 (34) |
| Bryony, the Bramblewick Gardener | 364 | 410 | 170 | 42.3% | -7.6 | 1.20 · 0.52 | 0.90 (20 · 351) | 1.18 (27) |
| Caddoc, the Gallant Squire | 358 | 394 | 249 | 52.5% | +2.5 | 3.80 · 0.88 | 0.65 (48 · 209) | 0.81 (59) |
| Cinderwasp *(low)* | 0 | 0 | 0 | – | – | – · – | – (0 · 0) | – (0) |
| Corvin, the Ashen Spire Apprentice | 400 | 434 | 295 | 47.5% | -2.5 | 1.59 · 2.11 | 0.57 (50 · 197) | 0.92 (98) |
| Durgan, the Hammerchant Drummer | 382 | 416 | 215 | 52.7% | +2.7 | 1.47 · 0.33 | 0.84 (33 · 316) | 0.79 (30) |
| Elowen, the Duskmere Novice | 392 | 421 | 115 | 42.2% | -7.8 | 1.17 · 0.27 | 1.04 (26 · 413) | 0.99 (33) |
| Faelan, the Thornheart Seedkeeper | 344 | 382 | 229 | 47.6% | -2.4 | 3.39 · 0.78 | 0.97 (44 · 327) | 0.73 (114) |
| Fennick, the Hollowfoot Cutpurse | 408 | 451 | 261 | 46.1% | -4.0 | 2.08 · 1.11 | 0.60 (10 · 260) | 1.07 (40) |
| Garrick, the Oathsworn Recruit | 400 | 426 | 134 | 49.6% | -0.4 | 2.17 · 0.93 | 1.00 (28 · 396) | 1.39 (38) |
| Ghazra, the Warbanner Bodyguard | 384 | 384 | 105 | 36.5% | -13.5 | 0.56 · 0.11 | 0.81 (26 · 284) | 0.50 (8) |
| Gorran, the Ironhide Brawler | 384 | 429 | 201 | 49.7% | -0.3 | 3.14 · 0.88 | 0.69 (114 · 180) | 1.26 (112) |
| Gorza, the Ironhorn Scrapper | 372 | 422 | 203 | 43.2% | -6.9 | 4.09 · 0.52 | 0.99 (37 · 380) | 0.57 (53) |
| Grimble, the Ashpot Brewer | 374 | 406 | 110 | 33.3% | -16.7 | 0.87 · 0.33 | 0.98 (31 · 368) | 0.86 (23) |
| Grizzik, the Cinderfuse Tinkerer | 398 | 428 | 256 | 52.3% | +2.2 | 3.60 · 1.64 | 0.80 (28 · 316) | 0.78 (99) |
| Grusha, the Redmaw Bonecaster | 358 | 391 | 112 | 38.7% | -11.3 | 1.29 · 0.24 | 1.06 (21 · 394) | 0.89 (22) |
| Hester, the Cairnbound Initiate | 408 | 407 | 313 | 43.1% | -6.9 | 1.46 · 1.62 | 0.63 (26 · 229) | 0.77 (69) |
| Hilde, the Stonewatch Warden | 350 | 386 | 152 | 42.3% | -7.7 | 1.43 · 0.39 | 0.87 (38 · 298) | 0.89 (45) |
| Ilyra, the Thornwood Scout | 408 | 450 | 237 | 43.7% | -6.3 | 1.67 · 0.29 | 0.80 (12 · 347) | 1.07 (56) |
| Kestra, the Hoarfrost Apprentice | 348 | 387 | 278 | 48.4% | -1.6 | 2.26 · 1.04 | 0.58 (24 · 199) | 1.16 (76) |
| Ketta, the Emberforge Hothead | 398 | 398 | 248 | 49.2% | -0.8 | 1.83 · 0.29 | 0.56 (35 · 187) | 0.64 (57) |
| Lioren, the Moonreed Lyrist | 406 | 406 | 140 | 37.4% | -12.6 | 0.76 · 0.32 | 1.04 (10 · 414) | 1.05 (22) |
| Maelis, the Wavecutter Spearfisher | 356 | 402 | 279 | 42.5% | -7.5 | 1.51 · 0.93 | 0.46 (4 · 181) | 1.23 (41) |
| Maren, the Lanternhall Busker | 408 | 449 | 284 | 45.5% | -4.6 | 1.06 · 0.39 | 0.63 (14 · 271) | 1.15 (68) |
| Militia *(low)* | 0 | 0 | 0 | – | – | – · – | – (0 · 0) | – (0) |
| Mott, the Lichlamp Gravedigger | 402 | 402 | 176 | 48.3% | -1.7 | 1.71 · 0.16 | 1.00 (24 · 378) | 0.79 (69) |
| Neris, the Saltwhisper Novice | 382 | 416 | 244 | 41.7% | -8.3 | 1.91 · 0.22 | 0.86 (13 · 343) | 0.74 (53) |
| Nessa, the Deepdelver Tunneller | 342 | 341 | 175 | 49.7% | -0.3 | 3.00 · 1.14 | 0.86 (36 · 257) | 0.90 (48) |
| Oriel, the Reedsong Piper | 402 | 448 | 185 | 46.6% | -3.4 | 1.24 · 0.39 | 0.90 (31 · 373) | 0.91 (43) |
| Orra, the Cinderstone Tender | 348 | 382 | 139 | 35.1% | -14.8 | 0.94 · 0.33 | 0.87 (10 · 324) | 0.85 (26) |
| Pell, the Cogwright Apprentice | 386 | 429 | 243 | 51.1% | +1.1 | 2.84 · 0.79 | 0.70 (12 · 287) | 0.92 (69) |
| Pip, the Copperkettle Peddler | 434 | 471 | 174 | 52.4% | +2.3 | 1.06 · 0.47 | 0.99 (16 · 448) | 1.08 (50) |
| Posy, the Tealeaf Reader | 370 | 393 | 136 | 35.3% | -14.7 | 0.78 · 0.51 | 0.87 (17 · 323) | 1.06 (19) |
| Quill, the Starglass Student | 408 | 458 | 267 | 47.2% | -2.8 | 1.09 · 1.61 | 0.83 (20 · 360) | 0.80 (47) |
| Ruk, the Dustrunner Scout | 382 | 428 | 248 | 51.5% | +1.5 | 5.87 · 1.59 | 0.62 (7 · 257) | 0.66 (67) |
| Rusk, the Saltbrush Cutpurse | 392 | 422 | 143 | 46.4% | -3.6 | 1.98 · 0.70 | 0.91 (19 · 365) | 1.62 (34) |
| Sapling *(low)* | 0 | 0 | 0 | – | – | – · – | – (0 · 0) | – (0) |
| Sarrow, the Brushfang Prowler | 382 | 423 | 215 | 42.4% | -7.6 | 1.00 · 0.38 | 0.88 (12 · 361) | 0.79 (44) |
| Skreel, the Brinepact Initiate | 420 | 465 | 216 | 35.9% | -14.1 | 1.26 · 0.59 | 0.83 (24 · 363) | 1.17 (77) |
| Snikkit, the Gutterknife Sneak | 418 | 446 | 254 | 45.7% | -4.3 | 1.20 · 0.61 | 0.57 (14 · 238) | 1.22 (46) |
| Tamber, the Hillhold Sentry | 390 | 426 | 178 | 38.0% | -12.0 | 1.38 · 0.43 | 0.84 (16 · 342) | 1.01 (41) |
| Tamsin, the Hearthmoor Novice | 362 | 398 | 153 | 48.6% | -1.4 | 0.83 · 0.24 | 0.97 (15 · 373) | 0.96 (25) |
| Thalen, the Rimeshot Scout | 380 | 415 | 252 | 40.3% | -9.7 | 1.19 · 0.45 | 0.65 (15 · 255) | 0.84 (50) |
| Thrall *(low)* | 0 | 0 | 0 | – | – | – · – | – (0 · 0) | – (0) |
| Tilda, the Cinderwick Prodigy | 404 | 442 | 355 | 47.1% | -2.9 | 2.77 · 1.59 | 0.35 (15 · 138) | 0.94 (53) |
| Tobin, the Hearthbell Acolyte | 434 | 469 | 208 | 38.3% | -11.7 | 0.73 · 0.25 | 0.86 (20 · 381) | 0.88 (30) |
| Torva, the Runeforge Apprentice | 392 | 392 | 214 | 49.1% | -1.0 | 1.85 · 0.57 | 0.79 (13 · 296) | 1.17 (57) |
| Vaelith, the Thornpact Oathtaker | 360 | 396 | 290 | 48.9% | -1.1 | 3.75 · 0.88 | 0.62 (49 · 198) | 1.05 (96) |
| Vesna, the Gravebind Acolyte | 404 | 402 | 167 | 47.6% | -2.4 | 1.50 · 0.37 | 0.98 (12 · 381) | 1.02 (46) |
| Vessa, the Nightglass Cutthroat | 346 | 346 | 186 | 46.2% | -3.8 | 0.90 · 0.68 | 0.69 (11 · 228) | 1.05 (31) |
| Vix, the Ashbound Firestarter | 396 | 394 | 238 | 44.9% | -5.1 | 1.12 · 0.51 | 0.64 (6 · 245) | 0.89 (50) |
| Ysra, the Tidemark Augur | 434 | 433 | 139 | 45.7% | -4.4 | 0.87 · 0.29 | 1.23 (14 · 520) | 0.93 (16) |

### Events

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| A Good Bargain *(low)* | 416 | 446 | 70 | 43.5% | -6.5 | 0.86 · 0.00 | 0.99 (0 · 442) |
| Bright Omens | 390 | 422 | 104 | 39.8% | -10.2 | 1.29 · 0.00 | 0.86 (0 · 362) |
| Call the Militia | 342 | 367 | 303 | 44.2% | -5.8 | 1.01 · 0.00 | 0.08 (0 · 30) |
| Call to Arms | 380 | 420 | 186 | 51.4% | +1.4 | 2.27 · 0.03 | 0.59 (0 · 248) |
| Desperate Gambit | 364 | 392 | 280 | 47.9% | -2.1 | 3.08 · 0.04 | 0.29 (0 · 112) |
| Eruption | 380 | 380 | 284 | 50.7% | +0.7 | 0.75 · 1.79 | 0.27 (2 · 99) |
| Forced March | 400 | 432 | 201 | 49.0% | -1.0 | 2.13 · 0.00 | 0.59 (0 · 256) |
| Harvest Festival | 390 | 420 | 140 | 51.5% | +1.5 | 1.69 · 0.02 | 0.78 (0 · 326) |
| Hex of Forgetting | 410 | 455 | 245 | 44.2% | -5.8 | 0.71 · 0.00 | 0.51 (0 · 230) |
| Intercepted Letter | 396 | 422 | 112 | 42.6% | -7.3 | 2.29 · 0.00 | 0.88 (0 · 370) |
| Knives in the Dark | 388 | 422 | 239 | 52.4% | +2.4 | 1.16 · 1.39 | 0.54 (7 · 220) |
| Landslide | 394 | 430 | 320 | 51.7% | +1.6 | 0.19 · 1.90 | 0.28 (5 · 117) |
| Last Rites | 390 | 431 | 128 | 47.1% | -3.0 | 2.45 · 0.00 | 0.73 (18 · 296) |
| Light Fingers | 396 | 438 | 245 | 48.5% | -1.5 | 0.90 · 0.00 | 0.54 (171 · 65) |
| Marching Song | 368 | 404 | 307 | 48.6% | -1.4 | 0.65 · 0.01 | 0.27 (0 · 109) |
| Market Day *(low)* | 384 | 442 | 93 | 58.9% | +8.8 | 1.76 · 0.04 | 0.90 (0 · 398) |
| Raise the Banners | 390 | 428 | 269 | 43.4% | -6.6 | 1.41 · 0.01 | 0.44 (21 · 169) |
| Raze | 386 | 422 | 247 | 36.2% | -13.8 | 0.35 · 0.01 | 0.47 (92 · 106) |
| Rumour of Treasure | 400 | 452 | 272 | 47.7% | -2.3 | 2.89 · 0.03 | 0.43 (0 · 196) |
| Scrying Pool | 348 | 391 | 111 | 42.5% | -7.6 | 2.19 · 0.02 | 0.82 (0 · 322) |
| Spring Tide | 416 | 415 | 270 | 53.3% | +3.4 | 0.51 · 0.00 | 0.39 (120 · 43) |
| Stampede | 408 | 445 | 359 | 47.5% | -2.5 | 0.51 · 0.03 | 0.21 (0 · 95) |
| Stand Fast | 392 | 444 | 261 | 64.8% | +14.7 | 0.44 · 0.08 | 0.45 (87 · 114) |
| The Long Winter | 340 | 356 | 273 | 41.4% | -8.7 | 0.75 · 0.15 | 0.15 (6 · 49) |
| Veteran's Counsel | 382 | 428 | 131 | 49.2% | -0.7 | 2.85 · 0.02 | 0.82 (26 · 327) |
| Victors' Feast *(low)* | 380 | 425 | 82 | 38.3% | -11.7 | 2.29 · 0.00 | 0.95 (0 · 402) |
| War Drums | 406 | 434 | 306 | 51.4% | +1.4 | 0.62 · 0.00 | 0.31 (0 · 134) |
| Whispered Slander | 404 | 454 | 135 | 39.7% | -10.3 | 2.54 · 0.01 | 0.83 (0 · 377) |

### Items

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) | Bought (Market · hand) |
|---|---|---|---|---|---|---|---|---|
| Banner of the Crownlands | 352 | 397 | 509 | 59.2% | +9.2 | 0.00 · 0.02 | 0.86 (205 · 137) | 379 · 130 |
| Brewmaster's Stout | 420 | 476 | 927 | 41.8% | -8.2 | 0.00 · 0.01 | 0.55 (27 · 236) | 668 · 259 |
| Cinderfeather Amulet | 364 | 364 | 445 | 53.4% | +3.3 | 0.00 · 0.00 | 0.67 (116 · 127) | 269 · 176 |
| Cursed Crown | 384 | 420 | 712 | 41.1% | -8.9 | 0.00 · 0.01 | 0.56 (117 · 119) | 463 · 249 |
| Draught of Vigour | 370 | 408 | 705 | 48.4% | -1.6 | 0.00 · 0.00 | 0.86 (28 · 322) | 585 · 120 |
| Drillmaster's Whistle | 340 | 379 | 361 | 43.6% | -6.4 | 0.00 · 0.00 | 1.09 (101 · 314) | 326 · 35 |
| Duelist's Rapier | 396 | 419 | 682 | 53.2% | +3.2 | 0.00 · 0.01 | 0.52 (128 · 90) | 442 · 240 |
| Flask of Wildfire | 406 | 453 | 870 | 50.4% | +0.4 | 0.00 · 1.51 | 0.55 (119 · 132) | 600 · 270 |
| Fleetfoot Boots | 374 | 407 | 591 | 43.4% | -6.6 | 0.00 · 0.03 | 0.95 (47 · 341) | 495 · 96 |
| Granite Charm | 378 | 407 | 648 | 48.2% | -1.8 | 0.00 · 0.01 | 0.90 (32 · 335) | 531 · 117 |
| Grappling Hook | 394 | 433 | 552 | 45.4% | -4.7 | 0.00 · 0.01 | 1.14 (45 · 448) | 490 · 62 |
| Healer's Salve | 406 | 459 | 590 | 51.6% | +1.6 | 0.00 · 0.01 | 0.92 (33 · 388) | 448 · 142 |
| Heartwood Seed | 416 | 451 | 231 | 59.8% | +9.8 | 0.00 · 0.01 | 1.14 (154 · 361) | 200 · 31 |
| Heirloom Blade | 396 | 451 | 624 | 45.6% | -4.5 | 0.00 · 0.02 | 0.59 (37 · 230) | 377 · 247 |
| Hoarfrost Wand | 400 | 400 | 407 | 61.2% | +11.2 | 0.00 · 0.00 | 0.74 (259 · 39) | 240 · 167 |
| Merchant's Ledger | 374 | 407 | 408 | 49.3% | -0.7 | 0.00 · 0.06 | 1.08 (35 · 403) | 346 · 62 |
| Runed Blade | 388 | 418 | 630 | 58.9% | +8.9 | 0.00 · 0.02 | 0.68 (220 · 65) | 406 · 224 |
| Scroll of Recall | 386 | 386 | 303 | 42.7% | -7.3 | 0.00 · 0.04 | 1.17 (124 · 328) | 260 · 43 |
| Smoke Pellet | 326 | 365 | 829 | 45.7% | -4.3 | 0.00 · 0.01 | 0.60 (21 · 199) | 652 · 177 |
| Tidebrew Tonic | 370 | 410 | 765 | 43.5% | -6.5 | 0.00 · 0.01 | 0.87 (25 · 331) | 615 · 150 |
| Tower Shield | 410 | 445 | 600 | 50.0% | +0.0 | 0.00 · 0.01 | 0.62 (136 · 138) | 387 · 213 |
| Venomglass Dagger | 392 | 427 | 638 | 50.0% | +0.0 | 0.00 · 0.02 | 0.51 (118 · 98) | 389 · 249 |
| Viper's Kiss | 394 | 432 | 987 | 44.4% | -5.6 | 0.00 · 0.02 | 0.37 (22 · 137) | 688 · 299 |
| Warhorn of the Vanguard | 372 | 410 | 878 | 51.2% | +1.2 | 0.00 · 0.03 | 0.44 (114 · 68) | 585 · 293 |
| Whetstone | 374 | 414 | 947 | 45.3% | -4.7 | 0.00 · 0.02 | 0.30 (21 · 103) | 628 · 319 |
| Wraithbone Charm | 370 | 401 | 700 | 52.1% | +2.2 | 0.00 · 0.00 | 0.49 (107 · 91) | 436 · 264 |

### Locations

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Emberfall Ruins | 402 | 452 | 226 | 57.4% | +7.4 | 0.00 · 0.04 | 0.87 (189 · 202) |
| Gallows Hill | 364 | 408 | 256 | 57.0% | +7.0 | 0.00 · 0.00 | 0.75 (116 · 192) |
| Ironroot Pass | 390 | 436 | 246 | 61.1% | +11.1 | 0.00 · 0.02 | 0.76 (122 · 209) |
| Mistveil Marshes | 378 | 411 | 140 | 58.7% | +8.7 | 0.00 · 0.01 | 1.09 (265 · 183) |
| Stormbreak Crags | 378 | 378 | 174 | 58.7% | +8.7 | 0.00 · 0.02 | 0.87 (211 · 116) |
| The Barrow Mounds | 360 | 360 | 225 | 51.0% | +1.0 | 0.00 · 0.01 | 0.66 (93 · 146) |
| The Drovers' Road | 400 | 442 | 196 | 60.9% | +10.9 | 0.00 · 0.04 | 0.94 (266 · 151) |
| The Glass Dunes | 368 | 401 | 195 | 58.1% | +8.1 | 0.00 · 0.01 | 0.91 (182 · 184) |
| The Hollow Hills | 396 | 394 | 166 | 62.7% | +12.6 | 0.00 · 0.00 | 0.98 (240 · 145) |
| The Rimefields | 370 | 400 | 212 | 60.5% | +10.6 | 0.00 · 0.00 | 0.83 (107 · 224) |
| The Riven Spire | 426 | 475 | 278 | 56.3% | +6.4 | 0.00 · 0.03 | 0.73 (107 · 242) |
| The Silver Market | 344 | 387 | 173 | 60.9% | +10.8 | 0.00 · 0.02 | 0.92 (222 · 135) |
| The Stormspire | 370 | 415 | 272 | 58.0% | +8.0 | 0.00 · 0.04 | 0.67 (90 · 188) |
| The Sunlit Shrine | 376 | 424 | 193 | 54.8% | +4.8 | 0.00 · 0.03 | 0.95 (194 · 208) |
| The Thundering Plains | 408 | 435 | 133 | 61.9% | +11.9 | 0.00 · 0.02 | 1.10 (304 · 174) |
| The Watchtower | 392 | 435 | 282 | 57.7% | +7.7 | 0.00 · 0.05 | 0.63 (90 · 184) |

### Monsters

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) | Life, Rounds |
|---|---|---|---|---|---|---|---|---|
| Barrow Wisp | 392 | 429 | 279 | 39.4% | -10.6 | 2.91 · 0.96 | 0.73 (60 · 252) | 1.36 (70) |
| Bastion Golemling | 386 | 446 | 154 | 47.2% | -2.8 | 1.52 · 0.52 | 1.12 (77 · 424) | 1.47 (32) |
| Boulderback Runt | 390 | 424 | 331 | 48.8% | -1.2 | 3.73 · 1.60 | 0.53 (66 · 157) | 1.69 (118) |
| Bramblehog Hoglet | 390 | 437 | 309 | 43.5% | -6.5 | 2.30 · 0.76 | 0.54 (43 · 194) | 1.32 (76) |
| Brassbound Windup | 390 | 419 | 290 | 52.9% | +2.9 | 4.69 · 0.82 | 0.53 (39 · 184) | 0.75 (66) |
| Cairn Risen | 386 | 454 | 229 | 43.4% | -6.6 | 3.13 · 1.61 | 0.76 (83 · 264) | 2.23 (145) |
| Cairnlight Wisp | 404 | 402 | 302 | 51.9% | +1.9 | 1.83 · 0.76 | 0.57 (39 · 191) | 1.47 (50) |
| Cinderborn Spark | 342 | 382 | 296 | 54.0% | +4.0 | 2.88 · 0.64 | 0.55 (54 · 156) | 0.92 (62) |
| Cinderwasp Brood | 412 | 450 | 160 | 43.9% | -6.2 | 1.69 · 0.63 | 1.07 (64 · 416) | 1.28 (37) |
| Cogforged Sentry | 430 | 480 | 259 | 51.3% | +1.4 | 6.75 · 1.22 | 0.96 (94 · 365) | 1.48 (125) |
| Fathomless Spawn | 368 | 418 | 272 | 55.5% | +5.5 | 5.66 · 1.16 | 0.52 (71 · 147) | 2.19 (158) |
| Frosthewn Youngling | 390 | 431 | 283 | 47.3% | -2.7 | 3.88 · 1.23 | 0.71 (96 · 211) | 2.01 (124) |
| Gloamsprite Wisp | 332 | 331 | 177 | 47.7% | -2.3 | 2.81 · 1.04 | 0.82 (46 · 225) | 1.88 (46) |
| Gloamtide Lurker | 400 | 400 | 328 | 49.8% | -0.2 | 3.00 · 0.91 | 0.49 (61 · 135) | 1.48 (93) |
| Gloomfang Whelp | 456 | 522 | 394 | 53.1% | +3.1 | 3.69 · 1.45 | 0.39 (35 · 167) | 1.13 (67) |
| Hushwing Owlet | 410 | 410 | 277 | 48.3% | -1.7 | 2.93 · 0.98 | 0.67 (50 · 225) | 1.71 (67) |
| Ironclaw Cub | 396 | 431 | 308 | 51.6% | +1.6 | 3.15 · 0.84 | 0.65 (59 · 221) | 1.29 (100) |
| Mirefang Spiderling | 420 | 458 | 339 | 51.0% | +1.0 | 2.55 · 0.99 | 0.48 (49 · 171) | 0.95 (59) |
| Mossback Sapling | 392 | 423 | 236 | 41.6% | -8.4 | 2.44 · 1.09 | 0.78 (95 · 236) | 0.84 (92) |
| Ravener Spawn | 368 | 412 | 286 | 49.0% | -1.0 | 4.16 · 0.79 | 0.72 (59 · 236) | 1.27 (102) |
| Rime Sprite | 366 | 366 | 174 | 49.4% | -0.6 | 2.98 · 0.98 | 0.80 (71 · 221) | 1.65 (87) |
| Rimebound Thrall | 408 | 407 | 268 | 50.0% | -0.0 | 4.55 · 1.28 | 0.59 (70 · 170) | 2.61 (227) |
| Skyreach Wyvernling | 390 | 438 | 350 | 48.9% | -1.1 | 3.51 · 1.18 | 0.50 (59 · 158) | 1.03 (76) |
| Stonehide Hatchling | 390 | 438 | 283 | 47.3% | -2.6 | 3.91 · 1.49 | 0.58 (84 · 172) | 2.72 (195) |
| Stormcrest Hatchling | 410 | 455 | 374 | 45.7% | -4.3 | 3.93 · 1.00 | 0.56 (75 · 180) | 1.07 (81) |
| Strangleroot Sapling | 384 | 424 | 247 | 47.0% | -3.0 | 2.71 · 0.69 | 0.82 (74 · 272) | 1.59 (108) |
| The Ashen Wyrm | 326 | 326 | 170 | 43.8% | -6.2 | 5.59 · 1.12 | 0.93 (253 · 50) | 0.60 (92) |
| The Deepmaw | 386 | 385 | 170 | 47.0% | -3.0 | 4.42 · 0.67 | 0.88 (273 · 65) | 1.24 (125) |
| The Mere-Queen | 402 | 402 | 183 | 43.4% | -6.6 | 4.87 · 0.68 | 0.93 (327 · 48) | 0.72 (87) |
| Thunderhead Gust | 396 | 414 | 206 | 44.3% | -5.7 | 2.47 · 0.55 | 0.90 (50 · 323) | 1.21 (50) |
| Tor Giant Youngling | 386 | 420 | 266 | 44.9% | -5.0 | 3.06 · 0.66 | 0.80 (67 · 271) | 1.31 (70) |
| Vastwing Calf | 362 | 393 | 257 | 45.8% | -4.2 | 2.99 · 0.84 | 0.71 (59 · 219) | 1.52 (72) |

## Keywords and triggers

Over all the cards that carry each (in any form, at any Level, or on a "Prime:" line).

| Keyword or trigger | Cards | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw | Life, Rounds |
|---|---|---|---|---|---|---|---|
| On dawn | 5 | 901 | 54.4% | +4.4 | 1.66 · 0.42 | 0.92 | 1.08 |
| overrun | 6 | 1724 | 52.8% | +2.8 | 4.53 · 1.10 | 0.56 | 1.18 |
| On triumph | 9 | 2628 | 52.2% | +2.2 | 3.38 · 1.11 | 0.53 | 1.17 |
| siege | 6 | 2019 | 50.9% | +0.9 | 4.01 · 0.81 | 0.55 | 1.15 |
| inspire | 7 | 2003 | 50.9% | +0.9 | 1.96 · 0.53 | 0.65 | 0.88 |
| tinker | 5 | 1251 | 50.6% | +0.6 | 4.44 · 1.01 | 0.80 | 0.87 |
| veiled | 8 | 2004 | 49.8% | -0.2 | 2.87 · 0.86 | 0.64 | 1.47 |
| drain | 5 | 1505 | 49.6% | -0.4 | 3.07 · 1.07 | 0.57 | 1.31 |
| ambush | 12 | 3653 | 49.5% | -0.5 | 2.82 · 1.23 | 0.53 | 0.98 |
| On attack | 9 | 2637 | 49.2% | -0.8 | 1.90 · 0.76 | 0.63 | 1.24 |
| On action | 1 | 214 | 49.1% | -1.0 | 1.85 · 0.57 | 0.79 | 1.17 |
| armour | 10 | 3092 | 49.0% | -1.0 | 2.69 · 0.89 | 0.68 | 1.32 |
| regrow | 7 | 1812 | 48.2% | -1.8 | 2.51 · 0.65 | 0.76 | 1.14 |
| frenzy | 5 | 1404 | 48.0% | -2.0 | 2.43 · 0.82 | 0.61 | 1.03 |
| ward | 22 | 5126 | 47.8% | -2.2 | 1.62 · 0.73 | 0.81 | 1.04 |
| On rally | 3 | 552 | 47.7% | -2.3 | 1.38 · 0.37 | 0.87 | 0.85 |
| soaring | 8 | 1995 | 47.7% | -2.3 | 3.07 · 0.90 | 0.74 | 1.18 |
| shield | 16 | 3345 | 47.3% | -2.7 | 2.56 · 0.63 | 0.84 | 1.01 |
| On summon | 49 | 11661 | 47.1% | -2.9 | 2.52 · 0.87 | 0.75 | 1.06 |
| undying | 2 | 497 | 47.1% | -2.9 | 3.90 · 1.43 | 0.68 | 2.36 |
| cleave | 5 | 1347 | 47.0% | -3.0 | 3.44 · 1.06 | 0.78 | 1.21 |
| chill | 4 | 972 | 47.0% | -3.0 | 2.74 · 0.94 | 0.65 | 1.23 |
| shroud | 4 | 830 | 46.8% | -3.2 | 3.34 · 0.83 | 0.76 | 0.95 |
| riposte | 5 | 1363 | 46.0% | -4.0 | 2.43 · 0.79 | 0.67 | 1.42 |
| On retain | 2 | 400 | 45.9% | -4.1 | 1.66 · 0.83 | 0.91 | 1.02 |
| venom | 3 | 609 | 45.7% | -4.3 | 2.02 · 0.77 | 0.84 | 1.02 |
| nimble | 2 | 358 | 44.0% | -6.0 | 1.39 · 0.51 | 0.90 | 1.12 |
| On wounded | 4 | 897 | 43.3% | -6.7 | 2.13 · 0.78 | 0.82 | 1.32 |
| On defeat | 2 | 455 | 43.0% | -7.0 | 2.44 · 0.65 | 0.86 | 1.17 |
| On conquest | 3 | 615 | 41.6% | -8.5 | 1.91 · 0.50 | 0.88 | 0.88 |
| patient | 4 | 626 | 41.2% | -8.8 | 1.50 · 0.64 | 0.98 | 0.94 |
| On dusk | 3 | 421 | 38.9% | -11.0 | 1.14 · 0.38 | 0.95 | 1.00 |

