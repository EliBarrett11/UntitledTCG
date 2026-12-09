# DS1: the deck-evolution study (stage BP2)

> **Read with care.** The decks evolve against each other with the game's AI playing both sides, so "strong" means strong *for this AI against these decks*. A card the AI plays badly will look weak here whatever its real strength. These figures point to where to look; they aren't verdicts.

Written by `tools/deck-evolve.mjs`. **12 independent runs**, each from 32 fresh random legal decks; each generation every deck played 4 random opponents, twice each with the seats swapped (8 games), and the top half survived (fitness: win rate over all the deck's games so far, drawn toward 50% by 8 games' worth). The bottom half were replaced by mutated survivors (1–3 cards swapped; a quarter from a crossover of two survivors first). 24,576 matches in all. **192 final decks**: the top half of each run's last generation.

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

## 1. Inclusion rate per card

*Inclusion*: the share of the 192 final decks that hold the card. *Copies*: its copies in all final decks, as a share of its rarity limit in every deck. *Random*: the inclusion in the random starting decks, for comparison (about 19.2% on average). *Runs*: in how many of the 12 runs' final decks it appears.

| # | Card | Type | Rarity (limit) | Inclusion | Copies | Random | Runs |
|---|---|---|---|---|---|---|---|
| 1 | The Drowned Fleet | Campaign | Epic (1) | 74.5% | 74.5% | 20.3% | 11 |
| 2 | Cogforged Sentry | Monster | Common (3) | 50.5% | 26.0% | 22.4% | 11 |
| 3 | Kestra, the Hoarfrost Apprentice | Character | Rare (2) | 50.0% | 26.8% | 17.7% | 9 |
| 4 | The Bounty Board | Campaign | Rare (1) | 46.9% | 46.9% | 21.4% | 9 |
| 5 | Manoeuvre | Action | Rare (2) | 42.2% | 23.4% | 18.2% | 9 |
| 6 | Hushwing Owlet | Monster | Epic (1) | 40.1% | 40.1% | 19.0% | 8 |
| 7 | Glass Veil | Action | Epic (1) | 38.5% | 38.5% | 19.5% | 9 |
| 8 | Rimebound Thrall | Monster | Epic (1) | 38.0% | 38.0% | 19.5% | 9 |
| 9 | The Riven Spire | Location | Rare (2) | 38.0% | 21.6% | 19.3% | 10 |
| 10 | The Grove Accord | Campaign | Epic (1) | 37.5% | 37.5% | 19.0% | 7 |
| 11 | Firebolt | Action | Common (3) | 35.9% | 17.4% | 21.4% | 9 |
| 12 | Ruk, the Dustrunner Scout | Character | Rare (2) | 35.4% | 19.3% | 23.2% | 7 |
| 13 | Grave Pact | Action | Epic (1) | 34.4% | 34.4% | 17.2% | 9 |
| 14 | The Hollow Hills | Location | Epic (1) | 33.9% | 33.9% | 20.3% | 8 |
| 15 | Cinderfeather Amulet | Item | Epic (1) | 32.8% | 32.8% | 22.9% | 11 |
| 16 | Elowen, the Duskmere Novice | Character | Rare (2) | 32.8% | 21.6% | 20.1% | 8 |
| 17 | Flask of Wildfire | Item | Rare (2) | 32.3% | 20.3% | 19.3% | 7 |
| 18 | Brassbound Windup | Monster | Common (3) | 31.3% | 13.7% | 16.4% | 9 |
| 19 | Merchant's Ledger | Item | Rare (2) | 30.7% | 19.8% | 22.4% | 8 |
| 20 | Living Stone | Action | Common (3) | 30.7% | 13.5% | 18.8% | 7 |
| 21 | Light Fingers | Event | Rare (2) | 30.2% | 19.5% | 18.5% | 8 |
| 22 | Ravener Spawn | Monster | Rare (2) | 30.2% | 17.4% | 20.8% | 8 |
| 23 | Spring Tide | Event | Epic (1) | 28.6% | 28.6% | 22.1% | 8 |
| 24 | Emberfall Ruins | Location | Rare (2) | 28.6% | 15.6% | 19.8% | 6 |
| 25 | Steel Answer | Action | Common (3) | 28.6% | 12.5% | 20.3% | 9 |
| 26 | Ironroot Pass | Location | Common (3) | 28.6% | 11.6% | 17.4% | 7 |
| 27 | Ironclaw Cub | Monster | Common (3) | 28.6% | 11.5% | 20.3% | 8 |
| 28 | Shield Wall | Action | Common (3) | 28.6% | 10.4% | 20.1% | 8 |
| 29 | Fleetfoot Boots | Item | Common (3) | 28.6% | 9.9% | 17.7% | 9 |
| 30 | Oriel, the Reedsong Piper | Character | Rare (2) | 27.6% | 14.6% | 18.8% | 9 |
| 31 | Second Wind | Action | Common (3) | 27.6% | 10.4% | 21.1% | 8 |
| 32 | Boulderback Runt | Monster | Rare (2) | 27.1% | 17.4% | 19.5% | 5 |
| 33 | Hexfire | Action | Rare (2) | 26.6% | 13.3% | 16.9% | 7 |
| 34 | The Smuggler's Run | Campaign | Rare (1) | 26.0% | 26.0% | 17.7% | 7 |
| 35 | Faelan, the Thornheart Seedkeeper | Character | Rare (2) | 26.0% | 15.6% | 22.4% | 8 |
| 36 | Barrow Wisp | Monster | Rare (2) | 26.0% | 13.8% | 21.4% | 9 |
| 37 | Intercepted Letter | Event | Common (3) | 26.0% | 10.4% | 19.3% | 6 |
| 38 | Sanctuary | Action | Epic (1) | 25.5% | 25.5% | 18.5% | 10 |
| 39 | The Barrow Mounds | Location | Epic (1) | 25.5% | 25.5% | 21.4% | 5 |
| 40 | The Rimefields | Location | Rare (2) | 25.5% | 14.1% | 18.8% | 6 |
| 41 | Mirefang Spiderling | Monster | Common (3) | 25.5% | 11.3% | 18.8% | 9 |
| 42 | Gorran, the Ironhide Brawler | Character | Common (3) | 25.5% | 9.0% | 18.8% | 9 |
| 43 | Stonehide Hatchling | Monster | Rare (2) | 25.0% | 15.6% | 21.4% | 8 |
| 44 | Stampede | Event | Rare (2) | 25.0% | 13.3% | 21.4% | 5 |
| 45 | Tower Shield | Item | Rare (2) | 24.5% | 13.0% | 18.5% | 8 |
| 46 | Frosthewn Youngling | Monster | Rare (2) | 24.0% | 14.8% | 21.4% | 6 |
| 47 | Venomglass Dagger | Item | Rare (2) | 24.0% | 14.3% | 18.5% | 7 |
| 48 | Volley | Action | Rare (2) | 24.0% | 13.8% | 21.1% | 7 |
| 49 | Duelist's Rapier | Item | Rare (2) | 24.0% | 13.3% | 21.6% | 8 |
| 50 | Frost Lance | Action | Common (3) | 24.0% | 8.5% | 16.4% | 7 |
| 51 | Knives in the Dark | Event | Common (3) | 24.0% | 8.3% | 22.9% | 8 |
| 52 | Maelis, the Wavecutter Spearfisher | Character | Common (3) | 23.4% | 8.7% | 16.1% | 7 |
| 53 | Call the Militia | Event | Common (3) | 22.9% | 7.8% | 20.6% | 8 |
| 54 | Stormbreak Crags | Location | Epic (1) | 22.4% | 22.4% | 19.0% | 6 |
| 55 | Lioren, the Moonreed Lyrist | Character | Epic (1) | 22.4% | 22.4% | 17.7% | 8 |
| 56 | Runed Blade | Item | Rare (2) | 22.4% | 12.2% | 18.0% | 7 |
| 57 | Gloamtide Lurker | Monster | Epic (1) | 21.9% | 21.9% | 20.6% | 8 |
| 58 | Caddoc, the Gallant Squire | Character | Common (3) | 21.4% | 7.6% | 14.8% | 9 |
| 59 | Brenna, the Deepforge Acolyte | Character | Common (3) | 21.4% | 7.3% | 14.3% | 5 |
| 60 | Chain Lightning | Action | Epic (1) | 20.8% | 20.8% | 18.0% | 6 |
| 61 | Vaelith, the Thornpact Oathtaker | Character | Rare (2) | 20.8% | 15.4% | 19.8% | 7 |
| 62 | Snikkit, the Gutterknife Sneak | Character | Common (3) | 20.8% | 8.9% | 20.1% | 6 |
| 63 | Gloomfang Whelp | Monster | Common (3) | 20.8% | 8.2% | 15.9% | 6 |
| 64 | Cairnlight Wisp | Monster | Epic (1) | 20.3% | 20.3% | 20.8% | 6 |
| 65 | The Stormspire | Location | Rare (2) | 20.3% | 11.5% | 19.8% | 8 |
| 66 | Forced March | Event | Common (3) | 20.3% | 9.9% | 19.5% | 7 |
| 67 | Neris, the Saltwhisper Novice | Character | Common (3) | 19.8% | 10.1% | 20.6% | 10 |
| 68 | Market Day | Event | Common (3) | 19.8% | 8.3% | 21.9% | 4 |
| 69 | The Ember Crown | Campaign | Legendary (1) | 19.3% | 19.3% | 18.5% | 6 |
| 70 | Fathomless Spawn | Monster | Rare (2) | 19.3% | 14.3% | 19.0% | 6 |
| 71 | Victors' Feast | Event | Rare (2) | 19.3% | 11.2% | 20.6% | 7 |
| 72 | Brewmaster's Stout | Item | Common (3) | 19.3% | 7.8% | 19.0% | 8 |
| 73 | Last Rites | Event | Common (3) | 19.3% | 7.5% | 15.9% | 5 |
| 74 | Corvin, the Ashen Spire Apprentice | Character | Common (3) | 19.3% | 7.3% | 18.0% | 7 |
| 75 | War Drums | Event | Common (3) | 19.3% | 6.8% | 20.1% | 9 |
| 76 | The Watchtower | Location | Rare (2) | 18.8% | 11.5% | 17.7% | 8 |
| 77 | Hunter's Snare | Action | Rare (2) | 18.8% | 9.9% | 16.9% | 7 |
| 78 | Bramwell, the Hedgewarden Slinger | Character | Common (3) | 18.8% | 8.0% | 20.3% | 5 |
| 79 | Tor Giant Youngling | Monster | Common (3) | 18.8% | 6.6% | 19.5% | 4 |
| 80 | Stormcrest Hatchling | Monster | Rare (2) | 18.2% | 11.2% | 18.0% | 6 |
| 81 | The Glass Dunes | Location | Rare (2) | 18.2% | 10.2% | 20.1% | 5 |
| 82 | Thalen, the Rimeshot Scout | Character | Rare (2) | 18.2% | 9.6% | 15.1% | 6 |
| 83 | Tamsin, the Hearthmoor Novice | Character | Common (3) | 18.2% | 8.9% | 17.7% | 5 |
| 84 | Fennick, the Hollowfoot Cutpurse | Character | Common (3) | 18.2% | 7.8% | 16.9% | 4 |
| 85 | Draught of Vigour | Item | Common (3) | 18.2% | 6.9% | 20.1% | 6 |
| 86 | The Barrow Vigil | Campaign | Rare (1) | 17.7% | 17.7% | 15.1% | 5 |
| 87 | Hoarfrost Wand | Item | Epic (1) | 17.7% | 17.7% | 22.1% | 7 |
| 88 | Torva, the Runeforge Apprentice | Character | Epic (1) | 17.7% | 17.7% | 19.3% | 7 |
| 89 | Cinderborn Spark | Monster | Rare (2) | 17.7% | 10.7% | 17.4% | 9 |
| 90 | Gallows Hill | Location | Common (3) | 17.7% | 8.3% | 16.4% | 6 |
| 91 | Bastion Golemling | Monster | Common (3) | 17.7% | 6.8% | 21.4% | 8 |
| 92 | Drillmaster's Whistle | Item | Common (3) | 17.7% | 6.4% | 22.7% | 6 |
| 93 | A Good Bargain | Event | Common (3) | 17.7% | 5.9% | 18.8% | 4 |
| 94 | Blood Pact | Action | Epic (1) | 17.2% | 17.2% | 16.7% | 7 |
| 95 | Banner of the Crownlands | Item | Rare (2) | 17.2% | 9.9% | 20.6% | 8 |
| 96 | Raise the Banners | Event | Rare (2) | 17.2% | 9.9% | 23.4% | 7 |
| 97 | Landslide | Event | Rare (2) | 17.2% | 9.1% | 16.1% | 8 |
| 98 | Posy, the Tealeaf Reader | Character | Rare (2) | 16.7% | 9.9% | 16.7% | 5 |
| 99 | Cursed Crown | Item | Rare (2) | 16.7% | 9.1% | 19.3% | 9 |
| 100 | Grizzik, the Cinderfuse Tinkerer | Character | Rare (2) | 16.7% | 8.6% | 21.6% | 8 |
| 101 | Tidebrew Tonic | Item | Common (3) | 16.7% | 5.6% | 22.9% | 8 |
| 102 | Vastwing Calf | Monster | Rare (2) | 16.1% | 10.4% | 17.4% | 5 |
| 103 | Heartwood Seed | Item | Rare (2) | 16.1% | 8.3% | 20.6% | 7 |
| 104 | Runeburst | Action | Rare (2) | 16.1% | 8.1% | 21.1% | 6 |
| 105 | Parry | Action | Common (3) | 16.1% | 5.9% | 20.8% | 6 |
| 106 | Granite Charm | Item | Common (3) | 16.1% | 5.9% | 15.9% | 6 |
| 107 | Gorza, the Ironhorn Scrapper | Character | Common (3) | 16.1% | 5.6% | 20.1% | 7 |
| 108 | Strangleroot Sapling | Monster | Rare (2) | 15.6% | 9.1% | 21.9% | 4 |
| 109 | Sarrow, the Brushfang Prowler | Character | Rare (2) | 15.6% | 8.1% | 19.0% | 7 |
| 110 | War Chant | Action | Common (3) | 15.6% | 7.8% | 19.3% | 4 |
| 111 | Pell, the Cogwright Apprentice | Character | Common (3) | 15.6% | 6.1% | 16.4% | 6 |
| 112 | Call to Arms | Event | Common (3) | 15.6% | 5.9% | 18.2% | 4 |
| 113 | Shoulder Charge | Action | Common (3) | 15.6% | 5.7% | 18.8% | 6 |
| 114 | Vessa, the Nightglass Cutthroat | Character | Epic (1) | 15.1% | 15.1% | 20.8% | 5 |
| 115 | Pip, the Copperkettle Peddler | Character | Rare (2) | 15.1% | 8.3% | 17.2% | 5 |
| 116 | Night Raid | Action | Rare (2) | 15.1% | 8.1% | 18.5% | 6 |
| 117 | Cairn Risen | Monster | Common (3) | 15.1% | 7.5% | 21.1% | 6 |
| 118 | Updraft | Action | Common (3) | 15.1% | 6.8% | 19.3% | 5 |
| 119 | The Sunlit Shrine | Location | Common (3) | 15.1% | 5.0% | 18.5% | 5 |
| 120 | Eruption | Event | Epic (1) | 14.6% | 14.6% | 18.8% | 7 |
| 121 | Smoke and Mirrors | Action | Rare (2) | 14.6% | 9.6% | 17.7% | 5 |
| 122 | Garrick, the Oathsworn Recruit | Character | Rare (2) | 14.6% | 8.3% | 20.6% | 5 |
| 123 | Rime Sprite | Monster | Epic (1) | 14.1% | 14.1% | 18.0% | 6 |
| 124 | Scrying Pool | Event | Rare (2) | 14.1% | 10.7% | 19.8% | 3 |
| 125 | The Silver Market | Location | Rare (2) | 14.1% | 8.1% | 21.4% | 8 |
| 126 | Tamber, the Hillhold Sentry | Character | Rare (2) | 14.1% | 7.3% | 19.8% | 6 |
| 127 | Desperate Gambit | Event | Rare (2) | 14.1% | 7.0% | 19.0% | 8 |
| 128 | Hilde, the Stonewatch Warden | Character | Rare (2) | 14.1% | 7.0% | 19.8% | 6 |
| 129 | Nessa, the Deepdelver Tunneller | Character | Epic (1) | 13.5% | 13.5% | 20.8% | 4 |
| 130 | Wraithbone Charm | Item | Rare (2) | 13.5% | 7.6% | 21.6% | 4 |
| 131 | Skreel, the Brinepact Initiate | Character | Rare (2) | 13.5% | 7.0% | 24.2% | 5 |
| 132 | Warhorn of the Vanguard | Item | Rare (2) | 13.5% | 6.8% | 18.2% | 6 |
| 133 | Mending Prayer | Action | Common (3) | 13.5% | 4.7% | 19.8% | 6 |
| 134 | Harvest Festival | Event | Common (3) | 13.5% | 4.5% | 18.5% | 7 |
| 135 | Viper's Kiss | Item | Common (3) | 13.5% | 4.5% | 15.6% | 6 |
| 136 | The Realms United | Campaign | Legendary (1) | 13.0% | 13.0% | 17.7% | 5 |
| 137 | Grusha, the Redmaw Bonecaster | Character | Rare (2) | 13.0% | 6.8% | 18.8% | 7 |
| 138 | Grappling Hook | Item | Common (3) | 13.0% | 5.0% | 19.8% | 7 |
| 139 | Ilyra, the Thornwood Scout | Character | Common (3) | 13.0% | 4.3% | 19.3% | 5 |
| 140 | Bramblehog Hoglet | Monster | Common (3) | 13.0% | 4.3% | 16.4% | 4 |
| 141 | Mossback Sapling | Monster | Rare (2) | 12.5% | 7.0% | 19.8% | 3 |
| 142 | Dispel | Action | Epic (1) | 12.0% | 12.0% | 20.6% | 4 |
| 143 | Ysra, the Tidemark Augur | Character | Epic (1) | 12.0% | 12.0% | 20.1% | 4 |
| 144 | Shatter | Action | Epic (1) | 12.0% | 12.0% | 21.4% | 5 |
| 145 | Grimble, the Ashpot Brewer | Character | Rare (2) | 12.0% | 6.0% | 22.7% | 8 |
| 146 | The Ashen Wyrm | Monster | Legendary (1) | 11.5% | 11.5% | 23.4% | 7 |
| 147 | Ghazra, the Warbanner Bodyguard | Character | Epic (1) | 11.5% | 11.5% | 17.4% | 6 |
| 148 | Rumour of Treasure | Event | Rare (2) | 11.5% | 6.0% | 18.8% | 3 |
| 149 | Marching Song | Event | Common (3) | 11.5% | 3.8% | 18.2% | 5 |
| 150 | Hester, the Cairnbound Initiate | Character | Epic (1) | 10.9% | 10.9% | 16.9% | 4 |
| 151 | Scroll of Recall | Item | Epic (1) | 10.9% | 10.9% | 16.9% | 5 |
| 152 | Vesna, the Gravebind Acolyte | Character | Epic (1) | 10.9% | 10.9% | 18.8% | 4 |
| 153 | Bryony, the Bramblewick Gardener | Character | Rare (2) | 10.9% | 5.5% | 21.6% | 4 |
| 154 | Healer's Salve | Item | Common (3) | 10.9% | 4.2% | 20.1% | 6 |
| 155 | The Deepmaw | Monster | Legendary (1) | 10.4% | 10.4% | 17.7% | 5 |
| 156 | Vix, the Ashbound Firestarter | Character | Epic (1) | 9.9% | 9.9% | 17.4% | 4 |
| 157 | Skyreach Wyvernling | Monster | Rare (2) | 9.9% | 8.1% | 16.7% | 2 |
| 158 | Tobin, the Hearthbell Acolyte | Character | Rare (2) | 9.9% | 7.0% | 19.3% | 5 |
| 159 | The Long Winter | Event | Rare (2) | 9.9% | 6.8% | 16.9% | 4 |
| 160 | Whispered Slander | Event | Rare (2) | 9.9% | 5.5% | 16.1% | 5 |
| 161 | The Thundering Plains | Location | Rare (2) | 9.9% | 5.2% | 16.1% | 4 |
| 162 | Heirloom Blade | Item | Rare (2) | 9.9% | 5.2% | 18.5% | 2 |
| 163 | Brakka, the Rimeguard Shieldbearer | Character | Rare (2) | 9.9% | 4.9% | 17.7% | 3 |
| 164 | The Mere-Queen | Monster | Legendary (1) | 9.4% | 9.4% | 13.3% | 4 |
| 165 | Orra, the Cinderstone Tender | Character | Rare (2) | 9.4% | 4.7% | 21.6% | 4 |
| 166 | Whetstone | Item | Common (3) | 9.4% | 3.5% | 18.2% | 4 |
| 167 | Aveline, the Dawnlight Novice | Character | Common (3) | 9.4% | 3.1% | 22.9% | 5 |
| 168 | Lady Corwen's Commission | Campaign | Legendary (1) | 8.3% | 8.3% | 19.3% | 4 |
| 169 | Wild Growth | Action | Rare (2) | 8.3% | 4.2% | 18.8% | 5 |
| 170 | Thunderhead Gust | Monster | Common (3) | 8.3% | 3.6% | 19.5% | 5 |
| 171 | Rusk, the Saltbrush Cutpurse | Character | Rare (2) | 7.8% | 3.9% | 21.1% | 3 |
| 172 | Veteran's Counsel | Event | Common (3) | 7.8% | 2.6% | 21.6% | 3 |
| 173 | Foresight | Action | Rare (2) | 7.3% | 5.7% | 22.1% | 2 |
| 174 | Mistveil Marshes | Location | Rare (2) | 7.3% | 4.2% | 20.3% | 4 |
| 175 | Siege Ladders | Action | Rare (2) | 7.3% | 3.9% | 18.5% | 7 |
| 176 | Cinderwasp Brood | Monster | Rare (2) | 7.3% | 3.9% | 21.4% | 6 |
| 177 | Tilda, the Cinderwick Prodigy | Character | Rare (2) | 6.8% | 3.4% | 18.8% | 6 |
| 178 | The Drovers' Road | Location | Common (3) | 6.3% | 2.3% | 19.8% | 2 |
| 179 | Raze | Event | Rare (2) | 4.7% | 2.3% | 22.4% | 4 |
| 180 | Quill, the Starglass Student | Character | Common (3) | 4.7% | 1.9% | 19.0% | 4 |
| 181 | The Siege of Greywater | Campaign | Epic (1) | 4.2% | 4.2% | 16.9% | 4 |
| 182 | Durgan, the Hammerchant Drummer | Character | Rare (2) | 4.2% | 2.1% | 14.3% | 4 |
| 183 | Stand Fast | Event | Common (3) | 4.2% | 1.4% | 20.1% | 5 |
| 184 | Smoke Pellet | Item | Common (3) | 3.6% | 1.9% | 19.0% | 2 |
| 185 | Hex of Forgetting | Event | Rare (2) | 3.6% | 1.8% | 20.6% | 2 |
| 186 | Ketta, the Emberforge Hothead | Character | Epic (1) | 3.1% | 3.1% | 20.3% | 1 |
| 187 | Mott, the Lichlamp Gravedigger | Character | Epic (1) | 2.6% | 2.6% | 19.0% | 3 |
| 188 | Muster | Action | Rare (2) | 2.6% | 1.3% | 18.0% | 2 |
| 189 | Gloamsprite Wisp | Monster | Epic (1) | 2.1% | 2.1% | 17.2% | 4 |
| 190 | Maren, the Lanternhall Busker | Character | Rare (2) | 2.1% | 1.3% | 17.7% | 2 |
| 191 | Bright Omens | Event | Rare (2) | 2.1% | 1.0% | 19.0% | 2 |
| 192 | Close Ranks | Action | Rare (2) | 1.0% | 0.5% | 17.2% | 1 |

## 2. Ignored cards (in under 2% of final decks)

| Card | Type | Inclusion | Random |
|---|---|---|---|
| Close Ranks | Action | 1.0% | 17.2% |

## 3. Pairs and clusters

*Lift*: how much more often the two appear together than their inclusion rates alone predict (1 = chance). Pairs found together in at least 10 final decks *and in at least 3 different runs*: a run's final decks are close relatives (section 5), so a pair seen in only one or two runs is one lineage's habit, not a pairing evolution keeps finding.

| Card | Card | Together | Lift | Runs |
|---|---|---|---|---|
| Heartwood Seed | Thunderhead Gust | 13 | 5.03 | 4 |
| Eruption | Shatter | 16 | 4.77 | 3 |
| Strangleroot Sapling | Ilyra, the Thornwood Scout | 18 | 4.61 | 3 |
| Tamber, the Hillhold Sentry | Mossback Sapling | 15 | 4.44 | 3 |
| Blood Pact | Thunderhead Gust | 12 | 4.36 | 3 |
| Pip, the Copperkettle Peddler | Ysra, the Tidemark Augur | 15 | 4.32 | 3 |
| Grizzik, the Cinderfuse Tinkerer | Wild Growth | 11 | 4.13 | 3 |
| Forced March | Marching Song | 18 | 4.03 | 3 |
| Desperate Gambit | Grimble, the Ashpot Brewer | 13 | 4.02 | 4 |
| Tamsin, the Hearthmoor Novice | Vesna, the Gravebind Acolyte | 15 | 3.92 | 3 |
| Maelis, the Wavecutter Spearfisher | Vix, the Ashbound Firestarter | 17 | 3.82 | 3 |
| Eruption | The Silver Market | 15 | 3.81 | 4 |
| Smoke and Mirrors | Hilde, the Stonewatch Warden | 15 | 3.81 | 3 |
| Posy, the Tealeaf Reader | Call to Arms | 19 | 3.80 | 3 |
| Posy, the Tealeaf Reader | The Thundering Plains | 12 | 3.79 | 3 |
| Tamsin, the Hearthmoor Novice | The Sunlit Shrine | 20 | 3.78 | 3 |
| Pip, the Copperkettle Peddler | Grappling Hook | 14 | 3.71 | 3 |
| The Ember Crown | Shoulder Charge | 21 | 3.63 | 3 |
| Neris, the Saltwhisper Novice | Vesna, the Gravebind Acolyte | 15 | 3.61 | 3 |
| Cursed Crown | Bramblehog Hoglet | 15 | 3.60 | 3 |
| Cinderborn Spark | The Long Winter | 12 | 3.57 | 3 |
| Eruption | Scrying Pool | 14 | 3.56 | 3 |
| Hilde, the Stonewatch Warden | Harvest Festival | 13 | 3.56 | 3 |
| Market Day | Pell, the Cogwright Apprentice | 21 | 3.54 | 3 |
| Chain Lightning | Pell, the Cogwright Apprentice | 22 | 3.52 | 3 |

**Clusters** (three or more cards, every pair with a lift of 1.5 or more, all together in at least 10 final decks and 3 runs):

| Cards | Together | Runs |
|---|---|---|
| Frost Lance · Rimebound Thrall · Stampede · The Barrow Mounds · The Riven Spire | 18 | 3 |
| Hushwing Owlet · Sanctuary · Posy, the Tealeaf Reader · The Stormspire · The Thundering Plains | 10 | 3 |
| Frost Lance · Rimebound Thrall · Stampede · The Riven Spire | 23 | 3 |
| Ruk, the Dustrunner Scout · Hexfire · Merchant's Ledger · Lioren, the Moonreed Lyrist | 21 | 3 |
| Frosthewn Youngling · Mirefang Spiderling · Stampede · The Grove Accord | 20 | 3 |
| Pell, the Cogwright Apprentice · Firebolt · Rimebound Thrall · Stampede | 17 | 3 |
| Duelist's Rapier · Grave Pact · Spring Tide · The Rimefields | 17 | 3 |
| Gloomfang Whelp · Last Rites · Living Stone · The Grove Accord | 17 | 3 |
| Ironclaw Cub · Rimebound Thrall · The Barrow Mounds · The Riven Spire | 17 | 3 |
| Flask of Wildfire · Frosthewn Youngling · Stormbreak Crags · The Grove Accord | 17 | 3 |
| Ruk, the Dustrunner Scout · Intercepted Letter · Ironroot Pass · The Watchtower | 17 | 3 |
| Chain Lightning · Pell, the Cogwright Apprentice · Rimebound Thrall · Stampede | 16 | 3 |
| Duelist's Rapier · The Grove Accord · Tor Giant Youngling · Tower Shield | 16 | 3 |
| Corvin, the Ashen Spire Apprentice · Ruk, the Dustrunner Scout · Caddoc, the Gallant Squire · The Barrow Vigil | 16 | 3 |
| Ironclaw Cub · Rimebound Thrall · Stampede · The Riven Spire | 16 | 3 |

## 4. Deck shape: evolved against random

| Cards per deck | Random starting decks | Evolved decks | Change |
|---|---|---|---|
| Character | 10.6 | 9.1 | -1.5 |
| Monster | 6.7 | 7.7 | +1.1 |
| Action | 6.2 | 6.7 | +0.5 |
| Event | 6.0 | 5.0 | -1.0 |
| Item | 5.5 | 5.3 | -0.3 |
| Location | 3.3 | 3.7 | +0.4 |
| Campaign | 1.7 | 2.5 | +0.8 |

**The curve.** Creatures by series (Light starts at Level 1, Mid at 2, Heavy at 3, Legendary at 8), Actions by their cheapest mode's Energy, Items by their Gold price:

|  | Random | Evolved |
|---|---|---|
| Heavy creatures | 3.9 | 4.6 |
| Legendary creatures | 0.5 | 0.3 |
| Light creatures | 6.0 | 5.4 |
| Mid creatures | 6.8 | 6.5 |
| Actions costing 1 | 5.0 | 5.0 |
| Actions costing 2 | 1.2 | 1.7 |
| Items priced 1 | 2.5 | 2.2 |
| Items priced 2 | 2.4 | 2.5 |
| Items priced 3 | 0.4 | 0.4 |
| Items priced 4 | 0.2 | 0.2 |

**Campaigns.** Decks by how many Campaigns they hold, and each Campaign's share of decks:

|  | Random | Evolved |
|---|---|---|
| 0 Campaigns | 11.7% | 0.0% |
| 1 Campaign | 33.3% | 4.7% |
| 2 Campaigns | 32.3% | 43.2% |
| 3 Campaigns | 22.7% | 52.1% |
| The Drowned Fleet | 20.3% | 74.5% |
| The Bounty Board | 21.4% | 46.9% |
| The Grove Accord | 19.0% | 37.5% |
| The Smuggler's Run | 17.7% | 26.0% |
| The Ember Crown | 18.5% | 19.3% |
| The Barrow Vigil | 15.1% | 17.7% |
| The Realms United | 17.7% | 13.0% |
| Lady Corwen's Commission | 19.3% | 8.3% |
| The Siege of Greywater | 16.9% | 4.2% |

## 5. Convergence

*Jaccard similarity* of two decks: the cards they share over the cards either holds (on distinct cards; 1 = the same card list, 0 = nothing shared).

| Pairs of decks | Mean Jaccard |
|---|---|
| Two random starting decks | 0.107 |
| Two final decks from the same run | 0.426 |
| Two final decks from different runs | 0.118 |
| The best decks of two different runs | 0.114 |

**The core**: cards in the best deck of at least half the runs: The Drowned Fleet (8 of 12), Glass Veil (7 of 12), The Bounty Board (7 of 12), Cogforged Sentry (6 of 12), Kestra, the Hoarfrost Apprentice (6 of 12), Rimebound Thrall (6 of 12), Hushwing Owlet (6 of 12).


## 6. Cross-check with part A

Edges from `docs/balance/card-stats.json` (part A: random decks, 1,000 matches; 100 plays or more).

**Wins when played, but rarely chosen** (edge +3 or more, in under 10% of final decks): *likely an AI blind spot* (the AI wins with it, but evolution, which also runs on the AI, doesn't keep it; or it wins only alongside cards it doesn't evolve toward).

| Card | Type | Inclusion | Edge | Plays |
|---|---|---|---|---|
| Stand Fast | Event | 4.2% | +14.7 | 261 |
| The Thundering Plains | Location | 9.9% | +11.9 | 133 |
| The Drovers' Road | Location | 6.3% | +10.9 | 196 |
| Mistveil Marshes | Location | 7.3% | +8.7 | 140 |
| Wild Growth | Action | 8.3% | +7.5 | 104 |

**Rarely chosen, and loses when played** (edge −3 or less, in under 10%): *likely a design problem*.

| Card | Type | Inclusion | Edge | Plays |
|---|---|---|---|---|
| Close Ranks | Action | 1.0% | -21.4 | 200 |
| Orra, the Cinderstone Tender | Character | 9.4% | -14.8 | 139 |
| Raze | Event | 4.7% | -13.8 | 247 |
| Muster | Action | 2.6% | -12.1 | 445 |
| Tobin, the Hearthbell Acolyte | Character | 9.9% | -11.7 | 208 |
| Whispered Slander | Event | 9.9% | -10.3 | 135 |
| Bright Omens | Event | 2.1% | -10.2 | 104 |
| The Long Winter | Event | 9.9% | -8.7 | 273 |
| Lady Corwen's Commission | Campaign | 8.3% | -8.5 | 316 |
| The Mere-Queen | Monster | 9.4% | -6.6 | 183 |
| Cinderwasp Brood | Monster | 7.3% | -6.2 | 160 |
| Hex of Forgetting | Event | 3.6% | -5.8 | 245 |
| Thunderhead Gust | Monster | 8.3% | -5.7 | 206 |
| Foresight | Action | 7.3% | -5.6 | 202 |
| Vix, the Ashbound Firestarter | Character | 9.9% | -5.1 | 238 |
| Whetstone | Item | 9.4% | -4.7 | 947 |
| Maren, the Lanternhall Busker | Character | 2.1% | -4.6 | 284 |
| Heirloom Blade | Item | 9.9% | -4.5 | 624 |
| Smoke Pellet | Item | 3.6% | -4.3 | 829 |
| Rusk, the Saltbrush Cutpurse | Character | 7.8% | -3.6 | 143 |

**Chosen everywhere** (in 60% or more of final decks): *possibly too strong*.

| Card | Type | Inclusion | Edge | Plays |
|---|---|---|---|---|
| The Drowned Fleet | Campaign | 74.5% | +12.6 | 343 |

