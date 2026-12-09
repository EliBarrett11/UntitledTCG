# Balance audit (stage BP1b)

Written by `tools/balance-audit.mjs` from `docs/cards.json` and `docs/balance/values.json` (the value model of `docs/58-balance-model.md`). It changes no card. VP: value points (1 Attack or 1 Health = 1 VP). **diff** = value − budget: plus is over budget, minus under. A line marked **partial** has a part docs/58 doesn't price yet (counted as 0; see the unpriced list at the end).

**Creatures:** each form at each Level, at the cost printed for that Level (Legendaries 5) and its printed stats (no Monster stat bonus since stage BP1b). Budget = 2 + 2 × cost, +2 at the Prime Level, +3 for Monsters. **Fits** is the cost, from 0 to the Round's Base Energy + 1, whose budget is nearest the value. Round = Level for Light, Level − 1 for Mid, Level − 2 for Heavy (and Legendary).

## Lines outside ±0.5 VP (12)

| Type | Card | Value | Budget | Diff |
|---|---|---|---|---|
| Character | Ketta, Emberforge Ragelord (L6, Prime) | 12.95 | 12 | +0.95 |
| Character | Ketta, Emberforge Ragelord (L7) | 12.95 | 12 | +0.95 |
| Character | Pip, Copperkettle Merchant (L3) | 6.75 | 6 | +0.75 |
| Character | Pip, Copperkettle Merchant (L4, Prime) | 10.75 | 10 | +0.75 |
| Monster | Thunderhead (L4) | 9.75 | 9 | +0.75 |
| Monster | Thunderhead (L5, Prime) | 13.75 | 13 | +0.75 |
| Monster | Thunderhead Tempest (L6) | 13.63 | 13 | +0.63 |
| Monster | Thunderhead Tempest (L7) | 15.63 | 15 | +0.63 |
| Action | Shoulder Charge · strat | 3.25 | 4 | -0.75 |
| Action | Dispel · adapt | 3 | 4 | -1 |
| Action | Runeburst · react | 2.5 | 1.5 | +1 |
| Event | Landslide | 1 | 2.5 | -1.5 |

## The 25 most over budget and the 25 most under, by type

### Creatures (483 lines)

**Most over:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Ketta, Emberforge Ragelord (L6, Prime) | 12.95 | 12 | +0.95 | cost 4, fits 4 |
| Ketta, Emberforge Ragelord (L7) | 12.95 | 12 | +0.95 | cost 5, fits 5 |
| Pip, Copperkettle Merchant (L3) | 6.75 | 6 | +0.75 | cost 2, fits 2 |
| Pip, Copperkettle Merchant (L4, Prime) | 10.75 | 10 | +0.75 | cost 3, fits 3 |
| Thunderhead (L4) | 9.75 | 9 | +0.75 | cost 2, fits 2 |
| Thunderhead (L5, Prime) | 13.75 | 13 | +0.75 | cost 3, fits 3 |
| Thunderhead Tempest (L6) | 13.63 | 13 | +0.63 | cost 4, fits 4 |
| Thunderhead Tempest (L7) | 15.63 | 15 | +0.63 | cost 5, fits 5 |
| Garrick, Oathsworn Recruit (L2) | 4.5 | 4 | +0.5 | cost 1, fits 1 |
| Garrick, Oathsworn Recruit (L3) | 6.5 | 6 | +0.5 | cost 2, fits 2 |
| Fennick, Hollowfoot Cutpurse (L2, Prime) | 6.5 | 6 | +0.5 | cost 1, fits 1 |
| Ilyra, Thornwood Pathfinder (L3) | 6.5 | 6 | +0.5 | cost 2, fits 2 |
| Ilyra, Thornwood Pathfinder (L4) | 6.5 | 6 | +0.5 | cost 2, fits 2 |
| Gloomfang Whelp (L1) | 7.5 | 7 | +0.5 | cost 1, fits 1 |
| Gloomfang Whelp (L2) | 7.5 | 7 | +0.5 | cost 1, fits 1 |
| Gloomfang Wolf (L3, Prime) | 11.5 | 11 | +0.5 | cost 2, fits 2 |
| Gloomfang Wolf (L4) | 9.5 | 9 | +0.5 | cost 2, fits 2 |
| Stonehide Hatchling (L3) | 9.5 | 9 | +0.5 | cost 2, fits 2 |
| Stonehide Hatchling (L4) | 9.5 | 9 | +0.5 | cost 2, fits 2 |
| Elder Stonehide (L7) | 15.5 | 15 | +0.5 | cost 5, fits 5 |
| Elder Stonehide (L8) | 17.5 | 17 | +0.5 | cost 6, fits 6 |
| Mossback Ancient (L7) | 15.5 | 15 | +0.5 | cost 5, fits 5 |
| Maren, Lanternhall Busker (L2) | 4.5 | 4 | +0.5 | cost 1, fits 1 |
| Maren, Lanternhall Busker (L3) | 4.5 | 4 | +0.5 | cost 1, fits 1 |
| Maren, Lanternhall Minstrel (L5) | 6.5 | 6 | +0.5 | cost 2, fits 2 |

**Most under:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Pip, Copperkettle Guildmaster (L6) | 9.5 | 10 | -0.5 | cost 4, fits 4 |
| Strangleroot Sapling (L4) | 8.5 | 9 | -0.5 | cost 2, fits 2 |
| Strangleroot Sapling (L3) | 6.5 | 7 | -0.5 | cost 1, fits 1 |
| Frosthewn Giant (L6, Prime) | 14.5 | 15 | -0.5 | cost 4, fits 4 |
| Corvin, Spire Magus (L6, Prime) | 11.5 | 12 | -0.5 | cost 4, fits 4 |
| Corvin, Spire Magus (L5) | 7.5 | 8 | -0.5 | cost 3, fits 3 |
| Fennick, Hollowfoot Knifemaster (L4) | 5.5 | 6 | -0.5 | cost 2, fits 2 |
| Fennick, Hollowfoot Knifemaster (L3) | 3.5 | 4 | -0.5 | cost 1, fits 1 |
| Fennick, Hollowfoot Cutpurse (L1) | 3.5 | 4 | -0.5 | cost 1, fits 1 |
| Cairnlight Shade (L4, Prime) | 10.56 | 11 | -0.44 | cost 2, fits 2 |
| Cairnlight Shade (L3) | 8.56 | 9 | -0.44 | cost 2, fits 2 |
| Ruk, Dustrunner Khan (L5) | 9.63 | 10 | -0.37 | cost 4, fits 4 |
| Ruk, Dustrunner Raider (L4) | 7.63 | 8 | -0.37 | cost 3, fits 3 |
| Ruk, Dustrunner Raider (L3) | 5.63 | 6 | -0.37 | cost 2, fits 2 |
| Rusk, Saltbrush Shadow (L6) | 11.75 | 12 | -0.25 | cost 5, fits 5 |
| Rusk, Saltbrush Shadow (L5) | 9.75 | 10 | -0.25 | cost 4, fits 4 |
| Orra, Cinderstone Tender (L2) | 3.75 | 4 | -0.25 | cost 1, fits 1 |
| Orra, Cinderstone Tender (L1) | 3.75 | 4 | -0.25 | cost 1, fits 1 |
| Tor Giant Youngling (L3) | 8.75 | 9 | -0.25 | cost 2, fits 2 |
| Tor Giant Youngling (L2) | 6.75 | 7 | -0.25 | cost 1, fits 1 |
| Cinderwasp Hive (L7) | 14.75 | 15 | -0.25 | cost 5, fits 5 |
| Cinderwasp Hive (L6) | 12.75 | 13 | -0.25 | cost 4, fits 4 |
| Vesna, Gravebind Deathcaller (L6) | 9.75 | 10 | -0.25 | cost 4, fits 4 |
| Vesna, Gravebind Deathcaller (L5, Prime) | 11.75 | 12 | -0.25 | cost 4, fits 4 |
| Ravener Spawn (L3) | 8.75 | 9 | -0.25 | cost 2, fits 2 |

### Actions (88 lines)

**Most over:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Runeburst · react (1) | 2.5 | 1.5 | +1 |  |
| Mending Prayer · react (1) | 2 | 1.5 | +0.5 |  |
| Second Wind · adapt (1) | 2.5 | 2 | +0.5 |  |
| Wild Growth · adapt (2) | 4.5 | 4 | +0.5 |  |
| Foresight · adapt (2) | 4.5 | 4 | +0.5 |  |
| Manoeuvre · react (2) | 4 | 3.5 | +0.5 |  |
| Steel Answer · strat (2) | 4.5 | 4 | +0.5 |  |
| Blood Pact · adapt (2) | 4.4 | 4 | +0.4 |  |
| Firebolt · strat (3) | 6.25 | 6 | +0.25 |  |
| Night Raid · strat (2) | 4.25 | 4 | +0.25 |  |
| Hunter's Snare · react (1) | 1.75 | 1.5 | +0.25 |  |
| Chain Lightning · react (2) | 3.75 | 3.5 | +0.25 |  |
| Volley · react (2) | 3.75 | 3.5 | +0.25 |  |
| Parry · react (1) | 1.5 | 1.5 | 0 |  |
| Parry · adapt (1) | 2 | 2 | 0 |  |
| Mending Prayer · strat (3) | 6 | 6 | 0 |  |
| Shield Wall · react (1) | 1.5 | 1.5 | 0 |  |
| Shield Wall · strat (3) | 6 | 6 | 0 |  |
| Glass Veil · adapt (2) | 4 | 4 | 0 |  |
| Glass Veil · strat (3) | 6 | 6 | 0 |  |
| Second Wind · react (1) | 1.5 | 1.5 | 0 |  |
| Blood Pact · react (1) | 1.5 | 1.5 | 0 |  |
| Wild Growth · strat (3) | 6 | 6 | 0 |  |
| Siege Ladders · react (1) | 1.5 | 1.5 | 0 |  |
| Siege Ladders · adapt (1) | 2 | 2 | 0 |  |

**Most under:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Dispel · adapt (2) | 3 | 4 | -1 |  |
| Shoulder Charge · strat (2) | 3.25 | 4 | -0.75 |  |
| War Chant · adapt (1) | 1.5 | 2 | -0.5 |  |
| Muster · react (1) | 1 | 1.5 | -0.5 |  |
| Dispel · react (2) | 3 | 3.5 | -0.5 |  |
| Manoeuvre · adapt (2) | 3.5 | 4 | -0.5 |  |
| Sanctuary · react (2) | 3 | 3.5 | -0.5 |  |
| Volley · strat (3) | 5.5 | 6 | -0.5 |  |
| Volley · adapt (2) | 3.5 | 4 | -0.5 |  |
| Smoke and Mirrors · strat (2) | 3.5 | 4 | -0.5 |  |
| Smoke and Mirrors · adapt (1) | 1.5 | 2 | -0.5 |  |
| Wild Growth · react (1) | 1 | 1.5 | -0.5 |  |
| Chain Lightning · adapt (2) | 3.5 | 4 | -0.5 |  |
| Hunter's Snare · adapt (2) | 3.5 | 4 | -0.5 |  |
| Glass Veil · react (2) | 3 | 3.5 | -0.5 |  |
| Night Raid · adapt (1) | 1.5 | 2 | -0.5 |  |
| Siege Ladders · strat (2) | 3.75 | 4 | -0.25 |  |
| Blood Pact · strat (3) | 5.75 | 6 | -0.25 |  |
| Chain Lightning · strat (3) | 5.75 | 6 | -0.25 |  |
| Second Wind · strat (2) | 3.75 | 4 | -0.25 |  |
| Hunter's Snare · strat (2) | 3.75 | 4 | -0.25 |  |
| Shield Wall · adapt (2) | 3.75 | 4 | -0.25 |  |
| Mending Prayer · adapt (2) | 3.75 | 4 | -0.25 |  |
| Firebolt · adapt (2) | 3.75 | 4 | -0.25 |  |
| Firebolt · react (1) | 1.25 | 1.5 | -0.25 |  |

### Events (28 lines)

**Most over:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Call to Arms (Release 2) | 5.5 | 5 | +0.5 | Favour 5.63 of 2.5 |
| War Drums (Release 1) | 3 | 2.5 | +0.5 | Favour 3.38 of 1.25 |
| Market Day (Release 1) | 3 | 2.5 | +0.5 | Favour 3.38 of 1.25 |
| Harvest Festival (Release 1) | 3 | 2.5 | +0.5 | Favour 3.38 of 1.25 |
| Spring Tide (Release 1) | 3 | 2.5 | +0.5 | Favour 3 of 1.25 |
| Stampede (Release 1) | 3 | 2.5 | +0.5 | Favour 3.38 of 1.25 |
| Bright Omens (Release 1) | 3 | 2.5 | +0.5 | Favour 3.38 of 1.25 |
| Whispered Slander (Release 1) | 3 | 2.5 | +0.5 | Favour 3 of 1.25 |
| Raise the Banners (Release 1) | 3 | 2.5 | +0.5 | Favour 3 of 1.25 |
| Veteran's Counsel (Release 1) | 3 | 2.5 | +0.5 | Favour 2.81 of 1.25 |
| Light Fingers (Release 1) | 3 | 2.5 | +0.5 | Favour 3.38 of 1.25 |
| Intercepted Letter (Release 1) | 3 | 2.5 | +0.5 | Favour 2.81 of 1.25 |
| Last Rites (Release 1) | 3 | 2.5 | +0.5 | Favour 3 of 1.25 |
| Victors' Feast (Release 1) | 3 | 2.5 | +0.5 | Favour 2.63 of 1.25 |

**Most under:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Landslide (Release 1) | 1 | 2.5 | -1.5 | Favour 1.5 of 1.25 |
| Hex of Forgetting (Release 1) | 2 | 2.5 | -0.5 | Favour 2.25 of 1.25 |
| Call the Militia (Release 1) | 2 | 2.5 | -0.5 | Favour 2.25 of 1.25 |
| Eruption (Release 1) | 2 | 2.5 | -0.5 | Favour 1.5 of 1.25 |
| Desperate Gambit (Release 2) | 4.5 | 5 | -0.5 | Favour 4.88 of 2.5 |
| The Long Winter (Release 1) | 2.25 | 2.5 | -0.25 | Favour 2.44 of 1.25 |
| Rumour of Treasure (Release 1) | 2.25 | 2.5 | -0.25 | Favour 2.81 of 1.25 |
| Stand Fast (Release 1) | 2.5 | 2.5 | 0 | Favour 2.81 of 1.25 |
| Raze (Release 1) | 2.5 | 2.5 | 0 | Favour 3 of 1.25 |
| Scrying Pool (Release 1) | 2.75 | 2.5 | +0.25 | Favour 2.44 of 1.25 |
| Knives in the Dark (Release 1) | 2.75 | 2.5 | +0.25 | Favour 3 of 1.25 |
| Marching Song (Release 1) | 3 | 2.5 | +0.5 | Favour 2.63 of 1.25 |
| Forced March (Release 1) | 3 | 2.5 | +0.5 | Favour 3 of 1.25 |
| A Good Bargain (Release 1) | 3 | 2.5 | +0.5 | Favour 3.38 of 1.25 |

### Items (26 lines)

**Most over:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Flask of Wildfire (Consumed, 2 Gold) | 3.5 | 3 | +0.5 |  |
| Tidebrew Tonic (Consumed, 1 Gold) | 2 | 1.5 | +0.5 |  |
| Brewmaster's Stout (Consumed, 1 Gold) | 2 | 1.5 | +0.5 |  |
| Runed Blade (Held, 3 Gold) | 4.8 | 4.5 | +0.3 |  |
| Merchant's Ledger (Held, 1 Gold) | 1.8 | 1.5 | +0.3 |  |
| Tower Shield (Held, 2 Gold) | 3.2 | 3 | +0.2 |  |
| Cinderfeather Amulet (Held, 2 Gold) | 3.2 | 3 | +0.2 |  |
| Heartwood Seed (Held, 2 Gold) | 3.2 | 3 | +0.2 |  |
| Duelist's Rapier (Held, 2 Gold) | 3.2 | 3 | +0.2 |  |
| Fleetfoot Boots (Held, 1 Gold) | 1.6 | 1.5 | +0.1 |  |
| Heirloom Blade (Held, 1 Gold) | 1.6 | 1.5 | +0.1 |  |
| Granite Charm (Held, 1 Gold) | 1.6 | 1.5 | +0.1 |  |
| Healer's Salve (Consumed, 1 Gold) | 1.5 | 1.5 | 0 |  |

**Most under:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Whetstone (Consumed, 1 Gold) | 1 | 1.5 | -0.5 |  |
| Scroll of Recall (Consumed, 2 Gold) | 2.5 | 3 | -0.5 |  |
| Banner of the Crownlands (Held, 3 Gold) | 4 | 4.5 | -0.5 |  |
| Hoarfrost Wand (Held, 4 Gold) | 5.6 | 6 | -0.4 |  |
| Viper's Kiss (Consumed, 1 Gold) | 1.25 | 1.5 | -0.25 |  |
| Cursed Crown (Held, 2 Gold) | 2.8 | 3 | -0.2 |  |
| Wraithbone Charm (Held, 2 Gold) | 2.8 | 3 | -0.2 |  |
| Venomglass Dagger (Held, 2 Gold) | 2.8 | 3 | -0.2 |  |
| Smoke Pellet (Consumed, 1 Gold) | 1.5 | 1.5 | 0 |  |
| Grappling Hook (Held, 1 Gold) | 1.5 | 1.5 | 0 |  |
| Drillmaster's Whistle (Consumed, 2 Gold) | 3 | 3 | 0 |  |
| Warhorn of the Vanguard (Consumed, 2 Gold) | 3 | 3 | 0 |  |
| Draught of Vigour (Consumed, 1 Gold) | 1.5 | 1.5 | 0 |  |

### Locations (16 lines)

**Most over:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Emberfall Ruins (3 lanes, 3 Rounds) | 4.5 | 4 | +0.5 |  |
| The Sunlit Shrine (3 lanes, 3 Rounds) | 4.5 | 4 | +0.5 |  |
| The Glass Dunes (3 lanes, 3 Rounds) | 4.5 | 4 | +0.5 |  |
| Ironroot Pass (2 lanes, 4 Rounds) | 4 | 4 | 0 |  |
| Mistveil Marshes (4 lanes, 2 Rounds) | 4 | 4 | 0 |  |
| Gallows Hill (2 lanes, 4 Rounds) | 4 | 4 | 0 |  |
| Stormbreak Crags (4 lanes, 4 Rounds) | 4 | 4 | 0 |  |
| The Hollow Hills (4 lanes, 4 Rounds) | 4 | 4 | 0 |  |

**Most under:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| The Rimefields (2 lanes, 3 Rounds) | 3.75 | 4 | -0.25 |  |
| The Stormspire (2 lanes, 4 Rounds) | 4 | 4 | 0 |  |
| The Silver Market (4 lanes, 4 Rounds) | 4 | 4 | 0 |  |
| The Riven Spire (2 lanes, 4 Rounds) | 4 | 4 | 0 |  |
| The Watchtower (2 lanes, 4 Rounds) | 4 | 4 | 0 |  |
| The Barrow Mounds (2 lanes, 4 Rounds) | 4 | 4 | 0 |  |
| The Drovers' Road (4 lanes, 4 Rounds) | 4 | 4 | 0 |  |
| The Thundering Plains (4 lanes, 2 Rounds) | 4 | 4 | 0 |  |

### Campaign Creatures (9 lines)

**Most over:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Oakheart, the Grove Guardian (L6) | 19.25 | 19 | +0.25 |  |
| Halden, the Barrow Warden (L4) | 12.25 | 12 | +0.25 |  |
| Saelin, Captain of the Drowned Fleet (L6) | 16.13 | 16 | +0.13 |  |
| Aldric the Unbroken (L8) | 20 | 20 | 0 |  |
| Ysolde, the Ember Queen (L8) | 20 | 20 | 0 |  |

**Most under:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Brannoc, the Siegebreaker (L6) | 15.75 | 16 | -0.25 |  |
| Rook, the Bounty Hunter (L4) | 11.75 | 12 | -0.25 |  |
| Wren, the Smuggler (L4) | 11.88 | 12 | -0.12 |  |
| Aelinor, Voice of the Realms (L8) | 20 | 20 | 0 |  |
| Ysolde, the Ember Queen (L8) | 20 | 20 | 0 |  |

### Campaign Orders (9 lines)

**Most over:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Lady Corwen's Commission (Long, cost 2) | 7 | 7 | 0 |  |
| The Bounty Board (Side-Quest, cost 1) | 4 | 4 | 0 |  |
| The Siege of Greywater (Mid-length, cost 1) | 4.5 | 4.5 | 0 |  |
| The Grove Accord (Mid-length, cost 1) | 4.5 | 4.5 | 0 |  |
| The Barrow Vigil (Side-Quest, cost 1) | 4 | 4 | 0 |  |

**Most under:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| The Realms United (Long, cost 1) | 4.5 | 5 | -0.5 |  |
| The Ember Crown (Long, cost 2) | 6.5 | 7 | -0.5 |  |
| The Smuggler's Run (Side-Quest, cost 1) | 3.5 | 4 | -0.5 |  |
| The Drowned Fleet (Mid-length, cost 1) | 4.5 | 4.5 | 0 |  |
| The Barrow Vigil (Side-Quest, cost 1) | 4 | 4 | 0 |  |

## Every card

### Creatures

| Type | Card | Series | Level | Round | Cost | Stats | Abilities (VP) | Value | Budget | Diff | Fits |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Character | Aveline, Dawnlight Lightbearer | Mid | 6 | 5 | 5 | 2/2 | ward 1, On dawn 7.5 | 12.5 | 12 | +0.5 | 5 |
| Character | Aveline, Dawnlight Lightbearer | Mid | 7 | 6 | 6 | 2/4 | ward 1, On dawn 7.5 | 14.5 | 14 | +0.5 | 6 |
| Character | Aveline, Dawnlight Novice | Mid | 2 | 1 | 2 | 1/1 | ward 1, On dawn 3 | 6 | 6 | 0 | 2 |
| Character | Aveline, Dawnlight Novice | Mid | 3 ★ | 2 | 2 | 2/2 | ward 1, On dawn 3, Prime: shroud 0.5 | 8.5 | 8 | +0.5 | 2 |
| Character | Aveline, Dawnlight Priestess | Mid | 4 | 3 | 3 | 1/2 | ward 1, On dawn 4.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Aveline, Dawnlight Priestess | Mid | 5 | 4 | 3 | 1/2 | ward 1, On dawn 4.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Brakka, Rimeguard Huscarl | Heavy | 5 | 3 | 3 | 2/2 | inspire 3, shield 1 | 8 | 8 | 0 | 3 |
| Character | Brakka, Rimeguard Huscarl | Heavy | 6 | 4 | 4 | 3/3 | inspire 3, shield 1 | 10 | 10 | 0 | 4 |
| Character | Brakka, Rimeguard Shieldbearer | Heavy | 3 | 1 | 1 | 1/1 | inspire 1.5, shield 1 | 4.5 | 4 | +0.5 | 1 |
| Character | Brakka, Rimeguard Shieldbearer | Heavy | 4 | 2 | 2 | 2/2 | inspire 1.5, shield 1 | 6.5 | 6 | +0.5 | 2 |
| Character | Brakka, Rimeguard Warchief | Heavy | 7 ★ | 5 | 5 | 3/4 | inspire 3, shield 1, beside +Health 2, Prime: inspireHealth 1 | 14 | 14 | 0 | 5 |
| Character | Brakka, Rimeguard Warchief | Heavy | 8 | 6 | 6 | 4/4 | inspire 3, shield 1, beside +Health 2 | 14 | 14 | 0 | 6 |
| Character | Bramwell, Hedgewarden Marksman | Light | 5 ★ | 5 | 3 | 3/2 | On summon 2.5, On triumph 1.5, Prime: ambush 0.75 | 9.75 | 10 | -0.25 | 3 |
| Character | Bramwell, Hedgewarden Marksman | Light | 6 | 6 | 4 | 4/2 | On summon 2.5, On triumph 1.5 | 10 | 10 | 0 | 4 |
| Character | Bramwell, Hedgewarden Slinger | Light | 1 | 1 | 1 | 2/1 | On summon 1.25 | 4.25 | 4 | +0.25 | 1 |
| Character | Bramwell, Hedgewarden Slinger | Light | 2 | 2 | 1 | 2/1 | On summon 1.25 | 4.25 | 4 | +0.25 | 1 |
| Character | Bramwell, Hedgewarden Tracker | Light | 3 | 3 | 2 | 2/1 | On summon 1.25, On triumph 1.5 | 5.75 | 6 | -0.25 | 2 |
| Character | Bramwell, Hedgewarden Tracker | Light | 4 | 4 | 2 | 2/1 | On summon 1.25, On triumph 1.5 | 5.75 | 6 | -0.25 | 2 |
| Character | Brenna, Deepforge Acolyte | Mid | 2 | 1 | 1 | 1/1 | ward 1, On summon 1 | 4 | 4 | 0 | 1 |
| Character | Brenna, Deepforge Acolyte | Mid | 3 | 2 | 1 | 1/1 | ward 1, On summon 1 | 4 | 4 | 0 | 1 |
| Character | Brenna, Deepforge High Priest | Mid | 6 ★ | 5 | 4 | 4/3 | ward 1, On summon 3.75 | 11.75 | 12 | -0.25 | 4 |
| Character | Brenna, Deepforge High Priest | Mid | 7 | 6 | 4 | 2/3 | ward 1, On summon 3.75 | 9.75 | 10 | -0.25 | 4 |
| Character | Brenna, Deepforge Priest | Mid | 4 | 3 | 2 | 2/1 | ward 1, On summon 2.25 | 6.25 | 6 | +0.25 | 2 |
| Character | Brenna, Deepforge Priest | Mid | 5 | 4 | 3 | 2/3 | ward 1, On summon 2.25 | 8.25 | 8 | +0.25 | 3 |
| Character | Bryony, Bramblewick Druid | Light | 3 | 3 | 2 | 1/1 | On summon 4 | 6 | 6 | 0 | 2 |
| Character | Bryony, Bramblewick Druid | Light | 4 | 4 | 3 | 2/2 | On summon 4 | 8 | 8 | 0 | 3 |
| Character | Bryony, Bramblewick Gardener | Light | 1 | 1 | 1 | 1/1 | On summon 2 | 4 | 4 | 0 | 1 |
| Character | Bryony, Bramblewick Gardener | Light | 2 | 2 | 1 | 1/1 | On summon 2 | 4 | 4 | 0 | 1 |
| Character | Bryony, Bramblewick Grovemother | Light | 5 ★ | 5 | 4 | 2/3 | On summon 4, On dusk 3 | 12 | 12 | 0 | 4 |
| Character | Bryony, Bramblewick Grovemother | Light | 6 | 6 | 5 | 2/3 | On summon 4, On dusk 3 | 12 | 12 | 0 | 5 |
| Character | Caddoc, Gallant Champion | Heavy | 7 | 5 | 4 | 5/3 | overrun 1, siege 1 | 10 | 10 | 0 | 4 |
| Character | Caddoc, Gallant Champion | Heavy | 8 | 6 | 5 | 6/4 | overrun 1, siege 1 | 12 | 12 | 0 | 5 |
| Character | Caddoc, Gallant Knight | Heavy | 5 | 3 | 3 | 4/3 | overrun 1, siege 0.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Caddoc, Gallant Knight | Heavy | 6 ★ | 4 | 4 | 6/4 | overrun 1, siege 0.5, Prime: ambush 0.75 | 12.25 | 12 | +0.25 | 4 |
| Character | Caddoc, Gallant Squire | Heavy | 3 | 1 | 1 | 2/2 | siege 0.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Caddoc, Gallant Squire | Heavy | 4 | 2 | 2 | 4/2 | siege 0.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Corvin, Archmagus of the Ashen Spire | Heavy | 7 | 5 | 5 | 3/4 | ward 1, On summon 3.75 | 11.75 | 12 | -0.25 | 5 |
| Character | Corvin, Archmagus of the Ashen Spire | Heavy | 8 | 6 | 6 | 4/5 | ward 1, On summon 3.75 | 13.75 | 14 | -0.25 | 6 |
| Character | Corvin, Ashen Spire Apprentice | Heavy | 3 | 1 | 2 | 2/2 | ward 1, On summon 1.25 | 6.25 | 6 | +0.25 | 2 |
| Character | Corvin, Ashen Spire Apprentice | Heavy | 4 | 2 | 2 | 2/2 | ward 1, On summon 1.25 | 6.25 | 6 | +0.25 | 2 |
| Character | Corvin, Spire Magus | Heavy | 5 | 3 | 3 | 2/2 | ward 1, On summon 2.5 | 7.5 | 8 | -0.5 | 3 |
| Character | Corvin, Spire Magus | Heavy | 6 ★ | 4 | 4 | 3/5 | ward 1, On summon 2.5 | 11.5 | 12 | -0.5 | 4 |
| Character | Durgan, Hammerchant Drummer | Mid | 2 | 1 | 1 | 1/1 | inspire 1.5, shield 1 | 4.5 | 4 | +0.5 | 1 |
| Character | Durgan, Hammerchant Drummer | Mid | 3 ★ | 2 | 2 | 3/2 | inspire 1.5, shield 1, Prime: On summon 1 | 8.5 | 8 | +0.5 | 2 |
| Character | Durgan, Hammerchant Skald | Mid | 6 | 5 | 4 | 3/2 | inspire 3, shield 1, On rally 0.75 | 9.75 | 10 | -0.25 | 4 |
| Character | Durgan, Hammerchant Skald | Mid | 7 | 6 | 5 | 4/3 | inspire 3, shield 1, On rally 0.75 | 11.75 | 12 | -0.25 | 5 |
| Character | Durgan, Hammerchant Warsinger | Mid | 4 | 3 | 3 | 3/2 | inspire 1.5, shield 1, On rally 0.75 | 8.25 | 8 | +0.25 | 3 |
| Character | Durgan, Hammerchant Warsinger | Mid | 5 | 4 | 3 | 3/2 | inspire 1.5, shield 1, On rally 0.75 | 8.25 | 8 | +0.25 | 3 |
| Character | Elowen, Duskmere Novice | Mid | 2 | 1 | 1 | 1/1 | patient 0.5, ward 1, On summon 0.5 | 4 | 4 | 0 | 1 |
| Character | Elowen, Duskmere Novice | Mid | 3 | 2 | 2 | 2/2 | patient 0.5, ward 1, On summon 0.5 | 6 | 6 | 0 | 2 |
| Character | Elowen, Duskmere Oracle | Mid | 4 | 3 | 3 | 2/2 | patient 0.5, ward 1, On summon 2.75 | 8.25 | 8 | +0.25 | 3 |
| Character | Elowen, Duskmere Oracle | Mid | 5 | 4 | 3 | 2/2 | patient 0.5, ward 1, On summon 2.75 | 8.25 | 8 | +0.25 | 3 |
| Character | Elowen, Duskmere Sibyl | Mid | 6 ★ | 5 | 4 | 2/4 | patient 0.5, ward 1, On summon 2.75, Prime: On summon 1, Prime: draws more 1 | 12.25 | 12 | +0.25 | 4 |
| Character | Elowen, Duskmere Sibyl | Mid | 7 | 6 | 5 | 3/5 | patient 0.5, ward 1, On summon 2.75 | 12.25 | 12 | +0.25 | 5 |
| Character | Faelan, Thornheart Grovewarden | Heavy | 5 | 3 | 3 | 2/3 | regrow 1, ward 1, On conquest 1.13 | 8.13 | 8 | +0.13 | 3 |
| Character | Faelan, Thornheart Grovewarden | Heavy | 6 | 4 | 3 | 2/3 | regrow 1, ward 1, On conquest 1.13 | 8.13 | 8 | +0.13 | 3 |
| Character | Faelan, Thornheart Seedkeeper | Heavy | 3 | 1 | 1 | 1/1 | ward 1, On conquest 1.13 | 4.13 | 4 | +0.13 | 1 |
| Character | Faelan, Thornheart Seedkeeper | Heavy | 4 | 2 | 2 | 2/2 | ward 1, On conquest 1.13 | 6.13 | 6 | +0.13 | 2 |
| Character | Faelan, Thornheart Wildshaper | Heavy | 7 | 5 | 4 | 2/4 | regrow 1, ward 1, On conquest 2.25 | 10.25 | 10 | +0.25 | 4 |
| Character | Faelan, Thornheart Wildshaper | Heavy | 8 ★ | 6 | 6 | 4/7 | regrow 1, ward 1, On conquest 2.25, Prime: On summon 1.13 | 16.38 | 16 | +0.38 | 6 |
| Character | Fennick, Hollowfoot Cutpurse | Light | 1 | 1 | 1 | 1/1 | ambush 1.5 | 3.5 | 4 | -0.5 | 1 |
| Character | Fennick, Hollowfoot Cutpurse | Light | 2 ★ | 2 | 1 | 3/2 | ambush 1.5 | 6.5 | 6 | +0.5 | 1 |
| Character | Fennick, Hollowfoot Guildmaster | Light | 5 | 5 | 2 | 2/2 | ambush 1.5, On retain 0.75 | 6.25 | 6 | +0.25 | 2 |
| Character | Fennick, Hollowfoot Guildmaster | Light | 6 | 6 | 3 | 4/2 | ambush 1.5, On retain 0.75 | 8.25 | 8 | +0.25 | 3 |
| Character | Fennick, Hollowfoot Knifemaster | Light | 3 | 3 | 1 | 1/1 | ambush 1.5 | 3.5 | 4 | -0.5 | 1 |
| Character | Fennick, Hollowfoot Knifemaster | Light | 4 | 4 | 2 | 2/2 | ambush 1.5 | 5.5 | 6 | -0.5 | 2 |
| Character | Garrick, Oathsworn Captain | Mid | 4 | 3 | 3 | 2/2 | armour 3, shield 1 | 8 | 8 | 0 | 3 |
| Character | Garrick, Oathsworn Captain | Mid | 5 ★ | 4 | 3 | 3/3 | armour 3, shield 1 | 10 | 10 | 0 | 3 |
| Character | Garrick, Oathsworn Lord-Commander | Mid | 6 | 5 | 5 | 2/3 | armour 3, shield 1, On summon 3 | 12 | 12 | 0 | 5 |
| Character | Garrick, Oathsworn Lord-Commander | Mid | 7 | 6 | 6 | 4/3 | armour 3, shield 1, On summon 3 | 14 | 14 | 0 | 6 |
| Character | Garrick, Oathsworn Recruit | Mid | 2 | 1 | 1 | 1/1 | armour 1.5, shield 1 | 4.5 | 4 | +0.5 | 1 |
| Character | Garrick, Oathsworn Recruit | Mid | 3 | 2 | 2 | 2/2 | armour 1.5, shield 1 | 6.5 | 6 | +0.5 | 2 |
| Character | Ghazra, Warbanner Bodyguard | Mid | 2 | 1 | 2 | 2/1 | shield 1, protects Warlord (1) 2 | 6 | 6 | 0 | 2 |
| Character | Ghazra, Warbanner Bodyguard | Mid | 3 | 2 | 2 | 2/1 | shield 1, protects Warlord (1) 2 | 6 | 6 | 0 | 2 |
| Character | Ghazra, Warbanner Champion | Mid | 4 | 3 | 3 | 2/1 | shield 1, protects Warlord (1) 2, Might double 2 | 8 | 8 | 0 | 3 |
| Character | Ghazra, Warbanner Champion | Mid | 5 ★ | 4 | 3 | 2/3 | shield 1, protects Warlord (1) 2, Might double 2 | 10 | 10 | 0 | 3 |
| Character | Ghazra, Warbanner Sworn Shield | Mid | 6 | 5 | 4 | 2/2 | shield 1, protects Warlord (2) 3, Might double 2 | 10 | 10 | 0 | 4 |
| Character | Ghazra, Warbanner Sworn Shield | Mid | 7 | 6 | 5 | 3/3 | shield 1, protects Warlord (2) 3, Might double 2 | 12 | 12 | 0 | 5 |
| Character | Gorran, Ironhide Brawler | Heavy | 3 | 1 | 2 | 2/3 | riposte 1 | 6 | 6 | 0 | 2 |
| Character | Gorran, Ironhide Brawler | Heavy | 4 ★ | 2 | 3 | 4/5 | riposte 1 | 10 | 10 | 0 | 3 |
| Character | Gorran, Ironhide Champion | Heavy | 5 | 3 | 4 | 3/5 | riposte 2 | 10 | 10 | 0 | 4 |
| Character | Gorran, Ironhide Champion | Heavy | 6 | 4 | 5 | 4/6 | riposte 2 | 12 | 12 | 0 | 5 |
| Character | Gorran, Ironhide Warchief | Heavy | 7 | 5 | 6 | 4/7 | riposte 3 | 14 | 14 | 0 | 6 |
| Character | Gorran, Ironhide Warchief | Heavy | 8 | 6 | 7 | 5/8 | riposte 3 | 16 | 16 | 0 | 7 |
| Character | Gorza, Ironhorn Engineer | Heavy | 5 | 3 | 3 | 3/3 | tinker 1, siege 0.5, shield 1 | 8.5 | 8 | +0.5 | 3 |
| Character | Gorza, Ironhorn Engineer | Heavy | 6 ★ | 4 | 4 | 5/4 | tinker 1, siege 0.5, shield 1, Prime: armour 0.75 | 12.25 | 12 | +0.25 | 4 |
| Character | Gorza, Ironhorn Scrapper | Heavy | 3 | 1 | 1 | 1/1 | tinker 1, shield 1 | 4 | 4 | 0 | 1 |
| Character | Gorza, Ironhorn Scrapper | Heavy | 4 | 2 | 2 | 2/2 | tinker 1, shield 1 | 6 | 6 | 0 | 2 |
| Character | Gorza, Ironhorn Warsmith | Heavy | 7 | 5 | 4 | 4/3 | tinker 1, siege 1, shield 1 | 10 | 10 | 0 | 4 |
| Character | Gorza, Ironhorn Warsmith | Heavy | 8 | 6 | 5 | 5/4 | tinker 1, siege 1, shield 1 | 12 | 12 | 0 | 5 |
| Character | Grimble, Ashpot Alchemist | Light | 3 | 3 | 2 | 1/1 | venom 1.5, On summon 1.5, itemDiscount 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Grimble, Ashpot Alchemist | Light | 4 ★ | 4 | 3 | 4/2 | venom 1.5, On summon 1.5, itemDiscount 1.5 | 10.5 | 10 | +0.5 | 3 |
| Character | Grimble, Ashpot Brewer | Light | 1 | 1 | 2 | 2/1 | venom 1.5, On summon 1.5 | 6 | 6 | 0 | 2 |
| Character | Grimble, Ashpot Brewer | Light | 2 | 2 | 2 | 2/1 | venom 1.5, On summon 1.5 | 6 | 6 | 0 | 2 |
| Character | Grimble, Ashpot Plaguemaster | Light | 5 | 5 | 3 | 1/1 | venom 1.5, On summon 3, itemDiscount 1.5 | 8 | 8 | 0 | 3 |
| Character | Grimble, Ashpot Plaguemaster | Light | 6 | 6 | 4 | 2/2 | venom 1.5, On summon 3, itemDiscount 1.5 | 10 | 10 | 0 | 4 |
| Character | Grizzik, Cinderfuse Bombardier | Mid | 4 | 3 | 2 | 2/2 | tinker 1, On summon 1 | 6 | 6 | 0 | 2 |
| Character | Grizzik, Cinderfuse Bombardier | Mid | 5 ★ | 4 | 3 | 4/3 | tinker 1, On summon 1, Prime: On Summon damage 1.25 | 10.25 | 10 | +0.25 | 3 |
| Character | Grizzik, Cinderfuse Mastermind | Mid | 6 | 5 | 4 | 4/3 | tinker 1, On summon 2 | 10 | 10 | 0 | 4 |
| Character | Grizzik, Cinderfuse Mastermind | Mid | 7 | 6 | 5 | 5/4 | tinker 1, On summon 2 | 12 | 12 | 0 | 5 |
| Character | Grizzik, Cinderfuse Tinkerer | Mid | 2 | 1 | 1 | 2/1 | tinker 1 | 4 | 4 | 0 | 1 |
| Character | Grizzik, Cinderfuse Tinkerer | Mid | 3 | 2 | 2 | 3/2 | tinker 1 | 6 | 6 | 0 | 2 |
| Character | Grusha, Redmaw Bonecaster | Mid | 2 | 1 | 1 | 2/1 | On dusk 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Grusha, Redmaw Bonecaster | Mid | 3 | 2 | 2 | 3/2 | On dusk 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Grusha, Redmaw Shaman | Mid | 4 | 3 | 2 | 2/1 | On dusk 3 | 6 | 6 | 0 | 2 |
| Character | Grusha, Redmaw Shaman | Mid | 5 ★ | 4 | 3 | 3/3 | On dusk 3, Prime: On summon 1.5 | 10.5 | 10 | +0.5 | 3 |
| Character | Grusha, Redmaw Stormcaller | Mid | 6 | 5 | 4 | 2/2 | On dusk 3, On summon 3 | 10 | 10 | 0 | 4 |
| Character | Grusha, Redmaw Stormcaller | Mid | 7 | 6 | 5 | 3/3 | On dusk 3, On summon 3 | 12 | 12 | 0 | 5 |
| Character | Hester, Cairnbound Hexer | Mid | 4 | 3 | 3 | 3/2 | drain 1.5, On summon 1.5 | 8 | 8 | 0 | 3 |
| Character | Hester, Cairnbound Hexer | Mid | 5 | 4 | 3 | 3/2 | drain 1.5, On summon 1.5 | 8 | 8 | 0 | 3 |
| Character | Hester, Cairnbound Initiate | Mid | 2 | 1 | 1 | 2/1 | drain 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Hester, Cairnbound Initiate | Mid | 3 | 2 | 2 | 3/2 | drain 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Hester, Cairnbound Witch-Queen | Mid | 6 ★ | 5 | 4 | 4/3 | drain 1.5, On summon 2.25, Prime: drainRenown 1.5 | 12.25 | 12 | +0.25 | 4 |
| Character | Hester, Cairnbound Witch-Queen | Mid | 7 | 6 | 5 | 5/3 | drain 1.5, On summon 2.25 | 11.75 | 12 | -0.25 | 5 |
| Character | Hilde, Stonewatch Bulwark | Heavy | 5 | 3 | 3 | 2/4 | shield 1, On rally 1.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Hilde, Stonewatch Bulwark | Heavy | 6 | 4 | 4 | 3/5 | shield 1, On rally 1.5 | 10.5 | 10 | +0.5 | 4 |
| Character | Hilde, Stonewatch Thane | Heavy | 7 ★ | 5 | 5 | 3/6 | shield 1, On rally 2.25, Prime: On summon 1.5 | 13.75 | 14 | -0.25 | 5 |
| Character | Hilde, Stonewatch Thane | Heavy | 8 | 6 | 6 | 4/7 | shield 1, On rally 2.25 | 14.25 | 14 | +0.25 | 6 |
| Character | Hilde, Stonewatch Warden | Heavy | 3 | 1 | 2 | 2/2 | shield 1, On rally 0.75 | 5.75 | 6 | -0.25 | 2 |
| Character | Hilde, Stonewatch Warden | Heavy | 4 | 2 | 2 | 2/2 | shield 1, On rally 0.75 | 5.75 | 6 | -0.25 | 2 |
| Character | Ilyra, Thornwood Pathfinder | Light | 3 | 3 | 2 | 2/2 | On summon 2.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Ilyra, Thornwood Pathfinder | Light | 4 | 4 | 2 | 2/2 | On summon 2.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Ilyra, Thornwood Scout | Light | 1 | 1 | 1 | 1/1 | On summon 2 | 4 | 4 | 0 | 1 |
| Character | Ilyra, Thornwood Scout | Light | 2 | 2 | 1 | 1/1 | On summon 2 | 4 | 4 | 0 | 1 |
| Character | Ilyra, Thornwood Warden | Light | 5 | 5 | 3 | 2/1 | On summon 4.75 | 7.75 | 8 | -0.25 | 3 |
| Character | Ilyra, Thornwood Warden | Light | 6 ★ | 6 | 3 | 3/2 | On summon 4.75 | 9.75 | 10 | -0.25 | 3 |
| Character | Kestra, Hoarfrost Apprentice | Mid | 2 | 1 | 1 | 2/1 | chill 1 | 4 | 4 | 0 | 1 |
| Character | Kestra, Hoarfrost Apprentice | Mid | 3 | 2 | 2 | 3/2 | chill 1 | 6 | 6 | 0 | 2 |
| Character | Kestra, Hoarfrost Archmage | Mid | 6 | 5 | 4 | 4/3 | chill 1, On summon 2.25 | 10.25 | 10 | +0.25 | 4 |
| Character | Kestra, Hoarfrost Archmage | Mid | 7 | 6 | 5 | 5/4 | chill 1, On summon 2.25 | 12.25 | 12 | +0.25 | 5 |
| Character | Kestra, Hoarfrost Mage | Mid | 4 ★ | 3 | 2 | 2/2 | chill 1, On summon 1.5, Prime: also damage 1.25 | 7.75 | 8 | -0.25 | 2 |
| Character | Kestra, Hoarfrost Mage | Mid | 5 | 4 | 3 | 4/2 | chill 1, On summon 1.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Ketta, Emberforge Berserker | Mid | 4 | 3 | 3 | 3/2 | frenzy 1, On summon 1.2, exhaustAttack 1 | 8.2 | 8 | +0.2 | 3 |
| Character | Ketta, Emberforge Berserker | Mid | 5 | 4 | 3 | 3/2 | frenzy 1, On summon 1.2, exhaustAttack 1 | 8.2 | 8 | +0.2 | 3 |
| Character | Ketta, Emberforge Hothead | Mid | 2 | 1 | 2 | 2/2 | frenzy 1, On summon 1.2 | 6.2 | 6 | +0.2 | 2 |
| Character | Ketta, Emberforge Hothead | Mid | 3 | 2 | 2 | 2/2 | frenzy 1, On summon 1.2 | 6.2 | 6 | +0.2 | 2 |
| Character | Ketta, Emberforge Ragelord | Mid | 6 ★ | 5 | 4 | 4/4 | frenzy 1, On summon 1.2, exhaustAttack 1, in the Last Battle 1.75 | 12.95 | 12 | +0.95 | 4 |
| Character | Ketta, Emberforge Ragelord | Mid | 7 | 6 | 5 | 4/4 | frenzy 1, On summon 1.2, exhaustAttack 1, in the Last Battle 1.75 | 12.95 | 12 | +0.95 | 5 |
| Character | Lioren, Moonreed Loremaster | Light | 5 ★ | 5 | 3 | 2/2 | ward 1, On summon 5 | 10 | 10 | 0 | 3 |
| Character | Lioren, Moonreed Loremaster | Light | 6 | 6 | 4 | 2/2 | ward 1, On summon 5 | 10 | 10 | 0 | 4 |
| Character | Lioren, Moonreed Lyrist | Light | 1 | 1 | 1 | 1/1 | ward 1, On summon 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Lioren, Moonreed Lyrist | Light | 2 | 2 | 1 | 1/1 | ward 1, On summon 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Lioren, Moonreed Songweaver | Light | 3 | 3 | 2 | 1/1 | ward 1, On summon 3 | 6 | 6 | 0 | 2 |
| Character | Lioren, Moonreed Songweaver | Light | 4 | 4 | 3 | 2/2 | ward 1, On summon 3 | 8 | 8 | 0 | 3 |
| Character | Maelis, Wavecutter Harpooner | Light | 3 | 3 | 1 | 1/1 | shroud 1, On triumph 0.75 | 3.75 | 4 | -0.25 | 1 |
| Character | Maelis, Wavecutter Harpooner | Light | 4 | 4 | 2 | 2/2 | shroud 1, On triumph 0.75 | 5.75 | 6 | -0.25 | 2 |
| Character | Maelis, Wavecutter Spearfisher | Light | 1 | 1 | 1 | 2/1 | shroud 1 | 4 | 4 | 0 | 1 |
| Character | Maelis, Wavecutter Spearfisher | Light | 2 ★ | 2 | 1 | 2/2 | shroud 1, Prime: ambush 0.75 | 5.75 | 6 | -0.25 | 1 |
| Character | Maelis, Wavecutter Stormhunter | Light | 5 | 5 | 2 | 2/2 | shroud 1, On triumph 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Maelis, Wavecutter Stormhunter | Light | 6 | 6 | 3 | 4/2 | shroud 1, On triumph 1.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Maren, Lanternhall Busker | Mid | 2 | 1 | 1 | 1/1 | On summon 2.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Maren, Lanternhall Busker | Mid | 3 | 2 | 1 | 1/1 | On summon 2.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Maren, Lanternhall Loremaster | Mid | 6 | 5 | 3 | 2/2 | On summon 4.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Maren, Lanternhall Loremaster | Mid | 7 | 6 | 4 | 3/3 | On summon 4.5 | 10.5 | 10 | +0.5 | 4 |
| Character | Maren, Lanternhall Minstrel | Mid | 4 ★ | 3 | 2 | 2/3 | On summon 2.5, Prime: chooseBoth 0.5 | 8 | 8 | 0 | 2 |
| Character | Maren, Lanternhall Minstrel | Mid | 5 | 4 | 2 | 2/2 | On summon 2.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Mott, Lichlamp Gravedigger | Mid | 2 | 1 | 1 | 1/1 | ward 1, On defeat 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Mott, Lichlamp Gravedigger | Mid | 3 | 2 | 2 | 2/2 | ward 1, On defeat 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Mott, Lichlamp Gravelord | Mid | 6 | 5 | 4 | 2/3 | ward 1, On summon 2.5, On defeat 1.5 | 10 | 10 | 0 | 4 |
| Character | Mott, Lichlamp Gravelord | Mid | 7 ★ | 6 | 5 | 3/5 | ward 1, On summon 2.5, On defeat 1.5, Prime: returns more 1.25 | 14.25 | 14 | +0.25 | 5 |
| Character | Mott, Lichlamp Mourner | Mid | 4 | 3 | 3 | 1/2 | ward 1, On summon 2.5, On defeat 1.5 | 8 | 8 | 0 | 3 |
| Character | Mott, Lichlamp Mourner | Mid | 5 | 4 | 4 | 2/3 | ward 1, On summon 2.5, On defeat 1.5 | 10 | 10 | 0 | 4 |
| Character | Neris, Deepmother | Mid | 6 | 5 | 4 | 3/3 | regrow 2, ward 1, On summon 1.5 | 10.5 | 10 | +0.5 | 4 |
| Character | Neris, Deepmother | Mid | 7 ★ | 6 | 5 | 5/4 | regrow 2, ward 1, On summon 1.5, Prime: On summon 0.75 | 14.25 | 14 | +0.25 | 5 |
| Character | Neris, Saltwhisper Novice | Mid | 2 | 1 | 1 | 1/1 | regrow 1, ward 1 | 4 | 4 | 0 | 1 |
| Character | Neris, Saltwhisper Novice | Mid | 3 | 2 | 1 | 1/1 | regrow 1, ward 1 | 4 | 4 | 0 | 1 |
| Character | Neris, Tidecaller | Mid | 4 | 3 | 2 | 2/1 | regrow 1, ward 1, On summon 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Neris, Tidecaller | Mid | 5 | 4 | 3 | 3/2 | regrow 1, ward 1, On summon 1.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Nessa, Deepdelver Sapper | Heavy | 5 ★ | 3 | 3 | 4/3 | ambush 1.5, On summon 1, Prime: soaring 0.5 | 10 | 10 | 0 | 3 |
| Character | Nessa, Deepdelver Sapper | Heavy | 6 | 4 | 3 | 3/3 | ambush 1.5, On summon 1 | 8.5 | 8 | +0.5 | 3 |
| Character | Nessa, Deepdelver Tunneller | Heavy | 3 | 1 | 1 | 2/1 | ambush 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Nessa, Deepdelver Tunneller | Heavy | 4 | 2 | 2 | 3/2 | ambush 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Nessa, Deepdelver Vaultbreaker | Heavy | 7 | 5 | 4 | 4/3 | ambush 1.5, On summon 1.5 | 10 | 10 | 0 | 4 |
| Character | Nessa, Deepdelver Vaultbreaker | Heavy | 8 | 6 | 5 | 5/4 | ambush 1.5, On summon 1.5 | 12 | 12 | 0 | 5 |
| Character | Oriel, Reedsong Cantor | Mid | 4 | 3 | 2 | 2/2 | ward 1, On rally 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Oriel, Reedsong Cantor | Mid | 5 | 4 | 3 | 3/3 | ward 1, On rally 1.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Oriel, Reedsong Piper | Mid | 2 | 1 | 1 | 1/1 | ward 1, On rally 0.75 | 3.75 | 4 | -0.25 | 1 |
| Character | Oriel, Reedsong Piper | Mid | 3 | 2 | 2 | 2/2 | ward 1, On rally 0.75 | 5.75 | 6 | -0.25 | 2 |
| Character | Oriel, Reedsong Tidesinger | Mid | 6 ★ | 5 | 4 | 3/2 | inspire 1.5, ward 1, On rally 1.5, Prime: On summon 3 | 12 | 12 | 0 | 4 |
| Character | Oriel, Reedsong Tidesinger | Mid | 7 | 6 | 5 | 4/4 | inspire 1.5, ward 1, On rally 1.5 | 12 | 12 | 0 | 5 |
| Character | Orra, Cinderstone Druid | Light | 3 | 3 | 2 | 1/2 | shield 1, On dusk 2.25 | 6.25 | 6 | +0.25 | 2 |
| Character | Orra, Cinderstone Druid | Light | 4 | 4 | 3 | 2/3 | shield 1, On dusk 2.25 | 8.25 | 8 | +0.25 | 3 |
| Character | Orra, Cinderstone Shaper | Light | 5 ★ | 5 | 4 | 3/5 | shield 1, On dusk 3.38 | 12.38 | 12 | +0.38 | 4 |
| Character | Orra, Cinderstone Shaper | Light | 6 | 6 | 4 | 2/4 | shield 1, On dusk 3.38 | 10.38 | 10 | +0.38 | 4 |
| Character | Orra, Cinderstone Tender | Light | 1 | 1 | 1 | 1/1 | shield 1, On dusk 0.75 | 3.75 | 4 | -0.25 | 1 |
| Character | Orra, Cinderstone Tender | Light | 2 | 2 | 1 | 1/1 | shield 1, On dusk 0.75 | 3.75 | 4 | -0.25 | 1 |
| Character | Pell, Cogwright Apprentice | Light | 1 | 1 | 1 | 2/1 | tinker 1 | 4 | 4 | 0 | 1 |
| Character | Pell, Cogwright Apprentice | Light | 2 | 2 | 1 | 2/1 | tinker 1 | 4 | 4 | 0 | 1 |
| Character | Pell, Cogwright Inventor | Light | 3 | 3 | 1 | 1/1 | tinker 1, On summon 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Pell, Cogwright Inventor | Light | 4 ★ | 4 | 2 | 2/2 | tinker 1, On summon 3 | 8 | 8 | 0 | 2 |
| Character | Pell, Cogwright Master-Engineer | Light | 5 | 5 | 3 | 2/2 | tinker 1, On summon 3 | 8 | 8 | 0 | 3 |
| Character | Pell, Cogwright Master-Engineer | Light | 6 | 6 | 3 | 2/2 | tinker 1, On summon 3 | 8 | 8 | 0 | 3 |
| Character | Pip, Copperkettle Guildmaster | Light | 5 | 5 | 3 | 1/3 | On dawn 4.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Pip, Copperkettle Guildmaster | Light | 6 | 6 | 4 | 2/3 | On dawn 4.5 | 9.5 | 10 | -0.5 | 4 |
| Character | Pip, Copperkettle Merchant | Light | 3 | 3 | 2 | 1/2 | On dawn 3.75 | 6.75 | 6 | +0.75 | 2 |
| Character | Pip, Copperkettle Merchant | Light | 4 ★ | 4 | 3 | 3/4 | On dawn 3.75 | 10.75 | 10 | +0.75 | 3 |
| Character | Pip, Copperkettle Peddler | Light | 1 | 1 | 1 | 1/1 | On dawn 2.25 | 4.25 | 4 | +0.25 | 1 |
| Character | Pip, Copperkettle Peddler | Light | 2 | 2 | 1 | 1/1 | On dawn 2.25 | 4.25 | 4 | +0.25 | 1 |
| Character | Posy, Tealeaf Diviner | Light | 3 | 3 | 2 | 1/1 | ward 1, On summon 2.75 | 5.75 | 6 | -0.25 | 2 |
| Character | Posy, Tealeaf Diviner | Light | 4 ★ | 4 | 3 | 3/2 | ward 1, On summon 2.75, Prime: draws more 1 | 9.75 | 10 | -0.25 | 3 |
| Character | Posy, Tealeaf Oracle | Light | 5 | 5 | 4 | 2/2 | patient 0.5, ward 1, On summon 5 | 10.5 | 10 | +0.5 | 4 |
| Character | Posy, Tealeaf Oracle | Light | 6 | 6 | 4 | 2/2 | patient 0.5, ward 1, On summon 5 | 10.5 | 10 | +0.5 | 4 |
| Character | Posy, Tealeaf Reader | Light | 1 | 1 | 1 | 2/1 | ward 1, On summon 0.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Posy, Tealeaf Reader | Light | 2 | 2 | 1 | 2/1 | ward 1, On summon 0.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Quill, Starglass Arcanist | Mid | 4 | 3 | 3 | 2/2 | cleave 1.5, ward 1, On summon 1.25 | 7.75 | 8 | -0.25 | 3 |
| Character | Quill, Starglass Arcanist | Mid | 5 | 4 | 3 | 2/2 | cleave 1.5, ward 1, On summon 1.25 | 7.75 | 8 | -0.25 | 3 |
| Character | Quill, Starglass Astromancer | Mid | 6 ★ | 5 | 4 | 3/3 | cleave 1.5, ward 1, On summon 2.5, Prime: besideToo 1.25 | 12.25 | 12 | +0.25 | 4 |
| Character | Quill, Starglass Astromancer | Mid | 7 | 6 | 5 | 4/3 | cleave 1.5, ward 1, On summon 2.5 | 12 | 12 | 0 | 5 |
| Character | Quill, Starglass Student | Mid | 2 | 1 | 1 | 1/1 | cleave 1.5, ward 1 | 4.5 | 4 | +0.5 | 1 |
| Character | Quill, Starglass Student | Mid | 3 | 2 | 2 | 2/2 | cleave 1.5, ward 1 | 6.5 | 6 | +0.5 | 2 |
| Character | Ruk, Dustrunner Khan | Light | 5 | 5 | 4 | 4/2 | ambush 1.5, overrun 1, On triumph 1.13 | 9.63 | 10 | -0.37 | 4 |
| Character | Ruk, Dustrunner Khan | Light | 6 ★ | 6 | 4 | 5/3 | ambush 1.5, overrun 1, On triumph 1.13, Prime: On triumph 0.38 | 12.01 | 12 | +0.01 | 4 |
| Character | Ruk, Dustrunner Raider | Light | 3 | 3 | 2 | 2/1 | ambush 1.5, On triumph 1.13 | 5.63 | 6 | -0.37 | 2 |
| Character | Ruk, Dustrunner Raider | Light | 4 | 4 | 3 | 3/2 | ambush 1.5, On triumph 1.13 | 7.63 | 8 | -0.37 | 3 |
| Character | Ruk, Dustrunner Scout | Light | 1 | 1 | 1 | 2/1 | ambush 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Ruk, Dustrunner Scout | Light | 2 | 2 | 1 | 2/1 | ambush 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Rusk, Saltbrush Cutpurse | Light | 1 | 1 | 1 | 1/1 | veiled 1, On triumph 1.13 | 4.13 | 4 | +0.13 | 1 |
| Character | Rusk, Saltbrush Cutpurse | Light | 2 | 2 | 1 | 1/1 | veiled 1, On triumph 1.13 | 4.13 | 4 | +0.13 | 1 |
| Character | Rusk, Saltbrush Shadow | Light | 5 | 5 | 4 | 2/2 | veiled 1, nimble 1, On attack 3.75 | 9.75 | 10 | -0.25 | 4 |
| Character | Rusk, Saltbrush Shadow | Light | 6 | 6 | 5 | 3/3 | veiled 1, nimble 1, On attack 3.75 | 11.75 | 12 | -0.25 | 5 |
| Character | Rusk, Saltbrush Smuggler | Light | 3 | 3 | 2 | 1/2 | veiled 1, On attack 1.88 | 5.88 | 6 | -0.12 | 2 |
| Character | Rusk, Saltbrush Smuggler | Light | 4 ★ | 4 | 3 | 4/3 | veiled 1, On attack 1.88 | 9.88 | 10 | -0.12 | 3 |
| Character | Sarrow, Brushfang Apex | Light | 5 | 5 | 3 | 2/2 | nimble 1, On attack 1.88, On summon 1.5 | 8.38 | 8 | +0.38 | 3 |
| Character | Sarrow, Brushfang Apex | Light | 6 | 6 | 4 | 4/2 | nimble 1, On attack 1.88, On summon 1.5 | 10.38 | 10 | +0.38 | 4 |
| Character | Sarrow, Brushfang Huntress | Light | 3 | 3 | 2 | 2/2 | nimble 1, On attack 1.25 | 6.25 | 6 | +0.25 | 2 |
| Character | Sarrow, Brushfang Huntress | Light | 4 ★ | 4 | 3 | 5/3 | nimble 1, On attack 1.25 | 10.25 | 10 | +0.25 | 3 |
| Character | Sarrow, Brushfang Prowler | Light | 1 | 1 | 1 | 2/1 | nimble 1 | 4 | 4 | 0 | 1 |
| Character | Sarrow, Brushfang Prowler | Light | 2 | 2 | 2 | 3/2 | nimble 1 | 6 | 6 | 0 | 2 |
| Character | Skreel, Brinepact Hexlord | Light | 5 | 5 | 3 | 2/3 | frenzy 1, On wounded 2.25 | 8.25 | 8 | +0.25 | 3 |
| Character | Skreel, Brinepact Hexlord | Light | 6 | 6 | 4 | 3/4 | frenzy 1, On wounded 2.25 | 10.25 | 10 | +0.25 | 4 |
| Character | Skreel, Brinepact Initiate | Light | 1 | 1 | 1 | 1/2 | On wounded 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Skreel, Brinepact Initiate | Light | 2 | 2 | 1 | 1/2 | On wounded 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Skreel, Brinepact Warlock | Light | 3 | 3 | 2 | 1/3 | On wounded 2.25 | 6.25 | 6 | +0.25 | 2 |
| Character | Skreel, Brinepact Warlock | Light | 4 ★ | 4 | 3 | 2/6 | On wounded 2.25 | 10.25 | 10 | +0.25 | 3 |
| Character | Snikkit, Gutterknife Cutthroat | Light | 3 ★ | 3 | 2 | 3/2 | veiled 1, On triumph 1.13, Prime: On triumph 0.75 | 7.88 | 8 | -0.12 | 2 |
| Character | Snikkit, Gutterknife Cutthroat | Light | 4 | 4 | 2 | 2/2 | veiled 1, On triumph 1.13 | 6.13 | 6 | +0.13 | 2 |
| Character | Snikkit, Gutterknife Kingpin | Light | 5 | 5 | 3 | 3/2 | veiled 1, On triumph 2.25 | 8.25 | 8 | +0.25 | 3 |
| Character | Snikkit, Gutterknife Kingpin | Light | 6 | 6 | 3 | 3/2 | veiled 1, On triumph 2.25 | 8.25 | 8 | +0.25 | 3 |
| Character | Snikkit, Gutterknife Sneak | Light | 1 | 1 | 1 | 2/1 | veiled 1 | 4 | 4 | 0 | 1 |
| Character | Snikkit, Gutterknife Sneak | Light | 2 | 2 | 1 | 2/1 | veiled 1 | 4 | 4 | 0 | 1 |
| Character | Tamber, Hillhold Captain | Light | 3 | 3 | 2 | 2/2 | shield 1, On conquest 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Tamber, Hillhold Captain | Light | 4 ★ | 4 | 3 | 3/5 | shield 1, On conquest 1.5 | 10.5 | 10 | +0.5 | 3 |
| Character | Tamber, Hillhold Sentry | Light | 1 | 1 | 1 | 1/1 | shield 1, On conquest 0.75 | 3.75 | 4 | -0.25 | 1 |
| Character | Tamber, Hillhold Sentry | Light | 2 | 2 | 2 | 2/2 | shield 1, On conquest 0.75 | 5.75 | 6 | -0.25 | 2 |
| Character | Tamber, Hillhold Warden | Light | 5 | 5 | 3 | 2/3 | shield 1, On conquest 2.25 | 8.25 | 8 | +0.25 | 3 |
| Character | Tamber, Hillhold Warden | Light | 6 | 6 | 4 | 3/4 | shield 1, On conquest 2.25 | 10.25 | 10 | +0.25 | 4 |
| Character | Tamsin, Hearthmoor Keeper | Mid | 4 | 3 | 2 | 2/1 | ward 1, On dawn 2.25 | 6.25 | 6 | +0.25 | 2 |
| Character | Tamsin, Hearthmoor Keeper | Mid | 5 ★ | 4 | 4 | 2/2 | ward 1, On dawn 2.25, Prime: On summon 4.5 | 11.75 | 12 | -0.25 | 4 |
| Character | Tamsin, Hearthmoor Matriarch | Mid | 6 | 5 | 3 | 2/2 | ward 1, On dawn 3.38 | 8.38 | 8 | +0.38 | 3 |
| Character | Tamsin, Hearthmoor Matriarch | Mid | 7 | 6 | 4 | 3/3 | ward 1, On dawn 3.38 | 10.38 | 10 | +0.38 | 4 |
| Character | Tamsin, Hearthmoor Novice | Mid | 2 | 1 | 1 | 1/1 | ward 1, On dawn 1.13 | 4.13 | 4 | +0.13 | 1 |
| Character | Tamsin, Hearthmoor Novice | Mid | 3 | 2 | 1 | 1/1 | ward 1, On dawn 1.13 | 4.13 | 4 | +0.13 | 1 |
| Character | Thalen, Rimeshot Deadeye | Light | 5 | 5 | 3 | 2/2 | chill 1, cleave 1.5, On attack 1.88 | 8.38 | 8 | +0.38 | 3 |
| Character | Thalen, Rimeshot Deadeye | Light | 6 | 6 | 4 | 4/2 | chill 1, cleave 1.5, On attack 1.88 | 10.38 | 10 | +0.38 | 4 |
| Character | Thalen, Rimeshot Ranger | Light | 3 | 3 | 2 | 2/2 | chill 1, cleave 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Thalen, Rimeshot Ranger | Light | 4 ★ | 4 | 3 | 5/3 | chill 1, cleave 1.5 | 10.5 | 10 | +0.5 | 3 |
| Character | Thalen, Rimeshot Scout | Light | 1 | 1 | 1 | 2/1 | chill 1 | 4 | 4 | 0 | 1 |
| Character | Thalen, Rimeshot Scout | Light | 2 | 2 | 1 | 2/1 | chill 1 | 4 | 4 | 0 | 1 |
| Character | Tilda, Cinderwick Adept | Light | 3 | 3 | 2 | 2/1 | ambush 1.5, On summon 1.25 | 5.75 | 6 | -0.25 | 2 |
| Character | Tilda, Cinderwick Adept | Light | 4 | 4 | 2 | 2/1 | ambush 1.5, On summon 1.25 | 5.75 | 6 | -0.25 | 2 |
| Character | Tilda, Cinderwick Prodigy | Light | 1 ★ | 1 | 1 | 2/1 | On summon 1.25, Prime: ambush 0.75, Prime: On Summon damage 1.25 | 6.25 | 6 | +0.25 | 1 |
| Character | Tilda, Cinderwick Prodigy | Light | 2 | 2 | 1 | 2/1 | On summon 1.25 | 4.25 | 4 | +0.25 | 1 |
| Character | Tilda, Cinderwick Pyromancer | Light | 5 | 5 | 3 | 2/2 | ambush 1.5, On summon 2.5 | 8 | 8 | 0 | 3 |
| Character | Tilda, Cinderwick Pyromancer | Light | 6 | 6 | 3 | 2/2 | ambush 1.5, On summon 2.5 | 8 | 8 | 0 | 3 |
| Character | Tobin, Hearthbell Abbot | Mid | 6 | 5 | 3 | 2/2 | ward 1, On conquest 3.38 | 8.38 | 8 | +0.38 | 3 |
| Character | Tobin, Hearthbell Abbot | Mid | 7 | 6 | 4 | 2/4 | ward 1, On conquest 3.38 | 10.38 | 10 | +0.38 | 4 |
| Character | Tobin, Hearthbell Acolyte | Mid | 2 | 1 | 1 | 1/1 | ward 1, On conquest 1.13 | 4.13 | 4 | +0.13 | 1 |
| Character | Tobin, Hearthbell Acolyte | Mid | 3 | 2 | 1 | 1/1 | ward 1, On conquest 1.13 | 4.13 | 4 | +0.13 | 1 |
| Character | Tobin, Hearthbell Chaplain | Mid | 4 ★ | 3 | 2 | 2/2 | ward 1, On conquest 2.25, Prime: On summon 1.13 | 8.38 | 8 | +0.38 | 2 |
| Character | Tobin, Hearthbell Chaplain | Mid | 5 | 4 | 3 | 2/3 | ward 1, On conquest 2.25 | 8.25 | 8 | +0.25 | 3 |
| Character | Torva, Runeforge Apprentice | Light | 1 | 1 | 1 | 1/2 | ward 1, On action 0.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Torva, Runeforge Apprentice | Light | 2 | 2 | 1 | 1/2 | ward 1, On action 0.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Torva, Runeforge Runelord | Light | 5 ★ | 5 | 4 | 4/6 | ward 1, On action 1.25 | 12.25 | 12 | +0.25 | 4 |
| Character | Torva, Runeforge Runelord | Light | 6 | 6 | 4 | 3/5 | ward 1, On action 1.25 | 10.25 | 10 | +0.25 | 4 |
| Character | Torva, Runeforge Wizard | Light | 3 | 3 | 2 | 1/3 | ward 1, On action 1 | 6 | 6 | 0 | 2 |
| Character | Torva, Runeforge Wizard | Light | 4 | 4 | 3 | 2/4 | ward 1, On action 1 | 8 | 8 | 0 | 3 |
| Character | Vaelith, Thornpact Briarlord | Heavy | 7 | 5 | 5 | 4/3 | drain 1.5, On summon 3.6 | 12.1 | 12 | +0.1 | 5 |
| Character | Vaelith, Thornpact Briarlord | Heavy | 8 | 6 | 6 | 5/4 | drain 1.5, On summon 3.6 | 14.1 | 14 | +0.1 | 6 |
| Character | Vaelith, Thornpact Hexblade | Heavy | 5 | 3 | 3 | 2/2 | drain 1.5, On summon 2.4 | 7.9 | 8 | -0.1 | 3 |
| Character | Vaelith, Thornpact Hexblade | Heavy | 6 | 4 | 4 | 4/2 | drain 1.5, On summon 2.4 | 9.9 | 10 | -0.1 | 4 |
| Character | Vaelith, Thornpact Oathtaker | Heavy | 3 | 1 | 1 | 2/1 | drain 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Vaelith, Thornpact Oathtaker | Heavy | 4 ★ | 2 | 2 | 4/2 | drain 1.5, Prime: On summon 0.75 | 8.25 | 8 | +0.25 | 2 |
| Character | Vesna, Gravebind Acolyte | Light | 1 | 1 | 1 | 1/2 | Thrall on defeat 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Vesna, Gravebind Acolyte | Light | 2 | 2 | 1 | 1/2 | Thrall on defeat 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Vesna, Gravebind Deathcaller | Light | 5 ★ | 5 | 4 | 3/5 | Thrall on defeat 3.75 | 11.75 | 12 | -0.25 | 4 |
| Character | Vesna, Gravebind Deathcaller | Light | 6 | 6 | 4 | 3/3 | Thrall on defeat 3.75 | 9.75 | 10 | -0.25 | 4 |
| Character | Vesna, Gravebind Necromancer | Light | 3 | 3 | 2 | 2/2 | Thrall on defeat 2.25 | 6.25 | 6 | +0.25 | 2 |
| Character | Vesna, Gravebind Necromancer | Light | 4 | 4 | 3 | 2/4 | Thrall on defeat 2.25 | 8.25 | 8 | +0.25 | 3 |
| Character | Vessa, Nightglass Blade | Light | 3 | 3 | 2 | 2/2 | On attack 1.88 | 5.88 | 6 | -0.12 | 2 |
| Character | Vessa, Nightglass Blade | Light | 4 | 4 | 2 | 2/2 | On attack 1.88 | 5.88 | 6 | -0.12 | 2 |
| Character | Vessa, Nightglass Cutthroat | Light | 1 | 1 | 1 | 2/1 | On attack 1.25 | 4.25 | 4 | +0.25 | 1 |
| Character | Vessa, Nightglass Cutthroat | Light | 2 | 2 | 1 | 2/1 | On attack 1.25 | 4.25 | 4 | +0.25 | 1 |
| Character | Vessa, Nightglass Shadowmaster | Light | 5 ★ | 5 | 3 | 4/2 | On attack 1.88, On summon 1.5, Prime: ambush 0.75 | 10.13 | 10 | +0.13 | 3 |
| Character | Vessa, Nightglass Shadowmaster | Light | 6 | 6 | 4 | 4/3 | On attack 1.88, On summon 1.5 | 10.38 | 10 | +0.38 | 4 |
| Character | Vix, Ashbound Cinderlord | Light | 5 ★ | 5 | 3 | 4/3 | frenzy 1, On wounded 1.5, Prime: armour 0.75 | 10.25 | 10 | +0.25 | 3 |
| Character | Vix, Ashbound Cinderlord | Light | 6 | 6 | 3 | 3/3 | frenzy 1, On wounded 1.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Vix, Ashbound Firestarter | Light | 1 | 1 | 1 | 2/1 | frenzy 1 | 4 | 4 | 0 | 1 |
| Character | Vix, Ashbound Firestarter | Light | 2 | 2 | 1 | 2/1 | frenzy 1 | 4 | 4 | 0 | 1 |
| Character | Vix, Ashbound Pyrebinder | Light | 3 | 3 | 2 | 2/2 | frenzy 1, On wounded 0.75 | 5.75 | 6 | -0.25 | 2 |
| Character | Vix, Ashbound Pyrebinder | Light | 4 | 4 | 2 | 2/2 | frenzy 1, On wounded 0.75 | 5.75 | 6 | -0.25 | 2 |
| Character | Ysra, Tidemark Augur | Light | 1 | 1 | 1 | 1/1 | patient 0.5, ward 1, On retain 0.25 | 3.75 | 4 | -0.25 | 1 |
| Character | Ysra, Tidemark Augur | Light | 2 | 2 | 1 | 1/1 | patient 0.5, ward 1, On retain 0.25 | 3.75 | 4 | -0.25 | 1 |
| Character | Ysra, Tidemark Oracle | Light | 5 ★ | 5 | 4 | 3/3 | patient 0.5, ward 1, On retain 0.25, each Release: +Attack 1.5, first Release: draw 3 | 12.25 | 12 | +0.25 | 4 |
| Character | Ysra, Tidemark Oracle | Light | 6 | 6 | 4 | 2/2 | patient 0.5, ward 1, On retain 0.25, each Release: +Attack 1.5, first Release: draw 3 | 10.25 | 10 | +0.25 | 4 |
| Character | Ysra, Tidemark Seer | Light | 3 | 3 | 2 | 2/1 | patient 0.5, ward 1, On retain 0.25, each Release: +Attack 1.5 | 6.25 | 6 | +0.25 | 2 |
| Character | Ysra, Tidemark Seer | Light | 4 | 4 | 3 | 2/3 | patient 0.5, ward 1, On retain 0.25, each Release: +Attack 1.5 | 8.25 | 8 | +0.25 | 3 |
| Monster | Barrow Lord | Mid | 6 ★ | 5 | 4 | 6/6 | On defeat 2.81 | 14.81 | 15 | -0.19 | 4 |
| Monster | Barrow Lord | Mid | 7 | 6 | 5 | 6/6 | On defeat 2.81 | 14.81 | 15 | -0.19 | 5 |
| Monster | Barrow Shade | Mid | 4 | 3 | 2 | 4/3 | On defeat 1.88 | 8.88 | 9 | -0.12 | 2 |
| Monster | Barrow Shade | Mid | 5 | 4 | 3 | 5/4 | On defeat 1.88 | 10.88 | 11 | -0.12 | 3 |
| Monster | Barrow Wisp | Mid | 2 | 1 | 1 | 3/3 | On defeat 0.94 | 6.94 | 7 | -0.06 | 1 |
| Monster | Barrow Wisp | Mid | 3 | 2 | 2 | 4/4 | On defeat 0.94 | 8.94 | 9 | -0.06 | 2 |
| Monster | Bastion Colossus | Mid | 6 | 5 | 4 | 2/4 | shield 1, aura beside 6 | 13 | 13 | 0 | 4 |
| Monster | Bastion Colossus | Mid | 7 | 6 | 5 | 3/5 | shield 1, aura beside 6 | 15 | 15 | 0 | 5 |
| Monster | Bastion Golem | Mid | 4 | 3 | 2 | 1/3 | shield 1, aura beside 4 | 9 | 9 | 0 | 2 |
| Monster | Bastion Golem | Mid | 5 ★ | 4 | 3 | 3/5 | shield 1, aura beside 4 | 13 | 13 | 0 | 3 |
| Monster | Bastion Golemling | Mid | 2 | 1 | 1 | 1/3 | shield 1, aura beside 2 | 7 | 7 | 0 | 1 |
| Monster | Bastion Golemling | Mid | 3 | 2 | 2 | 2/4 | shield 1, aura beside 2 | 9 | 9 | 0 | 2 |
| Monster | Boulderback Hurler | Mid | 4 | 3 | 2 | 2/4 | siege 0.5, On summon 2.5 | 9 | 9 | 0 | 2 |
| Monster | Boulderback Hurler | Mid | 5 ★ | 4 | 3 | 4/6 | siege 0.5, On summon 2.5, Prime: overrun 0.5 | 13.5 | 13 | +0.5 | 3 |
| Monster | Boulderback Runt | Mid | 2 | 1 | 1 | 3/4 | siege 0.5 | 7.5 | 7 | +0.5 | 1 |
| Monster | Boulderback Runt | Mid | 3 | 2 | 2 | 4/5 | siege 0.5 | 9.5 | 9 | +0.5 | 2 |
| Monster | Boulderback Titan | Mid | 6 | 5 | 4 | 4/6 | siege 1, On summon 2.5 | 13.5 | 13 | +0.5 | 4 |
| Monster | Boulderback Titan | Mid | 7 | 6 | 5 | 5/7 | siege 1, On summon 2.5 | 15.5 | 15 | +0.5 | 5 |
| Monster | Bramblehog | Light | 3 ★ | 3 | 2 | 4/4 | riposte 1, regrow 1, Prime: riposte 1 | 11 | 11 | 0 | 2 |
| Monster | Bramblehog | Light | 4 | 4 | 2 | 4/3 | riposte 1, regrow 1 | 9 | 9 | 0 | 2 |
| Monster | Bramblehog Hoglet | Light | 1 | 1 | 1 | 3/3 | riposte 1 | 7 | 7 | 0 | 1 |
| Monster | Bramblehog Hoglet | Light | 2 | 2 | 1 | 3/3 | riposte 1 | 7 | 7 | 0 | 1 |
| Monster | Bramblehog Tusker | Light | 5 | 5 | 3 | 4/4 | riposte 2, regrow 1 | 11 | 11 | 0 | 3 |
| Monster | Bramblehog Tusker | Light | 6 | 6 | 3 | 4/4 | riposte 2, regrow 1 | 11 | 11 | 0 | 3 |
| Monster | Brassbound Guardian | Light | 5 | 5 | 3 | 4/3 | tinker 1, shroud 1, inspire 1.5, shield 1 | 11.5 | 11 | +0.5 | 3 |
| Monster | Brassbound Guardian | Light | 6 | 6 | 3 | 4/3 | tinker 1, shroud 1, inspire 1.5, shield 1 | 11.5 | 11 | +0.5 | 3 |
| Monster | Brassbound Sentinel | Light | 3 ★ | 3 | 2 | 4/3 | tinker 1, shroud 1, shield 1, Prime: On summon 0.75 | 10.75 | 11 | -0.25 | 2 |
| Monster | Brassbound Sentinel | Light | 4 | 4 | 2 | 3/3 | tinker 1, shroud 1, shield 1 | 9 | 9 | 0 | 2 |
| Monster | Brassbound Windup | Light | 1 | 1 | 1 | 3/2 | tinker 1, shield 1 | 7 | 7 | 0 | 1 |
| Monster | Brassbound Windup | Light | 2 | 2 | 1 | 3/2 | tinker 1, shield 1 | 7 | 7 | 0 | 1 |
| Monster | Cairn Dread Lord | Heavy | 7 | 5 | 5 | 4/6 | undying 2, armour 1.5, riposte 1, shield 1 | 15.5 | 15 | +0.5 | 5 |
| Monster | Cairn Dread Lord | Heavy | 8 | 6 | 6 | 5/7 | undying 2, armour 1.5, riposte 1, shield 1 | 17.5 | 17 | +0.5 | 6 |
| Monster | Cairn Revenant | Heavy | 5 | 3 | 3 | 3/4 | undying 2, armour 1.5, shield 1 | 11.5 | 11 | +0.5 | 3 |
| Monster | Cairn Revenant | Heavy | 6 ★ | 4 | 4 | 4/7 | undying 2, armour 1.5, shield 1 | 15.5 | 15 | +0.5 | 4 |
| Monster | Cairn Risen | Heavy | 3 | 1 | 2 | 2/4 | undying 2, shield 1 | 9 | 9 | 0 | 2 |
| Monster | Cairn Risen | Heavy | 4 | 2 | 2 | 2/4 | undying 2, shield 1 | 9 | 9 | 0 | 2 |
| Monster | Cairnlight Revenant | Light | 5 | 5 | 3 | 4/2 | veiled 1, drain 1.5, ward 1, On attack 1.56 | 11.06 | 11 | +0.06 | 3 |
| Monster | Cairnlight Revenant | Light | 6 | 6 | 4 | 5/3 | veiled 1, drain 1.5, ward 1, On attack 1.56 | 13.06 | 13 | +0.06 | 4 |
| Monster | Cairnlight Shade | Light | 3 | 3 | 2 | 3/2 | veiled 1, ward 1, On attack 1.56 | 8.56 | 9 | -0.44 | 2 |
| Monster | Cairnlight Shade | Light | 4 ★ | 4 | 2 | 4/3 | veiled 1, ward 1, On attack 1.56 | 10.56 | 11 | -0.44 | 2 |
| Monster | Cairnlight Wisp | Light | 1 | 1 | 1 | 3/2 | veiled 1, ward 1 | 7 | 7 | 0 | 1 |
| Monster | Cairnlight Wisp | Light | 2 | 2 | 1 | 3/2 | veiled 1, ward 1 | 7 | 7 | 0 | 1 |
| Monster | Cinderborn Flamewalker | Mid | 4 | 3 | 2 | 4/3 | overrun 1, On triumph 0.75 | 8.75 | 9 | -0.25 | 2 |
| Monster | Cinderborn Flamewalker | Mid | 5 | 4 | 3 | 5/4 | overrun 1, On triumph 0.75 | 10.75 | 11 | -0.25 | 3 |
| Monster | Cinderborn Inferno | Mid | 6 ★ | 5 | 4 | 7/5 | overrun 1, On triumph 1.5, Prime: soaring 0.5 | 15 | 15 | 0 | 4 |
| Monster | Cinderborn Inferno | Mid | 7 | 6 | 5 | 8/5 | overrun 1, On triumph 1.5 | 15.5 | 15 | +0.5 | 5 |
| Monster | Cinderborn Spark | Mid | 2 | 1 | 1 | 4/2 | overrun 1 | 7 | 7 | 0 | 1 |
| Monster | Cinderborn Spark | Mid | 3 | 2 | 2 | 5/3 | overrun 1 | 9 | 9 | 0 | 2 |
| Monster | Cinderwasp Brood | Mid | 2 | 1 | 1 | 1/2 | venom 1.5, On wounded 2.63 | 7.13 | 7 | +0.13 | 1 |
| Monster | Cinderwasp Brood | Mid | 3 | 2 | 2 | 2/3 | venom 1.5, On wounded 2.63 | 9.13 | 9 | +0.13 | 2 |
| Monster | Cinderwasp Hive | Mid | 6 | 5 | 4 | 2/3 | venom 1.5, soaring 1, On wounded 5.25 | 12.75 | 13 | -0.25 | 4 |
| Monster | Cinderwasp Hive | Mid | 7 | 6 | 5 | 3/4 | venom 1.5, soaring 1, On wounded 5.25 | 14.75 | 15 | -0.25 | 5 |
| Monster | Cinderwasp Swarm | Mid | 4 | 3 | 2 | 2/2 | venom 1.5, soaring 1, On wounded 2.63 | 9.13 | 9 | +0.13 | 2 |
| Monster | Cinderwasp Swarm | Mid | 5 ★ | 4 | 3 | 4/4 | venom 1.5, soaring 1, On wounded 2.63 | 13.13 | 13 | +0.13 | 3 |
| Monster | Cogforged Colossus | Heavy | 7 | 5 | 4 | 3/5 | tinker 1, armour 1.5, cleave 1.5, shield 1 | 13 | 13 | 0 | 4 |
| Monster | Cogforged Colossus | Heavy | 8 | 6 | 5 | 4/6 | tinker 1, armour 1.5, cleave 1.5, shield 1 | 15 | 15 | 0 | 5 |
| Monster | Cogforged Golem | Heavy | 5 ★ | 3 | 3 | 3/5 | tinker 1, armour 1.5, shield 1, Prime: On summon 1.5 | 13 | 13 | 0 | 3 |
| Monster | Cogforged Golem | Heavy | 6 | 4 | 3 | 3/5 | tinker 1, armour 1.5, shield 1 | 11.5 | 11 | +0.5 | 3 |
| Monster | Cogforged Sentry | Heavy | 3 | 1 | 1 | 2/3 | tinker 1, shield 1 | 7 | 7 | 0 | 1 |
| Monster | Cogforged Sentry | Heavy | 4 | 2 | 2 | 3/4 | tinker 1, shield 1 | 9 | 9 | 0 | 2 |
| Monster | Elder Stonehide | Heavy | 7 | 5 | 5 | 4/7 | armour 3, On summon 1.5 | 15.5 | 15 | +0.5 | 5 |
| Monster | Elder Stonehide | Heavy | 8 | 6 | 6 | 5/8 | armour 3, On summon 1.5 | 17.5 | 17 | +0.5 | 6 |
| Monster | Fathomless Dread | Heavy | 7 ★ | 5 | 5 | 6/6 | veiled 1, drain 1.5, On triumph 1.5, Prime: On summon 0.75 | 16.75 | 17 | -0.25 | 5 |
| Monster | Fathomless Dread | Heavy | 8 | 6 | 6 | 7/6 | veiled 1, drain 1.5, On triumph 1.5 | 17 | 17 | 0 | 6 |
| Monster | Fathomless Spawn | Heavy | 3 | 1 | 2 | 4/4 | veiled 1 | 9 | 9 | 0 | 2 |
| Monster | Fathomless Spawn | Heavy | 4 | 2 | 2 | 4/4 | veiled 1 | 9 | 9 | 0 | 2 |
| Monster | Fathomless Stalker | Heavy | 5 | 3 | 3 | 5/4 | veiled 1, On triumph 1.5 | 11.5 | 11 | +0.5 | 3 |
| Monster | Fathomless Stalker | Heavy | 6 | 4 | 4 | 6/5 | veiled 1, On triumph 1.5 | 13.5 | 13 | +0.5 | 4 |
| Monster | Frosthewn Giant | Heavy | 5 | 3 | 3 | 4/6 | On wounded 1.5 | 11.5 | 11 | +0.5 | 3 |
| Monster | Frosthewn Giant | Heavy | 6 ★ | 4 | 4 | 5/8 | On wounded 1.5 | 14.5 | 15 | -0.5 | 4 |
| Monster | Frosthewn Jarl | Heavy | 7 | 5 | 5 | 5/7 | cleave 1.5, On wounded 1.5 | 15 | 15 | 0 | 5 |
| Monster | Frosthewn Jarl | Heavy | 8 | 6 | 6 | 6/8 | cleave 1.5, On wounded 1.5 | 17 | 17 | 0 | 6 |
| Monster | Frosthewn Youngling | Heavy | 3 | 1 | 1 | 2/4 | On wounded 0.75 | 6.75 | 7 | -0.25 | 1 |
| Monster | Frosthewn Youngling | Heavy | 4 | 2 | 2 | 3/5 | On wounded 0.75 | 8.75 | 9 | -0.25 | 2 |
| Monster | Gloamsprite | Mid | 4 | 3 | 2 | 2/3 | veiled 1, soaring 1, On attack 2.5 | 9.5 | 9 | +0.5 | 2 |
| Monster | Gloamsprite | Mid | 5 ★ | 4 | 3 | 5/4 | veiled 1, soaring 1, On attack 2.5 | 13.5 | 13 | +0.5 | 3 |
| Monster | Gloamsprite Monarch | Mid | 6 | 5 | 4 | 3/3 | veiled 1, soaring 1, On attack 5 | 13 | 13 | 0 | 4 |
| Monster | Gloamsprite Monarch | Mid | 7 | 6 | 5 | 4/4 | veiled 1, soaring 1, On attack 5 | 15 | 15 | 0 | 5 |
| Monster | Gloamsprite Wisp | Mid | 2 | 1 | 1 | 2/2 | veiled 1, On attack 2.5 | 7.5 | 7 | +0.5 | 1 |
| Monster | Gloamsprite Wisp | Mid | 3 | 2 | 2 | 3/3 | veiled 1, On attack 2.5 | 9.5 | 9 | +0.5 | 2 |
| Monster | Gloamtide Horror | Mid | 6 | 5 | 4 | 5/5 | drain 1.5, On summon 2 | 13.5 | 13 | +0.5 | 4 |
| Monster | Gloamtide Horror | Mid | 7 | 6 | 5 | 6/6 | drain 1.5, On summon 2 | 15.5 | 15 | +0.5 | 5 |
| Monster | Gloamtide Lurker | Mid | 2 | 1 | 1 | 3/3 | drain 1.5 | 7.5 | 7 | +0.5 | 1 |
| Monster | Gloamtide Lurker | Mid | 3 | 2 | 2 | 4/4 | drain 1.5 | 9.5 | 9 | +0.5 | 2 |
| Monster | Gloamtide Maw | Mid | 4 | 3 | 2 | 4/3 | drain 1.5, On summon 1 | 9.5 | 9 | +0.5 | 2 |
| Monster | Gloamtide Maw | Mid | 5 ★ | 4 | 3 | 6/5 | drain 1.5, On summon 1 | 13.5 | 13 | +0.5 | 3 |
| Monster | Gloomfang Alpha | Light | 5 | 5 | 3 | 4/3 | ambush 1.5, frenzy 1, inspire 1.5 | 11 | 11 | 0 | 3 |
| Monster | Gloomfang Alpha | Light | 6 | 6 | 4 | 5/4 | ambush 1.5, frenzy 1, inspire 1.5 | 13 | 13 | 0 | 4 |
| Monster | Gloomfang Whelp | Light | 1 | 1 | 1 | 4/2 | ambush 1.5 | 7.5 | 7 | +0.5 | 1 |
| Monster | Gloomfang Whelp | Light | 2 | 2 | 1 | 4/2 | ambush 1.5 | 7.5 | 7 | +0.5 | 1 |
| Monster | Gloomfang Wolf | Light | 3 ★ | 3 | 2 | 5/4 | ambush 1.5, frenzy 1 | 11.5 | 11 | +0.5 | 2 |
| Monster | Gloomfang Wolf | Light | 4 | 4 | 2 | 4/3 | ambush 1.5, frenzy 1 | 9.5 | 9 | +0.5 | 2 |
| Monster | Hushwing | Mid | 4 | 3 | 3 | 5/3 | veiled 1, ward 1, hushBeside 1.5 | 11.5 | 11 | +0.5 | 3 |
| Monster | Hushwing | Mid | 5 ★ | 4 | 3 | 6/4 | veiled 1, ward 1, hushBeside 1.5 | 13.5 | 13 | +0.5 | 3 |
| Monster | Hushwing Elder | Mid | 6 | 5 | 4 | 5/3 | veiled 1, ward 1, On summon 1.5, hushBeside 1.5 | 13 | 13 | 0 | 4 |
| Monster | Hushwing Elder | Mid | 7 | 6 | 5 | 6/4 | veiled 1, ward 1, On summon 1.5, hushBeside 1.5 | 15 | 15 | 0 | 5 |
| Monster | Hushwing Owlet | Mid | 2 | 1 | 1 | 3/2 | veiled 1, ward 1 | 7 | 7 | 0 | 1 |
| Monster | Hushwing Owlet | Mid | 3 | 2 | 2 | 4/3 | veiled 1, ward 1 | 9 | 9 | 0 | 2 |
| Monster | Ironclaw Bear | Mid | 4 | 3 | 2 | 4/3 | frenzy 1, riposte 1 | 9 | 9 | 0 | 2 |
| Monster | Ironclaw Bear | Mid | 5 | 4 | 3 | 5/4 | frenzy 1, riposte 1 | 11 | 11 | 0 | 3 |
| Monster | Ironclaw Cub | Mid | 2 | 1 | 1 | 3/3 | frenzy 1 | 7 | 7 | 0 | 1 |
| Monster | Ironclaw Cub | Mid | 3 | 2 | 2 | 4/4 | frenzy 1 | 9 | 9 | 0 | 2 |
| Monster | Ironclaw Warbear | Mid | 6 ★ | 5 | 4 | 6/5 | frenzy 1, riposte 2, Prime: armour 0.75 | 14.75 | 15 | -0.25 | 4 |
| Monster | Ironclaw Warbear | Mid | 7 | 6 | 5 | 6/6 | frenzy 1, riposte 2 | 15 | 15 | 0 | 5 |
| Monster | Mirefang Broodmother | Light | 5 | 5 | 3 | 4/3 | venom 1.5, ambush 1.5, veiled 1 | 11 | 11 | 0 | 3 |
| Monster | Mirefang Broodmother | Light | 6 | 6 | 4 | 5/4 | venom 1.5, ambush 1.5, veiled 1 | 13 | 13 | 0 | 4 |
| Monster | Mirefang Spiderling | Light | 1 | 1 | 1 | 4/2 | venom 1.5 | 7.5 | 7 | +0.5 | 1 |
| Monster | Mirefang Spiderling | Light | 2 | 2 | 1 | 4/2 | venom 1.5 | 7.5 | 7 | +0.5 | 1 |
| Monster | Mirefang Stalker | Light | 3 ★ | 3 | 2 | 5/3 | venom 1.5, ambush 1.5 | 11 | 11 | 0 | 2 |
| Monster | Mirefang Stalker | Light | 4 | 4 | 2 | 4/2 | venom 1.5, ambush 1.5 | 9 | 9 | 0 | 2 |
| Monster | Mossback Ancient | Heavy | 7 | 5 | 5 | 4/7 | patient 0.5, regrow 3, shield 1 | 15.5 | 15 | +0.5 | 5 |
| Monster | Mossback Ancient | Heavy | 8 ★ | 6 | 6 | 5/8 | patient 0.5, regrow 3, shield 1, Prime: On summon 1.75 | 19.25 | 19 | +0.25 | 6 |
| Monster | Mossback Sapling | Heavy | 3 | 1 | 2 | 3/4 | regrow 1, shield 1 | 9 | 9 | 0 | 2 |
| Monster | Mossback Sapling | Heavy | 4 | 2 | 2 | 3/4 | regrow 1, shield 1 | 9 | 9 | 0 | 2 |
| Monster | Mossback Treant | Heavy | 5 | 3 | 3 | 3/5 | regrow 2, shield 1 | 11 | 11 | 0 | 3 |
| Monster | Mossback Treant | Heavy | 6 | 4 | 4 | 4/6 | regrow 2, shield 1 | 13 | 13 | 0 | 4 |
| Monster | Ravener | Mid | 4 | 3 | 2 | 4/4 | feeds on defeats 1.5 | 9.5 | 9 | +0.5 | 2 |
| Monster | Ravener | Mid | 5 ★ | 4 | 3 | 6/6 | feeds on defeats 1.5 | 13.5 | 13 | +0.5 | 3 |
| Monster | Ravener Matriarch | Mid | 6 | 5 | 4 | 5/5 | cleave 1.5, feeds on defeats 1.5 | 13 | 13 | 0 | 4 |
| Monster | Ravener Matriarch | Mid | 7 | 6 | 5 | 6/6 | cleave 1.5, feeds on defeats 1.5 | 15 | 15 | 0 | 5 |
| Monster | Ravener Spawn | Mid | 2 | 1 | 1 | 3/3 | feeds on defeats 0.75 | 6.75 | 7 | -0.25 | 1 |
| Monster | Ravener Spawn | Mid | 3 | 2 | 2 | 4/4 | feeds on defeats 0.75 | 8.75 | 9 | -0.25 | 2 |
| Monster | Rime Colossus | Heavy | 7 ★ | 5 | 5 | 5/8 | chill 1, ward 1, On summon 2.25 | 17.25 | 17 | +0.25 | 5 |
| Monster | Rime Colossus | Heavy | 8 | 6 | 6 | 5/8 | chill 1, ward 1, On summon 2.25 | 17.25 | 17 | +0.25 | 6 |
| Monster | Rime Elemental | Heavy | 5 | 3 | 3 | 3/5 | chill 1, ward 1, On summon 1.5 | 11.5 | 11 | +0.5 | 3 |
| Monster | Rime Elemental | Heavy | 6 | 4 | 4 | 4/6 | chill 1, ward 1, On summon 1.5 | 13.5 | 13 | +0.5 | 4 |
| Monster | Rime Sprite | Heavy | 3 | 1 | 2 | 3/4 | chill 1, ward 1 | 9 | 9 | 0 | 2 |
| Monster | Rime Sprite | Heavy | 4 | 2 | 2 | 3/4 | chill 1, ward 1 | 9 | 9 | 0 | 2 |
| Monster | Rimebound Barrow-Knight | Heavy | 5 | 3 | 3 | 3/5 | undying 2, chill 1 | 11 | 11 | 0 | 3 |
| Monster | Rimebound Barrow-Knight | Heavy | 6 | 4 | 4 | 4/6 | undying 2, chill 1 | 13 | 13 | 0 | 4 |
| Monster | Rimebound Frost-King | Heavy | 7 | 5 | 5 | 4/6 | undying 2, chill 1, On summon 2.25 | 15.25 | 15 | +0.25 | 5 |
| Monster | Rimebound Frost-King | Heavy | 8 ★ | 6 | 6 | 6/8 | undying 2, chill 1, On summon 2.25 | 19.25 | 19 | +0.25 | 6 |
| Monster | Rimebound Thrall | Heavy | 3 | 1 | 2 | 3/4 | undying 2 | 9 | 9 | 0 | 2 |
| Monster | Rimebound Thrall | Heavy | 4 | 2 | 2 | 3/4 | undying 2 | 9 | 9 | 0 | 2 |
| Monster | Skyreach Stormwing | Mid | 6 | 5 | 4 | 6/4 | soaring 1, On summon 2.5 | 13.5 | 13 | +0.5 | 4 |
| Monster | Skyreach Stormwing | Mid | 7 | 6 | 5 | 7/5 | soaring 1, On summon 2.5 | 15.5 | 15 | +0.5 | 5 |
| Monster | Skyreach Wyvern | Mid | 4 ★ | 3 | 2 | 5/4 | soaring 1, On summon 1.25 | 11.25 | 11 | +0.25 | 2 |
| Monster | Skyreach Wyvern | Mid | 5 | 4 | 3 | 5/4 | soaring 1, On summon 1.25 | 11.25 | 11 | +0.25 | 3 |
| Monster | Skyreach Wyvernling | Mid | 2 | 1 | 1 | 4/2 | soaring 1 | 7 | 7 | 0 | 1 |
| Monster | Skyreach Wyvernling | Mid | 3 | 2 | 2 | 5/3 | soaring 1 | 9 | 9 | 0 | 2 |
| Monster | Stonehide Basilisk | Heavy | 5 | 3 | 3 | 3/5 | armour 1.5, On summon 1.5 | 11 | 11 | 0 | 3 |
| Monster | Stonehide Basilisk | Heavy | 6 ★ | 4 | 4 | 5/7 | armour 1.5, On summon 1.5 | 15 | 15 | 0 | 4 |
| Monster | Stonehide Hatchling | Heavy | 3 | 1 | 2 | 3/5 | armour 1.5 | 9.5 | 9 | +0.5 | 2 |
| Monster | Stonehide Hatchling | Heavy | 4 | 2 | 2 | 3/5 | armour 1.5 | 9.5 | 9 | +0.5 | 2 |
| Monster | Stormcrest Dragon | Mid | 6 | 5 | 4 | 5/4 | soaring 1, siege 0.5, On summon 2.5 | 13 | 13 | 0 | 4 |
| Monster | Stormcrest Dragon | Mid | 7 ★ | 6 | 5 | 7/5 | soaring 1, siege 0.5, On summon 2.5, Prime: ambush 0.75 | 16.75 | 17 | -0.25 | 5 |
| Monster | Stormcrest Drake | Mid | 4 | 3 | 2 | 5/3 | soaring 1, siege 0.5 | 9.5 | 9 | +0.5 | 2 |
| Monster | Stormcrest Drake | Mid | 5 | 4 | 3 | 6/4 | soaring 1, siege 0.5 | 11.5 | 11 | +0.5 | 3 |
| Monster | Stormcrest Hatchling | Mid | 2 | 1 | 1 | 4/2 | soaring 1 | 7 | 7 | 0 | 1 |
| Monster | Stormcrest Hatchling | Mid | 3 | 2 | 2 | 5/3 | soaring 1 | 9 | 9 | 0 | 2 |
| Monster | Strangleroot | Heavy | 5 | 3 | 3 | 3/5 | regrow 1, On summon 1.5, can't move across 0.5 | 11 | 11 | 0 | 3 |
| Monster | Strangleroot | Heavy | 6 | 4 | 4 | 4/6 | regrow 1, On summon 1.5, can't move across 0.5 | 13 | 13 | 0 | 4 |
| Monster | Strangleroot Ancient | Heavy | 7 ★ | 5 | 5 | 5/7 | regrow 2, On summon 3, can't move across 0.5 | 17.5 | 17 | +0.5 | 5 |
| Monster | Strangleroot Ancient | Heavy | 8 | 6 | 6 | 5/7 | regrow 2, On summon 3, can't move across 0.5 | 17.5 | 17 | +0.5 | 6 |
| Monster | Strangleroot Sapling | Heavy | 3 | 1 | 1 | 2/2 | regrow 1, On summon 1.5 | 6.5 | 7 | -0.5 | 1 |
| Monster | Strangleroot Sapling | Heavy | 4 | 2 | 2 | 2/4 | regrow 1, On summon 1.5 | 8.5 | 9 | -0.5 | 2 |
| Monster | The Ashen Wyrm | Legendary | 8 ★ | 6 | 5 | 9/6 | On summon 2 | 17 | 17 | 0 | 5 |
| Monster | The Deepmaw | Legendary | 8 ★ | 6 | 5 | 6/9 | On summon 2.25 | 17.25 | 17 | +0.25 | 5 |
| Monster | The Mere-Queen | Legendary | 8 ★ | 6 | 5 | 7/7 | shroud 1, ward 1, On summon 1.5 | 17.5 | 17 | +0.5 | 5 |
| Monster | Thunderhead | Mid | 4 | 3 | 2 | 3/2 | soaring 1, On dawn 3.75 | 9.75 | 9 | +0.75 | 2 |
| Monster | Thunderhead | Mid | 5 ★ | 4 | 3 | 5/4 | soaring 1, On dawn 3.75 | 13.75 | 13 | +0.75 | 3 |
| Monster | Thunderhead Gust | Mid | 2 | 1 | 1 | 2/2 | soaring 1, On dawn 1.88 | 6.88 | 7 | -0.12 | 1 |
| Monster | Thunderhead Gust | Mid | 3 | 2 | 2 | 3/3 | soaring 1, On dawn 1.88 | 8.88 | 9 | -0.12 | 2 |
| Monster | Thunderhead Tempest | Mid | 6 | 5 | 4 | 4/3 | soaring 1, On dawn 5.63 | 13.63 | 13 | +0.63 | 4 |
| Monster | Thunderhead Tempest | Mid | 7 | 6 | 5 | 5/4 | soaring 1, On dawn 5.63 | 15.63 | 15 | +0.63 | 5 |
| Monster | Tor Giant | Mid | 4 | 3 | 2 | 3/4 | shield 1, Territorial 1.5 | 9.5 | 9 | +0.5 | 2 |
| Monster | Tor Giant | Mid | 5 ★ | 4 | 3 | 5/6 | shield 1, Territorial 1.5 | 13.5 | 13 | +0.5 | 3 |
| Monster | Tor Giant Elder | Mid | 6 | 5 | 4 | 4/5 | shield 1, Territorial 3 | 13 | 13 | 0 | 4 |
| Monster | Tor Giant Elder | Mid | 7 | 6 | 5 | 5/6 | shield 1, Territorial 3 | 15 | 15 | 0 | 5 |
| Monster | Tor Giant Youngling | Mid | 2 | 1 | 1 | 2/3 | shield 1, Territorial 0.75 | 6.75 | 7 | -0.25 | 1 |
| Monster | Tor Giant Youngling | Mid | 3 | 2 | 2 | 3/4 | shield 1, Territorial 0.75 | 8.75 | 9 | -0.25 | 2 |
| Monster | Vastwing | Mid | 4 | 3 | 2 | 3/4 | soaring 1, regrow 1 | 9 | 9 | 0 | 2 |
| Monster | Vastwing | Mid | 5 ★ | 4 | 3 | 5/6 | soaring 1, regrow 1 | 13 | 13 | 0 | 3 |
| Monster | Vastwing Calf | Mid | 2 | 1 | 1 | 3/3 | soaring 1 | 7 | 7 | 0 | 1 |
| Monster | Vastwing Calf | Mid | 3 | 2 | 2 | 4/4 | soaring 1 | 9 | 9 | 0 | 2 |
| Monster | Vastwing Elder | Mid | 6 | 5 | 4 | 4/5 | soaring 1, regrow 2, overrun 1 | 13 | 13 | 0 | 4 |
| Monster | Vastwing Elder | Mid | 7 | 6 | 5 | 5/6 | soaring 1, regrow 2, overrun 1 | 15 | 15 | 0 | 5 |

### Actions

| Action | React | Adapt | Strat | Spread |
|---|---|---|---|---|
| Blood Pact | 1.5 / 1.5 (0) | 4.4 / 4 (+0.4) | 5.75 / 6 (-0.25) | 0.65 |
| Chain Lightning | 3.75 / 3.5 (+0.25) | 3.5 / 4 (-0.5) | 5.75 / 6 (-0.25) | 0.75 |
| Close Ranks | 1.5 / 1.5 (0) | 2 / 2 (0) | 6 / 6 (0) | 0 |
| Dispel | 3 / 3.5 (-0.5) | 3 / 4 (-1) | 6 / 6 (0) | 1 |
| Firebolt | 1.25 / 1.5 (-0.25) | 3.75 / 4 (-0.25) | 6.25 / 6 (+0.25) | 0.5 |
| Foresight | 1.5 / 1.5 (0) | 4.5 / 4 (+0.5) | 6 / 6 (0) | 0.5 |
| Frost Lance | 1.5 / 1.5 (0) | 4 / 4 (0) | 6 / 6 (0) | 0 |
| Glass Veil | 3 / 3.5 (-0.5) | 4 / 4 (0) | 6 / 6 (0) | 0.5 |
| Grave Pact | 1.5 / 1.5 (0) | 4 / 4 (0) | 6 / 6 (0) | 0 |
| Hexfire | 1.5 / 1.5 (0) | 4 / 4 (0) | 6 / 6 (0) | 0 |
| Hunter's Snare | 1.75 / 1.5 (+0.25) | 3.5 / 4 (-0.5) | 3.75 / 4 (-0.25) | 0.75 |
| Living Stone | 1.5 / 1.5 (0) | 4 / 4 (0) | 6 / 6 (0) | 0 |
| Manoeuvre | 4 / 3.5 (+0.5) | 3.5 / 4 (-0.5) | 6 / 6 (0) | 1 |
| Mending Prayer | 2 / 1.5 (+0.5) | 3.75 / 4 (-0.25) | 6 / 6 (0) | 0.75 |
| Muster | 1 / 1.5 (-0.5) | 2 / 2 (0) | 6 / 6 (0) | 0.5 |
| Night Raid | – | 1.5 / 2 (-0.5) | 4.25 / 4 (+0.25) | 0.75 |
| Parry | 1.5 / 1.5 (0) | 2 / 2 (0) | – | 0 |
| Runeburst | 2.5 / 1.5 (+1) | 4 / 4 (0) | 4 / 4 (0) | 1 |
| Sanctuary | 3 / 3.5 (-0.5) | 4 / 4 (0) | 6 / 6 (0) | 0.5 |
| Second Wind | 1.5 / 1.5 (0) | 2.5 / 2 (+0.5) | 3.75 / 4 (-0.25) | 0.75 |
| Shatter | 1.5 / 1.5 (0) | 4 / 4 (0) | 6 / 6 (0) | 0 |
| Shield Wall | 1.5 / 1.5 (0) | 3.75 / 4 (-0.25) | 6 / 6 (0) | 0.25 |
| Shoulder Charge | 1.5 / 1.5 (0) | 2 / 2 (0) | 3.25 / 4 (-0.75) | 0.75 |
| Siege Ladders | 1.5 / 1.5 (0) | 2 / 2 (0) | 3.75 / 4 (-0.25) | 0.25 |
| Smoke and Mirrors | 1.5 / 1.5 (0) | 1.5 / 2 (-0.5) | 3.5 / 4 (-0.5) | 0.5 |
| Steel Answer | 1.5 / 1.5 (0) | 2 / 2 (0) | 4.5 / 4 (+0.5) | 0.5 |
| Updraft | 1.5 / 1.5 (0) | 2 / 2 (0) | 6 / 6 (0) | 0 |
| Volley | 3.75 / 3.5 (+0.25) | 3.5 / 4 (-0.5) | 5.5 / 6 (-0.5) | 0.75 |
| War Chant | 1.5 / 1.5 (0) | 1.5 / 2 (-0.5) | 6 / 6 (0) | 0.5 |
| Wild Growth | 1 / 1.5 (-0.5) | 4.5 / 4 (+0.5) | 6 / 6 (0) | 1 |

### Events

| Event | Release | Value | Budget | Diff | Favour (× 0.75) | Favour budget (50%) |
|---|---|---|---|---|---|---|
| A Good Bargain | 1 | 3 | 2.5 | +0.5 | 3.38 | 1.25 |
| Bright Omens | 1 | 3 | 2.5 | +0.5 | 3.38 | 1.25 |
| Call the Militia | 1 | 2 | 2.5 | -0.5 | 2.25 | 1.25 |
| Call to Arms | 2 | 5.5 | 5 | +0.5 | 5.63 | 2.5 |
| Desperate Gambit | 2 | 4.5 | 5 | -0.5 | 4.88 | 2.5 |
| Eruption | 1 | 2 | 2.5 | -0.5 | 1.5 | 1.25 |
| Forced March | 1 | 3 | 2.5 | +0.5 | 3 | 1.25 |
| Harvest Festival | 1 | 3 | 2.5 | +0.5 | 3.38 | 1.25 |
| Hex of Forgetting | 1 | 2 | 2.5 | -0.5 | 2.25 | 1.25 |
| Intercepted Letter | 1 | 3 | 2.5 | +0.5 | 2.81 | 1.25 |
| Knives in the Dark | 1 | 2.75 | 2.5 | +0.25 | 3 | 1.25 |
| Landslide | 1 | 1 | 2.5 | -1.5 | 1.5 | 1.25 |
| Last Rites | 1 | 3 | 2.5 | +0.5 | 3 | 1.25 |
| Light Fingers | 1 | 3 | 2.5 | +0.5 | 3.38 | 1.25 |
| Marching Song | 1 | 3 | 2.5 | +0.5 | 2.63 | 1.25 |
| Market Day | 1 | 3 | 2.5 | +0.5 | 3.38 | 1.25 |
| Raise the Banners | 1 | 3 | 2.5 | +0.5 | 3 | 1.25 |
| Raze | 1 | 2.5 | 2.5 | 0 | 3 | 1.25 |
| Rumour of Treasure | 1 | 2.25 | 2.5 | -0.25 | 2.81 | 1.25 |
| Scrying Pool | 1 | 2.75 | 2.5 | +0.25 | 2.44 | 1.25 |
| Spring Tide | 1 | 3 | 2.5 | +0.5 | 3 | 1.25 |
| Stampede | 1 | 3 | 2.5 | +0.5 | 3.38 | 1.25 |
| Stand Fast | 1 | 2.5 | 2.5 | 0 | 2.81 | 1.25 |
| The Long Winter | 1 | 2.25 | 2.5 | -0.25 | 2.44 | 1.25 |
| Veteran's Counsel | 1 | 3 | 2.5 | +0.5 | 2.81 | 1.25 |
| Victors' Feast | 1 | 3 | 2.5 | +0.5 | 2.63 | 1.25 |
| War Drums | 1 | 3 | 2.5 | +0.5 | 3.38 | 1.25 |
| Whispered Slander | 1 | 3 | 2.5 | +0.5 | 3 | 1.25 |

### Items

| Item | Kind | Price | Value | Budget | Diff |
|---|---|---|---|---|---|
| Banner of the Crownlands | Held | 3 | 4 | 4.5 | -0.5 |
| Brewmaster's Stout | Consumed | 1 | 2 | 1.5 | +0.5 |
| Cinderfeather Amulet | Held | 2 | 3.2 | 3 | +0.2 |
| Cursed Crown | Held | 2 | 2.8 | 3 | -0.2 |
| Draught of Vigour | Consumed | 1 | 1.5 | 1.5 | 0 |
| Drillmaster's Whistle | Consumed | 2 | 3 | 3 | 0 |
| Duelist's Rapier | Held | 2 | 3.2 | 3 | +0.2 |
| Flask of Wildfire | Consumed | 2 | 3.5 | 3 | +0.5 |
| Fleetfoot Boots | Held | 1 | 1.6 | 1.5 | +0.1 |
| Granite Charm | Held | 1 | 1.6 | 1.5 | +0.1 |
| Grappling Hook | Held | 1 | 1.5 | 1.5 | 0 |
| Healer's Salve | Consumed | 1 | 1.5 | 1.5 | 0 |
| Heartwood Seed | Held | 2 | 3.2 | 3 | +0.2 |
| Heirloom Blade | Held | 1 | 1.6 | 1.5 | +0.1 |
| Hoarfrost Wand | Held | 4 | 5.6 | 6 | -0.4 |
| Merchant's Ledger | Held | 1 | 1.8 | 1.5 | +0.3 |
| Runed Blade | Held | 3 | 4.8 | 4.5 | +0.3 |
| Scroll of Recall | Consumed | 2 | 2.5 | 3 | -0.5 |
| Smoke Pellet | Consumed | 1 | 1.5 | 1.5 | 0 |
| Tidebrew Tonic | Consumed | 1 | 2 | 1.5 | +0.5 |
| Tower Shield | Held | 2 | 3.2 | 3 | +0.2 |
| Venomglass Dagger | Held | 2 | 2.8 | 3 | -0.2 |
| Viper's Kiss | Consumed | 1 | 1.25 | 1.5 | -0.25 |
| Warhorn of the Vanguard | Consumed | 2 | 3 | 3 | 0 |
| Whetstone | Consumed | 1 | 1 | 1.5 | -0.5 |
| Wraithbone Charm | Held | 2 | 2.8 | 3 | -0.2 |

### Campaign Orders

| Campaign | Length | Order cost | Value | Budget | Diff |
|---|---|---|---|---|---|
| Lady Corwen's Commission | Long | 2 | 7 | 7 | 0 |
| The Barrow Vigil | Side-Quest | 1 | 4 | 4 | 0 |
| The Bounty Board | Side-Quest | 1 | 4 | 4 | 0 |
| The Drowned Fleet | Mid-length | 1 | 4.5 | 4.5 | 0 |
| The Ember Crown | Long | 2 | 6.5 | 7 | -0.5 |
| The Grove Accord | Mid-length | 1 | 4.5 | 4.5 | 0 |
| The Realms United | Long | 1 | 4.5 | 5 | -0.5 |
| The Siege of Greywater | Mid-length | 1 | 4.5 | 4.5 | 0 |
| The Smuggler's Run | Side-Quest | 1 | 3.5 | 4 | -0.5 |

### Campaign Creatures (budget 2 + 2 × Level + 2, +3 for Monsters)

| Creature | Campaign | Level | Stats | Abilities (VP) | Value | Budget | Diff |
|---|---|---|---|---|---|---|---|
| Aldric the Unbroken | lady-corwens-commission | 8 | 8/7 | armour 1.5, inspire 1.5, riposte 1, shield 1 | 20 | 20 | 0 |
| Rook, the Bounty Hunter | the-bounty-board | 4 | 5/3 | ambush 1.5, On triumph 2.25 | 11.75 | 12 | -0.25 |
| Wren, the Smuggler | the-smugglers-run | 4 | 5/4 | veiled 1, On attack 1.88 | 11.88 | 12 | -0.12 |
| Brannoc, the Siegebreaker | the-siege-of-greywater | 6 | 6/6 | armour 1.5, siege 1, On attack 1.25 | 15.75 | 16 | -0.25 |
| Oakheart, the Grove Guardian | the-grove-accord | 6 | 5/9 | regrow 2, shield 1, On dawn 2.25 | 19.25 | 19 | +0.25 |
| Ysolde, the Ember Queen | the-ember-crown | 8 | 9/6 | armour 1.5, ward 1, On attack 2.5 | 20 | 20 | 0 |
| Halden, the Barrow Warden | the-barrow-vigil | 4 | 4/5 | ward 1, On summon 2.25 | 12.25 | 12 | +0.25 |
| Saelin, Captain of the Drowned Fleet | the-drowned-fleet | 6 | 7/6 | overrun 1, siege 1, On triumph 1.13 | 16.13 | 16 | +0.13 |
| Aelinor, Voice of the Realms | the-realms-united | 8 | 5/5 | inspire 3, ward 1, On summon 6 | 20 | 20 | 0 |

### Locations (passive per creature × 0.5 × (width ÷ 2) × Rounds, budget 4; a Legendary's own Location has none)

| Location | Width | Rounds | Per creature | Value | Budget | Diff |
|---|---|---|---|---|---|---|
| Emberfall Ruins | 3 | 3 | 2 | 4.5 | 4 | +0.5 |
| Gallows Hill | 2 | 4 | 2 | 4 | 4 | 0 |
| Ironroot Pass | 2 | 4 | 2 | 4 | 4 | 0 |
| Mistveil Marshes | 4 | 2 | 2 | 4 | 4 | 0 |
| Stormbreak Crags | 4 | 4 | 1 | 4 | 4 | 0 |
| The Ashfall | 2 | – | -1 | – | – | – |
| The Barrow Mounds | 2 | 4 | 2 | 4 | 4 | 0 |
| The Drovers' Road | 4 | 4 | 1 | 4 | 4 | 0 |
| The Drowned Reach | 2 | – | 1.5 | – | – | – |
| The Glass Dunes | 3 | 3 | 2 | 4.5 | 4 | +0.5 |
| The Hollow Hills | 4 | 4 | 1 | 4 | 4 | 0 |
| The Rimefields | 2 | 3 | 2.5 | 3.75 | 4 | -0.25 |
| The Riven Spire | 2 | 4 | 2 | 4 | 4 | 0 |
| The Silver Market | 4 | 4 | 1 | 4 | 4 | 0 |
| The Stormspire | 2 | 4 | 2 | 4 | 4 | 0 |
| The Sunlit Shrine | 3 | 3 | 2 | 4.5 | 4 | +0.5 |
| The Thundering Plains | 4 | 2 | 2 | 4 | 4 | 0 |
| The Watchtower | 2 | 4 | 0 | 4 | 4 | 0 |
| The Weeping Mere | 2 | – | 1 | – | – | – |

## The spread across the pool

### Creature costs by Round, against the new range (0 to the Round's Base Energy + 1)

Today's costs (count of forms at each Level):

| Round | New range | cost 1 | cost 2 | cost 3 | cost 4 | cost 5 | cost 6 | cost 7 |
|---|---|---|---|---|---|---|---|---|
| 1 | 0–2 | 67 | 13 |  |  |  |  |  |
| 2 | 0–3 | 31 | 48 | 1 |  |  |  |  |
| 3 | 0–4 | 3 | 49 | 27 | 1 |  |  |  |
| 4 | 0–5 |  | 15 | 48 | 16 | 1 |  |  |
| 5 | 0–6 |  | 2 | 22 | 41 | 14 | 1 |  |
| 6 | 0–7 |  |  | 9 | 22 | 36 | 15 | 1 |

The cost that fits each form's value:

| Round | New range | cost 1 | cost 2 | cost 3 | cost 4 | cost 5 | cost 6 | cost 7 |
|---|---|---|---|---|---|---|---|---|
| 1 | 0–2 | 67 | 13 |  |  |  |  |  |
| 2 | 0–3 | 31 | 48 | 1 |  |  |  |  |
| 3 | 0–4 | 3 | 49 | 27 | 1 |  |  |  |
| 4 | 0–5 |  | 15 | 48 | 16 | 1 |  |  |
| 5 | 0–6 |  | 2 | 22 | 41 | 14 | 1 |  |
| 6 | 0–7 |  |  | 9 | 22 | 36 | 15 | 1 |

### Attack against Health

| Lean | Forms | Swift | Steady | Slow |
|---|---|---|---|---|
| Health 3+ over Attack | 15 | 0 | 1 | 14 |
| Health 1–2 over | 125 | 6 | 22 | 97 |
| Even | 171 | 39 | 98 | 34 |
| Attack 1–2 over | 170 | 110 | 60 | 0 |
| Attack 3+ over Health | 2 | 2 | 0 | 0 |

Across all 483 creature lines: 1452 Attack and 1466 Health (0.99 Attack per Health).

### Abilities per form

| Abilities | Forms |
|---|---|
| 1 | 117 |
| 2 | 231 |
| 3 | 105 |
| 4 | 27 |
| 5 | 3 |

### How often each keyword and trigger appears (creature lines)

| Keyword or trigger | Lines |
|---|---|
| On summon | 153 |
| ward | 109 |
| shield | 84 |
| veiled | 38 |
| ambush | 32 |
| soaring | 32 |
| regrow | 30 |
| tinker | 30 |
| On attack | 26 |
| On triumph | 26 |
| frenzy | 24 |
| On dawn | 24 |
| chill | 22 |
| drain | 22 |
| On wounded | 22 |
| armour | 20 |
| siege | 20 |
| riposte | 18 |
| inspire | 18 |
| venom | 18 |
| On conquest | 18 |
| patient | 16 |
| On rally | 16 |
| cleave | 16 |
| On dusk | 14 |
| overrun | 14 |
| On defeat | 12 |
| undying | 12 |
| shroud | 11 |
| On retain | 8 |
| nimble | 8 |
| On action | 6 |

## Unpriced: docs/58 gives these no value yet

Each counts as 0 VP in the lines above. Give it a value in `docs/balance/values.json` and run the audit again.

| What | Cards that use it |
|---|---|

