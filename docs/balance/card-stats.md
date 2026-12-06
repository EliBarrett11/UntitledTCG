# Card statistics (stage BP1b)

> **Read these with care.** They come from the AI playing itself with random decks. The AI's own choices skew them: what it likes to play, what it holds back, how it aims. **They point to where to look; they aren't verdicts.** A figure resting on fewer than 100 plays is marked *low* (low confidence).

Written by `tools/card-stats.mjs`: 1000 AI-versus-AI matches (seeds 1–1000), random legal decks from the whole pool, each pair of decks played twice with the seats swapped. 8.0 Rounds on average. Seat 1 won 480, seat 2 won 520.

**Columns.** *Win rate*: how often the side that played the card won (once per match and side). *Edge*: that, minus the same side's seat win rate over all matches. *Renown/play*: Renown from the card's own attacks and effects (Warlord damage, Favours, a Prime summon), and from defeats of enemies (an attack's go to the attacker, an effect's to the card played). *Stuck*: each time it was in hand at a Dusk, per draw; *unplayable* means no legal action used it that Round, *held* means it was playable but the AI didn't play it. *Life*: Rounds on the field, for those defeated (the number in brackets were still there at the end). Characters and Monsters are named by their first form; their figures cover every form of the series. A Campaign Creature counts for its Campaign.

## Campaign Quests

| Campaign | In a Quest Log | Completed | Completion | Won after completing |
|---|---|---|---|---|
| The Drowned Fleet | 484 | 304 | 62.8% | 71.1% |
| The Bounty Board | 490 | 295 | 60.2% | 74.2% |
| The Barrow Vigil | 526 | 310 | 58.9% | 54.2% |
| The Smuggler's Run | 474 | 278 | 58.6% | 55.8% |
| The Grove Accord | 526 | 266 | 50.6% | 87.2% |
| The Siege of Greywater | 506 | 249 | 49.2% | 81.9% |
| The Ember Crown | 522 | 183 | 35.1% | 76.5% |
| Lady Corwen's Commission | 538 | 133 | 24.7% | 94.0% |
| The Realms United | 504 | 122 | 24.2% | 59.0% |

## Highest and lowest win rates when played, by type (100 plays or more)

### Actions

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Second Wind | 305 | 57.0% | 50.0% | +6.9 |
| Sanctuary | 336 | 56.0% | 50.0% | +6.0 |
| Shield Wall | 485 | 52.7% | 50.1% | +2.7 |
| Smoke and Mirrors | 494 | 48.5% | 49.9% | -1.4 |
| Firebolt | 526 | 48.2% | 50.0% | -1.8 |
| Frost Lance | 736 | 48.1% | 50.0% | -1.8 |
| Parry | 741 | 47.8% | 50.0% | -2.2 |
| Blood Pact | 510 | 47.5% | 50.1% | -2.6 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Volley | 352 | 42.0% | 50.0% | -8.0 |
| Glass Veil | 505 | 42.7% | 50.0% | -7.3 |
| Night Raid | 186 | 43.7% | 50.0% | -6.3 |
| Wild Growth | 135 | 44.0% | 50.0% | -6.0 |
| Chain Lightning | 388 | 44.2% | 50.0% | -5.8 |
| Hunter's Snare | 644 | 44.9% | 50.0% | -5.1 |
| Foresight | 321 | 45.9% | 50.0% | -4.1 |
| Siege Ladders | 799 | 46.0% | 50.0% | -4.1 |

### Campaigns

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| The Grove Accord | 319 | 69.5% | 50.1% | +19.4 |
| The Drowned Fleet | 425 | 63.2% | 50.0% | +13.2 |
| The Bounty Board | 607 | 58.6% | 50.0% | +8.7 |
| The Smuggler's Run | 270 | 52.9% | 50.0% | +2.9 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| The Barrow Vigil | 565 | 42.7% | 50.0% | -7.3 |
| Lady Corwen's Commission | 364 | 49.8% | 50.0% | -0.2 |
| The Siege of Greywater | 627 | 50.5% | 50.0% | +0.5 |
| The Realms United | 459 | 52.0% | 50.0% | +2.0 |

### Characters

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Ruk, the Dustrunner Scout | 315 | 55.0% | 50.0% | +5.0 |
| Hilde, the Stonewatch Warden | 142 | 53.3% | 49.8% | +3.6 |
| Faelan, the Thornheart Seedkeeper | 318 | 52.6% | 50.0% | +2.6 |
| Grizzik, the Cinderfuse Tinkerer | 308 | 51.8% | 49.9% | +2.0 |
| Corvin, the Ashen Spire Apprentice | 381 | 51.3% | 50.0% | +1.3 |
| Quill, the Starglass Student | 264 | 50.0% | 50.1% | -0.1 |
| Fennick, the Hollowfoot Cutpurse | 339 | 49.7% | 50.0% | -0.3 |
| Caddoc, the Gallant Squire | 412 | 49.5% | 50.1% | -0.6 |
| Gorza, the Ironhorn Scrapper | 259 | 49.4% | 50.2% | -0.8 |
| Tilda, the Cinderwick Prodigy | 477 | 49.1% | 49.9% | -0.8 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Vix, the Ashbound Firestarter | 322 | 37.6% | 49.9% | -12.3 |
| Brenna, the Deepforge Acolyte | 223 | 37.9% | 50.1% | -12.2 |
| Tamsin, the Hearthmoor Novice | 187 | 38.2% | 50.2% | -12.0 |
| Posy, the Tealeaf Reader | 201 | 39.9% | 50.1% | -10.2 |
| Ilyra, the Thornwood Scout | 314 | 39.8% | 49.9% | -10.1 |
| Oriel, the Reedsong Piper | 200 | 40.2% | 50.0% | -9.8 |
| Snikkit, the Gutterknife Sneak | 363 | 41.9% | 49.9% | -8.0 |
| Maelis, the Wavecutter Spearfisher | 391 | 42.0% | 50.0% | -8.0 |
| Nessa, the Deepdelver Tunneller | 222 | 43.3% | 50.0% | -6.7 |
| Grusha, the Redmaw Bonecaster | 148 | 43.4% | 49.8% | -6.4 |

### Events

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Market Day | 176 | 54.8% | 49.8% | +5.0 |
| Stampede | 518 | 53.0% | 50.0% | +2.9 |
| Desperate Gambit | 558 | 50.5% | 50.1% | +0.4 |
| Knives in the Dark | 383 | 49.7% | 49.9% | -0.2 |
| War Drums | 510 | 49.5% | 50.0% | -0.6 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Call to Arms | 325 | 44.7% | 49.9% | -5.2 |
| Eruption | 430 | 45.9% | 50.0% | -4.1 |
| Rumour of Treasure | 366 | 47.2% | 50.1% | -2.8 |
| Harvest Festival | 249 | 47.3% | 49.9% | -2.6 |
| Spring Tide | 355 | 48.2% | 50.0% | -1.8 |

### Items

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Runed Blade | 890 | 57.2% | 50.0% | +7.2 |
| Hoarfrost Wand | 594 | 57.2% | 50.1% | +7.1 |
| Banner of the Crownlands | 648 | 56.6% | 50.0% | +6.6 |
| Cinderfeather Amulet | 757 | 54.5% | 50.1% | +4.5 |
| Warhorn of the Vanguard | 1539 | 52.1% | 50.0% | +2.2 |
| Tower Shield | 927 | 51.3% | 50.0% | +1.3 |
| Draught of Vigour | 1292 | 49.8% | 50.0% | -0.2 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Scroll of Recall | 594 | 39.6% | 50.0% | -10.3 |
| Tidebrew Tonic | 1320 | 44.5% | 49.9% | -5.5 |
| Whetstone | 1652 | 45.2% | 50.0% | -4.7 |
| Flask of Wildfire | 1372 | 45.9% | 50.0% | -4.1 |
| Healer's Salve | 1006 | 47.4% | 50.1% | -2.6 |
| Venomglass Dagger | 1139 | 47.5% | 50.1% | -2.6 |
| Wraithbone Charm | 1226 | 49.0% | 50.0% | -1.0 |

### Locations

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Mistveil Marshes | 200 | 64.5% | 49.9% | +14.6 |
| The Thundering Plains | 215 | 60.8% | 50.0% | +10.8 |
| Stormbreak Crags | 303 | 60.2% | 49.9% | +10.3 |
| The Hollow Hills | 323 | 59.2% | 50.0% | +9.2 |
| Emberfall Ruins | 300 | 59.1% | 50.1% | +9.0 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Ironroot Pass | 419 | 54.4% | 50.0% | +4.3 |
| Gallows Hill | 383 | 57.9% | 50.0% | +7.9 |
| The Rimefields | 323 | 58.0% | 50.0% | +8.0 |
| The Glass Dunes | 380 | 58.1% | 50.1% | +8.0 |
| The Sunlit Shrine | 328 | 58.9% | 50.0% | +8.8 |

### Monsters

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Cogforged Sentry | 267 | 57.8% | 50.0% | +7.8 |
| Cairn Risen | 261 | 56.3% | 50.0% | +6.3 |
| Gloomfang Whelp | 465 | 54.2% | 50.0% | +4.2 |
| Mirefang Spiderling | 429 | 52.8% | 50.0% | +2.7 |
| Frosthewn Youngling | 392 | 52.1% | 50.1% | +2.0 |
| Brassbound Windup | 409 | 51.3% | 49.9% | +1.4 |
| Fathomless Spawn | 434 | 50.4% | 50.1% | +0.3 |
| Stonehide Hatchling | 342 | 49.5% | 50.0% | -0.4 |
| The Ashen Wyrm | 290 | 49.3% | 50.1% | -0.8 |
| The Deepmaw | 249 | 48.8% | 49.9% | -1.1 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Barrow Wisp | 331 | 42.4% | 50.1% | -7.7 |
| Mossback Sapling | 336 | 43.7% | 50.1% | -6.4 |
| Cinderborn Spark | 461 | 44.6% | 50.0% | -5.4 |
| Bramblehog Hoglet | 441 | 45.2% | 50.0% | -4.8 |
| Cairnlight Wisp | 420 | 46.3% | 49.9% | -3.6 |
| Rime Sprite | 250 | 46.6% | 50.1% | -3.5 |
| Skyreach Wyvernling | 466 | 46.6% | 50.0% | -3.3 |
| Ironclaw Cub | 374 | 46.9% | 49.9% | -3.0 |
| The Mere-Queen | 283 | 47.5% | 50.0% | -2.6 |
| Gloamtide Lurker | 543 | 47.4% | 50.0% | -2.6 |

## Every card

### Actions

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Blood Pact | 562 | 643 | 510 | 47.5% | -2.6 | 0.00 · 0.24 | 0.74 (128 · 350) |
| Chain Lightning | 570 | 636 | 388 | 44.2% | -5.8 | 0.00 · 1.43 | 0.88 (169 · 391) |
| Firebolt | 558 | 671 | 526 | 48.2% | -1.8 | 0.00 · 1.30 | 0.74 (154 · 342) |
| Foresight | 582 | 682 | 321 | 45.9% | -4.1 | 0.00 · 0.01 | 1.02 (142 · 551) |
| Frost Lance | 606 | 705 | 736 | 48.1% | -1.8 | 0.00 · 0.94 | 0.54 (155 · 224) |
| Glass Veil | 566 | 673 | 505 | 42.7% | -7.3 | 0.00 · 0.03 | 0.75 (200 · 308) |
| Hunter's Snare | 638 | 739 | 644 | 44.9% | -5.1 | 0.00 · 0.80 | 0.68 (157 · 342) |
| Mending Prayer | 614 | 724 | 255 | 46.7% | -3.2 | 0.00 · 0.54 | 1.10 (133 · 663) |
| Night Raid | 598 | 677 | 186 | 43.7% | -6.3 | 0.00 · 0.02 | 1.06 (48 · 672) |
| Parry | 614 | 712 | 741 | 47.8% | -2.2 | 0.00 · 0.16 | 0.46 (109 · 217) |
| Sanctuary | 560 | 641 | 336 | 56.0% | +6.0 | 0.00 · 0.13 | 0.93 (174 · 421) |
| Second Wind | 596 | 701 | 305 | 57.0% | +6.9 | 0.00 · 0.08 | 0.87 (167 · 443) |
| Shield Wall | 548 | 634 | 485 | 52.7% | +2.7 | 0.00 · 0.27 | 0.69 (155 · 280) |
| Siege Ladders | 618 | 725 | 799 | 46.0% | -4.1 | 0.00 · 0.31 | 0.40 (117 · 170) |
| Smoke and Mirrors | 568 | 682 | 494 | 48.5% | -1.4 | 0.00 · 0.26 | 0.68 (140 · 327) |
| Volley | 648 | 731 | 352 | 42.0% | -8.0 | 0.00 · 1.62 | 0.98 (158 · 560) |
| Wild Growth | 596 | 702 | 135 | 44.0% | -6.0 | 0.00 · 0.11 | 1.25 (199 · 676) |

### Campaigns

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Lady Corwen's Commission | 538 | 663 | 364 | 49.8% | -0.2 | 0.83 · 0.09 | 0.69 (105 · 351) |
| The Barrow Vigil | 526 | 823 | 565 | 42.7% | -7.3 | 1.07 · 0.17 | 0.41 (118 · 220) |
| The Bounty Board | 490 | 777 | 607 | 58.6% | +8.7 | 2.78 · 1.12 | 0.33 (49 · 209) |
| The Drowned Fleet | 484 | 698 | 425 | 63.2% | +13.2 | 7.22 · 0.92 | 0.41 (102 · 184) |
| The Ember Crown | 522 | 703 | 632 | 52.6% | +2.5 | 1.63 · 1.49 | 0.44 (142 · 167) |
| The Grove Accord | 526 | 763 | 319 | 69.5% | +19.4 | 2.30 · 0.24 | 0.74 (160 · 405) |
| The Realms United | 504 | 626 | 459 | 52.0% | +2.0 | 0.47 · 0.05 | 0.55 (11 · 332) |
| The Siege of Greywater | 506 | 745 | 627 | 50.5% | +0.5 | 2.55 · 0.13 | 0.33 (18 · 229) |
| The Smuggler's Run | 474 | 745 | 270 | 52.9% | +2.9 | 3.20 · 0.48 | 0.74 (14 · 535) |

### Characters

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) | Life, Rounds |
|---|---|---|---|---|---|---|---|---|
| Aveline, the Dawnlight Novice *(low)* | 532 | 602 | 85 | 45.1% | -4.6 | 1.39 · 0.24 | 1.08 (56 · 593) | 0.96 (10) |
| Brakka, the Rimeguard Shieldbearer | 600 | 683 | 255 | 44.5% | -5.6 | 1.06 · 0.22 | 1.01 (93 · 597) | 0.66 (43) |
| Bramwell, the Hedgewarden Slinger | 546 | 632 | 337 | 46.8% | -3.2 | 1.29 · 1.46 | 0.69 (21 · 417) | 0.81 (37) |
| Brenna, the Deepforge Acolyte | 620 | 737 | 223 | 37.9% | -12.2 | 1.19 · 0.22 | 1.16 (39 · 818) | 0.82 (43) |
| Caddoc, the Gallant Squire | 610 | 705 | 412 | 49.5% | -0.6 | 3.53 · 0.63 | 0.87 (90 · 520) | 0.80 (90) |
| Corvin, the Ashen Spire Apprentice | 594 | 692 | 381 | 51.3% | +1.3 | 1.36 · 1.98 | 0.70 (84 · 400) | 0.88 (103) |
| Durgan, the Hammerchant Drummer | 618 | 726 | 334 | 43.8% | -6.0 | 0.60 · 0.15 | 0.94 (48 · 635) | 0.39 (41) |
| Elowen, the Duskmere Novice | 586 | 710 | 136 | 47.3% | -2.7 | 0.77 · 0.24 | 1.25 (50 · 839) | 0.76 (37) |
| Faelan, the Thornheart Seedkeeper | 590 | 679 | 318 | 52.6% | +2.6 | 3.06 · 0.67 | 1.07 (66 · 658) | 0.91 (153) |
| Fennick, the Hollowfoot Cutpurse | 598 | 687 | 339 | 49.7% | -0.3 | 2.32 · 0.91 | 0.64 (26 · 416) | 0.81 (45) |
| Garrick, the Oathsworn Recruit | 620 | 694 | 176 | 46.4% | -3.7 | 1.78 · 0.64 | 1.16 (56 · 747) | 1.14 (41) |
| Gorran, the Ironhide Brawler | 590 | 682 | 266 | 47.4% | -2.6 | 2.83 · 0.80 | 0.85 (215 · 362) | 1.19 (131) |
| Gorza, the Ironhorn Scrapper | 612 | 696 | 259 | 49.4% | -0.8 | 4.29 · 0.42 | 1.04 (79 · 646) | 0.64 (69) |
| Grizzik, the Cinderfuse Tinkerer | 562 | 681 | 308 | 51.8% | +2.0 | 2.52 · 1.30 | 0.92 (45 · 579) | 0.54 (111) |
| Grusha, the Redmaw Bonecaster | 572 | 665 | 148 | 43.4% | -6.4 | 1.50 · 0.53 | 1.14 (47 · 714) | 1.04 (37) |
| Hester, the Cairnbound Initiate | 610 | 717 | 437 | 45.7% | -4.2 | 1.29 · 1.34 | 0.77 (46 · 507) | 0.67 (79) |
| Hilde, the Stonewatch Warden | 560 | 629 | 142 | 53.3% | +3.6 | 1.12 · 0.43 | 1.09 (75 · 613) | 0.77 (50) |
| Ilyra, the Thornwood Scout | 614 | 736 | 314 | 39.8% | -10.1 | 1.34 · 0.25 | 0.90 (29 · 631) | 0.78 (74) |
| Kestra, the Hoarfrost Apprentice | 576 | 662 | 467 | 46.9% | -3.0 | 1.79 · 0.87 | 0.61 (52 · 355) | 0.95 (127) |
| Maelis, the Wavecutter Spearfisher | 600 | 691 | 391 | 42.0% | -8.0 | 1.68 · 0.77 | 0.58 (15 · 387) | 1.03 (49) |
| Maren, the Lanternhall Busker | 662 | 771 | 403 | 46.2% | -3.8 | 1.25 · 0.40 | 0.76 (42 · 546) | 1.08 (99) |
| Mott, the Lichlamp Gravedigger | 580 | 679 | 264 | 44.4% | -5.6 | 1.73 · 0.22 | 1.16 (61 · 725) | 0.77 (99) |
| Neris, the Saltwhisper Novice | 550 | 662 | 292 | 47.6% | -2.4 | 1.61 · 0.23 | 0.98 (33 · 614) | 0.63 (69) |
| Nessa, the Deepdelver Tunneller | 582 | 676 | 222 | 43.3% | -6.7 | 2.84 · 0.82 | 1.11 (73 · 677) | 0.90 (55) |
| Oriel, the Reedsong Piper | 632 | 729 | 200 | 40.2% | -9.8 | 0.74 · 0.28 | 1.14 (54 · 779) | 0.75 (35) |
| Pell, the Cogwright Apprentice | 530 | 628 | 288 | 45.1% | -4.9 | 2.61 · 0.68 | 0.75 (20 · 453) | 0.94 (76) |
| Posy, the Tealeaf Reader | 644 | 756 | 201 | 39.9% | -10.2 | 0.83 · 0.27 | 0.97 (29 · 705) | 0.78 (24) |
| Quill, the Starglass Student | 582 | 663 | 264 | 50.0% | -0.1 | 0.94 · 1.69 | 0.97 (58 · 584) | 0.72 (51) |
| Ruk, the Dustrunner Scout | 544 | 648 | 315 | 55.0% | +5.0 | 4.62 · 1.32 | 0.73 (27 · 448) | 0.60 (65) |
| Snikkit, the Gutterknife Sneak | 632 | 735 | 363 | 41.9% | -8.0 | 0.99 · 0.43 | 0.72 (39 · 492) | 0.98 (52) |
| Tamsin, the Hearthmoor Novice | 624 | 707 | 187 | 38.2% | -12.0 | 0.70 · 0.28 | 1.12 (54 · 739) | 0.85 (32) |
| Tilda, the Cinderwick Prodigy | 574 | 650 | 477 | 49.1% | -0.8 | 2.75 · 1.58 | 0.45 (24 · 266) | 0.78 (52) |
| Tobin, the Hearthbell Acolyte | 600 | 705 | 232 | 45.1% | -4.8 | 0.75 · 0.31 | 1.01 (43 · 668) | 0.98 (24) |
| Vaelith, the Thornpact Oathtaker | 616 | 705 | 478 | 46.6% | -3.3 | 3.14 · 0.89 | 0.73 (98 · 415) | 0.73 (156) |
| Vessa, the Nightglass Cutthroat | 578 | 670 | 268 | 45.9% | -4.2 | 1.20 · 0.69 | 0.85 (27 · 544) | 0.85 (39) |
| Vix, the Ashbound Firestarter | 578 | 660 | 322 | 37.6% | -12.3 | 1.36 · 0.32 | 0.75 (29 · 469) | 0.82 (75) |

### Events

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Call to Arms | 594 | 665 | 325 | 44.7% | -5.2 | 2.25 · 0.02 | 0.60 (0 · 397) |
| Desperate Gambit | 604 | 693 | 558 | 50.5% | +0.4 | 3.03 · 0.01 | 0.20 (0 · 140) |
| Eruption | 564 | 662 | 430 | 45.9% | -4.1 | 0.72 · 1.62 | 0.41 (3 · 269) |
| Harvest Festival | 620 | 719 | 249 | 47.3% | -2.6 | 1.84 · 0.00 | 0.76 (0 · 547) |
| Knives in the Dark | 576 | 675 | 383 | 49.7% | -0.2 | 1.65 · 1.19 | 0.52 (17 · 337) |
| Market Day | 584 | 680 | 176 | 54.8% | +5.0 | 2.02 · 0.00 | 0.87 (0 · 592) |
| Rumour of Treasure | 600 | 681 | 366 | 47.2% | -2.8 | 2.88 · 0.02 | 0.53 (0 · 360) |
| Spring Tide | 528 | 621 | 355 | 48.2% | -1.8 | 0.63 · 0.00 | 0.50 (240 · 72) |
| Stampede | 596 | 666 | 518 | 53.0% | +2.9 | 0.83 · 0.02 | 0.22 (0 · 145) |
| The Long Winter | 588 | 670 | 532 | 48.3% | -1.8 | 0.64 · 0.13 | 0.18 (6 · 115) |
| War Drums | 590 | 660 | 510 | 49.5% | -0.6 | 0.92 · 0.00 | 0.21 (0 · 136) |

### Items

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) | Bought (Market · hand) |
|---|---|---|---|---|---|---|---|---|
| Banner of the Crownlands | 570 | 661 | 648 | 56.6% | +6.6 | 0.00 · 0.02 | 0.92 (352 · 254) | 461 · 187 |
| Cinderfeather Amulet | 568 | 667 | 757 | 54.5% | +4.5 | 0.00 · 0.00 | 0.73 (185 · 299) | 486 · 271 |
| Draught of Vigour | 592 | 664 | 1292 | 49.8% | -0.2 | 0.00 · 0.01 | 0.86 (38 · 535) | 1106 · 186 |
| Flask of Wildfire | 560 | 670 | 1372 | 45.9% | -4.1 | 0.00 · 1.37 | 0.69 (162 · 297) | 1069 · 303 |
| Healer's Salve | 570 | 650 | 1006 | 47.4% | -2.6 | 0.00 · 0.00 | 0.88 (45 · 527) | 823 · 183 |
| Hoarfrost Wand | 558 | 661 | 594 | 57.2% | +7.1 | 0.00 · 0.02 | 0.82 (462 · 81) | 398 · 196 |
| Runed Blade | 626 | 719 | 890 | 57.2% | +7.2 | 0.00 · 0.00 | 0.66 (343 · 129) | 566 · 324 |
| Scroll of Recall | 604 | 703 | 594 | 39.6% | -10.3 | 0.00 · 0.01 | 1.09 (196 · 568) | 528 · 66 |
| Tidebrew Tonic | 640 | 741 | 1320 | 44.5% | -5.5 | 0.00 · 0.01 | 0.87 (47 · 596) | 1104 · 216 |
| Tower Shield | 548 | 642 | 927 | 51.3% | +1.3 | 0.00 · 0.01 | 0.76 (206 · 283) | 672 · 255 |
| Venomglass Dagger | 600 | 702 | 1139 | 47.5% | -2.6 | 0.00 · 0.01 | 0.58 (177 · 231) | 778 · 361 |
| Warhorn of the Vanguard | 528 | 603 | 1539 | 52.1% | +2.2 | 0.00 · 0.01 | 0.39 (108 · 129) | 1109 · 430 |
| Whetstone | 586 | 646 | 1652 | 45.2% | -4.7 | 0.00 · 0.02 | 0.32 (37 · 170) | 1219 · 433 |
| Wraithbone Charm | 528 | 639 | 1226 | 49.0% | -1.0 | 0.00 · 0.01 | 0.51 (179 · 146) | 837 · 389 |

### Locations

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Emberfall Ruins | 616 | 698 | 300 | 59.1% | +9.0 | 0.00 · 0.02 | 0.90 (300 · 331) |
| Gallows Hill | 540 | 608 | 383 | 57.9% | +7.9 | 0.00 · 0.03 | 0.67 (151 · 254) |
| Ironroot Pass | 588 | 704 | 419 | 54.4% | +4.3 | 0.00 · 0.02 | 0.68 (182 · 298) |
| Mistveil Marshes | 570 | 673 | 200 | 64.5% | +14.6 | 0.00 · 0.00 | 1.04 (379 · 323) |
| Stormbreak Crags | 566 | 654 | 303 | 60.2% | +10.3 | 0.00 · 0.03 | 0.84 (348 · 203) |
| The Glass Dunes | 642 | 753 | 380 | 58.1% | +8.0 | 0.00 · 0.05 | 0.82 (322 · 295) |
| The Hollow Hills | 628 | 723 | 323 | 59.2% | +9.2 | 0.00 · 0.03 | 0.85 (356 · 257) |
| The Rimefields | 542 | 625 | 323 | 58.0% | +8.0 | 0.00 · 0.03 | 0.79 (165 · 330) |
| The Sunlit Shrine | 616 | 723 | 328 | 58.9% | +8.8 | 0.00 · 0.01 | 0.89 (319 · 324) |
| The Thundering Plains | 536 | 628 | 215 | 60.8% | +10.8 | 0.00 · 0.01 | 1.00 (358 · 268) |

### Monsters

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) | Life, Rounds |
|---|---|---|---|---|---|---|---|---|
| Barrow Wisp | 576 | 644 | 331 | 42.4% | -7.7 | 2.50 · 0.63 | 0.92 (112 · 478) | 1.17 (109) |
| Boulderback Runt | 584 | 693 | 466 | 47.5% | -2.5 | 3.70 · 1.58 | 0.68 (99 · 374) | 1.55 (179) |
| Bramblehog Hoglet | 624 | 710 | 441 | 45.2% | -4.8 | 1.75 · 0.75 | 0.58 (67 · 345) | 1.36 (84) |
| Brassbound Windup | 598 | 692 | 409 | 51.3% | +1.4 | 4.35 · 0.74 | 0.65 (67 · 384) | 0.87 (78) |
| Cairn Risen | 590 | 687 | 261 | 56.3% | +6.3 | 3.72 · 1.36 | 0.88 (135 · 469) | 1.95 (176) |
| Cairnlight Wisp | 610 | 705 | 420 | 46.3% | -3.6 | 1.86 · 0.64 | 0.74 (68 · 451) | 1.31 (76) |
| Cinderborn Spark | 574 | 660 | 461 | 44.6% | -5.4 | 2.77 · 0.65 | 0.66 (93 · 340) | 0.89 (77) |
| Cogforged Sentry | 556 | 630 | 267 | 57.8% | +7.8 | 6.31 · 1.13 | 1.03 (103 · 546) | 1.07 (137) |
| Fathomless Spawn | 580 | 680 | 434 | 50.4% | +0.3 | 4.21 · 1.09 | 0.57 (130 · 261) | 1.99 (230) |
| Frosthewn Youngling | 566 | 644 | 392 | 52.1% | +2.0 | 4.10 · 1.00 | 0.84 (141 · 397) | 1.49 (190) |
| Gloamtide Lurker | 630 | 758 | 543 | 47.4% | -2.6 | 2.81 · 0.73 | 0.63 (123 · 354) | 1.12 (162) |
| Gloomfang Whelp | 594 | 698 | 465 | 54.2% | +4.2 | 3.61 · 1.29 | 0.58 (71 · 336) | 1.03 (95) |
| Ironclaw Cub | 558 | 645 | 374 | 46.9% | -3.0 | 3.41 · 0.80 | 0.79 (104 · 407) | 1.29 (118) |
| Mirefang Spiderling | 566 | 654 | 429 | 52.8% | +2.7 | 2.73 · 0.83 | 0.54 (63 · 291) | 0.97 (59) |
| Mossback Sapling | 592 | 676 | 336 | 43.7% | -6.4 | 2.26 · 0.84 | 0.88 (151 · 447) | 0.86 (133) |
| Rime Sprite | 558 | 650 | 250 | 46.6% | -3.5 | 3.90 · 0.89 | 0.86 (129 · 432) | 1.59 (108) |
| Rimebound Thrall | 612 | 686 | 400 | 48.2% | -1.7 | 4.64 · 1.08 | 0.65 (118 · 331) | 2.35 (341) |
| Skyreach Wyvernling | 570 | 633 | 466 | 46.6% | -3.3 | 3.15 · 1.05 | 0.56 (98 · 255) | 0.88 (94) |
| Stonehide Hatchling | 558 | 640 | 342 | 49.5% | -0.4 | 4.13 · 1.27 | 0.68 (127 · 310) | 1.91 (256) |
| Stormcrest Hatchling | 610 | 713 | 548 | 47.8% | -2.2 | 3.55 · 1.02 | 0.62 (116 · 323) | 0.83 (120) |
| The Ashen Wyrm | 608 | 605 | 290 | 49.3% | -0.8 | 6.57 · 0.84 | 0.82 (417 · 81) | 0.64 (143) |
| The Deepmaw | 558 | 557 | 249 | 48.8% | -1.1 | 4.00 · 0.72 | 0.80 (349 · 95) | 1.18 (179) |
| The Mere-Queen | 592 | 592 | 283 | 47.5% | -2.6 | 4.34 · 0.39 | 0.83 (391 · 98) | 0.80 (130) |

## Keywords and triggers

Over all the cards that carry each (in any form, at any Level, or on a "Prime:" line).

| Keyword or trigger | Cards | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw | Life, Rounds |
|---|---|---|---|---|---|---|---|
| On dawn | 3 | 591 | 55.6% | +5.5 | 1.66 · 0.25 | 0.97 | 0.89 |
| cleave | 3 | 923 | 53.2% | +3.1 | 3.84 · 1.24 | 0.94 | 1.08 |
| venom | 1 | 429 | 52.8% | +2.7 | 2.73 · 0.83 | 0.54 | 0.97 |
| overrun | 5 | 2079 | 51.7% | +1.6 | 4.32 · 1.01 | 0.67 | 0.99 |
| undying | 2 | 661 | 51.5% | +1.5 | 4.28 · 1.19 | 0.77 | 2.10 |
| shield | 11 | 3122 | 51.5% | +1.4 | 2.65 · 0.56 | 0.92 | 0.82 |
| siege | 6 | 2737 | 51.2% | +1.2 | 3.98 · 0.78 | 0.65 | 0.98 |
| regrow | 5 | 1706 | 51.2% | +1.2 | 2.18 · 0.57 | 0.84 | 1.00 |
| tinker | 5 | 1531 | 51.1% | +1.1 | 3.99 · 0.85 | 0.88 | 0.81 |
| On triumph | 8 | 3333 | 50.4% | +0.4 | 3.23 · 0.96 | 0.58 | 1.01 |
| ambush | 12 | 4810 | 49.9% | -0.1 | 2.81 · 1.06 | 0.66 | 0.86 |
| On attack | 5 | 2217 | 49.7% | -0.2 | 2.07 · 0.73 | 0.62 | 1.10 |
| armour | 10 | 3624 | 49.7% | -0.3 | 2.80 · 0.76 | 0.77 | 1.10 |
| On retain | 1 | 339 | 49.7% | -0.3 | 2.32 · 0.91 | 0.64 | 0.81 |
| On conquest | 2 | 550 | 49.4% | -0.6 | 2.09 · 0.52 | 1.04 | 0.95 |
| inspire | 7 | 2486 | 49.0% | -1.0 | 1.85 · 0.45 | 0.80 | 0.75 |
| veiled | 5 | 1916 | 48.7% | -1.2 | 2.61 · 0.72 | 0.67 | 1.23 |
| riposte | 5 | 1706 | 48.7% | -1.4 | 2.39 · 0.72 | 0.76 | 1.35 |
| chill | 3 | 1117 | 47.3% | -2.6 | 3.29 · 0.95 | 0.71 | 1.25 |
| drain | 5 | 2312 | 47.3% | -2.7 | 2.68 · 0.93 | 0.69 | 1.09 |
| frenzy | 3 | 1161 | 47.1% | -2.9 | 2.92 · 0.87 | 0.71 | 1.05 |
| On summon | 42 | 13804 | 47.1% | -2.9 | 2.50 · 0.82 | 0.85 | 0.91 |
| shroud | 4 | 1168 | 46.9% | -3.1 | 3.24 · 0.63 | 0.77 | 0.93 |
| ward | 18 | 5392 | 46.7% | -3.3 | 1.60 · 0.66 | 0.91 | 0.89 |
| soaring | 4 | 1697 | 46.0% | -4.0 | 3.14 · 0.90 | 0.74 | 0.87 |
| On wounded | 2 | 714 | 45.5% | -4.5 | 2.87 · 0.69 | 0.79 | 1.11 |
| On rally | 3 | 676 | 44.8% | -5.1 | 0.75 · 0.25 | 1.06 | 0.56 |
| On dusk | 1 | 148 | 43.4% | -6.4 | 1.50 · 0.53 | 1.14 | 1.04 |
| On defeat | 2 | 595 | 43.3% | -6.7 | 2.16 · 0.45 | 1.04 | 0.99 |
| patient | 3 | 673 | 43.3% | -6.8 | 1.53 · 0.55 | 1.04 | 0.81 |

