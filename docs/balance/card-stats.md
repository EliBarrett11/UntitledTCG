# Card statistics (stage BP1a)

> **Read these with care.** They come from the AI playing itself with random decks. The AI's own choices skew them: what it likes to play, what it holds back, how it aims. **They point to where to look; they aren't verdicts.** A figure resting on fewer than 100 plays is marked *low* (low confidence).

Written by `tools/card-stats.mjs`: 1000 AI-versus-AI matches (seeds 1–1000), random legal decks from the whole pool, each pair of decks played twice with the seats swapped. 8.0 Rounds on average. Seat 1 won 502, seat 2 won 498.

**Columns.** *Win rate*: how often the side that played the card won (once per match and side). *Edge*: that, minus the same side's seat win rate over all matches. *Renown/play*: Renown from the card's own attacks and effects (Warlord damage, Favours, a Prime summon), and from defeats of enemies (an attack's go to the attacker, an effect's to the card played). *Stuck*: each time it was in hand at a Dusk, per draw; *unplayable* means no legal action used it that Round, *held* means it was playable but the AI didn't play it. *Life*: Rounds on the field, for those defeated (the number in brackets were still there at the end). Characters and Monsters are named by their first form; their figures cover every form of the series. A Campaign Creature counts for its Campaign.

## Highest and lowest win rates when played, by type (100 plays or more)

### Actions

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Sanctuary | 568 | 56.1% | 50.0% | +6.1 |
| Firebolt | 739 | 52.9% | 50.0% | +2.9 |
| Second Wind | 261 | 52.6% | 50.0% | +2.6 |
| Parry | 830 | 52.2% | 50.0% | +2.2 |
| Mending Prayer | 393 | 50.8% | 50.0% | +0.8 |
| Frost Lance | 805 | 50.7% | 50.0% | +0.7 |
| Foresight | 465 | 50.7% | 50.0% | +0.7 |
| Blood Pact | 656 | 50.1% | 50.0% | +0.1 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Volley | 465 | 41.6% | 50.0% | -8.4 |
| Smoke and Mirrors | 524 | 42.5% | 50.0% | -7.5 |
| Chain Lightning | 582 | 46.8% | 50.0% | -3.2 |
| Siege Ladders | 837 | 47.9% | 50.0% | -2.1 |
| Wild Growth | 276 | 48.1% | 50.0% | -1.9 |
| Glass Veil | 763 | 48.5% | 50.0% | -1.5 |
| Hunter's Snare | 671 | 49.1% | 50.0% | -0.9 |
| Shield Wall | 607 | 49.7% | 50.0% | -0.3 |

### Campaigns

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| The Grove Accord | 337 | 66.7% | 50.0% | +16.7 |
| The Realms United | 508 | 64.8% | 50.0% | +14.8 |
| The Drowned Fleet | 149 | 64.4% | 50.0% | +14.4 |
| The Siege of Greywater | 472 | 60.4% | 50.0% | +10.4 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| The Barrow Vigil | 489 | 50.2% | 50.0% | +0.2 |
| The Smuggler's Run | 475 | 56.8% | 50.0% | +6.8 |
| The Ember Crown | 475 | 57.2% | 50.0% | +7.2 |
| The Bounty Board | 477 | 58.8% | 50.0% | +8.8 |

### Characters

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Ruk, the Dustrunner Scout | 384 | 53.5% | 50.0% | +3.5 |
| Hester, the Cairnbound Initiate | 525 | 51.8% | 50.0% | +1.8 |
| Vaelith, the Thornpact Oathtaker | 518 | 51.4% | 50.0% | +1.4 |
| Corvin, the Ashen Spire Apprentice | 537 | 51.2% | 50.0% | +1.2 |
| Faelan, the Thornheart Seedkeeper | 405 | 50.8% | 50.0% | +0.8 |
| Caddoc, the Gallant Squire | 355 | 50.8% | 50.0% | +0.8 |
| Brakka, the Rimeguard Shieldbearer | 413 | 50.1% | 50.0% | +0.1 |
| Nessa, the Deepdelver Tunneller | 230 | 48.6% | 50.0% | -1.4 |
| Durgan, the Hammerchant Drummer | 492 | 48.6% | 50.0% | -1.4 |
| Grizzik, the Cinderfuse Tinkerer | 332 | 48.5% | 50.0% | -1.5 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Vix, the Ashbound Firestarter | 294 | 37.3% | 50.0% | -12.7 |
| Grusha, the Redmaw Bonecaster | 249 | 38.5% | 50.0% | -11.5 |
| Posy, the Tealeaf Reader | 322 | 38.8% | 50.0% | -11.2 |
| Oriel, the Reedsong Piper | 382 | 40.4% | 50.0% | -9.6 |
| Snikkit, the Gutterknife Sneak | 438 | 42.5% | 50.0% | -7.5 |
| Tobin, the Hearthbell Acolyte | 347 | 42.5% | 50.0% | -7.5 |
| Vessa, the Nightglass Cutthroat | 347 | 43.0% | 50.0% | -7.0 |
| Hilde, the Stonewatch Warden | 241 | 43.3% | 50.0% | -6.7 |
| Fennick, the Hollowfoot Cutpurse | 295 | 43.4% | 50.0% | -6.6 |
| Elowen, the Duskmere Novice | 292 | 43.8% | 50.0% | -6.2 |

### Events

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Desperate Gambit | 594 | 56.4% | 50.0% | +6.4 |
| Harvest Festival | 338 | 52.2% | 50.0% | +2.2 |
| Knives in the Dark | 533 | 51.6% | 50.0% | +1.6 |
| Stampede | 452 | 50.7% | 50.0% | +0.7 |
| War Drums | 504 | 49.4% | 50.0% | -0.6 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Call to Arms | 527 | 41.6% | 50.0% | -8.4 |
| Market Day | 200 | 45.1% | 50.0% | -4.9 |
| Spring Tide | 412 | 45.2% | 50.0% | -4.8 |
| The Long Winter | 503 | 46.5% | 50.0% | -3.5 |
| Eruption | 440 | 48.8% | 50.0% | -1.2 |

### Items

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Banner of the Crownlands | 676 | 55.6% | 50.0% | +5.6 |
| Runed Blade | 954 | 55.2% | 50.0% | +5.3 |
| Hoarfrost Wand | 419 | 53.5% | 50.0% | +3.5 |
| Flask of Wildfire | 1994 | 52.4% | 50.0% | +2.4 |
| Warhorn of the Vanguard | 1716 | 50.3% | 50.0% | +0.3 |
| Wraithbone Charm | 1231 | 49.6% | 50.0% | -0.4 |
| Healer's Salve | 1351 | 49.1% | 50.0% | -0.9 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Tidebrew Tonic | 1731 | 45.2% | 50.0% | -4.8 |
| Whetstone | 2031 | 45.4% | 50.0% | -4.6 |
| Draught of Vigour | 1540 | 45.5% | 50.0% | -4.5 |
| Scroll of Recall | 414 | 46.5% | 50.0% | -3.4 |
| Tower Shield | 1019 | 46.8% | 50.0% | -3.2 |
| Venomglass Dagger | 1173 | 47.4% | 50.0% | -2.6 |
| Cinderfeather Amulet | 680 | 49.0% | 50.0% | -1.0 |

### Locations

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| The Sunlit Shrine | 427 | 59.7% | 50.0% | +9.7 |
| Emberfall Ruins | 433 | 59.0% | 50.0% | +9.0 |
| The Thundering Plains | 240 | 57.7% | 50.0% | +7.7 |
| Ironroot Pass | 462 | 56.4% | 50.0% | +6.4 |
| Mistveil Marshes | 253 | 56.0% | 50.0% | +6.0 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Stormbreak Crags | 264 | 49.6% | 50.0% | -0.4 |
| Gallows Hill | 394 | 51.0% | 50.0% | +1.0 |
| The Glass Dunes | 329 | 54.0% | 50.0% | +4.0 |
| The Rimefields | 430 | 54.0% | 50.0% | +4.0 |
| The Hollow Hills | 424 | 54.1% | 50.0% | +4.1 |

### Monsters

**Highest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Brassbound Windup | 443 | 59.5% | 50.0% | +9.5 |
| Cogforged Sentry | 283 | 57.1% | 50.0% | +7.1 |
| Cairn Risen | 371 | 53.8% | 50.0% | +3.8 |
| Skyreach Wyvernling | 460 | 51.1% | 50.0% | +1.1 |
| The Ashen Wyrm | 287 | 48.4% | 50.0% | -1.6 |
| Gloomfang Whelp | 429 | 47.8% | 50.0% | -2.2 |
| Mirefang Spiderling | 391 | 47.1% | 50.0% | -2.9 |
| Ironclaw Cub | 333 | 45.7% | 50.0% | -4.3 |
| Fathomless Spawn | 356 | 45.5% | 50.0% | -4.5 |
| Cairnlight Wisp | 486 | 45.2% | 50.0% | -4.8 |

**Lowest:**

| Card | Plays | Win rate | Seat rate | Edge (points) |
|---|---|---|---|---|
| Boulderback Runt | 446 | 41.6% | 50.0% | -8.4 |
| Barrow Wisp | 364 | 41.9% | 50.0% | -8.1 |
| Frosthewn Youngling | 315 | 42.5% | 50.0% | -7.5 |
| Mossback Sapling | 442 | 43.4% | 50.0% | -6.6 |
| Gloamtide Lurker | 515 | 43.5% | 50.0% | -6.5 |
| Bramblehog Hoglet | 432 | 43.6% | 50.0% | -6.4 |
| The Deepmaw | 220 | 43.7% | 50.0% | -6.3 |
| Rime Sprite | 279 | 43.7% | 50.0% | -6.3 |
| Cinderborn Spark | 444 | 44.2% | 50.0% | -5.8 |
| Rimebound Thrall | 410 | 44.7% | 50.0% | -5.3 |

## Every card

### Actions

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Blood Pact | 562 | 644 | 656 | 50.1% | +0.1 | 0.00 · 0.13 | 0.66 (144 · 280) |
| Chain Lightning | 570 | 638 | 582 | 46.8% | -3.2 | 0.00 · 1.55 | 0.73 (141 · 326) |
| Firebolt | 558 | 671 | 739 | 52.9% | +2.9 | 0.00 · 1.22 | 0.58 (140 · 247) |
| Foresight | 582 | 682 | 465 | 50.7% | +0.7 | 0.00 · 0.17 | 0.89 (146 · 458) |
| Frost Lance | 606 | 703 | 805 | 50.7% | +0.7 | 0.00 · 0.91 | 0.54 (165 · 213) |
| Glass Veil | 566 | 673 | 763 | 48.5% | -1.5 | 0.00 · 0.03 | 0.51 (148 · 198) |
| Hunter's Snare | 638 | 738 | 671 | 49.1% | -0.9 | 0.00 · 0.94 | 0.68 (150 · 350) |
| Mending Prayer | 614 | 726 | 393 | 50.8% | +0.8 | 0.00 · 0.56 | 1.03 (137 · 612) |
| Night Raid *(low)* | 598 | 677 | 47 | 45.7% | -4.4 | 0.00 · 0.06 | 1.28 (50 · 815) |
| Parry | 614 | 714 | 830 | 52.2% | +2.2 | 0.00 · 0.07 | 0.49 (116 · 236) |
| Sanctuary | 560 | 643 | 568 | 56.1% | +6.1 | 0.00 · 0.08 | 0.66 (138 · 285) |
| Second Wind | 596 | 702 | 261 | 52.6% | +2.6 | 0.00 · 0.15 | 1.09 (201 · 566) |
| Shield Wall | 548 | 635 | 607 | 49.7% | -0.3 | 0.00 · 0.12 | 0.62 (140 · 255) |
| Siege Ladders | 618 | 725 | 837 | 47.9% | -2.1 | 0.00 · 0.37 | 0.51 (145 · 228) |
| Smoke and Mirrors | 568 | 686 | 524 | 42.5% | -7.5 | 0.00 · 0.12 | 0.77 (158 · 373) |
| Volley | 648 | 732 | 465 | 41.6% | -8.4 | 0.00 · 1.45 | 0.95 (154 · 540) |
| Wild Growth | 596 | 700 | 276 | 48.1% | -1.9 | 0.00 · 0.09 | 1.15 (179 · 628) |

### Campaigns

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Lady Corwen's Commission *(low)* | 538 | 615 | 95 | 62.6% | +12.6 | 1.56 · 0.18 | 1.18 (119 · 608) |
| The Barrow Vigil | 526 | 944 | 489 | 50.2% | +0.2 | 2.34 · 0.55 | 0.46 (42 · 393) |
| The Bounty Board | 490 | 858 | 477 | 58.8% | +8.8 | 4.20 · 1.43 | 0.36 (18 · 289) |
| The Drowned Fleet | 484 | 624 | 149 | 64.4% | +14.4 | 3.68 · 0.42 | 1.01 (140 · 490) |
| The Ember Crown | 522 | 838 | 475 | 57.2% | +7.2 | 2.17 · 1.08 | 0.59 (168 · 324) |
| The Grove Accord | 526 | 795 | 337 | 66.7% | +16.7 | 2.94 · 0.91 | 0.77 (226 · 387) |
| The Realms United | 504 | 892 | 508 | 64.8% | +14.8 | 2.56 · 0.73 | 0.35 (122 · 191) |
| The Siege of Greywater | 506 | 839 | 472 | 60.4% | +10.4 | 4.61 · 0.58 | 0.48 (135 · 265) |
| The Smuggler's Run | 474 | 701 | 475 | 56.8% | +6.8 | 2.68 · 0.83 | 0.21 (7 · 137) |

### Characters

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) | Life, Rounds |
|---|---|---|---|---|---|---|---|---|
| Aveline, the Dawnlight Novice | 532 | 607 | 254 | 46.1% | -3.9 | 1.39 · 0.56 | 0.98 (53 · 543) | 1.70 (63) |
| Brakka, the Rimeguard Shieldbearer | 600 | 682 | 413 | 50.1% | +0.1 | 0.82 · 0.23 | 0.60 (95 · 311) | 0.60 (78) |
| Bramwell, the Hedgewarden Slinger | 546 | 631 | 416 | 46.7% | -3.3 | 0.96 · 1.36 | 0.56 (29 · 327) | 0.74 (51) |
| Brenna, the Deepforge Acolyte | 620 | 738 | 302 | 44.4% | -5.6 | 1.13 · 0.51 | 1.10 (51 · 760) | 1.00 (67) |
| Caddoc, the Gallant Squire | 610 | 704 | 355 | 50.8% | +0.8 | 2.51 · 0.57 | 0.90 (119 · 518) | 0.48 (70) |
| Corvin, the Ashen Spire Apprentice | 594 | 691 | 537 | 51.2% | +1.2 | 1.50 · 1.61 | 0.55 (111 · 267) | 1.12 (143) |
| Durgan, the Hammerchant Drummer | 618 | 726 | 492 | 48.6% | -1.4 | 0.60 · 0.14 | 0.71 (54 · 465) | 0.64 (57) |
| Elowen, the Duskmere Novice | 586 | 712 | 292 | 43.8% | -6.2 | 1.27 · 0.49 | 1.11 (63 · 724) | 1.14 (69) |
| Faelan, the Thornheart Seedkeeper | 590 | 684 | 405 | 50.8% | +0.8 | 2.39 · 0.61 | 0.86 (80 · 510) | 0.87 (184) |
| Fennick, the Hollowfoot Cutpurse | 598 | 690 | 295 | 43.4% | -6.6 | 1.42 · 0.78 | 0.79 (36 · 511) | 0.92 (45) |
| Garrick, the Oathsworn Recruit | 620 | 697 | 350 | 45.9% | -4.1 | 1.04 · 0.47 | 0.93 (46 · 604) | 1.05 (67) |
| Gorran, the Ironhide Brawler | 590 | 683 | 289 | 44.7% | -5.3 | 1.87 · 0.63 | 0.86 (103 · 482) | 1.23 (101) |
| Gorza, the Ironhorn Scrapper | 612 | 696 | 296 | 48.2% | -1.8 | 3.21 · 0.67 | 0.93 (91 · 557) | 0.57 (91) |
| Grizzik, the Cinderfuse Tinkerer | 562 | 683 | 332 | 48.5% | -1.5 | 2.33 · 1.56 | 0.95 (64 · 588) | 0.69 (139) |
| Grusha, the Redmaw Bonecaster | 572 | 666 | 249 | 38.5% | -11.5 | 1.33 · 0.45 | 1.06 (55 · 648) | 1.08 (61) |
| Hester, the Cairnbound Initiate | 610 | 720 | 525 | 51.8% | +1.8 | 0.91 · 1.22 | 0.71 (70 · 439) | 0.55 (89) |
| Hilde, the Stonewatch Warden | 560 | 632 | 241 | 43.3% | -6.7 | 1.14 · 0.39 | 1.00 (79 · 554) | 0.98 (80) |
| Ilyra, the Thornwood Scout | 614 | 739 | 509 | 44.6% | -5.4 | 1.62 · 0.35 | 0.70 (37 · 477) | 0.79 (151) |
| Kestra, the Hoarfrost Apprentice | 576 | 662 | 489 | 48.5% | -1.5 | 1.07 · 0.67 | 0.59 (60 · 330) | 0.82 (76) |
| Maelis, the Wavecutter Spearfisher | 600 | 692 | 340 | 45.8% | -4.2 | 1.62 · 0.82 | 0.80 (42 · 513) | 1.02 (63) |
| Maren, the Lanternhall Busker | 662 | 773 | 457 | 47.2% | -2.8 | 1.00 · 0.48 | 0.82 (64 · 567) | 0.90 (144) |
| Mott, the Lichlamp Gravedigger | 580 | 680 | 440 | 43.8% | -6.2 | 1.89 · 0.30 | 0.93 (48 · 583) | 1.12 (167) |
| Neris, the Saltwhisper Novice | 550 | 660 | 371 | 47.7% | -2.3 | 1.60 · 0.28 | 0.94 (46 · 576) | 0.80 (123) |
| Nessa, the Deepdelver Tunneller | 582 | 676 | 230 | 48.6% | -1.4 | 2.35 · 0.97 | 1.01 (97 · 587) | 0.65 (64) |
| Oriel, the Reedsong Piper | 632 | 732 | 382 | 40.4% | -9.6 | 0.85 · 0.27 | 0.89 (48 · 607) | 0.75 (74) |
| Pell, the Cogwright Apprentice | 530 | 629 | 325 | 45.8% | -4.2 | 3.13 · 0.91 | 0.80 (38 · 464) | 0.86 (127) |
| Posy, the Tealeaf Reader | 644 | 756 | 322 | 38.8% | -11.2 | 0.95 · 0.30 | 0.90 (36 · 643) | 0.87 (50) |
| Quill, the Starglass Student | 582 | 664 | 419 | 47.6% | -2.4 | 0.92 · 1.09 | 0.76 (53 · 450) | 0.77 (75) |
| Ruk, the Dustrunner Scout | 544 | 645 | 384 | 53.5% | +3.5 | 3.99 · 1.26 | 0.69 (47 · 396) | 0.63 (82) |
| Snikkit, the Gutterknife Sneak | 632 | 735 | 438 | 42.5% | -7.5 | 0.71 · 0.33 | 0.66 (41 · 441) | 0.95 (57) |
| Tamsin, the Hearthmoor Novice | 624 | 705 | 299 | 48.0% | -2.0 | 1.26 · 0.40 | 0.96 (38 · 641) | 0.97 (61) |
| Tilda, the Cinderwick Prodigy | 574 | 650 | 408 | 46.6% | -3.4 | 2.05 · 1.03 | 0.61 (46 · 350) | 1.04 (56) |
| Tobin, the Hearthbell Acolyte | 600 | 706 | 347 | 42.5% | -7.5 | 1.10 · 0.29 | 0.90 (69 · 564) | 1.07 (70) |
| Vaelith, the Thornpact Oathtaker | 616 | 705 | 518 | 51.4% | +1.4 | 2.99 · 0.82 | 0.55 (114 · 276) | 0.82 (175) |
| Vessa, the Nightglass Cutthroat | 578 | 672 | 347 | 43.0% | -7.0 | 0.79 · 0.37 | 0.74 (38 · 456) | 0.66 (50) |
| Vix, the Ashbound Firestarter | 578 | 663 | 294 | 37.3% | -12.7 | 1.06 · 0.36 | 0.91 (31 · 570) | 0.99 (80) |

### Events

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Call to Arms | 594 | 667 | 527 | 41.6% | -8.4 | 1.23 · 0.01 | 0.21 (0 · 140) |
| Desperate Gambit | 604 | 696 | 594 | 56.4% | +6.4 | 2.95 · 0.00 | 0.13 (1 · 90) |
| Eruption | 564 | 661 | 440 | 48.8% | -1.2 | 0.86 · 1.63 | 0.41 (2 · 268) |
| Harvest Festival | 620 | 720 | 338 | 52.2% | +2.2 | 1.37 · 0.01 | 0.66 (0 · 478) |
| Knives in the Dark | 576 | 676 | 533 | 51.6% | +1.6 | 1.21 · 1.12 | 0.25 (12 · 159) |
| Market Day | 584 | 681 | 200 | 45.1% | -4.9 | 1.61 · 0.01 | 0.80 (0 · 544) |
| Rumour of Treasure | 600 | 681 | 454 | 49.2% | -0.8 | 2.61 · 0.01 | 0.41 (0 · 276) |
| Spring Tide | 528 | 621 | 412 | 45.2% | -4.8 | 0.63 · 0.00 | 0.34 (176 · 38) |
| Stampede | 596 | 668 | 452 | 50.7% | +0.7 | 1.34 · 0.00 | 0.42 (0 · 280) |
| The Long Winter | 588 | 669 | 503 | 46.5% | -3.5 | 0.71 · 0.09 | 0.26 (7 · 166) |
| War Drums | 590 | 662 | 504 | 49.4% | -0.6 | 0.87 · 0.01 | 0.28 (0 · 183) |

### Items

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) | Bought (Market · hand) |
|---|---|---|---|---|---|---|---|---|
| Banner of the Crownlands | 570 | 666 | 676 | 55.6% | +5.6 | 0.00 · 0.01 | 0.99 (368 · 289) | 503 · 173 |
| Cinderfeather Amulet | 568 | 668 | 680 | 49.0% | -1.0 | 0.00 · 0.00 | 0.96 (353 · 291) | 511 · 169 |
| Draught of Vigour | 592 | 666 | 1540 | 45.5% | -4.5 | 0.00 · 0.01 | 0.75 (33 · 469) | 1271 · 269 |
| Flask of Wildfire | 560 | 669 | 1994 | 52.4% | +2.4 | 0.00 · 1.54 | 0.41 (168 · 106) | 1528 · 466 |
| Healer's Salve | 570 | 651 | 1351 | 49.1% | -0.9 | 0.00 · 0.01 | 0.75 (22 · 464) | 1066 · 285 |
| Hoarfrost Wand | 558 | 661 | 419 | 53.5% | +3.5 | 0.00 · 0.03 | 1.14 (495 · 256) | 350 · 69 |
| Runed Blade | 626 | 719 | 954 | 55.2% | +5.3 | 0.00 · 0.01 | 0.72 (356 · 164) | 653 · 301 |
| Scroll of Recall | 604 | 706 | 414 | 46.5% | -3.4 | 0.00 · 0.00 | 1.16 (373 · 444) | 367 · 47 |
| Tidebrew Tonic | 640 | 743 | 1731 | 45.2% | -4.8 | 0.00 · 0.01 | 0.70 (27 · 490) | 1403 · 328 |
| Tower Shield | 548 | 643 | 1019 | 46.8% | -3.2 | 0.00 · 0.00 | 0.74 (181 · 292) | 760 · 259 |
| Venomglass Dagger | 600 | 699 | 1173 | 47.4% | -2.6 | 0.00 · 0.02 | 0.67 (181 · 285) | 873 · 300 |
| Warhorn of the Vanguard | 528 | 605 | 1716 | 50.3% | +0.3 | 0.00 · 0.01 | 0.43 (156 · 102) | 1298 · 418 |
| Whetstone | 586 | 647 | 2031 | 45.4% | -4.6 | 0.00 · 0.01 | 0.23 (27 · 122) | 1540 · 491 |
| Wraithbone Charm | 528 | 638 | 1231 | 49.6% | -0.4 | 0.00 · 0.02 | 0.50 (171 · 149) | 864 · 367 |

### Locations

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) |
|---|---|---|---|---|---|---|---|
| Emberfall Ruins | 616 | 698 | 433 | 59.0% | +9.0 | 0.00 · 0.01 | 0.72 (266 · 240) |
| Gallows Hill | 540 | 607 | 394 | 51.0% | +1.0 | 0.00 · 0.04 | 0.75 (157 · 301) |
| Ironroot Pass | 588 | 704 | 462 | 56.4% | +6.4 | 0.00 · 0.00 | 0.73 (177 · 338) |
| Mistveil Marshes | 570 | 673 | 253 | 56.0% | +6.0 | 0.00 · 0.02 | 1.09 (400 · 335) |
| Stormbreak Crags | 566 | 656 | 264 | 49.6% | -0.4 | 0.00 · 0.02 | 1.02 (392 · 275) |
| The Glass Dunes | 642 | 753 | 329 | 54.0% | +4.0 | 0.00 · 0.03 | 0.99 (320 · 424) |
| The Hollow Hills | 628 | 726 | 424 | 54.1% | +4.1 | 0.00 · 0.02 | 0.82 (204 · 391) |
| The Rimefields | 542 | 625 | 430 | 54.0% | +4.0 | 0.00 · 0.00 | 0.67 (140 · 276) |
| The Sunlit Shrine | 616 | 722 | 427 | 59.7% | +9.7 | 0.00 · 0.01 | 0.78 (294 · 268) |
| The Thundering Plains | 536 | 626 | 240 | 57.7% | +7.7 | 0.00 · 0.01 | 1.01 (334 · 300) |

### Monsters

| Card | In decks | Drawn | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw (unplayable · held) | Life, Rounds |
|---|---|---|---|---|---|---|---|---|
| Barrow Wisp | 576 | 648 | 364 | 41.9% | -8.1 | 2.07 · 1.12 | 0.89 (149 · 426) | 1.84 (143) |
| Boulderback Runt | 584 | 696 | 446 | 41.6% | -8.4 | 3.03 · 1.69 | 0.77 (152 · 384) | 1.92 (191) |
| Bramblehog Hoglet | 624 | 713 | 432 | 43.6% | -6.4 | 1.45 · 0.69 | 0.71 (114 · 394) | 1.80 (122) |
| Brassbound Windup | 598 | 691 | 443 | 59.5% | +9.5 | 5.40 · 1.33 | 0.69 (106 · 374) | 1.27 (184) |
| Cairn Risen | 590 | 690 | 371 | 53.8% | +3.8 | 3.12 · 1.53 | 0.76 (204 · 323) | 2.71 (203) |
| Cairnlight Wisp | 610 | 705 | 486 | 45.2% | -4.8 | 2.10 · 0.97 | 0.64 (129 · 325) | 1.47 (80) |
| Cinderborn Spark | 574 | 663 | 444 | 44.2% | -5.8 | 1.87 · 0.76 | 0.70 (141 · 325) | 1.23 (80) |
| Cogforged Sentry | 556 | 631 | 283 | 57.1% | +7.1 | 6.51 · 1.52 | 0.97 (204 · 408) | 1.58 (209) |
| Fathomless Spawn | 580 | 682 | 356 | 45.5% | -4.5 | 2.53 · 1.38 | 0.85 (212 · 367) | 2.13 (212) |
| Frosthewn Youngling | 566 | 646 | 315 | 42.5% | -7.5 | 2.56 · 1.37 | 0.88 (195 · 373) | 2.08 (212) |
| Gloamtide Lurker | 630 | 759 | 515 | 43.5% | -6.5 | 1.83 · 0.92 | 0.75 (175 · 391) | 1.73 (167) |
| Gloomfang Whelp | 594 | 699 | 429 | 47.8% | -2.2 | 2.26 · 1.12 | 0.66 (141 · 317) | 1.52 (130) |
| Ironclaw Cub | 558 | 644 | 333 | 45.7% | -4.3 | 2.49 · 1.08 | 0.96 (141 · 476) | 1.98 (147) |
| Mirefang Spiderling | 566 | 654 | 391 | 47.1% | -2.9 | 1.98 · 1.10 | 0.65 (104 · 321) | 1.43 (80) |
| Mossback Sapling | 592 | 680 | 442 | 43.4% | -6.6 | 2.18 · 0.99 | 0.80 (211 · 336) | 1.40 (146) |
| Rime Sprite | 558 | 651 | 279 | 43.7% | -6.3 | 2.25 · 1.13 | 0.95 (191 · 429) | 2.19 (160) |
| Rimebound Thrall | 612 | 687 | 410 | 44.7% | -5.3 | 2.95 · 1.19 | 0.77 (181 · 347) | 2.92 (352) |
| Skyreach Wyvernling | 570 | 632 | 460 | 51.1% | +1.1 | 3.10 · 1.30 | 0.68 (135 · 297) | 1.30 (127) |
| Stonehide Hatchling | 558 | 641 | 303 | 45.1% | -4.9 | 3.03 · 1.39 | 0.86 (188 · 365) | 2.34 (201) |
| Stormcrest Hatchling | 610 | 712 | 500 | 45.2% | -4.8 | 2.75 · 1.19 | 0.77 (187 · 361) | 1.10 (124) |
| The Ashen Wyrm | 608 | 606 | 287 | 48.4% | -1.6 | 5.43 · 1.35 | 0.90 (495 · 49) | 1.35 (199) |
| The Deepmaw | 558 | 558 | 220 | 43.7% | -6.3 | 3.50 · 0.87 | 0.96 (449 · 89) | 1.54 (177) |
| The Mere-Queen | 592 | 591 | 264 | 45.0% | -5.0 | 3.19 · 0.89 | 0.96 (497 · 70) | 1.24 (116) |

## Keywords and triggers

Over all the cards that carry each (in any form, at any Level, or on a "Prime:" line).

| Keyword or trigger | Cards | Plays | Win rate | Edge | Renown/play (own · defeats) | Stuck/draw | Life, Rounds |
|---|---|---|---|---|---|---|---|
| On dawn | 3 | 890 | 54.7% | +4.7 | 1.93 · 0.64 | 0.90 | 1.38 |
| inspire | 5 | 2238 | 53.5% | +3.5 | 2.08 · 0.55 | 0.64 | 0.85 |
| On attack | 5 | 2255 | 53.0% | +3.0 | 2.56 · 0.79 | 0.53 | 1.21 |
| tinker | 5 | 1679 | 52.3% | +2.3 | 4.15 · 1.21 | 0.87 | 0.92 |
| shield | 11 | 3763 | 52.1% | +2.1 | 2.58 · 0.79 | 0.84 | 1.09 |
| shroud | 4 | 1301 | 50.1% | +0.1 | 3.18 · 0.96 | 0.85 | 1.28 |
| undying | 2 | 781 | 49.0% | -1.0 | 3.03 · 1.35 | 0.77 | 2.75 |
| overrun | 5 | 1778 | 48.7% | -1.3 | 2.90 · 1.03 | 0.81 | 1.02 |
| cleave | 3 | 1017 | 48.7% | -1.3 | 2.98 · 1.30 | 0.87 | 1.13 |
| armour | 10 | 3061 | 48.7% | -1.3 | 2.67 · 1.03 | 0.89 | 1.43 |
| ambush | 12 | 4711 | 48.5% | -1.5 | 2.40 · 1.07 | 0.70 | 1.05 |
| ward | 18 | 6871 | 48.1% | -1.9 | 1.75 · 0.71 | 0.81 | 1.10 |
| siege | 5 | 1746 | 47.7% | -2.2 | 2.93 · 1.04 | 0.87 | 1.01 |
| drain | 5 | 2400 | 47.6% | -2.4 | 2.04 · 1.04 | 0.70 | 1.20 |
| On summon | 40 | 15556 | 47.5% | -2.5 | 2.12 · 0.86 | 0.80 | 1.03 |
| regrow | 3 | 1208 | 47.3% | -2.7 | 1.81 · 0.54 | 0.84 | 1.21 |
| soaring | 4 | 1634 | 47.1% | -2.9 | 2.55 · 1.07 | 0.79 | 1.13 |
| venom | 1 | 391 | 47.1% | -2.9 | 1.98 · 1.10 | 0.65 | 1.43 |
| On conquest | 2 | 752 | 47.0% | -3.0 | 1.80 · 0.47 | 0.88 | 0.99 |
| riposte | 4 | 1425 | 46.9% | -3.1 | 2.21 · 0.99 | 0.82 | 1.89 |
| On triumph | 6 | 2378 | 46.2% | -3.8 | 1.90 · 0.97 | 0.71 | 1.01 |
| chill | 3 | 1178 | 46.0% | -4.0 | 2.00 · 0.96 | 0.77 | 1.25 |
| On rally | 3 | 1115 | 44.5% | -5.5 | 0.80 · 0.24 | 0.86 | 0.74 |
| veiled | 3 | 1280 | 44.3% | -5.7 | 1.75 · 0.86 | 0.71 | 1.35 |
| On retain | 1 | 295 | 43.4% | -6.6 | 1.42 · 0.78 | 0.79 | 0.92 |
| On defeat | 2 | 804 | 43.0% | -7.0 | 1.97 · 0.67 | 0.91 | 1.43 |
| patient | 3 | 1056 | 42.0% | -8.0 | 1.55 · 0.64 | 0.94 | 1.14 |
| frenzy | 2 | 627 | 41.7% | -8.3 | 1.82 · 0.74 | 0.93 | 1.44 |
| On wounded | 2 | 609 | 40.0% | -10.0 | 1.84 · 0.88 | 0.89 | 1.33 |
| On dusk | 1 | 249 | 38.5% | -11.5 | 1.33 · 0.45 | 1.06 | 1.08 |

