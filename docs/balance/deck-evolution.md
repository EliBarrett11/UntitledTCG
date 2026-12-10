# DS1: the deck-evolution study (stage BP2)

> **Read with care.** The decks evolve against each other with the game's AI playing both sides, so "strong" means strong *for this AI against these decks*. A card the AI plays badly will look weak here whatever its real strength. These figures point to where to look; they aren't verdicts.

Written by `tools/deck-evolve.mjs`. **20 independent runs**, each from 32 fresh random legal decks; each generation every deck played 4 random opponents, twice each with the seats swapped (8 games), and the top half survived (fitness: win rate over all the deck's games so far, drawn toward 50% by 8 games' worth). The bottom half were replaced by mutated survivors (1–3 cards swapped; a quarter from a crossover of two survivors first). 40,960 matches in all, 20 runs × population 32 × 4 opponents (8 games a generation) × 16 generations = 40,960 matches, runs in parallel on 4 workers: 158.5 min for runs 1–12, then a container restart, then 95.2 min for runs 13–20 (resumed from the runs file); about 4.2 hours of run time. **320 final decks**: the top half of each run's last generation.

| Run (seed) | Generations | Stopped early | Matches | Best deck's win rate (games) | Top half's mean win rate |
|---|---|---|---|---|---|
| 1 | 16 | no | 2048 | 75.0% (64) | 66.5% |
| 2 | 16 | no | 2048 | 81.3% (16) | 65.9% |
| 3 | 16 | no | 2048 | 87.5% (16) | 65.6% |
| 4 | 16 | no | 2048 | 87.5% (24) | 69.6% |
| 5 | 16 | no | 2048 | 72.2% (72) | 65.8% |
| 6 | 16 | no | 2048 | 75.0% (40) | 66.1% |
| 7 | 16 | no | 2048 | 81.3% (16) | 69.9% |
| 8 | 16 | no | 2048 | 100.0% (8) | 67.1% |
| 9 | 16 | no | 2048 | 87.5% (8) | 65.3% |
| 10 | 16 | no | 2048 | 75.0% (48) | 69.1% |
| 11 | 16 | no | 2048 | 75.0% (24) | 66.5% |
| 12 | 16 | no | 2048 | 100.0% (8) | 70.9% |
| 13 | 16 | no | 2048 | 100.0% (8) | 66.4% |
| 14 | 16 | no | 2048 | 78.1% (32) | 66.9% |
| 15 | 16 | no | 2048 | 87.5% (16) | 69.3% |
| 16 | 16 | no | 2048 | 79.2% (24) | 69.2% |
| 17 | 16 | no | 2048 | 72.9% (48) | 66.1% |
| 18 | 16 | no | 2048 | 93.8% (16) | 68.2% |
| 19 | 16 | no | 2048 | 82.5% (40) | 65.7% |
| 20 | 16 | no | 2048 | 75.0% (24) | 68.8% |

## 1. Inclusion rate per card

*Inclusion*: the share of the 320 final decks that hold the card. *Copies*: its copies in all final decks, as a share of its rarity limit in every deck. *Random*: the inclusion in the random starting decks, for comparison (about 19.2% on average). *Runs*: in how many of the 20 runs' final decks it appears.

| # | Card | Type | Rarity (limit) | Inclusion | Copies | Random | Runs |
|---|---|---|---|---|---|---|---|
| 1 | The Drowned Fleet | Campaign | Epic (1) | 79.1% | 79.1% | 19.2% | 19 |
| 2 | Cogforged Sentry | Monster | Common (3) | 48.8% | 23.4% | 22.3% | 17 |
| 3 | Kestra, the Hoarfrost Apprentice | Character | Rare (2) | 41.9% | 25.0% | 19.1% | 13 |
| 4 | Ruk, the Dustrunner Scout | Character | Rare (2) | 38.4% | 22.2% | 22.0% | 13 |
| 5 | The Bounty Board | Campaign | Rare (1) | 37.5% | 37.5% | 20.0% | 13 |
| 6 | Light Fingers | Event | Rare (2) | 37.2% | 22.2% | 17.5% | 15 |
| 7 | The Hollow Hills | Location | Epic (1) | 36.3% | 36.3% | 20.6% | 14 |
| 8 | The Grove Accord | Campaign | Epic (1) | 35.3% | 35.3% | 19.5% | 14 |
| 9 | Ironroot Pass | Location | Common (3) | 35.0% | 13.1% | 19.4% | 13 |
| 10 | Manoeuvre | Action | Rare (2) | 34.7% | 19.1% | 17.3% | 14 |
| 11 | Living Stone | Action | Common (3) | 34.7% | 14.4% | 18.8% | 12 |
| 12 | Gloomfang Whelp | Monster | Common (3) | 33.4% | 16.1% | 19.5% | 14 |
| 13 | Firebolt | Action | Common (3) | 31.9% | 15.1% | 20.8% | 12 |
| 14 | Stonehide Hatchling | Monster | Rare (2) | 31.3% | 17.7% | 19.2% | 15 |
| 15 | The Barrow Mounds | Location | Epic (1) | 30.9% | 30.9% | 22.3% | 11 |
| 16 | Runeburst | Action | Rare (2) | 30.9% | 19.2% | 22.2% | 12 |
| 17 | Glass Veil | Action | Epic (1) | 30.3% | 30.3% | 19.7% | 13 |
| 18 | Rimebound Thrall | Monster | Epic (1) | 30.3% | 30.3% | 17.7% | 15 |
| 19 | Ravener Spawn | Monster | Rare (2) | 30.0% | 17.7% | 21.4% | 14 |
| 20 | The Smuggler's Run | Campaign | Rare (1) | 29.4% | 29.4% | 17.5% | 14 |
| 21 | Hushwing Owlet | Monster | Epic (1) | 29.4% | 29.4% | 19.8% | 12 |
| 22 | The Riven Spire | Location | Rare (2) | 29.1% | 16.1% | 18.4% | 14 |
| 23 | Second Wind | Action | Common (3) | 28.7% | 11.7% | 21.4% | 15 |
| 24 | Spring Tide | Event | Epic (1) | 28.4% | 28.4% | 20.0% | 13 |
| 25 | Barrow Wisp | Monster | Rare (2) | 27.8% | 14.7% | 21.1% | 13 |
| 26 | Elowen, the Duskmere Novice | Character | Rare (2) | 27.5% | 17.2% | 18.6% | 12 |
| 27 | Flask of Wildfire | Item | Rare (2) | 27.5% | 16.9% | 19.8% | 12 |
| 28 | Steel Answer | Action | Common (3) | 27.2% | 11.7% | 20.2% | 15 |
| 29 | Ironclaw Cub | Monster | Common (3) | 27.2% | 10.5% | 20.2% | 13 |
| 30 | Cinderfeather Amulet | Item | Epic (1) | 26.9% | 26.9% | 21.7% | 15 |
| 31 | The Rimefields | Location | Rare (2) | 26.9% | 14.4% | 18.9% | 12 |
| 32 | Grave Pact | Action | Epic (1) | 25.6% | 25.6% | 15.9% | 14 |
| 33 | Drillmaster's Whistle | Item | Common (3) | 25.6% | 9.3% | 20.9% | 11 |
| 34 | Fathomless Spawn | Monster | Rare (2) | 25.3% | 15.9% | 18.9% | 12 |
| 35 | The Glass Dunes | Location | Rare (2) | 25.0% | 13.9% | 22.0% | 10 |
| 36 | Hexfire | Action | Rare (2) | 25.0% | 13.3% | 18.9% | 14 |
| 37 | Brassbound Windup | Monster | Common (3) | 25.0% | 10.3% | 18.0% | 13 |
| 38 | Boulderback Runt | Monster | Rare (2) | 24.7% | 14.8% | 18.4% | 10 |
| 39 | Vastwing Calf | Monster | Rare (2) | 24.7% | 14.2% | 19.2% | 10 |
| 40 | Merchant's Ledger | Item | Rare (2) | 24.4% | 16.7% | 20.6% | 11 |
| 41 | Wraithbone Charm | Item | Rare (2) | 24.4% | 13.6% | 20.9% | 10 |
| 42 | Shield Wall | Action | Common (3) | 24.4% | 8.6% | 20.6% | 11 |
| 43 | Gorran, the Ironhide Brawler | Character | Common (3) | 24.4% | 8.4% | 20.0% | 12 |
| 44 | Duelist's Rapier | Item | Rare (2) | 24.1% | 13.0% | 18.9% | 12 |
| 45 | Mirefang Spiderling | Monster | Common (3) | 24.1% | 9.7% | 16.7% | 14 |
| 46 | Eruption | Event | Epic (1) | 23.8% | 23.8% | 20.3% | 14 |
| 47 | The Stormspire | Location | Rare (2) | 23.8% | 13.0% | 18.9% | 15 |
| 48 | Gloamtide Lurker | Monster | Epic (1) | 23.4% | 23.4% | 21.1% | 14 |
| 49 | Intercepted Letter | Event | Common (3) | 23.4% | 8.9% | 18.1% | 8 |
| 50 | Pell, the Cogwright Apprentice | Character | Common (3) | 23.4% | 8.3% | 19.5% | 11 |
| 51 | The Thundering Plains | Location | Rare (2) | 22.8% | 13.6% | 18.1% | 10 |
| 52 | Caddoc, the Gallant Squire | Character | Common (3) | 22.2% | 8.3% | 15.3% | 14 |
| 53 | Grizzik, the Cinderfuse Tinkerer | Character | Rare (2) | 21.9% | 11.4% | 20.3% | 12 |
| 54 | Frost Lance | Action | Common (3) | 21.9% | 7.6% | 16.7% | 10 |
| 55 | Vaelith, the Thornpact Oathtaker | Character | Rare (2) | 20.9% | 14.8% | 18.1% | 11 |
| 56 | The Watchtower | Location | Rare (2) | 20.9% | 12.5% | 18.8% | 12 |
| 57 | The Ember Crown | Campaign | Legendary (1) | 20.6% | 20.6% | 17.7% | 10 |
| 58 | Hoarfrost Wand | Item | Epic (1) | 20.6% | 20.6% | 21.6% | 12 |
| 59 | Oriel, the Reedsong Piper | Character | Rare (2) | 20.6% | 10.9% | 20.2% | 12 |
| 60 | Hunter's Snare | Action | Rare (2) | 20.6% | 10.8% | 17.7% | 12 |
| 61 | Bastion Golemling | Monster | Common (3) | 20.6% | 8.8% | 18.9% | 11 |
| 62 | Sanctuary | Action | Epic (1) | 20.3% | 20.3% | 19.7% | 13 |
| 63 | Emberfall Ruins | Location | Rare (2) | 20.3% | 10.9% | 19.5% | 11 |
| 64 | Rusk, the Saltbrush Cutpurse | Character | Rare (2) | 20.3% | 10.5% | 21.3% | 9 |
| 65 | Snikkit, the Gutterknife Sneak | Character | Common (3) | 20.3% | 8.4% | 20.8% | 10 |
| 66 | Venomglass Dagger | Item | Rare (2) | 20.0% | 12.3% | 19.5% | 10 |
| 67 | Victors' Feast | Event | Rare (2) | 20.0% | 11.6% | 18.6% | 11 |
| 68 | Thalen, the Rimeshot Scout | Character | Rare (2) | 20.0% | 10.5% | 16.4% | 10 |
| 69 | Gallows Hill | Location | Common (3) | 20.0% | 8.3% | 18.3% | 12 |
| 70 | War Drums | Event | Common (3) | 20.0% | 7.3% | 18.1% | 16 |
| 71 | Tower Shield | Item | Rare (2) | 19.7% | 10.3% | 18.6% | 13 |
| 72 | Market Day | Event | Common (3) | 19.7% | 7.7% | 19.4% | 8 |
| 73 | Vessa, the Nightglass Cutthroat | Character | Epic (1) | 19.4% | 19.4% | 20.5% | 10 |
| 74 | Cairnlight Wisp | Monster | Epic (1) | 19.4% | 19.4% | 20.3% | 9 |
| 75 | Frosthewn Youngling | Monster | Rare (2) | 19.4% | 11.7% | 19.5% | 9 |
| 76 | Tor Giant Youngling | Monster | Common (3) | 19.4% | 6.7% | 19.8% | 9 |
| 77 | Cinderborn Spark | Monster | Rare (2) | 19.1% | 12.5% | 18.3% | 14 |
| 78 | Shoulder Charge | Action | Common (3) | 19.1% | 7.7% | 19.4% | 11 |
| 79 | The Sunlit Shrine | Location | Common (3) | 19.1% | 6.4% | 19.2% | 11 |
| 80 | Lioren, the Moonreed Lyrist | Character | Epic (1) | 18.8% | 18.8% | 17.2% | 13 |
| 81 | The Long Winter | Event | Rare (2) | 18.8% | 10.9% | 18.9% | 9 |
| 82 | Smoke and Mirrors | Action | Rare (2) | 18.8% | 10.8% | 19.2% | 9 |
| 83 | Maelis, the Wavecutter Spearfisher | Character | Common (3) | 18.8% | 6.9% | 17.7% | 10 |
| 84 | Brenna, the Deepforge Acolyte | Character | Common (3) | 18.8% | 6.4% | 16.9% | 8 |
| 85 | A Good Bargain | Event | Common (3) | 18.8% | 6.3% | 19.5% | 9 |
| 86 | Garrick, the Oathsworn Recruit | Character | Rare (2) | 18.4% | 9.8% | 20.6% | 10 |
| 87 | Forced March | Event | Common (3) | 18.4% | 8.6% | 20.2% | 13 |
| 88 | Corvin, the Ashen Spire Apprentice | Character | Common (3) | 18.4% | 7.1% | 17.8% | 11 |
| 89 | The Silver Market | Location | Rare (2) | 18.1% | 10.2% | 20.3% | 14 |
| 90 | Tilda, the Cinderwick Prodigy | Character | Rare (2) | 18.1% | 9.5% | 19.5% | 13 |
| 91 | Fleetfoot Boots | Item | Common (3) | 17.8% | 6.1% | 17.3% | 10 |
| 92 | The Barrow Vigil | Campaign | Rare (1) | 17.5% | 17.5% | 16.3% | 8 |
| 93 | Sarrow, the Brushfang Prowler | Character | Rare (2) | 17.5% | 9.7% | 19.1% | 11 |
| 94 | Bramwell, the Hedgewarden Slinger | Character | Common (3) | 17.5% | 7.1% | 19.4% | 10 |
| 95 | Stormcrest Hatchling | Monster | Rare (2) | 17.2% | 10.2% | 19.1% | 10 |
| 96 | Volley | Action | Rare (2) | 17.2% | 9.7% | 18.9% | 9 |
| 97 | Runed Blade | Item | Rare (2) | 17.2% | 9.2% | 20.0% | 11 |
| 98 | Last Rites | Event | Common (3) | 17.2% | 7.6% | 17.8% | 10 |
| 99 | Call to Arms | Event | Common (3) | 17.2% | 6.7% | 19.2% | 8 |
| 100 | Raise the Banners | Event | Rare (2) | 16.9% | 9.4% | 22.2% | 10 |
| 101 | The Ashen Wyrm | Monster | Legendary (1) | 16.6% | 16.6% | 21.7% | 12 |
| 102 | Faelan, the Thornheart Seedkeeper | Character | Rare (2) | 16.6% | 9.8% | 20.3% | 10 |
| 103 | Strangleroot Sapling | Monster | Rare (2) | 16.6% | 9.1% | 19.2% | 7 |
| 104 | Stampede | Event | Rare (2) | 16.6% | 8.8% | 18.9% | 7 |
| 105 | Neris, the Saltwhisper Novice | Character | Common (3) | 16.6% | 7.8% | 20.5% | 13 |
| 106 | Updraft | Action | Common (3) | 16.6% | 6.6% | 20.2% | 10 |
| 107 | Stormbreak Crags | Location | Epic (1) | 16.3% | 16.3% | 19.1% | 8 |
| 108 | Scrying Pool | Event | Rare (2) | 16.3% | 10.3% | 21.6% | 9 |
| 109 | Wild Growth | Action | Rare (2) | 16.3% | 8.8% | 20.2% | 10 |
| 110 | Rime Sprite | Monster | Epic (1) | 15.9% | 15.9% | 18.0% | 10 |
| 111 | Draught of Vigour | Item | Common (3) | 15.9% | 5.8% | 19.4% | 9 |
| 112 | Knives in the Dark | Event | Common (3) | 15.9% | 5.7% | 20.8% | 9 |
| 113 | Blood Pact | Action | Epic (1) | 15.6% | 15.6% | 18.6% | 11 |
| 114 | Night Raid | Action | Rare (2) | 15.6% | 8.4% | 18.0% | 10 |
| 115 | Grappling Hook | Item | Common (3) | 15.6% | 6.1% | 20.8% | 12 |
| 116 | Call the Militia | Event | Common (3) | 15.6% | 5.3% | 20.0% | 9 |
| 117 | Posy, the Tealeaf Reader | Character | Rare (2) | 15.3% | 8.6% | 19.7% | 8 |
| 118 | Heartwood Seed | Item | Rare (2) | 15.3% | 7.8% | 20.5% | 10 |
| 119 | Granite Charm | Item | Common (3) | 15.3% | 6.0% | 16.6% | 10 |
| 120 | Fennick, the Hollowfoot Cutpurse | Character | Common (3) | 15.0% | 6.0% | 17.2% | 7 |
| 121 | Gorza, the Ironhorn Scrapper | Character | Common (3) | 15.0% | 6.0% | 19.4% | 10 |
| 122 | Brewmaster's Stout | Item | Common (3) | 15.0% | 5.8% | 18.3% | 14 |
| 123 | Marching Song | Event | Common (3) | 15.0% | 5.1% | 19.1% | 9 |
| 124 | Chain Lightning | Action | Epic (1) | 14.7% | 14.7% | 17.7% | 8 |
| 125 | Dispel | Action | Epic (1) | 14.7% | 14.7% | 19.8% | 8 |
| 126 | Cursed Crown | Item | Rare (2) | 14.4% | 7.7% | 18.9% | 12 |
| 127 | Heirloom Blade | Item | Rare (2) | 14.4% | 7.5% | 19.5% | 6 |
| 128 | Landslide | Event | Rare (2) | 14.4% | 7.5% | 18.6% | 12 |
| 129 | Warhorn of the Vanguard | Item | Rare (2) | 14.4% | 7.3% | 18.0% | 11 |
| 130 | Bramblehog Hoglet | Monster | Common (3) | 14.4% | 4.8% | 16.7% | 8 |
| 131 | The Realms United | Campaign | Legendary (1) | 13.8% | 13.8% | 17.0% | 8 |
| 132 | Tobin, the Hearthbell Acolyte | Character | Rare (2) | 13.8% | 8.3% | 19.1% | 8 |
| 133 | Tamber, the Hillhold Sentry | Character | Rare (2) | 13.8% | 7.2% | 20.9% | 11 |
| 134 | Hilde, the Stonewatch Warden | Character | Rare (2) | 13.8% | 7.0% | 19.8% | 9 |
| 135 | Bryony, the Bramblewick Gardener | Character | Rare (2) | 13.8% | 6.9% | 19.2% | 9 |
| 136 | Tidebrew Tonic | Item | Common (3) | 13.8% | 4.9% | 20.5% | 12 |
| 137 | Mending Prayer | Action | Common (3) | 13.8% | 4.7% | 19.7% | 9 |
| 138 | The Deepmaw | Monster | Legendary (1) | 13.4% | 13.4% | 18.0% | 9 |
| 139 | Pip, the Copperkettle Peddler | Character | Rare (2) | 13.4% | 7.5% | 19.1% | 8 |
| 140 | Mistveil Marshes | Location | Rare (2) | 13.4% | 7.0% | 20.8% | 9 |
| 141 | Desperate Gambit | Event | Rare (2) | 13.4% | 6.7% | 18.8% | 11 |
| 142 | Viper's Kiss | Item | Common (3) | 13.4% | 4.7% | 17.8% | 9 |
| 143 | Parry | Action | Common (3) | 13.1% | 4.7% | 20.6% | 8 |
| 144 | Grimble, the Ashpot Brewer | Character | Rare (2) | 12.8% | 6.4% | 19.5% | 11 |
| 145 | Stand Fast | Event | Common (3) | 12.8% | 4.4% | 19.8% | 9 |
| 146 | Skyreach Wyvernling | Monster | Rare (2) | 12.5% | 8.1% | 16.9% | 4 |
| 147 | Rumour of Treasure | Event | Rare (2) | 12.5% | 6.6% | 18.6% | 7 |
| 148 | Harvest Festival | Event | Common (3) | 12.5% | 4.7% | 19.4% | 11 |
| 149 | Whetstone | Item | Common (3) | 12.5% | 4.4% | 18.1% | 8 |
| 150 | Foresight | Action | Rare (2) | 12.2% | 8.4% | 20.5% | 5 |
| 151 | Skreel, the Brinepact Initiate | Character | Rare (2) | 12.2% | 6.3% | 22.7% | 9 |
| 152 | Cairn Risen | Monster | Common (3) | 12.2% | 5.9% | 21.4% | 12 |
| 153 | Banner of the Crownlands | Item | Rare (2) | 11.9% | 6.7% | 21.3% | 10 |
| 154 | Thunderhead Gust | Monster | Common (3) | 11.9% | 4.6% | 18.9% | 10 |
| 155 | Vix, the Ashbound Firestarter | Character | Epic (1) | 11.6% | 11.6% | 16.9% | 9 |
| 156 | Ysra, the Tidemark Augur | Character | Epic (1) | 11.3% | 11.3% | 21.1% | 6 |
| 157 | Torva, the Runeforge Apprentice | Character | Epic (1) | 11.3% | 11.3% | 19.2% | 9 |
| 158 | Mossback Sapling | Monster | Rare (2) | 11.3% | 6.1% | 21.6% | 6 |
| 159 | War Chant | Action | Common (3) | 11.3% | 5.3% | 18.1% | 7 |
| 160 | The Mere-Queen | Monster | Legendary (1) | 10.9% | 10.9% | 16.9% | 7 |
| 161 | Shatter | Action | Epic (1) | 10.9% | 10.9% | 20.0% | 9 |
| 162 | Raze | Event | Rare (2) | 10.9% | 5.8% | 20.9% | 8 |
| 163 | Tamsin, the Hearthmoor Novice | Character | Common (3) | 10.9% | 5.3% | 17.5% | 5 |
| 164 | Ilyra, the Thornwood Scout | Character | Common (3) | 10.9% | 3.6% | 18.6% | 6 |
| 165 | Orra, the Cinderstone Tender | Character | Rare (2) | 10.6% | 5.9% | 23.3% | 8 |
| 166 | Healer's Salve | Item | Common (3) | 10.6% | 4.0% | 20.9% | 8 |
| 167 | Ghazra, the Warbanner Bodyguard | Character | Epic (1) | 10.3% | 10.3% | 17.7% | 9 |
| 168 | Gloamsprite Wisp | Monster | Epic (1) | 10.3% | 10.3% | 18.1% | 9 |
| 169 | Aveline, the Dawnlight Novice | Character | Common (3) | 10.3% | 4.4% | 21.3% | 6 |
| 170 | Smoke Pellet | Item | Common (3) | 10.3% | 3.9% | 20.9% | 6 |
| 171 | Veteran's Counsel | Event | Common (3) | 10.3% | 3.4% | 20.9% | 8 |
| 172 | Nessa, the Deepdelver Tunneller | Character | Epic (1) | 9.4% | 9.4% | 19.1% | 6 |
| 173 | Whispered Slander | Event | Rare (2) | 9.4% | 5.0% | 15.8% | 8 |
| 174 | Cinderwasp Brood | Monster | Rare (2) | 9.4% | 4.8% | 19.1% | 11 |
| 175 | Vesna, the Gravebind Acolyte | Character | Epic (1) | 9.1% | 9.1% | 18.0% | 8 |
| 176 | Brakka, the Rimeguard Shieldbearer | Character | Rare (2) | 9.1% | 4.8% | 18.3% | 5 |
| 177 | Durgan, the Hammerchant Drummer | Character | Rare (2) | 9.1% | 4.8% | 15.9% | 7 |
| 178 | Siege Ladders | Action | Rare (2) | 8.8% | 4.5% | 22.0% | 10 |
| 179 | Ketta, the Emberforge Hothead | Character | Epic (1) | 8.1% | 8.1% | 18.8% | 5 |
| 180 | Grusha, the Redmaw Bonecaster | Character | Rare (2) | 8.1% | 4.2% | 17.5% | 8 |
| 181 | Lady Corwen's Commission | Campaign | Legendary (1) | 7.8% | 7.8% | 19.8% | 7 |
| 182 | Scroll of Recall | Item | Epic (1) | 7.5% | 7.5% | 16.3% | 7 |
| 183 | Muster | Action | Rare (2) | 7.5% | 3.8% | 18.9% | 6 |
| 184 | The Drovers' Road | Location | Common (3) | 7.5% | 2.6% | 20.0% | 4 |
| 185 | Hester, the Cairnbound Initiate | Character | Epic (1) | 6.9% | 6.9% | 16.4% | 5 |
| 186 | Mott, the Lichlamp Gravedigger | Character | Epic (1) | 6.3% | 6.3% | 18.9% | 5 |
| 187 | The Siege of Greywater | Campaign | Epic (1) | 5.6% | 5.6% | 16.3% | 7 |
| 188 | Quill, the Starglass Student | Character | Common (3) | 5.6% | 2.1% | 18.3% | 6 |
| 189 | Maren, the Lanternhall Busker | Character | Rare (2) | 4.4% | 2.3% | 18.1% | 4 |
| 190 | Close Ranks | Action | Rare (2) | 4.4% | 2.2% | 18.4% | 2 |
| 191 | Hex of Forgetting | Event | Rare (2) | 3.8% | 1.9% | 20.2% | 4 |
| 192 | Bright Omens | Event | Rare (2) | 2.5% | 1.7% | 18.4% | 4 |

## 2. Ignored cards (in under 2% of final decks)

None.

## 3. Pairs and clusters

*Lift*: how much more often the two appear together than their inclusion rates alone predict (1 = chance). Pairs found together in at least 16 final decks *and in at least 4 different runs*: a run's final decks are close relatives (section 5), so a pair seen in only one or two runs is one lineage's habit, not a pairing evolution keeps finding.

| Card | Card | Together | Lift | Runs |
|---|---|---|---|---|
| Hilde, the Stonewatch Warden | Foresight | 25 | 4.66 | 4 |
| Corvin, the Ashen Spire Apprentice | Muster | 20 | 4.52 | 4 |
| Call to Arms | Orra, the Cinderstone Tender | 23 | 3.94 | 5 |
| Marching Song | Vix, the Ashbound Firestarter | 21 | 3.78 | 4 |
| Brewmaster's Stout | War Chant | 20 | 3.70 | 4 |
| Raise the Banners | Durgan, the Hammerchant Drummer | 18 | 3.68 | 4 |
| Maelis, the Wavecutter Spearfisher | Vix, the Ashbound Firestarter | 25 | 3.60 | 4 |
| Tamber, the Hillhold Sentry | Veteran's Counsel | 16 | 3.53 | 5 |
| Vessa, the Nightglass Cutthroat | Lady Corwen's Commission | 17 | 3.51 | 5 |
| Hoarfrost Wand | Raze | 25 | 3.46 | 5 |
| Knives in the Dark | Call the Militia | 27 | 3.39 | 5 |
| Garrick, the Oathsworn Recruit | Vesna, the Gravebind Acolyte | 18 | 3.37 | 4 |
| Neris, the Saltwhisper Novice | Vesna, the Gravebind Acolyte | 16 | 3.33 | 4 |
| Mirefang Spiderling | Mott, the Lichlamp Gravedigger | 16 | 3.32 | 4 |
| Strangleroot Sapling | Ilyra, the Thornwood Scout | 19 | 3.28 | 4 |
| Cinderborn Spark | Dispel | 29 | 3.24 | 6 |
| Last Rites | Mossback Sapling | 20 | 3.23 | 4 |
| Tamber, the Hillhold Sentry | Mossback Sapling | 16 | 3.23 | 4 |
| Forced March | Brakka, the Rimeguard Shieldbearer | 17 | 3.18 | 4 |
| Call to Arms | Tobin, the Hearthbell Acolyte | 24 | 3.17 | 4 |
| Scrying Pool | Cairn Risen | 20 | 3.16 | 7 |
| Cinderfeather Amulet | War Chant | 30 | 3.10 | 5 |
| Posy, the Tealeaf Reader | Mossback Sapling | 17 | 3.08 | 4 |
| Tor Giant Youngling | Scrying Pool | 31 | 3.08 | 4 |
| The Long Winter | Aveline, the Dawnlight Novice | 19 | 3.07 | 4 |

**Clusters** (three or more cards, every pair with a lift of 1.5 or more, all together in at least 16 final decks and 4 runs):

| Cards | Together | Runs |
|---|---|---|
| Drillmaster's Whistle · Gloomfang Whelp · Runeburst · Wraithbone Charm | 30 | 4 |
| Firebolt · Tobin, the Hearthbell Acolyte · Hexfire · Manoeuvre | 23 | 4 |
| Light Fingers · Runeburst · Rusk, the Saltbrush Cutpurse · Wraithbone Charm | 18 | 4 |
| Firebolt · Tobin, the Hearthbell Acolyte · Hexfire · Hoarfrost Wand | 16 | 4 |
| Firebolt · Hexfire · Hoarfrost Wand · Manoeuvre | 16 | 4 |
| Boulderback Runt · Intercepted Letter · Thalen, the Rimeshot Scout · The Watchtower | 16 | 4 |
| Kestra, the Hoarfrost Apprentice · The Barrow Mounds · The Riven Spire | 44 | 5 |
| Fathomless Spawn · Living Stone · The Bounty Board | 39 | 5 |
| Drillmaster's Whistle · Gloomfang Whelp · Runeburst | 38 | 5 |
| Firebolt · Hexfire · Manoeuvre | 35 | 5 |
| Firebolt · Manoeuvre · Mirefang Spiderling | 34 | 5 |
| Elowen, the Duskmere Novice · Fathomless Spawn · The Bounty Board | 33 | 4 |
| Living Stone · The Bounty Board · Vaelith, the Thornpact Oathtaker | 33 | 5 |
| Cinderfeather Amulet · Firebolt · Rimebound Thrall | 32 | 5 |
| Fathomless Spawn · Living Stone · Vaelith, the Thornpact Oathtaker | 32 | 4 |

## 4. Deck shape: evolved against random

| Cards per deck | Random starting decks | Evolved decks | Change |
|---|---|---|---|
| Character | 10.6 | 8.9 | -1.6 |
| Monster | 6.7 | 7.9 | +1.2 |
| Action | 6.3 | 6.6 | +0.4 |
| Event | 5.9 | 5.1 | -0.8 |
| Item | 5.6 | 5.0 | -0.6 |
| Location | 3.4 | 4.0 | +0.6 |
| Campaign | 1.6 | 2.5 | +0.8 |

**The curve.** Creatures by series (Light starts at Level 1, Mid at 2, Heavy at 3, Legendary at 8), Actions by their cheapest mode's Energy, Items by their Gold price:

|  | Random | Evolved |
|---|---|---|
| Heavy creatures | 3.8 | 4.3 |
| Legendary creatures | 0.6 | 0.4 |
| Light creatures | 6.1 | 5.7 |
| Mid creatures | 6.8 | 6.5 |
| Actions costing 1 | 5.1 | 5.3 |
| Actions costing 2 | 1.2 | 1.4 |
| Items priced 1 | 2.5 | 2.0 |
| Items priced 2 | 2.3 | 2.4 |
| Items priced 3 | 0.5 | 0.3 |
| Items priced 4 | 0.2 | 0.2 |

**Campaigns.** Decks by how many Campaigns they hold, and each Campaign's share of decks:

|  | Random | Evolved |
|---|---|---|
| 0 Campaigns | 12.7% | 0.0% |
| 1 Campaign | 33.0% | 6.3% |
| 2 Campaigns | 32.8% | 40.9% |
| 3 Campaigns | 21.6% | 52.8% |
| The Drowned Fleet | 19.2% | 79.1% |
| The Bounty Board | 20.0% | 37.5% |
| The Grove Accord | 19.5% | 35.3% |
| The Smuggler's Run | 17.5% | 29.4% |
| The Ember Crown | 17.7% | 20.6% |
| The Barrow Vigil | 16.3% | 17.5% |
| The Realms United | 17.0% | 13.8% |
| Lady Corwen's Commission | 19.8% | 7.8% |
| The Siege of Greywater | 16.3% | 5.6% |

## 5. Convergence

*Jaccard similarity* of two decks: the cards they share over the cards either holds (on distinct cards; 1 = the same card list, 0 = nothing shared).

| Pairs of decks | Mean Jaccard |
|---|---|
| Two random starting decks | 0.107 |
| Two final decks from the same run | 0.421 |
| Two final decks from different runs | 0.120 |
| The best decks of two different runs | 0.118 |

**The core**: cards in the best deck of at least half the runs: The Drowned Fleet (16 of 20), Cogforged Sentry (10 of 20).


## 6. Cross-check with part A

Edges from `docs/balance/card-stats.json` (part A: random decks, 1,000 matches; 100 plays or more).

**Wins when played, but rarely chosen** (edge +3 or more, in under 10% of final decks): *likely an AI blind spot* (the AI wins with it, but evolution, which also runs on the AI, doesn't keep it; or it wins only alongside cards it doesn't evolve toward).

| Card | Type | Inclusion | Edge | Plays |
|---|---|---|---|---|
| The Drovers' Road | Location | 7.5% | +10.9 | 196 |

**Rarely chosen, and loses when played** (edge −3 or less, in under 10%): *likely a design problem*.

| Card | Type | Inclusion | Edge | Plays |
|---|---|---|---|---|
| Close Ranks | Action | 4.4% | -21.4 | 200 |
| Muster | Action | 7.5% | -12.1 | 445 |
| Grusha, the Redmaw Bonecaster | Character | 8.1% | -11.3 | 112 |
| Whispered Slander | Event | 9.4% | -10.3 | 135 |
| Bright Omens | Event | 2.5% | -10.2 | 104 |
| Lady Corwen's Commission | Campaign | 7.8% | -8.5 | 316 |
| Scroll of Recall | Item | 7.5% | -7.3 | 303 |
| Hester, the Cairnbound Initiate | Character | 6.9% | -6.9 | 313 |
| Cinderwasp Brood | Monster | 9.4% | -6.2 | 160 |
| Hex of Forgetting | Event | 3.8% | -5.8 | 245 |
| Maren, the Lanternhall Busker | Character | 4.4% | -4.6 | 284 |

**Chosen everywhere** (in 60% or more of final decks): *possibly too strong*.

| Card | Type | Inclusion | Edge | Plays |
|---|---|---|---|---|
| The Drowned Fleet | Campaign | 79.1% | +12.6 | 343 |

