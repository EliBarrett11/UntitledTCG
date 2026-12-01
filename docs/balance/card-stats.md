# Card statistics (stage BP1b)

> **Read these with care.** They come from the AI playing itself with random decks. The AI's own choices skew them: what it likes to play, what it holds back, how it aims. **They point to where to look; they aren't verdicts.** A figure resting on fewer than 100 plays is marked *low* (low confidence).

Written by `tools/card-stats.mjs`: 1000 AI-versus-AI matches (seeds 1–1000), random legal decks from the whole pool, each pair of decks played twice with the seats swapped. 7.3 Rounds on average. Seat 1 won 486, seat 2 won 514.

**Columns.** *Win rate*: how often the side that played the card won (once per match and side). *Edge*: that, minus the same side's seat win rate over all matches. *Renown/play*: Renown from the card's own attacks and effects (Warlord damage, Favours, a Prime summon), and from defeats of enemies (an attack's go to the attacker, an effect's to the card played). *Stuck*: each time it was in hand at a Dusk, per draw; *unplayable* means no legal action used it that Round, *held* means it was playable but the AI didn't play it. *Life*: Rounds on the field, for those defeated (the number in brackets were still there at the end). Characters and Monsters are named by their first form; their figures cover every form of the series. A Campaign Creature counts for its Campaign.

## Campaign Quests

| Campaign | In a Quest Log | Completed | Completion | Won after completing |
|---|---|---|---|---|
| The Smuggler's Run | 474 | 473 | 99.8% | 62.8% |
| The Realms United | 504 | 488 | 96.8% | 57.8% |
| The Bounty Board | 490 | 472 | 96.3% | 65.5% |
| The Barrow Vigil | 526 | 442 | 84.0% | 51.4% |
| The Siege of Greywater | 506 | 417 | 82.4% | 64.7% |
| The Grove Accord | 526 | 322 | 61.2% | 79.2% |
| The Ember Crown | 522 | 237 | 45.4% | 74.7% |
| The Drowned Fleet | 484 | 69 | 14.3% | 76.8% |
| Lady Corwen's Commission | 538 | 52 | 9.7% | 98.1% |

## Highest and lowest win rates when played, by type (100 plays or more)

### Actions

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Shield Wall | 423 | 59.3% | 50.1% | +9.2 |
| Second Wind | 292 | 54.3% | 50.1% | +4.2 |
| Sanctuary | 272 | 53.9% | 50.0% | +4.0 |
| Siege Ladders | 707 | 51.8% | 50.0% | +1.8 |
| Wild Growth | 114 | 48.6% | 50.0% | -1.4 |
| Parry | 665 | 47.8% | 50.0% | -2.2 |
| Firebolt | 505 | 47.1% | 50.0% | -2.9 |
| Hunter's Snare | 592 | 47.1% | 50.0% | -2.9 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Mending Prayer | 215 | 42.2% | 49.9% | -7.7 |
| Volley | 330 | 43.9% | 50.1% | -6.1 |
| Smoke and Mirrors | 432 | 43.9% | 50.0% | -6.1 |
| Glass Veil | 394 | 44.1% | 50.0% | -6.0 |
| Night Raid | 142 | 44.6% | 49.9% | -5.3 |
| Foresight | 417 | 45.3% | 50.0% | -4.7 |
| Blood Pact | 429 | 45.5% | 50.0% | -4.5 |
| Chain Lightning | 342 | 45.8% | 50.0% | -4.1 |

### Campaigns

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| The Grove Accord | 366 | 68.8% | 50.0% | +18.7 |
| The Bounty Board | 655 | 64.6% | 50.0% | +14.6 |
| The Smuggler's Run | 474 | 62.8% | 50.0% | +12.8 |
| The Realms United | 578 | 56.8% | 50.0% | +6.8 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| The Drowned Fleet | 267 | 42.1% | 49.9% | -7.8 |
| Lady Corwen's Commission | 268 | 45.7% | 49.8% | -4.1 |
| The Barrow Vigil | 601 | 48.4% | 50.0% | -1.6 |
| The Ember Crown | 620 | 54.3% | 50.0% | +4.3 |

### Characters

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Neris, the Saltwhisper Novice | 269 | 53.4% | 50.1% | +3.4 |
| Garrick, the Oathsworn Recruit | 159 | 53.3% | 50.1% | +3.2 |
| Corvin, the Ashen Spire Apprentice | 357 | 52.6% | 50.0% | +2.6 |
| Grizzik, the Cinderfuse Tinkerer | 277 | 50.8% | 49.9% | +0.9 |
| Kestra, the Hoarfrost Apprentice | 410 | 50.7% | 50.0% | +0.7 |
| Tobin, the Hearthbell Acolyte | 210 | 49.7% | 49.9% | -0.1 |
| Ruk, the Dustrunner Scout | 320 | 49.8% | 50.0% | -0.2 |
| Caddoc, the Gallant Squire | 353 | 49.8% | 50.1% | -0.3 |
| Faelan, the Thornheart Seedkeeper | 270 | 49.6% | 50.0% | -0.4 |
| Gorza, the Ironhorn Scrapper | 233 | 49.5% | 50.1% | -0.5 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Vix, the Ashbound Firestarter | 276 | 34.2% | 49.9% | -15.7 |
| Posy, the Tealeaf Reader | 165 | 35.6% | 50.1% | -14.5 |
| Snikkit, the Gutterknife Sneak | 347 | 39.5% | 50.0% | -10.5 |
| Mott, the Lichlamp Gravedigger | 200 | 40.2% | 50.1% | -9.9 |
| Ilyra, the Thornwood Scout | 263 | 40.9% | 50.0% | -9.1 |
| Hilde, the Stonewatch Warden | 129 | 41.3% | 49.9% | -8.7 |
| Vessa, the Nightglass Cutthroat | 265 | 41.5% | 50.0% | -8.5 |
| Maren, the Lanternhall Busker | 378 | 42.1% | 49.9% | -7.8 |
| Oriel, the Reedsong Piper | 186 | 42.7% | 50.0% | -7.4 |
| Maelis, the Wavecutter Spearfisher | 385 | 42.8% | 50.0% | -7.2 |

### Events

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Knives in the Dark | 350 | 53.1% | 50.0% | +3.1 |
| Market Day | 173 | 52.7% | 49.9% | +2.8 |
| War Drums | 512 | 51.2% | 50.0% | +1.2 |
| Stampede | 498 | 51.2% | 50.0% | +1.1 |
| Desperate Gambit | 545 | 49.4% | 50.0% | -0.6 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Call to Arms | 308 | 41.6% | 50.0% | -8.4 |
| Spring Tide | 354 | 47.9% | 50.0% | -2.1 |
| The Long Winter | 510 | 48.2% | 50.0% | -1.9 |
| Rumour of Treasure | 346 | 48.5% | 50.0% | -1.5 |
| Eruption | 417 | 48.6% | 50.0% | -1.4 |

### Items

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Hoarfrost Wand | 575 | 59.7% | 50.0% | +9.7 |
| Runed Blade | 845 | 58.3% | 49.9% | +8.3 |
| Banner of the Crownlands | 616 | 55.5% | 50.0% | +5.6 |
| Warhorn of the Vanguard | 1447 | 53.6% | 50.0% | +3.6 |
| Tower Shield | 826 | 51.8% | 50.0% | +1.7 |
| Wraithbone Charm | 1119 | 51.6% | 50.0% | +1.6 |
| Draught of Vigour | 1209 | 50.8% | 50.0% | +0.9 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Scroll of Recall | 580 | 40.8% | 50.0% | -9.2 |
| Tidebrew Tonic | 1272 | 43.7% | 50.0% | -6.2 |
| Whetstone | 1592 | 44.0% | 50.0% | -6.0 |
| Venomglass Dagger | 1025 | 44.3% | 50.0% | -5.7 |
| Healer's Salve | 864 | 48.3% | 50.0% | -1.7 |
| Flask of Wildfire | 1353 | 49.1% | 50.0% | -0.9 |
| Cinderfeather Amulet | 744 | 50.5% | 50.0% | +0.5 |

### Locations

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| The Hollow Hills | 285 | 61.2% | 49.9% | +11.3 |
| The Rimefields | 302 | 61.2% | 50.1% | +11.1 |
| The Sunlit Shrine | 304 | 60.8% | 50.1% | +10.7 |
| Emberfall Ruins | 288 | 59.2% | 50.1% | +9.2 |
| The Thundering Plains | 176 | 59.0% | 50.0% | +9.1 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Ironroot Pass | 380 | 53.7% | 50.0% | +3.7 |
| Mistveil Marshes | 179 | 56.0% | 50.0% | +6.0 |
| Stormbreak Crags | 268 | 56.1% | 49.9% | +6.2 |
| The Glass Dunes | 344 | 57.0% | 50.0% | +7.0 |
| Gallows Hill | 318 | 58.5% | 50.0% | +8.5 |

### Monsters

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Brassbound Windup | 368 | 55.0% | 49.9% | +5.0 |
| The Deepmaw | 199 | 54.8% | 49.9% | +4.9 |
| Gloomfang Whelp | 441 | 52.0% | 49.9% | +2.1 |
| Cairn Risen | 233 | 51.8% | 49.9% | +1.8 |
| Stormcrest Hatchling | 483 | 50.5% | 50.0% | +0.5 |
| Mirefang Spiderling | 416 | 50.3% | 50.0% | +0.2 |
| Cogforged Sentry | 237 | 50.0% | 50.0% | -0.0 |
| Ironclaw Cub | 327 | 50.0% | 50.0% | -0.0 |
| Rime Sprite | 213 | 49.0% | 50.1% | -1.1 |
| Fathomless Spawn | 396 | 48.1% | 50.0% | -1.9 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Cairnlight Wisp | 380 | 41.6% | 49.9% | -8.3 |
| Rimebound Thrall | 343 | 43.3% | 50.0% | -6.7 |
| Bramblehog Hoglet | 433 | 43.6% | 50.1% | -6.5 |
| Boulderback Runt | 428 | 43.6% | 50.0% | -6.4 |
| Stonehide Hatchling | 324 | 44.3% | 50.0% | -5.7 |
| Cinderborn Spark | 444 | 44.6% | 50.0% | -5.4 |
| Frosthewn Youngling | 381 | 44.6% | 50.0% | -5.4 |
| Mossback Sapling | 293 | 44.9% | 49.9% | -5.0 |
| Barrow Wisp | 328 | 45.3% | 50.0% | -4.7 |
| Gloamtide Lurker | 525 | 45.4% | 50.0% | -4.6 |

## Every card

### Actions

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Blood Pact | 562 | 640 | 429 | 45.5% | -4.5 | 0.00 · 0.21 | 0.67 (124 · 306) |
| Chain Lightning | 570 | 633 | 342 | 45.8% | -4.1 | 0.00 · 1.46 | 0.78 (155 · 336) |
| Firebolt | 558 | 664 | 505 | 47.1% | -2.9 | 0.00 · 1.36 | 0.67 (147 · 300) |
| Foresight | 582 | 680 | 417 | 45.3% | -4.7 | 0.00 · 0.00 | 0.74 (137 · 367) |
| Frost Lance | 606 | 695 | 629 | 46.9% | -3.0 | 0.00 · 0.93 | 0.51 (148 · 204) |
| Glass Veil | 566 | 666 | 394 | 44.1% | -6.0 | 0.00 · 0.01 | 0.70 (175 · 293) |
| Hunter's Snare | 638 | 737 | 592 | 47.1% | -2.9 | 0.00 · 0.84 | 0.58 (159 · 271) |
| Mending Prayer | 614 | 722 | 215 | 42.2% | -7.7 | 0.00 · 0.62 | 1.03 (135 · 608) |
| Night Raid | 598 | 671 | 142 | 44.6% | -5.3 | 0.00 · 0.00 | 0.96 (44 · 603) |
| Parry | 614 | 712 | 665 | 47.8% | -2.2 | 0.00 · 0.15 | 0.42 (111 · 187) |
| Sanctuary | 560 | 640 | 272 | 53.9% | +4.0 | 0.00 · 0.14 | 0.86 (170 · 380) |
| Second Wind | 596 | 699 | 292 | 54.3% | +4.2 | 0.00 · 0.09 | 0.81 (146 · 417) |
| Shield Wall | 548 | 633 | 423 | 59.3% | +9.2 | 0.00 · 0.18 | 0.61 (152 · 232) |
| Siege Ladders | 618 | 720 | 707 | 51.8% | +1.8 | 0.00 · 0.29 | 0.41 (114 · 178) |
| Smoke and Mirrors | 568 | 681 | 432 | 43.9% | -6.1 | 0.00 · 0.31 | 0.62 (143 · 280) |
| Volley | 648 | 724 | 330 | 43.9% | -6.1 | 0.00 · 1.74 | 0.87 (157 · 473) |
| Wild Growth | 596 | 695 | 114 | 48.6% | -1.4 | 0.00 · 0.08 | 1.11 (179 · 589) |

### Campaigns

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Lady Corwen's Commission | 538 | 583 | 268 | 45.7% | -4.1 | 0.41 · 0.02 | 0.78 (110 · 343) |
| The Barrow Vigil | 526 | 898 | 601 | 48.4% | -1.6 | 2.21 · 0.31 | 0.28 (116 · 139) |
| The Bounty Board | 490 | 829 | 655 | 64.6% | +14.6 | 4.78 · 1.49 | 0.15 (42 · 83) |
| The Drowned Fleet | 484 | 544 | 267 | 42.1% | -7.8 | 1.70 · 0.25 | 0.73 (120 · 275) |
| The Ember Crown | 522 | 755 | 620 | 54.3% | +4.3 | 2.77 · 1.38 | 0.35 (143 · 123) |
| The Grove Accord | 526 | 760 | 366 | 68.8% | +18.7 | 3.76 · 0.54 | 0.58 (132 · 308) |
| The Realms United | 504 | 877 | 578 | 56.8% | +6.8 | 2.72 · 0.48 | 0.28 (13 · 230) |
| The Siege of Greywater | 506 | 806 | 599 | 56.6% | +6.6 | 8.90 · 0.60 | 0.20 (4 · 160) |
| The Smuggler's Run | 474 | 697 | 474 | 62.8% | +12.8 | 6.80 · 1.24 | 0.20 (1 · 139) |

### Characters

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) | Life, Rounds |
|---|---|---|---|---|---|---|---|---|
| Aveline, the Dawnlight Novice *(low)* | 532 | 606 | 82 | 48.1% | -1.7 | 1.39 · 0.34 | 0.97 (43 · 547) | 0.96 (8) |
| Brakka, the Rimeguard Shieldbearer | 600 | 675 | 224 | 46.3% | -3.8 | 0.57 · 0.13 | 0.94 (67 · 566) | 0.47 (32) |
| Bramwell, the Hedgewarden Slinger | 546 | 625 | 336 | 47.5% | -2.5 | 1.10 · 1.59 | 0.64 (27 · 371) | 0.74 (36) |
| Brenna, the Deepforge Acolyte | 620 | 732 | 217 | 43.4% | -6.6 | 1.24 · 0.22 | 1.00 (30 · 700) | 0.73 (50) |
| Caddoc, the Gallant Squire | 610 | 701 | 353 | 49.8% | -0.3 | 4.02 · 0.62 | 0.77 (84 · 456) | 0.78 (75) |
| Corvin, the Ashen Spire Apprentice | 594 | 682 | 357 | 52.6% | +2.6 | 1.41 · 1.95 | 0.68 (95 · 366) | 0.69 (97) |
| Durgan, the Hammerchant Drummer | 618 | 722 | 311 | 43.2% | -6.7 | 0.93 · 0.15 | 0.87 (50 · 581) | 0.45 (37) |
| Elowen, the Duskmere Novice | 586 | 707 | 102 | 44.9% | -5.0 | 0.93 · 0.16 | 1.18 (47 · 789) | 0.71 (34) |
| Faelan, the Thornheart Seedkeeper | 590 | 677 | 270 | 49.6% | -0.4 | 2.31 · 0.61 | 0.99 (61 · 611) | 0.86 (116) |
| Fennick, the Hollowfoot Cutpurse | 598 | 685 | 323 | 46.3% | -3.7 | 2.45 · 0.92 | 0.58 (15 · 380) | 0.79 (42) |
| Garrick, the Oathsworn Recruit | 620 | 690 | 159 | 53.3% | +3.2 | 2.34 · 0.75 | 1.04 (47 · 674) | 1.18 (43) |
| Gorran, the Ironhide Brawler | 590 | 680 | 226 | 49.3% | -0.7 | 2.52 · 0.65 | 0.74 (189 · 316) | 1.01 (107) |
| Gorza, the Ironhorn Scrapper | 612 | 688 | 233 | 49.5% | -0.5 | 4.09 · 0.57 | 0.97 (61 · 607) | 0.54 (69) |
| Grizzik, the Cinderfuse Tinkerer | 562 | 674 | 277 | 50.8% | +0.9 | 2.47 · 1.36 | 0.83 (38 · 519) | 0.50 (99) |
| Grusha, the Redmaw Bonecaster | 572 | 661 | 153 | 47.0% | -2.9 | 1.12 · 0.42 | 1.01 (42 · 625) | 0.83 (32) |
| Hester, the Cairnbound Initiate | 610 | 712 | 411 | 47.9% | -2.1 | 1.63 · 1.50 | 0.72 (52 · 461) | 0.54 (107) |
| Hilde, the Stonewatch Warden | 560 | 628 | 129 | 41.3% | -8.7 | 0.75 · 0.32 | 0.99 (71 · 550) | 0.76 (37) |
| Ilyra, the Thornwood Scout | 614 | 733 | 263 | 40.9% | -9.1 | 1.63 · 0.31 | 0.89 (19 · 632) | 0.93 (58) |
| Kestra, the Hoarfrost Apprentice | 576 | 657 | 410 | 50.7% | +0.7 | 2.02 · 0.90 | 0.58 (41 · 337) | 0.90 (125) |
| Maelis, the Wavecutter Spearfisher | 600 | 687 | 385 | 42.8% | -7.2 | 1.79 · 0.80 | 0.54 (18 · 353) | 0.99 (64) |
| Maren, the Lanternhall Busker | 662 | 766 | 378 | 42.1% | -7.8 | 1.18 · 0.46 | 0.70 (42 · 492) | 1.01 (89) |
| Mott, the Lichlamp Gravedigger | 580 | 678 | 200 | 40.2% | -9.9 | 1.61 · 0.24 | 1.11 (58 · 697) | 0.77 (68) |
| Neris, the Saltwhisper Novice | 550 | 657 | 269 | 53.4% | +3.4 | 1.70 · 0.28 | 0.90 (31 · 563) | 0.73 (68) |
| Nessa, the Deepdelver Tunneller | 582 | 673 | 197 | 46.6% | -3.4 | 3.41 · 1.04 | 1.00 (55 · 620) | 0.83 (42) |
| Oriel, the Reedsong Piper | 632 | 725 | 186 | 42.7% | -7.4 | 0.95 · 0.28 | 1.05 (33 · 727) | 0.69 (40) |
| Pell, the Cogwright Apprentice | 530 | 625 | 287 | 45.9% | -4.1 | 2.89 · 0.52 | 0.66 (12 · 398) | 0.72 (73) |
| Posy, the Tealeaf Reader | 644 | 754 | 165 | 35.6% | -14.5 | 0.68 · 0.25 | 0.94 (30 · 677) | 0.81 (14) |
| Quill, the Starglass Student | 582 | 656 | 235 | 45.7% | -4.4 | 1.14 · 1.42 | 0.92 (45 · 560) | 0.67 (40) |
| Ruk, the Dustrunner Scout | 544 | 644 | 320 | 49.8% | -0.2 | 4.36 · 1.15 | 0.70 (25 · 428) | 0.57 (74) |
| Snikkit, the Gutterknife Sneak | 632 | 729 | 347 | 39.5% | -10.5 | 1.24 · 0.51 | 0.67 (27 · 463) | 1.00 (51) |
| Tamsin, the Hearthmoor Novice | 624 | 705 | 171 | 45.7% | -4.2 | 0.61 · 0.21 | 1.01 (41 · 670) | 0.77 (26) |
| Tilda, the Cinderwick Prodigy | 574 | 647 | 453 | 45.6% | -4.4 | 2.84 · 1.57 | 0.43 (28 · 253) | 0.80 (54) |
| Tobin, the Hearthbell Acolyte | 600 | 701 | 210 | 49.7% | -0.1 | 1.01 · 0.30 | 0.89 (26 · 600) | 0.99 (30) |
| Vaelith, the Thornpact Oathtaker | 616 | 701 | 421 | 47.0% | -2.9 | 2.44 · 0.90 | 0.71 (97 · 403) | 0.69 (124) |
| Vessa, the Nightglass Cutthroat | 578 | 672 | 265 | 41.5% | -8.5 | 1.06 · 0.62 | 0.78 (20 · 503) | 0.87 (46) |
| Vix, the Ashbound Firestarter | 578 | 657 | 276 | 34.2% | -15.7 | 1.38 · 0.39 | 0.71 (26 · 441) | 0.86 (51) |

### Events

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Call to Arms | 594 | 660 | 308 | 41.6% | -8.4 | 2.16 · 0.00 | 0.54 (0 · 358) |
| Desperate Gambit | 604 | 689 | 545 | 49.4% | -0.6 | 3.09 · 0.02 | 0.18 (2 · 125) |
| Eruption | 564 | 657 | 417 | 48.6% | -1.4 | 0.70 · 1.77 | 0.37 (3 · 238) |
| Harvest Festival | 620 | 716 | 225 | 49.1% | -1.0 | 2.00 · 0.00 | 0.73 (0 · 526) |
| Knives in the Dark | 576 | 663 | 350 | 53.1% | +3.1 | 1.73 · 1.27 | 0.50 (22 · 312) |
| Market Day | 584 | 671 | 173 | 52.7% | +2.8 | 1.94 · 0.01 | 0.79 (0 · 528) |
| Rumour of Treasure | 600 | 677 | 346 | 48.5% | -1.5 | 3.06 · 0.01 | 0.50 (0 · 337) |
| Spring Tide | 528 | 618 | 354 | 47.9% | -2.1 | 0.57 · 0.00 | 0.42 (198 · 63) |
| Stampede | 596 | 660 | 498 | 51.2% | +1.1 | 0.84 · 0.02 | 0.21 (0 · 138) |
| The Long Winter | 588 | 664 | 510 | 48.2% | -1.9 | 0.66 · 0.11 | 0.17 (6 · 107) |
| War Drums | 590 | 655 | 512 | 51.2% | +1.2 | 0.85 · 0.00 | 0.18 (0 · 120) |

### Items

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) | Bought (Market · hand) |
|---|---|---|---|---|---|---|---|---|
| Banner of the Crownlands | 570 | 659 | 616 | 55.5% | +5.6 | 0.00 · 0.01 | 0.86 (336 · 228) | 451 · 165 |
| Cinderfeather Amulet | 568 | 666 | 744 | 50.5% | +0.5 | 0.00 · 0.00 | 0.65 (185 · 249) | 474 · 270 |
| Draught of Vigour | 592 | 661 | 1209 | 50.8% | +0.9 | 0.00 · 0.02 | 0.74 (44 · 448) | 1015 · 194 |
| Flask of Wildfire | 560 | 670 | 1353 | 49.1% | -0.9 | 0.00 · 1.44 | 0.58 (158 · 233) | 1035 · 318 |
| Healer's Salve | 570 | 644 | 864 | 48.3% | -1.7 | 0.00 · 0.03 | 0.82 (44 · 483) | 700 · 164 |
| Hoarfrost Wand | 558 | 660 | 575 | 59.7% | +9.7 | 0.00 · 0.01 | 0.70 (405 · 58) | 375 · 200 |
| Runed Blade | 626 | 713 | 845 | 58.3% | +8.3 | 0.00 · 0.01 | 0.62 (302 · 140) | 536 · 309 |
| Scroll of Recall | 604 | 700 | 580 | 40.8% | -9.2 | 0.00 · 0.01 | 0.96 (188 · 487) | 507 · 73 |
| Tidebrew Tonic | 640 | 741 | 1272 | 43.7% | -6.2 | 0.00 · 0.00 | 0.79 (39 · 547) | 1066 · 206 |
| Tower Shield | 548 | 638 | 826 | 51.8% | +1.7 | 0.00 · 0.01 | 0.68 (163 · 268) | 605 · 221 |
| Venomglass Dagger | 600 | 695 | 1025 | 44.3% | -5.7 | 0.00 · 0.01 | 0.57 (154 · 244) | 716 · 309 |
| Warhorn of the Vanguard | 528 | 606 | 1447 | 53.6% | +3.6 | 0.00 · 0.01 | 0.38 (106 · 127) | 1042 · 405 |
| Whetstone | 586 | 646 | 1592 | 44.0% | -6.0 | 0.00 · 0.01 | 0.33 (42 · 174) | 1174 · 418 |
| Wraithbone Charm | 528 | 636 | 1119 | 51.6% | +1.6 | 0.00 · 0.02 | 0.47 (161 · 140) | 759 · 360 |

### Locations

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Emberfall Ruins | 616 | 695 | 288 | 59.2% | +9.2 | 0.00 · 0.01 | 0.76 (225 · 303) |
| Gallows Hill | 540 | 602 | 318 | 58.5% | +8.5 | 0.00 · 0.04 | 0.65 (126 · 265) |
| Ironroot Pass | 588 | 696 | 380 | 53.7% | +3.7 | 0.00 · 0.01 | 0.64 (154 · 291) |
| Mistveil Marshes | 570 | 671 | 179 | 56.0% | +6.0 | 0.00 · 0.01 | 0.96 (343 · 304) |
| Stormbreak Crags | 566 | 651 | 268 | 56.1% | +6.2 | 0.00 · 0.02 | 0.79 (309 · 206) |
| The Glass Dunes | 642 | 740 | 344 | 57.0% | +7.0 | 0.00 · 0.05 | 0.78 (281 · 298) |
| The Hollow Hills | 628 | 716 | 285 | 61.2% | +11.3 | 0.00 · 0.04 | 0.81 (320 · 261) |
| The Rimefields | 542 | 617 | 302 | 61.2% | +11.1 | 0.00 · 0.05 | 0.72 (150 · 295) |
| The Sunlit Shrine | 616 | 716 | 304 | 60.8% | +10.7 | 0.00 · 0.00 | 0.78 (245 · 312) |
| The Thundering Plains | 536 | 621 | 176 | 59.0% | +9.1 | 0.00 · 0.02 | 0.91 (320 · 243) |

### Monsters

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) | Life, Rounds |
|---|---|---|---|---|---|---|---|---|
| Barrow Wisp | 576 | 638 | 328 | 45.3% | -4.7 | 2.15 · 0.63 | 0.81 (108 · 410) | 1.06 (102) |
| Boulderback Runt | 584 | 693 | 428 | 43.6% | -6.4 | 3.76 · 1.50 | 0.65 (111 · 339) | 1.28 (171) |
| Bramblehog Hoglet | 624 | 710 | 433 | 43.6% | -6.5 | 2.07 · 0.72 | 0.56 (71 · 326) | 1.19 (104) |
| Brassbound Windup | 598 | 688 | 368 | 55.0% | +5.0 | 3.60 · 0.64 | 0.62 (75 · 353) | 0.81 (81) |
| Cairn Risen | 590 | 682 | 233 | 51.8% | +1.8 | 3.39 · 0.97 | 0.84 (139 · 437) | 1.77 (157) |
| Cairnlight Wisp | 610 | 701 | 380 | 41.6% | -8.3 | 1.72 · 0.67 | 0.72 (80 · 428) | 1.23 (72) |
| Cinderborn Spark | 574 | 655 | 444 | 44.6% | -5.4 | 2.68 · 0.69 | 0.57 (81 · 290) | 0.86 (76) |
| Cogforged Sentry | 556 | 631 | 237 | 50.0% | -0.0 | 6.10 · 0.94 | 0.97 (113 · 498) | 1.13 (122) |
| Fathomless Spawn | 580 | 676 | 396 | 48.1% | -1.9 | 3.89 · 0.99 | 0.59 (130 · 266) | 1.72 (214) |
| Frosthewn Youngling | 566 | 642 | 381 | 44.6% | -5.4 | 3.54 · 1.16 | 0.75 (114 · 367) | 1.51 (187) |
| Gloamtide Lurker | 630 | 752 | 525 | 45.4% | -4.6 | 2.79 · 0.77 | 0.56 (106 · 317) | 0.99 (162) |
| Gloomfang Whelp | 594 | 693 | 441 | 52.0% | +2.1 | 3.53 · 1.32 | 0.50 (76 · 269) | 0.92 (99) |
| Ironclaw Cub | 558 | 636 | 327 | 50.0% | -0.0 | 3.02 · 0.69 | 0.76 (93 · 391) | 1.19 (109) |
| Mirefang Spiderling | 566 | 649 | 416 | 50.3% | +0.2 | 2.26 · 0.80 | 0.47 (60 · 245) | 0.85 (60) |
| Mossback Sapling | 592 | 675 | 293 | 44.9% | -5.0 | 2.17 · 0.62 | 0.83 (134 · 425) | 0.70 (121) |
| Rime Sprite | 558 | 650 | 213 | 49.0% | -1.1 | 3.14 · 0.75 | 0.81 (115 · 411) | 1.45 (82) |
| Rimebound Thrall | 612 | 681 | 343 | 43.3% | -6.7 | 4.01 · 1.01 | 0.67 (145 · 312) | 2.29 (291) |
| Skyreach Wyvernling | 570 | 628 | 437 | 46.3% | -3.6 | 3.05 · 1.09 | 0.56 (84 · 269) | 0.88 (96) |
| Stonehide Hatchling | 558 | 637 | 324 | 44.3% | -5.7 | 4.27 · 1.05 | 0.57 (113 · 250) | 1.73 (241) |
| Stormcrest Hatchling | 610 | 707 | 483 | 50.5% | +0.5 | 3.73 · 1.07 | 0.60 (105 · 317) | 0.90 (117) |
| The Ashen Wyrm | 608 | 604 | 242 | 45.6% | -4.4 | 5.57 · 0.92 | 0.78 (401 · 72) | 0.48 (128) |
| The Deepmaw | 558 | 551 | 199 | 54.8% | +4.9 | 4.17 · 0.78 | 0.76 (338 · 83) | 1.02 (158) |
| The Mere-Queen | 592 | 588 | 242 | 47.7% | -2.3 | 5.53 · 0.47 | 0.75 (384 · 58) | 0.81 (126) |

## Keywords and triggers

Over all the cards that carry each (in any form, at any Level, or on a "Prime:" line).

| Keyword or trigger | Cards | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw | Life, Rounds |
|---|---|---|---|---|---|---|---|
| On dawn | 3 | 619 | 59.3% | +9.3 | 2.57 · 0.42 | 0.84 | 1.00 |
| On attack | 5 | 2338 | 53.1% | +3.1 | 4.79 · 0.95 | 0.44 | 1.35 |
| regrow | 5 | 1631 | 52.1% | +2.1 | 2.44 · 0.57 | 0.77 | 0.96 |
| shield | 11 | 2821 | 51.0% | +1.0 | 2.67 · 0.51 | 0.85 | 0.79 |
| tinker | 5 | 1402 | 50.5% | +0.6 | 3.74 · 0.80 | 0.81 | 0.72 |
| inspire | 7 | 2376 | 50.4% | +0.5 | 2.17 · 0.52 | 0.70 | 0.74 |
| venom | 1 | 416 | 50.3% | +0.2 | 2.26 · 0.80 | 0.47 | 0.85 |
| ambush | 12 | 4627 | 49.8% | -0.2 | 3.10 · 1.13 | 0.59 | 0.86 |
| On conquest | 2 | 480 | 49.7% | -0.3 | 1.74 · 0.47 | 0.94 | 0.93 |
| armour | 10 | 3276 | 49.6% | -0.4 | 4.11 · 0.79 | 0.71 | 1.11 |
| veiled | 5 | 2013 | 49.6% | -0.4 | 3.37 · 0.86 | 0.53 | 1.29 |
| siege | 6 | 2363 | 49.5% | -0.5 | 4.89 · 0.82 | 0.64 | 0.95 |
| ward | 18 | 5098 | 48.5% | -1.5 | 2.07 · 0.67 | 0.81 | 0.89 |
| shroud | 4 | 1077 | 48.4% | -1.6 | 3.22 · 0.64 | 0.71 | 0.90 |
| On triumph | 8 | 3150 | 48.4% | -1.6 | 2.92 · 0.99 | 0.56 | 0.97 |
| riposte | 5 | 1487 | 47.7% | -2.3 | 2.25 · 0.62 | 0.73 | 1.22 |
| chill | 3 | 966 | 47.6% | -2.4 | 2.98 · 0.90 | 0.68 | 1.20 |
| On summon | 42 | 12741 | 47.3% | -2.7 | 2.56 · 0.82 | 0.78 | 0.87 |
| soaring | 4 | 1561 | 47.1% | -2.9 | 3.20 · 0.96 | 0.68 | 0.87 |
| On dusk | 1 | 153 | 47.0% | -2.9 | 1.12 · 0.42 | 1.01 | 0.83 |
| undying | 2 | 576 | 46.8% | -3.2 | 3.76 · 1.00 | 0.76 | 1.98 |
| frenzy | 3 | 1044 | 46.6% | -3.4 | 2.80 · 0.88 | 0.65 | 0.98 |
| cleave | 3 | 853 | 46.4% | -3.6 | 3.59 · 1.17 | 0.88 | 1.08 |
| On retain | 1 | 323 | 46.3% | -3.7 | 2.45 · 0.92 | 0.58 | 0.79 |
| drain | 5 | 2133 | 46.0% | -3.9 | 2.51 · 0.96 | 0.66 | 0.97 |
| overrun | 5 | 1812 | 46.0% | -4.0 | 3.35 · 0.89 | 0.68 | 0.87 |
| On defeat | 2 | 528 | 43.4% | -6.7 | 1.95 · 0.48 | 0.97 | 0.95 |
| On rally | 3 | 626 | 42.6% | -7.3 | 0.90 · 0.22 | 0.97 | 0.57 |
| patient | 3 | 560 | 42.1% | -7.9 | 1.51 · 0.43 | 0.98 | 0.74 |
| On wounded | 2 | 657 | 40.1% | -9.8 | 2.63 · 0.84 | 0.73 | 1.15 |

