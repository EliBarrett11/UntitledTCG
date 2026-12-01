# Balance audit (stage BP1a)

Written by `tools/balance-audit.mjs` from `docs/cards.json` and `docs/balance/values.json` (the value model of `docs/58-balance-model.md`). It changes no card. VP: value points (1 Attack or 1 Health = 1 VP). **diff** = value − budget: plus is over budget, minus under. A line marked **partial** has a part docs/58 doesn't price yet (counted as 0; see the unpriced list at the end).

**Creatures:** each form at each Level, at today's cost (⌈Level ÷ 2⌉; Legendaries 5) and today's stats (Monsters with the build's +1/+2 included). Budget = 2 + 2 × cost, +2 at the Prime Level, +3 for Monsters. **Fits** is the cost, from 0 to the Round's Base Energy + 1, whose budget is nearest the value. Round = Level for Light, Level − 1 for Mid, Level − 2 for Heavy (and Legendary).

## The 25 most over budget and the 25 most under, by type

### Creatures (339 lines)

**Most over:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Elowen, Duskmere Sibyl (L6, Prime) | 14.5 | 10 | +4.5 | cost 3, fits 5 |
| Corvin, Archmagus of the Ashen Spire (L8) | 13.75 | 10 | +3.75 | cost 4, fits 6 |
| Posy, Tealeaf Diviner (L4, Prime) | 11.75 | 8 | +3.75 | cost 2, fits 4 |
| Tobin, Hearthbell Chaplain (L4, Prime) | 11.38 | 8 | +3.38 | cost 2, fits 4 |
| Tobin, Hearthbell Abbot (L6) | 11.38 | 8 | +3.38 | cost 3, fits 5 |
| Faelan, Thornheart Wildshaper (L8, Prime) | 15.38 | 12 | +3.38 | cost 4, fits 6 |
| Vaelith, Thornpact Briarlord (L8) | 13.1 | 10 | +3.1 | cost 4, fits 6 |
| Brakka, Rimeguard Warchief (L8) | 13 | 10 | +3 | cost 4, fits 5 |
| Quill, Starglass Astromancer (L6, Prime) *(partial)* | 13 | 10 | +3 | cost 3, fits 4 |
| Corvin, Archmagus of the Ashen Spire (L7) | 12.75 | 10 | +2.75 | cost 4, fits 5 |
| Cairn Revenant (L6, Prime) | 15.75 | 13 | +2.75 | cost 3, fits 4 |
| Durgan, Hammerchant Skald (L6) | 10.75 | 8 | +2.75 | cost 3, fits 4 |
| Mott, Lichlamp Gravelord (L7, Prime) | 14.75 | 12 | +2.75 | cost 4, fits 5 |
| Corvin, Spire Magus (L6, Prime) | 12.5 | 10 | +2.5 | cost 3, fits 4 |
| Neris, Deepmother (L6) | 10.5 | 8 | +2.5 | cost 3, fits 4 |
| Mott, Lichlamp Mourner (L4) | 8.5 | 6 | +2.5 | cost 2, fits 3 |
| Mott, Lichlamp Gravelord (L6) | 10.5 | 8 | +2.5 | cost 3, fits 4 |
| Tobin, Hearthbell Abbot (L7) | 12.38 | 10 | +2.38 | cost 4, fits 5 |
| Cairnlight Shade (L4, Prime) | 13.31 | 11 | +2.31 | cost 2, fits 3 |
| Brenna, Deepforge Priest (L4) | 8.25 | 6 | +2.25 | cost 2, fits 3 |
| Brenna, Deepforge High Priest (L6, Prime) | 12.25 | 10 | +2.25 | cost 3, fits 4 |
| Mossback Ancient (L8, Prime) | 17.25 | 15 | +2.25 | cost 4, fits 5 |
| Tamsin, Hearthmoor Matriarch (L6) | 10.25 | 8 | +2.25 | cost 3, fits 4 |
| Neris, Deepmother (L7, Prime) | 14.25 | 12 | +2.25 | cost 4, fits 5 |
| Posy, Tealeaf Oracle (L6) | 10.25 | 8 | +2.25 | cost 3, fits 4 |

**Most under:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| The Mere-Queen (L8, Prime) | 13.5 | 17 | -3.5 | cost 5, fits 3 |
| Maren, Lanternhall Loremaster (L7) | 7 | 10 | -3 | cost 4, fits 2 |
| Maren, Lanternhall Minstrel (L5) | 5 | 8 | -3 | cost 3, fits 1 |
| Maren, Lanternhall Busker (L3) | 3 | 6 | -3 | cost 2, fits 0 |
| Gloamtide Horror (L7) | 10.5 | 13 | -2.5 | cost 4, fits 3 |
| Gloamtide Maw (L5, Prime) *(partial)* | 10.5 | 13 | -2.5 | cost 3, fits 2 |
| The Deepmaw (L8, Prime) *(partial)* | 15 | 17 | -2 | cost 5, fits 4 |
| Vessa, Nightglass Shadowmaster (L5, Prime) *(partial)* | 8 | 10 | -2 | cost 3, fits 2 |
| Vessa, Nightglass Blade (L3) *(partial)* | 4 | 6 | -2 | cost 2, fits 1 |
| Vessa, Nightglass Cutthroat (L1) *(partial)* | 2 | 4 | -2 | cost 1, fits 0 |
| Maren, Lanternhall Loremaster (L6) | 6 | 8 | -2 | cost 3, fits 2 |
| Maren, Lanternhall Minstrel (L4, Prime) *(partial)* | 6 | 8 | -2 | cost 2, fits 1 |
| Maren, Lanternhall Busker (L2) | 2 | 4 | -2 | cost 1, fits 0 |
| Boulderback Runt (L3) | 7.5 | 9 | -1.5 | cost 2, fits 1 |
| Stormcrest Drake (L5) | 9.5 | 11 | -1.5 | cost 3, fits 2 |
| Caddoc, Gallant Knight (L5) | 6.5 | 8 | -1.5 | cost 3, fits 2 |
| Caddoc, Gallant Squire (L3) | 4.5 | 6 | -1.5 | cost 2, fits 1 |
| Gloamtide Horror (L6) | 9.5 | 11 | -1.5 | cost 3, fits 2 |
| Gloamtide Maw (L4) | 7.5 | 9 | -1.5 | cost 2, fits 1 |
| Cinderborn Flamewalker (L5) | 9.75 | 11 | -1.25 | cost 3, fits 2 |
| Vix, Ashbound Pyrebinder (L3) | 4.75 | 6 | -1.25 | cost 2, fits 1 |
| Maelis, Wavecutter Harpooner (L3) | 4.75 | 6 | -1.25 | cost 2, fits 1 |
| Frosthewn Giant (L5) | 9.75 | 11 | -1.25 | cost 3, fits 2 |
| Frosthewn Youngling (L3) | 7.75 | 9 | -1.25 | cost 2, fits 1 |
| Fennick, Hollowfoot Guildmaster (L5) | 6.75 | 8 | -1.25 | cost 3, fits 2 |

### Actions (49 lines)

**Most over:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Hunter's Snare · react (1) | 2.5 | 1.5 | +1 |  |
| Chain Lightning · react (1) | 2.5 | 1.5 | +1 |  |
| Wild Growth · react (1) | 2.5 | 1.5 | +1 |  |
| Foresight · adapt (2) | 4.75 | 4 | +0.75 |  |
| Mending Prayer · react (1) | 2 | 1.5 | +0.5 |  |
| Firebolt · strat (3) | 6.25 | 6 | +0.25 |  |
| Glass Veil · adapt (2) | 4 | 4 | 0 |  |
| Second Wind · react (1) | 1.5 | 1.5 | 0 |  |
| Blood Pact · adapt (2) *(partial)* | 4 | 4 | 0 |  |
| Foresight · react (1) | 1.5 | 1.5 | 0 |  |
| Foresight · strat (3) | 6 | 6 | 0 |  |
| Frost Lance · react (1) | 1.5 | 1.5 | 0 |  |
| Frost Lance · adapt (2) | 4 | 4 | 0 |  |
| Frost Lance · strat (3) | 6 | 6 | 0 |  |
| Firebolt · react (1) | 1.25 | 1.5 | -0.25 |  |
| Firebolt · adapt (2) | 3.75 | 4 | -0.25 |  |
| Volley · react (1) *(partial)* | 1.25 | 1.5 | -0.25 |  |
| Chain Lightning · adapt (2) | 3.5 | 4 | -0.5 |  |
| Blood Pact · react (1) *(partial)* | 1 | 1.5 | -0.5 |  |
| Smoke and Mirrors · react (1) *(partial)* | 1 | 1.5 | -0.5 |  |
| Parry · adapt (1) | 1 | 2 | -1 |  |
| Mending Prayer · adapt (2) | 3 | 4 | -1 |  |
| Parry · react (1) *(partial)* | 0 | 1.5 | -1.5 |  |
| Shield Wall · react (1) *(partial)* | 0 | 1.5 | -1.5 |  |
| Shield Wall · strat (3) | 4.5 | 6 | -1.5 |  |

**Most under:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Sanctuary · strat (3) *(partial)* | 0 | 6 | -6 |  |
| Volley · strat (3) *(partial)* | 0 | 6 | -6 |  |
| Smoke and Mirrors · strat (3) *(partial)* | 0 | 6 | -6 |  |
| Hunter's Snare · strat (3) *(partial)* | 0 | 6 | -6 |  |
| Glass Veil · strat (3) *(partial)* | 0 | 6 | -6 |  |
| Mending Prayer · strat (3) *(partial)* | 0 | 6 | -6 |  |
| Siege Ladders · strat (3) | 0.75 | 6 | -5.25 |  |
| Hunter's Snare · adapt (2) *(partial)* | -1 | 4 | -5 |  |
| Sanctuary · adapt (2) *(partial)* | 0 | 4 | -4 |  |
| Smoke and Mirrors · adapt (2) *(partial)* | 0 | 4 | -4 |  |
| Siege Ladders · adapt (2) *(partial)* | 0 | 4 | -4 |  |
| Chain Lightning · strat (3) | 2 | 6 | -4 |  |
| Night Raid · strat (2) *(partial)* | 0 | 4 | -4 |  |
| Volley · adapt (2) | 1 | 4 | -3 |  |
| Wild Growth · strat (3) | 3 | 6 | -3 |  |
| Second Wind · strat (3) | 3 | 6 | -3 |  |
| Siege Ladders · react (1) | -1 | 1.5 | -2.5 |  |
| Wild Growth · adapt (2) | 1.5 | 4 | -2.5 |  |
| Second Wind · adapt (2) | 1.5 | 4 | -2.5 |  |
| Shield Wall · adapt (2) | 1.5 | 4 | -2.5 |  |
| Blood Pact · strat (3) *(partial)* | 3.75 | 6 | -2.25 |  |
| Night Raid · adapt (1) *(partial)* | 0 | 2 | -2 |  |
| Sanctuary · react (1) *(partial)* | 0 | 1.5 | -1.5 |  |
| Glass Veil · react (1) *(partial)* | 0 | 1.5 | -1.5 |  |
| Shield Wall · strat (3) | 4.5 | 6 | -1.5 |  |

### Events (11 lines)

**Most over:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Call to Arms (Release 1) | 6 | 2.5 | +3.5 | Favour 6 of 1.25 |
| Desperate Gambit (Release 2) | 8 | 5 | +3 | Favour 9 of 2.5 |
| Rumour of Treasure (Release 1) | 5 | 2.5 | +2.5 | Favour 6.38 of 1.25 |
| Market Day (Release 1) | 4.5 | 2.5 | +2 | Favour 5.63 of 1.25 |
| Spring Tide (Release 1) | 3 | 2.5 | +0.5 | Favour 3.75 of 1.25 |
| Knives in the Dark (Release 1) *(partial)* | 2.5 | 2.5 | 0 | Favour 1.88 of 1.25 |

**Most under:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Eruption (Release 2) | 2 | 5 | -3 | Favour 1.5 of 2.5 |
| The Long Winter (Release 2) | 2.25 | 5 | -2.75 | Favour 2.44 of 2.5 |
| Stampede (Release 1) *(partial)* | 0 | 2.5 | -2.5 | Favour 0 of 1.25 |
| Harvest Festival (Release 1) *(partial)* | 0 | 2.5 | -2.5 | Favour 1.5 of 1.25 |
| War Drums (Release 1) *(partial)* | 0 | 2.5 | -2.5 | Favour 0 of 1.25 |
| Knives in the Dark (Release 1) *(partial)* | 2.5 | 2.5 | 0 | Favour 1.88 of 1.25 |

### Items (14 lines)

**Most over:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Healer's Salve (Consumed, 1 Gold) | 2.5 | 1.5 | +1 |  |
| Tidebrew Tonic (Consumed, 1 Gold) | 2.5 | 1.5 | +1 |  |
| Flask of Wildfire (Consumed, 2 Gold) | 3.75 | 3 | +0.75 |  |
| Draught of Vigour (Consumed, 1 Gold) | 1.5 | 1.5 | 0 |  |
| Whetstone (Consumed, 1 Gold) | 1 | 1.5 | -0.5 |  |
| Tower Shield (Held, 2 Gold) | 2.4 | 3 | -0.6 |  |
| Venomglass Dagger (Held, 2 Gold) | 2 | 3 | -1 |  |

**Most under:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| Hoarfrost Wand (Held, 4 Gold) *(partial)* | 1.6 | 6 | -4.4 |  |
| Banner of the Crownlands (Held, 3 Gold) | 2 | 4.5 | -2.5 |  |
| Cinderfeather Amulet (Held, 3 Gold) | 2.4 | 4.5 | -2.1 |  |
| Scroll of Recall (Consumed, 3 Gold) | 2.5 | 4.5 | -2 |  |
| Runed Blade (Held, 3 Gold) | 2.8 | 4.5 | -1.7 |  |
| Warhorn of the Vanguard (Consumed, 2 Gold) | 1.5 | 3 | -1.5 |  |
| Wraithbone Charm (Held, 2 Gold) | 2 | 3 | -1 |  |

### Campaign Orders (9 lines)

**Most over:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| The Barrow Vigil (Side-Quest, cost 1) | 2 | 4 | -2 |  |
| The Bounty Board (Side-Quest, cost 1) | 1.5 | 4 | -2.5 |  |
| The Smuggler's Run (Side-Quest, cost 1) | 1.5 | 4 | -2.5 |  |
| Lady Corwen's Commission (Long, cost 2) | 4 | 7 | -3 |  |
| The Grove Accord (Mid-length, cost 2) | 2.25 | 6.5 | -4.25 |  |

**Most under:**

| Card | Value | Budget | Diff |  |
|---|---|---|---|---|
| The Realms United (Long, cost 2) *(partial)* | 0 | 7 | -7 |  |
| The Drowned Fleet (Mid-length, cost 2) *(partial)* | 0 | 6.5 | -6.5 |  |
| The Siege of Greywater (Mid-length, cost 2) *(partial)* | 0 | 6.5 | -6.5 |  |
| The Ember Crown (Long, cost 2) | 2.5 | 7 | -4.5 |  |
| The Grove Accord (Mid-length, cost 2) | 2.25 | 6.5 | -4.25 |  |

## Every card

### Creatures

| Type | Card | Series | Level | Round | Cost | Stats | Abilities (VP) | Value | Budget | Diff | Fits |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Character | Aveline, Dawnlight Lightbearer | Mid | 6 | 5 | 3 | 2/5 | ward 1, On dawn 0 | 8* | 8 | 0 | 3 |
| Character | Aveline, Dawnlight Lightbearer | Mid | 7 | 6 | 4 | 3/5 | ward 1, On dawn 0 | 9* | 10 | -1 | 3 |
| Character | Aveline, Dawnlight Novice | Mid | 2 | 1 | 1 | 1/2 | ward 1, On dawn 0 | 4* | 4 | 0 | 1 |
| Character | Aveline, Dawnlight Novice | Mid | 3 ★ | 2 | 2 | 2/4 | ward 1, On dawn 0, Prime: shroud 0.5 | 7.5* | 8 | -0.5 | 2 |
| Character | Aveline, Dawnlight Priestess | Mid | 4 | 3 | 2 | 1/4 | ward 1, On dawn 0 | 6* | 6 | 0 | 2 |
| Character | Aveline, Dawnlight Priestess | Mid | 5 | 4 | 3 | 2/4 | ward 1, On dawn 0 | 7* | 8 | -1 | 2 |
| Character | Brakka, Rimeguard Huscarl | Heavy | 5 | 3 | 3 | 3/3 | inspire 1.5, shield 1 | 8.5 | 8 | +0.5 | 3 |
| Character | Brakka, Rimeguard Huscarl | Heavy | 6 | 4 | 3 | 3/4 | inspire 1.5, shield 1 | 9.5 | 8 | +1.5 | 4 |
| Character | Brakka, Rimeguard Shieldbearer | Heavy | 3 | 1 | 2 | 2/2 | inspire 1.5, shield 1 | 6.5 | 6 | +0.5 | 2 |
| Character | Brakka, Rimeguard Shieldbearer | Heavy | 4 | 2 | 2 | 2/3 | inspire 1.5, shield 1 | 7.5 | 6 | +1.5 | 3 |
| Character | Brakka, Rimeguard Warchief | Heavy | 7 ★ | 5 | 4 | 5/5 | inspire 3, shield 1, Prime: inspireHealth 0 | 14* | 12 | +2 | 5 |
| Character | Brakka, Rimeguard Warchief | Heavy | 8 | 6 | 4 | 4/5 | inspire 3, shield 1 | 13 | 10 | +3 | 5 |
| Character | Bramwell, Hedgewarden Marksman | Light | 5 ★ | 5 | 3 | 4/3 | On summon 2.5, On triumph 1.5, Prime: ambush 0.75 | 11.75 | 10 | +1.75 | 4 |
| Character | Bramwell, Hedgewarden Marksman | Light | 6 | 6 | 3 | 4/2 | On summon 2.5, On triumph 1.5 | 10 | 8 | +2 | 4 |
| Character | Bramwell, Hedgewarden Slinger | Light | 1 | 1 | 1 | 1/1 | On summon 1.25 | 3.25 | 4 | -0.75 | 1 |
| Character | Bramwell, Hedgewarden Slinger | Light | 2 | 2 | 1 | 2/1 | On summon 1.25 | 4.25 | 4 | +0.25 | 1 |
| Character | Bramwell, Hedgewarden Tracker | Light | 3 | 3 | 2 | 2/1 | On summon 1.25, On triumph 1.5 | 5.75 | 6 | -0.25 | 2 |
| Character | Bramwell, Hedgewarden Tracker | Light | 4 | 4 | 2 | 3/1 | On summon 1.25, On triumph 1.5 | 6.75 | 6 | +0.75 | 2 |
| Character | Brenna, Deepforge Acolyte | Mid | 2 | 1 | 1 | 1/2 | ward 1, On summon 1 | 5 | 4 | +1 | 1 |
| Character | Brenna, Deepforge Acolyte | Mid | 3 | 2 | 2 | 2/2 | ward 1, On summon 1 | 6 | 6 | 0 | 2 |
| Character | Brenna, Deepforge High Priest | Mid | 6 ★ | 5 | 3 | 4/5 | ward 1, On summon 2.25 | 12.25 | 10 | +2.25 | 4 |
| Character | Brenna, Deepforge High Priest | Mid | 7 | 6 | 4 | 4/4 | ward 1, On summon 2.25 | 11.25 | 10 | +1.25 | 5 |
| Character | Brenna, Deepforge Priest | Mid | 4 | 3 | 2 | 2/3 | ward 1, On summon 2.25 | 8.25 | 6 | +2.25 | 3 |
| Character | Brenna, Deepforge Priest | Mid | 5 | 4 | 3 | 3/3 | ward 1, On summon 2.25 | 9.25 | 8 | +1.25 | 4 |
| Character | Caddoc, Gallant Champion | Heavy | 7 | 5 | 4 | 4/3 | overrun 1, siege 1 | 9 | 10 | -1 | 3 |
| Character | Caddoc, Gallant Champion | Heavy | 8 | 6 | 4 | 5/3 | overrun 1, siege 1 | 10 | 10 | 0 | 4 |
| Character | Caddoc, Gallant Knight | Heavy | 5 | 3 | 3 | 3/2 | overrun 1, siege 0.5 | 6.5 | 8 | -1.5 | 2 |
| Character | Caddoc, Gallant Knight | Heavy | 6 ★ | 4 | 3 | 5/3 | overrun 1, siege 0.5, Prime: ambush 0.75 | 10.25 | 10 | +0.25 | 3 |
| Character | Caddoc, Gallant Squire | Heavy | 3 | 1 | 2 | 3/1 | siege 0.5 | 4.5 | 6 | -1.5 | 1 |
| Character | Caddoc, Gallant Squire | Heavy | 4 | 2 | 2 | 3/2 | siege 0.5 | 5.5 | 6 | -0.5 | 2 |
| Character | Corvin, Archmagus of the Ashen Spire | Heavy | 7 | 5 | 4 | 3/5 | ward 1, On summon 3.75 | 12.75 | 10 | +2.75 | 5 |
| Character | Corvin, Archmagus of the Ashen Spire | Heavy | 8 | 6 | 4 | 4/5 | ward 1, On summon 3.75 | 13.75 | 10 | +3.75 | 6 |
| Character | Corvin, Ashen Spire Apprentice | Heavy | 3 | 1 | 2 | 1/3 | ward 1, On summon 1.25 | 6.25 | 6 | +0.25 | 2 |
| Character | Corvin, Ashen Spire Apprentice | Heavy | 4 | 2 | 2 | 2/3 | ward 1, On summon 1.25 | 7.25 | 6 | +1.25 | 3 |
| Character | Corvin, Spire Magus | Heavy | 5 | 3 | 3 | 2/4 | ward 1, On summon 2.5 | 9.5 | 8 | +1.5 | 4 |
| Character | Corvin, Spire Magus | Heavy | 6 ★ | 4 | 3 | 4/5 | ward 1, On summon 2.5 | 12.5 | 10 | +2.5 | 4 |
| Character | Durgan, Hammerchant Drummer | Mid | 2 | 1 | 1 | 1/2 | inspire 1.5, shield 1 | 5.5 | 4 | +1.5 | 2 |
| Character | Durgan, Hammerchant Drummer | Mid | 3 ★ | 2 | 2 | 3/3 | inspire 1.5, shield 1, Prime: On summon 1 | 9.5 | 8 | +1.5 | 3 |
| Character | Durgan, Hammerchant Skald | Mid | 6 | 5 | 3 | 3/3 | inspire 3, shield 1, On rally 0.75 | 10.75 | 8 | +2.75 | 4 |
| Character | Durgan, Hammerchant Skald | Mid | 7 | 6 | 4 | 3/4 | inspire 3, shield 1, On rally 0.75 | 11.75 | 10 | +1.75 | 5 |
| Character | Durgan, Hammerchant Warsinger | Mid | 4 | 3 | 2 | 2/2 | inspire 1.5, shield 1, On rally 0.75 | 7.25 | 6 | +1.25 | 3 |
| Character | Durgan, Hammerchant Warsinger | Mid | 5 | 4 | 3 | 2/3 | inspire 1.5, shield 1, On rally 0.75 | 8.25 | 8 | +0.25 | 3 |
| Character | Elowen, Duskmere Novice | Mid | 2 | 1 | 1 | 1/2 | patient 0.5, ward 1 | 4.5 | 4 | +0.5 | 1 |
| Character | Elowen, Duskmere Novice | Mid | 3 | 2 | 2 | 1/3 | patient 0.5, ward 1 | 5.5 | 6 | -0.5 | 2 |
| Character | Elowen, Duskmere Oracle | Mid | 4 | 3 | 2 | 2/3 | patient 0.5, ward 1 | 6.5 | 6 | +0.5 | 2 |
| Character | Elowen, Duskmere Oracle | Mid | 5 | 4 | 3 | 2/4 | patient 0.5, ward 1 | 7.5 | 8 | -0.5 | 3 |
| Character | Elowen, Duskmere Sibyl | Mid | 6 ★ | 5 | 3 | 4/5 | patient 0.5, ward 1, Prime: On summon 4 | 14.5 | 10 | +4.5 | 5 |
| Character | Elowen, Duskmere Sibyl | Mid | 7 | 6 | 4 | 3/5 | patient 0.5, ward 1 | 9.5 | 10 | -0.5 | 4 |
| Character | Faelan, Thornheart Grovewarden | Heavy | 5 | 3 | 3 | 1/4 | regrow 1, ward 1, On conquest 1.13 | 8.13 | 8 | +0.13 | 3 |
| Character | Faelan, Thornheart Grovewarden | Heavy | 6 | 4 | 3 | 2/4 | regrow 1, ward 1, On conquest 1.13 | 9.13 | 8 | +1.13 | 4 |
| Character | Faelan, Thornheart Seedkeeper | Heavy | 3 | 1 | 2 | 1/3 | ward 1, On conquest 1.13 | 6.13 | 6 | +0.13 | 2 |
| Character | Faelan, Thornheart Seedkeeper | Heavy | 4 | 2 | 2 | 1/4 | ward 1, On conquest 1.13 | 7.13 | 6 | +1.13 | 3 |
| Character | Faelan, Thornheart Wildshaper | Heavy | 7 | 5 | 4 | 2/5 | regrow 1, ward 1, On conquest 2.25 | 11.25 | 10 | +1.25 | 5 |
| Character | Faelan, Thornheart Wildshaper | Heavy | 8 ★ | 6 | 4 | 4/6 | regrow 1, ward 1, On conquest 2.25, Prime: On summon 1.13 | 15.38 | 12 | +3.38 | 6 |
| Character | Fennick, Hollowfoot Cutpurse | Light | 1 | 1 | 1 | 1/1 | ambush 1.5 | 3.5 | 4 | -0.5 | 1 |
| Character | Fennick, Hollowfoot Cutpurse | Light | 2 ★ | 2 | 1 | 3/2 | ambush 1.5 | 6.5 | 6 | +0.5 | 1 |
| Character | Fennick, Hollowfoot Guildmaster | Light | 5 | 5 | 3 | 3/3 | On retain 0.75 | 6.75 | 8 | -1.25 | 2 |
| Character | Fennick, Hollowfoot Guildmaster | Light | 6 | 6 | 3 | 4/3 | On retain 0.75 | 7.75 | 8 | -0.25 | 3 |
| Character | Fennick, Hollowfoot Knifemaster | Light | 3 | 3 | 2 | 2/2 | ambush 1.5 | 5.5 | 6 | -0.5 | 2 |
| Character | Fennick, Hollowfoot Knifemaster | Light | 4 | 4 | 2 | 3/2 | ambush 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Garrick, Oathsworn Captain | Mid | 4 | 3 | 2 | 3/3 | shield 1 | 7 | 6 | +1 | 2 |
| Character | Garrick, Oathsworn Captain | Mid | 5 ★ | 4 | 3 | 4/5 | shield 1 | 10 | 10 | 0 | 3 |
| Character | Garrick, Oathsworn Lord-Commander | Mid | 6 | 5 | 3 | 3/4 | armour 1.5, shield 1 | 9.5 | 8 | +1.5 | 4 |
| Character | Garrick, Oathsworn Lord-Commander | Mid | 7 | 6 | 4 | 4/4 | armour 1.5, shield 1 | 10.5 | 10 | +0.5 | 4 |
| Character | Garrick, Oathsworn Recruit | Mid | 2 | 1 | 1 | 2/2 | shield 1 | 5 | 4 | +1 | 1 |
| Character | Garrick, Oathsworn Recruit | Mid | 3 | 2 | 2 | 2/3 | shield 1 | 6 | 6 | 0 | 2 |
| Character | Gorran, Ironhide Brawler | Heavy | 3 | 1 | 2 | 1/3 | riposte 1 | 5 | 6 | -1 | 1 |
| Character | Gorran, Ironhide Brawler | Heavy | 4 ★ | 2 | 2 | 3/4 | riposte 1 | 8 | 8 | 0 | 2 |
| Character | Gorran, Ironhide Champion | Heavy | 5 | 3 | 3 | 2/4 | riposte 2 | 8 | 8 | 0 | 3 |
| Character | Gorran, Ironhide Champion | Heavy | 6 | 4 | 3 | 3/4 | riposte 2 | 9 | 8 | +1 | 3 |
| Character | Gorran, Ironhide Warchief | Heavy | 7 | 5 | 4 | 3/5 | riposte 2 | 10 | 10 | 0 | 4 |
| Character | Gorran, Ironhide Warchief | Heavy | 8 | 6 | 4 | 4/5 | riposte 2 | 11 | 10 | +1 | 4 |
| Character | Gorza, Ironhorn Engineer | Heavy | 5 | 3 | 3 | 2/3 | tinker 1, siege 0.5, shield 1 | 7.5 | 8 | -0.5 | 3 |
| Character | Gorza, Ironhorn Engineer | Heavy | 6 ★ | 4 | 3 | 4/4 | tinker 1, siege 0.5, shield 1, Prime: armour 0.75 | 11.25 | 10 | +1.25 | 4 |
| Character | Gorza, Ironhorn Scrapper | Heavy | 3 | 1 | 2 | 2/2 | tinker 1, shield 1 | 6 | 6 | 0 | 2 |
| Character | Gorza, Ironhorn Scrapper | Heavy | 4 | 2 | 2 | 2/3 | tinker 1, shield 1 | 7 | 6 | +1 | 2 |
| Character | Gorza, Ironhorn Warsmith | Heavy | 7 | 5 | 4 | 3/4 | tinker 1, siege 1, shield 1 | 10 | 10 | 0 | 4 |
| Character | Gorza, Ironhorn Warsmith | Heavy | 8 | 6 | 4 | 4/4 | tinker 1, siege 1, shield 1 | 11 | 10 | +1 | 4 |
| Character | Grizzik, Cinderfuse Bombardier | Mid | 4 | 3 | 2 | 2/2 | tinker 1, On summon 1 | 6 | 6 | 0 | 2 |
| Character | Grizzik, Cinderfuse Bombardier | Mid | 5 ★ | 4 | 3 | 4/3 | tinker 1, On summon 1, Prime: On Summon damage 1.25 | 10.25 | 10 | +0.25 | 3 |
| Character | Grizzik, Cinderfuse Mastermind | Mid | 6 | 5 | 3 | 3/3 | tinker 1, On summon 2 | 9 | 8 | +1 | 3 |
| Character | Grizzik, Cinderfuse Mastermind | Mid | 7 | 6 | 4 | 3/4 | tinker 1, On summon 2 | 10 | 10 | 0 | 4 |
| Character | Grizzik, Cinderfuse Tinkerer | Mid | 2 | 1 | 1 | 1/2 | tinker 1 | 4 | 4 | 0 | 1 |
| Character | Grizzik, Cinderfuse Tinkerer | Mid | 3 | 2 | 2 | 2/2 | tinker 1 | 5 | 6 | -1 | 1 |
| Character | Grusha, Redmaw Bonecaster | Mid | 2 | 1 | 1 | 1/2 | On dusk 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Grusha, Redmaw Bonecaster | Mid | 3 | 2 | 2 | 2/2 | On dusk 1.5 | 5.5 | 6 | -0.5 | 2 |
| Character | Grusha, Redmaw Shaman | Mid | 4 | 3 | 2 | 2/3 | On dusk 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Grusha, Redmaw Shaman | Mid | 5 ★ | 4 | 3 | 4/4 | On dusk 1.5, Prime: On summon 0 | 9.5* | 10 | -0.5 | 3 |
| Character | Grusha, Redmaw Stormcaller | Mid | 6 | 5 | 3 | 3/4 | On dusk 3 | 10 | 8 | +2 | 4 |
| Character | Grusha, Redmaw Stormcaller | Mid | 7 | 6 | 4 | 4/4 | On dusk 3 | 11 | 10 | +1 | 4 |
| Character | Hester, Cairnbound Hexer | Mid | 4 | 3 | 2 | 3/1 | drain 1.5, On summon 1.5 | 7 | 6 | +1 | 2 |
| Character | Hester, Cairnbound Hexer | Mid | 5 | 4 | 3 | 3/2 | drain 1.5, On summon 1.5 | 8 | 8 | 0 | 3 |
| Character | Hester, Cairnbound Initiate | Mid | 2 | 1 | 1 | 2/1 | drain 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Hester, Cairnbound Initiate | Mid | 3 | 2 | 2 | 3/1 | drain 1.5 | 5.5 | 6 | -0.5 | 2 |
| Character | Hester, Cairnbound Witch-Queen | Mid | 6 ★ | 5 | 3 | 5/3 | drain 1.5, On summon 2.25, Prime: drainWarlord 0 | 11.75* | 10 | +1.75 | 4 |
| Character | Hester, Cairnbound Witch-Queen | Mid | 7 | 6 | 4 | 4/3 | drain 1.5, On summon 2.25 | 10.75 | 10 | +0.75 | 4 |
| Character | Hilde, Stonewatch Bulwark | Heavy | 5 | 3 | 3 | 2/4 | shield 1, On rally 0.75 | 7.75 | 8 | -0.25 | 3 |
| Character | Hilde, Stonewatch Bulwark | Heavy | 6 | 4 | 3 | 2/5 | shield 1, On rally 0.75 | 8.75 | 8 | +0.75 | 3 |
| Character | Hilde, Stonewatch Thane | Heavy | 7 ★ | 5 | 4 | 4/6 | shield 1, On rally 0.75, Prime: On summon 0 | 11.75* | 12 | -0.25 | 4 |
| Character | Hilde, Stonewatch Thane | Heavy | 8 | 6 | 4 | 3/6 | shield 1, On rally 0.75 | 10.75 | 10 | +0.75 | 4 |
| Character | Hilde, Stonewatch Warden | Heavy | 3 | 1 | 2 | 1/3 | shield 1, On rally 0.75 | 5.75 | 6 | -0.25 | 2 |
| Character | Hilde, Stonewatch Warden | Heavy | 4 | 2 | 2 | 1/4 | shield 1, On rally 0.75 | 6.75 | 6 | +0.75 | 2 |
| Character | Ilyra, Thornwood Pathfinder | Light | 3 | 3 | 2 | 2/2 | On summon 2 | 6 | 6 | 0 | 2 |
| Character | Ilyra, Thornwood Pathfinder | Light | 4 | 4 | 2 | 3/2 | On summon 2 | 7 | 6 | +1 | 2 |
| Character | Ilyra, Thornwood Scout | Light | 1 | 1 | 1 | 1/1 | On summon 2 | 4 | 4 | 0 | 1 |
| Character | Ilyra, Thornwood Scout | Light | 2 | 2 | 1 | 2/1 | On summon 2 | 5 | 4 | +1 | 1 |
| Character | Ilyra, Thornwood Warden | Light | 5 | 5 | 3 | 3/3 | On summon 2 | 8 | 8 | 0 | 3 |
| Character | Ilyra, Thornwood Warden | Light | 6 ★ | 6 | 3 | 5/4 | On summon 2 | 11 | 10 | +1 | 3 |
| Character | Kestra, Hoarfrost Apprentice | Mid | 2 | 1 | 1 | 2/1 | chill 1 | 4 | 4 | 0 | 1 |
| Character | Kestra, Hoarfrost Apprentice | Mid | 3 | 2 | 2 | 3/1 | chill 1 | 5 | 6 | -1 | 1 |
| Character | Kestra, Hoarfrost Archmage | Mid | 6 | 5 | 3 | 4/2 | chill 1, On summon 2.25 | 9.25 | 8 | +1.25 | 4 |
| Character | Kestra, Hoarfrost Archmage | Mid | 7 | 6 | 4 | 4/3 | chill 1, On summon 2.25 | 10.25 | 10 | +0.25 | 4 |
| Character | Kestra, Hoarfrost Mage | Mid | 4 ★ | 3 | 2 | 4/2 | chill 1, On summon 1.5, Prime: also damage 1.25 | 9.75 | 8 | +1.75 | 3 |
| Character | Kestra, Hoarfrost Mage | Mid | 5 | 4 | 3 | 3/2 | chill 1, On summon 1.5 | 7.5 | 8 | -0.5 | 3 |
| Character | Maelis, Wavecutter Harpooner | Light | 3 | 3 | 2 | 2/1 | shroud 1, On triumph 0.75 | 4.75 | 6 | -1.25 | 1 |
| Character | Maelis, Wavecutter Harpooner | Light | 4 | 4 | 2 | 3/1 | shroud 1, On triumph 0.75 | 5.75 | 6 | -0.25 | 2 |
| Character | Maelis, Wavecutter Spearfisher | Light | 1 | 1 | 1 | 1/1 | shroud 1 | 3 | 4 | -1 | 0 |
| Character | Maelis, Wavecutter Spearfisher | Light | 2 ★ | 2 | 1 | 3/2 | shroud 1, Prime: ambush 0.75 | 6.75 | 6 | +0.75 | 1 |
| Character | Maelis, Wavecutter Stormhunter | Light | 5 | 5 | 3 | 3/2 | shroud 1, On triumph 1.5 | 7.5 | 8 | -0.5 | 3 |
| Character | Maelis, Wavecutter Stormhunter | Light | 6 | 6 | 3 | 4/2 | shroud 1, On triumph 1.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Maren, Lanternhall Busker | Mid | 2 | 1 | 1 | 1/1 | On summon 0 | 2 | 4 | -2 | 0 |
| Character | Maren, Lanternhall Busker | Mid | 3 | 2 | 2 | 1/2 | On summon 0 | 3 | 6 | -3 | 0 |
| Character | Maren, Lanternhall Loremaster | Mid | 6 | 5 | 3 | 3/3 | On summon 0 | 6 | 8 | -2 | 2 |
| Character | Maren, Lanternhall Loremaster | Mid | 7 | 6 | 4 | 3/4 | On summon 0 | 7 | 10 | -3 | 2 |
| Character | Maren, Lanternhall Minstrel | Mid | 4 ★ | 3 | 2 | 3/3 | On summon 0, Prime: chooseBoth 0 | 6* | 8 | -2 | 1 |
| Character | Maren, Lanternhall Minstrel | Mid | 5 | 4 | 3 | 2/3 | On summon 0 | 5 | 8 | -3 | 1 |
| Character | Mott, Lichlamp Gravedigger | Mid | 2 | 1 | 1 | 1/2 | ward 1, On defeat 1.5 | 5.5 | 4 | +1.5 | 2 |
| Character | Mott, Lichlamp Gravedigger | Mid | 3 | 2 | 2 | 1/3 | ward 1, On defeat 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Mott, Lichlamp Gravelord | Mid | 6 | 5 | 3 | 2/5 | ward 1, On summon 2.5 | 10.5 | 8 | +2.5 | 4 |
| Character | Mott, Lichlamp Gravelord | Mid | 7 ★ | 6 | 4 | 4/6 | ward 1, On summon 2.5, Prime: returns more 1.25 | 14.75 | 12 | +2.75 | 5 |
| Character | Mott, Lichlamp Mourner | Mid | 4 | 3 | 2 | 1/4 | ward 1, On summon 2.5 | 8.5 | 6 | +2.5 | 3 |
| Character | Mott, Lichlamp Mourner | Mid | 5 | 4 | 3 | 2/4 | ward 1, On summon 2.5 | 9.5 | 8 | +1.5 | 4 |
| Character | Neris, Deepmother | Mid | 6 | 5 | 3 | 3/3 | regrow 2, ward 1, On summon 1.5 | 10.5 | 8 | +2.5 | 4 |
| Character | Neris, Deepmother | Mid | 7 ★ | 6 | 4 | 4/5 | regrow 2, ward 1, On summon 1.5, Prime: On summon 0.75 | 14.25 | 12 | +2.25 | 5 |
| Character | Neris, Saltwhisper Novice | Mid | 2 | 1 | 1 | 1/2 | regrow 1, ward 1 | 5 | 4 | +1 | 1 |
| Character | Neris, Saltwhisper Novice | Mid | 3 | 2 | 2 | 2/2 | regrow 1, ward 1 | 6 | 6 | 0 | 2 |
| Character | Neris, Tidecaller | Mid | 4 | 3 | 2 | 2/2 | regrow 1, ward 1, On summon 1.5 | 7.5 | 6 | +1.5 | 3 |
| Character | Neris, Tidecaller | Mid | 5 | 4 | 3 | 2/3 | regrow 1, ward 1, On summon 1.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Nessa, Deepdelver Sapper | Heavy | 5 ★ | 3 | 3 | 4/3 | ambush 1.5, On summon 1, Prime: soaring 0.5 | 10 | 10 | 0 | 3 |
| Character | Nessa, Deepdelver Sapper | Heavy | 6 | 4 | 3 | 3/3 | ambush 1.5, On summon 1 | 8.5 | 8 | +0.5 | 3 |
| Character | Nessa, Deepdelver Tunneller | Heavy | 3 | 1 | 2 | 2/2 | ambush 1.5 | 5.5 | 6 | -0.5 | 2 |
| Character | Nessa, Deepdelver Tunneller | Heavy | 4 | 2 | 2 | 3/2 | ambush 1.5 | 6.5 | 6 | +0.5 | 2 |
| Character | Nessa, Deepdelver Vaultbreaker | Heavy | 7 | 5 | 4 | 4/3 | ambush 1.5, On summon 1.5 | 10 | 10 | 0 | 4 |
| Character | Nessa, Deepdelver Vaultbreaker | Heavy | 8 | 6 | 4 | 4/4 | ambush 1.5, On summon 1.5 | 11 | 10 | +1 | 4 |
| Character | Oriel, Reedsong Cantor | Mid | 4 | 3 | 2 | 2/3 | ward 1, On rally 1.5 | 7.5 | 6 | +1.5 | 3 |
| Character | Oriel, Reedsong Cantor | Mid | 5 | 4 | 3 | 3/3 | ward 1, On rally 1.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Oriel, Reedsong Piper | Mid | 2 | 1 | 1 | 1/2 | ward 1, On rally 0.75 | 4.75 | 4 | +0.75 | 1 |
| Character | Oriel, Reedsong Piper | Mid | 3 | 2 | 2 | 2/2 | ward 1, On rally 0.75 | 5.75 | 6 | -0.25 | 2 |
| Character | Oriel, Reedsong Tidesinger | Mid | 6 ★ | 5 | 3 | 4/4 | inspire 1.5, ward 1, On rally 1.5, Prime: On summon 0 | 12* | 10 | +2 | 4 |
| Character | Oriel, Reedsong Tidesinger | Mid | 7 | 6 | 4 | 3/4 | inspire 1.5, ward 1, On rally 1.5 | 11 | 10 | +1 | 4 |
| Character | Pell, Cogwright Apprentice | Light | 1 | 1 | 1 | 1/1 | tinker 1 | 3 | 4 | -1 | 0 |
| Character | Pell, Cogwright Apprentice | Light | 2 | 2 | 1 | 1/2 | tinker 1 | 4 | 4 | 0 | 1 |
| Character | Pell, Cogwright Inventor | Light | 3 | 3 | 2 | 2/2 | tinker 1 | 5 | 6 | -1 | 1 |
| Character | Pell, Cogwright Inventor | Light | 4 ★ | 4 | 2 | 3/4 | tinker 1, Prime: On summon 1.5 | 9.5 | 8 | +1.5 | 3 |
| Character | Pell, Cogwright Master-Engineer | Light | 5 | 5 | 3 | 2/3 | tinker 1, On summon 3 | 9 | 8 | +1 | 3 |
| Character | Pell, Cogwright Master-Engineer | Light | 6 | 6 | 3 | 3/3 | tinker 1, On summon 3 | 10 | 8 | +2 | 4 |
| Character | Posy, Tealeaf Diviner | Light | 3 | 3 | 2 | 2/2 | ward 1, On summon 2.75 | 7.75 | 6 | +1.75 | 3 |
| Character | Posy, Tealeaf Diviner | Light | 4 ★ | 4 | 2 | 3/4 | ward 1, On summon 2.75, Prime: draws more 1 | 11.75 | 8 | +3.75 | 4 |
| Character | Posy, Tealeaf Oracle | Light | 5 | 5 | 3 | 2/3 | patient 0.5, ward 1, On summon 2.75 | 9.25 | 8 | +1.25 | 4 |
| Character | Posy, Tealeaf Oracle | Light | 6 | 6 | 3 | 3/3 | patient 0.5, ward 1, On summon 2.75 | 10.25 | 8 | +2.25 | 4 |
| Character | Posy, Tealeaf Reader | Light | 1 | 1 | 1 | 1/1 | ward 1, On summon 0.5 | 3.5 | 4 | -0.5 | 1 |
| Character | Posy, Tealeaf Reader | Light | 2 | 2 | 1 | 1/2 | ward 1, On summon 0.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Quill, Starglass Arcanist | Mid | 4 | 3 | 2 | 2/2 | cleave 1.5, ward 1, On summon 1.25 | 7.75 | 6 | +1.75 | 3 |
| Character | Quill, Starglass Arcanist | Mid | 5 | 4 | 3 | 2/3 | cleave 1.5, ward 1, On summon 1.25 | 8.75 | 8 | +0.75 | 3 |
| Character | Quill, Starglass Astromancer | Mid | 6 ★ | 5 | 3 | 4/4 | cleave 1.5, ward 1, On summon 2.5, Prime: besideToo 0 | 13* | 10 | +3 | 4 |
| Character | Quill, Starglass Astromancer | Mid | 7 | 6 | 4 | 3/4 | cleave 1.5, ward 1, On summon 2.5 | 12 | 10 | +2 | 5 |
| Character | Quill, Starglass Student | Mid | 2 | 1 | 1 | 1/2 | cleave 1.5, ward 1 | 5.5 | 4 | +1.5 | 2 |
| Character | Quill, Starglass Student | Mid | 3 | 2 | 2 | 2/2 | cleave 1.5, ward 1 | 6.5 | 6 | +0.5 | 2 |
| Character | Ruk, Dustrunner Khan | Light | 5 | 5 | 3 | 3/2 | ambush 1.5, On triumph 1.13 | 7.63 | 8 | -0.37 | 3 |
| Character | Ruk, Dustrunner Khan | Light | 6 ★ | 6 | 3 | 5/3 | ambush 1.5, On triumph 1.13, Prime: overrun 0.5 | 11.13 | 10 | +1.13 | 4 |
| Character | Ruk, Dustrunner Raider | Light | 3 | 3 | 2 | 2/1 | ambush 1.5, On triumph 1.13 | 5.63 | 6 | -0.37 | 2 |
| Character | Ruk, Dustrunner Raider | Light | 4 | 4 | 2 | 3/1 | ambush 1.5, On triumph 1.13 | 6.63 | 6 | +0.63 | 2 |
| Character | Ruk, Dustrunner Scout | Light | 1 | 1 | 1 | 1/1 | ambush 1.5 | 3.5 | 4 | -0.5 | 1 |
| Character | Ruk, Dustrunner Scout | Light | 2 | 2 | 1 | 2/1 | ambush 1.5 | 4.5 | 4 | +0.5 | 1 |
| Character | Snikkit, Gutterknife Cutthroat | Light | 3 ★ | 3 | 2 | 3/2 | veiled 1, On triumph 1.13, Prime: On triumph 0.75 | 7.88 | 8 | -0.12 | 2 |
| Character | Snikkit, Gutterknife Cutthroat | Light | 4 | 4 | 2 | 3/1 | veiled 1, On triumph 1.13 | 6.13 | 6 | +0.13 | 2 |
| Character | Snikkit, Gutterknife Kingpin | Light | 5 | 5 | 3 | 3/2 | veiled 1, On triumph 2.25 | 8.25 | 8 | +0.25 | 3 |
| Character | Snikkit, Gutterknife Kingpin | Light | 6 | 6 | 3 | 4/2 | veiled 1, On triumph 2.25 | 9.25 | 8 | +1.25 | 4 |
| Character | Snikkit, Gutterknife Sneak | Light | 1 | 1 | 1 | 1/1 | veiled 1 | 3 | 4 | -1 | 0 |
| Character | Snikkit, Gutterknife Sneak | Light | 2 | 2 | 1 | 2/1 | veiled 1 | 4 | 4 | 0 | 1 |
| Character | Tamsin, Hearthmoor Keeper | Mid | 4 | 3 | 2 | 2/3 | ward 1, On dawn 1.13 | 7.13 | 6 | +1.13 | 3 |
| Character | Tamsin, Hearthmoor Keeper | Mid | 5 ★ | 4 | 3 | 4/4 | ward 1, On dawn 1.13, Prime: On summon 0 | 10.13* | 10 | +0.13 | 3 |
| Character | Tamsin, Hearthmoor Matriarch | Mid | 6 | 5 | 3 | 3/4 | ward 1, On dawn 2.25 | 10.25 | 8 | +2.25 | 4 |
| Character | Tamsin, Hearthmoor Matriarch | Mid | 7 | 6 | 4 | 4/4 | ward 1, On dawn 2.25 | 11.25 | 10 | +1.25 | 5 |
| Character | Tamsin, Hearthmoor Novice | Mid | 2 | 1 | 1 | 1/2 | ward 1, On dawn 1.13 | 5.13 | 4 | +1.13 | 2 |
| Character | Tamsin, Hearthmoor Novice | Mid | 3 | 2 | 2 | 2/2 | ward 1, On dawn 1.13 | 6.13 | 6 | +0.13 | 2 |
| Character | Tilda, Cinderwick Adept | Light | 3 | 3 | 2 | 3/2 | – | 5 | 6 | -1 | 1 |
| Character | Tilda, Cinderwick Adept | Light | 4 | 4 | 2 | 3/3 | – | 6 | 6 | 0 | 2 |
| Character | Tilda, Cinderwick Prodigy | Light | 1 ★ | 1 | 1 | 3/2 | Prime: ambush 0.75, Prime: On summon 1.25 | 7 | 6 | +1 | 1 |
| Character | Tilda, Cinderwick Prodigy | Light | 2 | 2 | 1 | 2/2 | – | 4 | 4 | 0 | 1 |
| Character | Tilda, Cinderwick Pyromancer | Light | 5 | 5 | 3 | 3/3 | On summon 1.25 | 7.25 | 8 | -0.75 | 3 |
| Character | Tilda, Cinderwick Pyromancer | Light | 6 | 6 | 3 | 4/3 | On summon 1.25 | 8.25 | 8 | +0.25 | 3 |
| Character | Tobin, Hearthbell Abbot | Mid | 6 | 5 | 3 | 2/5 | ward 1, On conquest 3.38 | 11.38 | 8 | +3.38 | 5 |
| Character | Tobin, Hearthbell Abbot | Mid | 7 | 6 | 4 | 3/5 | ward 1, On conquest 3.38 | 12.38 | 10 | +2.38 | 5 |
| Character | Tobin, Hearthbell Acolyte | Mid | 2 | 1 | 1 | 1/2 | ward 1, On conquest 1.13 | 5.13 | 4 | +1.13 | 2 |
| Character | Tobin, Hearthbell Acolyte | Mid | 3 | 2 | 2 | 1/3 | ward 1, On conquest 1.13 | 6.13 | 6 | +0.13 | 2 |
| Character | Tobin, Hearthbell Chaplain | Mid | 4 ★ | 3 | 2 | 3/4 | ward 1, On conquest 2.25, Prime: On summon 1.13 | 11.38 | 8 | +3.38 | 4 |
| Character | Tobin, Hearthbell Chaplain | Mid | 5 | 4 | 3 | 2/4 | ward 1, On conquest 2.25 | 9.25 | 8 | +1.25 | 4 |
| Character | Vaelith, Thornpact Briarlord | Heavy | 7 | 5 | 4 | 4/3 | drain 1.5, On summon 3.6 | 12.1 | 10 | +2.1 | 5 |
| Character | Vaelith, Thornpact Briarlord | Heavy | 8 | 6 | 4 | 5/3 | drain 1.5, On summon 3.6 | 13.1 | 10 | +3.1 | 6 |
| Character | Vaelith, Thornpact Hexblade | Heavy | 5 | 3 | 3 | 3/2 | drain 1.5, On summon 2.4 | 8.9 | 8 | +0.9 | 3 |
| Character | Vaelith, Thornpact Hexblade | Heavy | 6 | 4 | 3 | 4/2 | drain 1.5, On summon 2.4 | 9.9 | 8 | +1.9 | 4 |
| Character | Vaelith, Thornpact Oathtaker | Heavy | 3 | 1 | 2 | 3/1 | drain 1.5 | 5.5 | 6 | -0.5 | 2 |
| Character | Vaelith, Thornpact Oathtaker | Heavy | 4 ★ | 2 | 2 | 4/3 | drain 1.5, Prime: On summon 0.75 | 9.25 | 8 | +1.25 | 3 |
| Character | Vessa, Nightglass Blade | Light | 3 | 3 | 2 | 3/1 | On attack 0 | 4* | 6 | -2 | 1 |
| Character | Vessa, Nightglass Blade | Light | 4 | 4 | 2 | 3/2 | On attack 0 | 5* | 6 | -1 | 1 |
| Character | Vessa, Nightglass Cutthroat | Light | 1 | 1 | 1 | 1/1 | On attack 0 | 2* | 4 | -2 | 0 |
| Character | Vessa, Nightglass Cutthroat | Light | 2 | 2 | 1 | 2/1 | On attack 0 | 3* | 4 | -1 | 0 |
| Character | Vessa, Nightglass Shadowmaster | Light | 5 ★ | 5 | 3 | 5/3 | On attack 0, Prime: On summon 0 | 8* | 10 | -2 | 2 |
| Character | Vessa, Nightglass Shadowmaster | Light | 6 | 6 | 3 | 4/3 | On attack 0 | 7* | 8 | -1 | 2 |
| Character | Vix, Ashbound Cinderlord | Light | 5 ★ | 5 | 3 | 3/4 | frenzy 1, On wounded 1.5, Prime: armour 0.75 | 10.25 | 10 | +0.25 | 3 |
| Character | Vix, Ashbound Cinderlord | Light | 6 | 6 | 3 | 3/3 | frenzy 1, On wounded 1.5 | 8.5 | 8 | +0.5 | 3 |
| Character | Vix, Ashbound Firestarter | Light | 1 | 1 | 1 | 1/1 | frenzy 1 | 3 | 4 | -1 | 0 |
| Character | Vix, Ashbound Firestarter | Light | 2 | 2 | 1 | 1/2 | frenzy 1 | 4 | 4 | 0 | 1 |
| Character | Vix, Ashbound Pyrebinder | Light | 3 | 3 | 2 | 1/2 | frenzy 1, On wounded 0.75 | 4.75 | 6 | -1.25 | 1 |
| Character | Vix, Ashbound Pyrebinder | Light | 4 | 4 | 2 | 2/2 | frenzy 1, On wounded 0.75 | 5.75 | 6 | -0.25 | 2 |
| Monster | Barrow Lord | Mid | 6 ★ | 5 | 3 | 5/7 | On defeat 2.81 | 14.81 | 13 | +1.81 | 4 |
| Monster | Barrow Lord | Mid | 7 | 6 | 4 | 5/6 | On defeat 2.81 | 13.81 | 13 | +0.81 | 4 |
| Monster | Barrow Shade | Mid | 4 | 3 | 2 | 3/5 | On defeat 1.88 | 9.88 | 9 | +0.88 | 2 |
| Monster | Barrow Shade | Mid | 5 | 4 | 3 | 4/5 | On defeat 1.88 | 10.88 | 11 | -0.12 | 3 |
| Monster | Barrow Wisp | Mid | 2 | 1 | 1 | 2/4 | On defeat 0.94 | 6.94 | 7 | -0.06 | 1 |
| Monster | Barrow Wisp | Mid | 3 | 2 | 2 | 3/4 | On defeat 0.94 | 7.94 | 9 | -1.06 | 1 |
| Monster | Boulderback Hurler | Mid | 4 | 3 | 2 | 2/5 | siege 0.5, On summon 2.5 | 10 | 9 | +1 | 2 |
| Monster | Boulderback Hurler | Mid | 5 ★ | 4 | 3 | 4/6 | siege 0.5, On summon 2.5, Prime: overrun 0.5 | 13.5 | 13 | +0.5 | 3 |
| Monster | Boulderback Runt | Mid | 2 | 1 | 1 | 2/4 | siege 0.5 | 6.5 | 7 | -0.5 | 1 |
| Monster | Boulderback Runt | Mid | 3 | 2 | 2 | 2/5 | siege 0.5 | 7.5 | 9 | -1.5 | 1 |
| Monster | Boulderback Titan | Mid | 6 | 5 | 3 | 3/6 | siege 1, On summon 2.5 | 12.5 | 11 | +1.5 | 4 |
| Monster | Boulderback Titan | Mid | 7 | 6 | 4 | 3/7 | siege 1, On summon 2.5 | 13.5 | 13 | +0.5 | 4 |
| Monster | Bramblehog | Light | 3 ★ | 3 | 2 | 3/5 | riposte 1, regrow 1, Prime: riposte 1 | 11 | 11 | 0 | 2 |
| Monster | Bramblehog | Light | 4 | 4 | 2 | 3/4 | riposte 1, regrow 1 | 9 | 9 | 0 | 2 |
| Monster | Bramblehog Hoglet | Light | 1 | 1 | 1 | 2/3 | riposte 1 | 6 | 7 | -1 | 0 |
| Monster | Bramblehog Hoglet | Light | 2 | 2 | 1 | 2/4 | riposte 1 | 7 | 7 | 0 | 1 |
| Monster | Bramblehog Tusker | Light | 5 | 5 | 3 | 3/5 | riposte 2, regrow 1 | 11 | 11 | 0 | 3 |
| Monster | Bramblehog Tusker | Light | 6 | 6 | 3 | 4/5 | riposte 2, regrow 1 | 12 | 11 | +1 | 3 |
| Monster | Brassbound Guardian | Light | 5 | 5 | 3 | 3/4 | tinker 1, shroud 1, inspire 1.5, shield 1 | 11.5 | 11 | +0.5 | 3 |
| Monster | Brassbound Guardian | Light | 6 | 6 | 3 | 3/5 | tinker 1, shroud 1, inspire 1.5, shield 1 | 12.5 | 11 | +1.5 | 4 |
| Monster | Brassbound Sentinel | Light | 3 ★ | 3 | 2 | 3/5 | tinker 1, shroud 1, shield 1, Prime: On summon 0.75 | 11.75 | 11 | +0.75 | 2 |
| Monster | Brassbound Sentinel | Light | 4 | 4 | 2 | 3/4 | tinker 1, shroud 1, shield 1 | 10 | 9 | +1 | 2 |
| Monster | Brassbound Windup | Light | 1 | 1 | 1 | 2/3 | tinker 1, shield 1 | 7 | 7 | 0 | 1 |
| Monster | Brassbound Windup | Light | 2 | 2 | 1 | 2/4 | tinker 1, shield 1 | 8 | 7 | +1 | 1 |
| Monster | Cairn Dread Lord | Heavy | 7 | 5 | 4 | 4/6 | undying 2, riposte 1, shield 1 | 14 | 13 | +1 | 4 |
| Monster | Cairn Dread Lord | Heavy | 8 | 6 | 4 | 4/7 | undying 2, riposte 1, shield 1 | 15 | 13 | +2 | 5 |
| Monster | Cairn Revenant | Heavy | 5 | 3 | 3 | 3/6 | undying 2, shield 1 | 12 | 11 | +1 | 3 |
| Monster | Cairn Revenant | Heavy | 6 ★ | 4 | 3 | 5/7 | undying 2, shield 1, Prime: armour 0.75 | 15.75 | 13 | +2.75 | 4 |
| Monster | Cairn Risen | Heavy | 3 | 1 | 2 | 2/5 | undying 2, shield 1 | 10 | 9 | +1 | 2 |
| Monster | Cairn Risen | Heavy | 4 | 2 | 2 | 3/5 | undying 2, shield 1 | 11 | 9 | +2 | 3 |
| Monster | Cairnlight Revenant | Light | 5 | 5 | 3 | 4/4 | veiled 1, drain 1.5, ward 1 | 11.5 | 11 | +0.5 | 3 |
| Monster | Cairnlight Revenant | Light | 6 | 6 | 3 | 5/4 | veiled 1, drain 1.5, ward 1 | 12.5 | 11 | +1.5 | 4 |
| Monster | Cairnlight Shade | Light | 3 | 3 | 2 | 3/3 | veiled 1, ward 1, On attack 1.56 | 9.56 | 9 | +0.56 | 2 |
| Monster | Cairnlight Shade | Light | 4 ★ | 4 | 2 | 5/4 | veiled 1, ward 1, On attack 1.56, Prime: ambush 0.75 | 13.31 | 11 | +2.31 | 3 |
| Monster | Cairnlight Wisp | Light | 1 | 1 | 1 | 2/3 | veiled 1, ward 1 | 7 | 7 | 0 | 1 |
| Monster | Cairnlight Wisp | Light | 2 | 2 | 1 | 3/3 | veiled 1, ward 1 | 8 | 7 | +1 | 1 |
| Monster | Cinderborn Flamewalker | Mid | 4 | 3 | 2 | 4/3 | overrun 1, On triumph 0.75 | 8.75 | 9 | -0.25 | 2 |
| Monster | Cinderborn Flamewalker | Mid | 5 | 4 | 3 | 4/4 | overrun 1, On triumph 0.75 | 9.75 | 11 | -1.25 | 2 |
| Monster | Cinderborn Inferno | Mid | 6 ★ | 5 | 3 | 6/5 | overrun 1, On triumph 1.5, Prime: soaring 0.5 | 14 | 13 | +1 | 3 |
| Monster | Cinderborn Inferno | Mid | 7 | 6 | 4 | 5/5 | overrun 1, On triumph 1.5 | 12.5 | 13 | -0.5 | 4 |
| Monster | Cinderborn Spark | Mid | 2 | 1 | 1 | 3/3 | overrun 1 | 7 | 7 | 0 | 1 |
| Monster | Cinderborn Spark | Mid | 3 | 2 | 2 | 4/3 | overrun 1 | 8 | 9 | -1 | 1 |
| Monster | Cogforged Colossus | Heavy | 7 | 5 | 4 | 3/6 | tinker 1, armour 1.5, cleave 1.5, shield 1 | 14 | 13 | +1 | 4 |
| Monster | Cogforged Colossus | Heavy | 8 | 6 | 4 | 3/7 | tinker 1, armour 1.5, cleave 1.5, shield 1 | 15 | 13 | +2 | 5 |
| Monster | Cogforged Golem | Heavy | 5 ★ | 3 | 3 | 3/7 | tinker 1, armour 1.5, shield 1, Prime: On summon 1.5 | 15 | 13 | +2 | 4 |
| Monster | Cogforged Golem | Heavy | 6 | 4 | 3 | 3/6 | tinker 1, armour 1.5, shield 1 | 12.5 | 11 | +1.5 | 4 |
| Monster | Cogforged Sentry | Heavy | 3 | 1 | 2 | 2/5 | tinker 1, shield 1 | 9 | 9 | 0 | 2 |
| Monster | Cogforged Sentry | Heavy | 4 | 2 | 2 | 2/6 | tinker 1, shield 1 | 10 | 9 | +1 | 2 |
| Monster | Elder Stonehide | Heavy | 7 | 5 | 4 | 4/7 | armour 1.5 | 12.5 | 13 | -0.5 | 4 |
| Monster | Elder Stonehide | Heavy | 8 | 6 | 4 | 5/7 | armour 1.5 | 13.5 | 13 | +0.5 | 4 |
| Monster | Fathomless Dread | Heavy | 7 ★ | 5 | 4 | 5/6 | veiled 1, drain 1.5, On triumph 1.5, Prime: On summon 0 | 15* | 15 | 0 | 4 |
| Monster | Fathomless Dread | Heavy | 8 | 6 | 4 | 4/6 | veiled 1, drain 1.5, On triumph 1.5 | 14 | 13 | +1 | 4 |
| Monster | Fathomless Spawn | Heavy | 3 | 1 | 2 | 3/4 | veiled 1 | 8 | 9 | -1 | 1 |
| Monster | Fathomless Spawn | Heavy | 4 | 2 | 2 | 3/5 | veiled 1 | 9 | 9 | 0 | 2 |
| Monster | Fathomless Stalker | Heavy | 5 | 3 | 3 | 3/5 | veiled 1, On triumph 1.5 | 10.5 | 11 | -0.5 | 3 |
| Monster | Fathomless Stalker | Heavy | 6 | 4 | 3 | 4/5 | veiled 1, On triumph 1.5 | 11.5 | 11 | +0.5 | 3 |
| Monster | Frosthewn Giant | Heavy | 5 | 3 | 3 | 3/6 | On wounded 0.75 | 9.75 | 11 | -1.25 | 2 |
| Monster | Frosthewn Giant | Heavy | 6 ★ | 4 | 3 | 4/8 | On wounded 0.75, Prime: armour 0.75 | 13.5 | 13 | +0.5 | 3 |
| Monster | Frosthewn Jarl | Heavy | 7 | 5 | 4 | 3/7 | cleave 1.5, On wounded 0.75 | 12.25 | 13 | -0.75 | 4 |
| Monster | Frosthewn Jarl | Heavy | 8 | 6 | 4 | 4/7 | cleave 1.5, On wounded 0.75 | 13.25 | 13 | +0.25 | 4 |
| Monster | Frosthewn Youngling | Heavy | 3 | 1 | 2 | 2/5 | On wounded 0.75 | 7.75 | 9 | -1.25 | 1 |
| Monster | Frosthewn Youngling | Heavy | 4 | 2 | 2 | 2/6 | On wounded 0.75 | 8.75 | 9 | -0.25 | 2 |
| Monster | Gloamtide Horror | Mid | 6 | 5 | 3 | 4/5 | drain 1.5, On summon -1 | 9.5 | 11 | -1.5 | 2 |
| Monster | Gloamtide Horror | Mid | 7 | 6 | 4 | 4/6 | drain 1.5, On summon -1 | 10.5 | 13 | -2.5 | 3 |
| Monster | Gloamtide Lurker | Mid | 2 | 1 | 1 | 2/4 | drain 1.5 | 7.5 | 7 | +0.5 | 1 |
| Monster | Gloamtide Lurker | Mid | 3 | 2 | 2 | 3/4 | drain 1.5 | 8.5 | 9 | -0.5 | 2 |
| Monster | Gloamtide Maw | Mid | 4 | 3 | 2 | 3/4 | drain 1.5, On summon -1 | 7.5 | 9 | -1.5 | 1 |
| Monster | Gloamtide Maw | Mid | 5 ★ | 4 | 3 | 4/6 | drain 1.5, On summon -1, Prime: forGood 0 | 10.5* | 13 | -2.5 | 2 |
| Monster | Gloomfang Alpha | Light | 5 | 5 | 3 | 4/5 | ambush 1.5 | 10.5 | 11 | -0.5 | 3 |
| Monster | Gloomfang Alpha | Light | 6 | 6 | 3 | 5/5 | ambush 1.5 | 11.5 | 11 | +0.5 | 3 |
| Monster | Gloomfang Whelp | Light | 1 | 1 | 1 | 3/3 | – | 6 | 7 | -1 | 0 |
| Monster | Gloomfang Whelp | Light | 2 | 2 | 1 | 3/4 | – | 7 | 7 | 0 | 1 |
| Monster | Gloomfang Wolf | Light | 3 ★ | 3 | 2 | 5/5 | – | 10 | 11 | -1 | 1 |
| Monster | Gloomfang Wolf | Light | 4 | 4 | 2 | 4/5 | – | 9 | 9 | 0 | 2 |
| Monster | Ironclaw Bear | Mid | 4 | 3 | 2 | 3/5 | frenzy 1 | 9 | 9 | 0 | 2 |
| Monster | Ironclaw Bear | Mid | 5 | 4 | 3 | 3/6 | frenzy 1 | 10 | 11 | -1 | 2 |
| Monster | Ironclaw Cub | Mid | 2 | 1 | 1 | 2/4 | frenzy 1 | 7 | 7 | 0 | 1 |
| Monster | Ironclaw Cub | Mid | 3 | 2 | 2 | 3/4 | frenzy 1 | 8 | 9 | -1 | 1 |
| Monster | Ironclaw Warbear | Mid | 6 ★ | 5 | 3 | 5/7 | frenzy 1, Prime: riposte 1 | 14 | 13 | +1 | 3 |
| Monster | Ironclaw Warbear | Mid | 7 | 6 | 4 | 4/7 | frenzy 1 | 12 | 13 | -1 | 3 |
| Monster | Mirefang Broodmother | Light | 5 | 5 | 3 | 4/4 | venom 1.5, ambush 1.5 | 11 | 11 | 0 | 3 |
| Monster | Mirefang Broodmother | Light | 6 | 6 | 3 | 5/4 | venom 1.5, ambush 1.5 | 12 | 11 | +1 | 3 |
| Monster | Mirefang Spiderling | Light | 1 | 1 | 1 | 2/3 | venom 1.5 | 6.5 | 7 | -0.5 | 1 |
| Monster | Mirefang Spiderling | Light | 2 | 2 | 1 | 3/3 | venom 1.5 | 7.5 | 7 | +0.5 | 1 |
| Monster | Mirefang Stalker | Light | 3 ★ | 3 | 2 | 5/4 | venom 1.5, Prime: ambush 0.75 | 11.25 | 11 | +0.25 | 2 |
| Monster | Mirefang Stalker | Light | 4 | 4 | 2 | 4/4 | venom 1.5 | 9.5 | 9 | +0.5 | 2 |
| Monster | Mossback Ancient | Heavy | 7 | 5 | 4 | 4/7 | patient 0.5, shield 1 | 12.5 | 13 | -0.5 | 4 |
| Monster | Mossback Ancient | Heavy | 8 ★ | 6 | 4 | 6/8 | patient 0.5, shield 1, Prime: On summon 1.75 | 17.25 | 15 | +2.25 | 5 |
| Monster | Mossback Sapling | Heavy | 3 | 1 | 2 | 3/5 | shield 1 | 9 | 9 | 0 | 2 |
| Monster | Mossback Sapling | Heavy | 4 | 2 | 2 | 3/6 | shield 1 | 10 | 9 | +1 | 2 |
| Monster | Mossback Treant | Heavy | 5 | 3 | 3 | 4/6 | shield 1 | 11 | 11 | 0 | 3 |
| Monster | Mossback Treant | Heavy | 6 | 4 | 3 | 4/7 | shield 1 | 12 | 11 | +1 | 3 |
| Monster | Rime Colossus | Heavy | 7 ★ | 5 | 4 | 4/8 | chill 1, ward 1, On summon 0, Prime: armour 0.75 | 14.75* | 15 | -0.25 | 4 |
| Monster | Rime Colossus | Heavy | 8 | 6 | 4 | 4/7 | chill 1, ward 1, On summon 0 | 13* | 13 | 0 | 4 |
| Monster | Rime Elemental | Heavy | 5 | 3 | 3 | 3/6 | chill 1, ward 1 | 11 | 11 | 0 | 3 |
| Monster | Rime Elemental | Heavy | 6 | 4 | 3 | 3/7 | chill 1, ward 1 | 12 | 11 | +1 | 3 |
| Monster | Rime Sprite | Heavy | 3 | 1 | 2 | 2/5 | chill 1, ward 1 | 9 | 9 | 0 | 2 |
| Monster | Rime Sprite | Heavy | 4 | 2 | 2 | 2/6 | chill 1, ward 1 | 10 | 9 | +1 | 2 |
| Monster | Rimebound Barrow-Knight | Heavy | 5 | 3 | 3 | 2/6 | undying 2, chill 1 | 11 | 11 | 0 | 3 |
| Monster | Rimebound Barrow-Knight | Heavy | 6 | 4 | 3 | 3/6 | undying 2, chill 1 | 12 | 11 | +1 | 3 |
| Monster | Rimebound Frost-King | Heavy | 7 | 5 | 4 | 3/7 | undying 2, chill 1 | 13 | 13 | 0 | 4 |
| Monster | Rimebound Frost-King | Heavy | 8 ★ | 6 | 4 | 5/8 | undying 2, chill 1, Prime: On summon 1.13 | 17.13 | 15 | +2.13 | 5 |
| Monster | Rimebound Thrall | Heavy | 3 | 1 | 2 | 2/5 | undying 2 | 9 | 9 | 0 | 2 |
| Monster | Rimebound Thrall | Heavy | 4 | 2 | 2 | 2/6 | undying 2 | 10 | 9 | +1 | 2 |
| Monster | Skyreach Stormwing | Mid | 6 | 5 | 3 | 5/4 | soaring 1, On summon 2.5 | 12.5 | 11 | +1.5 | 4 |
| Monster | Skyreach Stormwing | Mid | 7 | 6 | 4 | 5/5 | soaring 1, On summon 2.5 | 13.5 | 13 | +0.5 | 4 |
| Monster | Skyreach Wyvern | Mid | 4 ★ | 3 | 2 | 5/5 | soaring 1, Prime: On summon 0.63 | 11.63 | 11 | +0.63 | 2 |
| Monster | Skyreach Wyvern | Mid | 5 | 4 | 3 | 5/4 | soaring 1 | 10 | 11 | -1 | 2 |
| Monster | Skyreach Wyvernling | Mid | 2 | 1 | 1 | 3/3 | soaring 1 | 7 | 7 | 0 | 1 |
| Monster | Skyreach Wyvernling | Mid | 3 | 2 | 2 | 4/3 | soaring 1 | 8 | 9 | -1 | 1 |
| Monster | Stonehide Basilisk | Heavy | 5 | 3 | 3 | 3/6 | armour 1.5 | 10.5 | 11 | -0.5 | 3 |
| Monster | Stonehide Basilisk | Heavy | 6 ★ | 4 | 3 | 5/7 | armour 1.5 | 13.5 | 13 | +0.5 | 3 |
| Monster | Stonehide Hatchling | Heavy | 3 | 1 | 2 | 3/5 | – | 8 | 9 | -1 | 1 |
| Monster | Stonehide Hatchling | Heavy | 4 | 2 | 2 | 3/6 | – | 9 | 9 | 0 | 2 |
| Monster | Stormcrest Dragon | Mid | 6 | 5 | 3 | 4/4 | soaring 1, siege 0.5, On summon 2.5 | 12 | 11 | +1 | 3 |
| Monster | Stormcrest Dragon | Mid | 7 ★ | 6 | 4 | 6/5 | soaring 1, siege 0.5, On summon 2.5, Prime: ambush 0.75 | 15.75 | 15 | +0.75 | 4 |
| Monster | Stormcrest Drake | Mid | 4 | 3 | 2 | 4/3 | soaring 1, siege 0.5 | 8.5 | 9 | -0.5 | 2 |
| Monster | Stormcrest Drake | Mid | 5 | 4 | 3 | 4/4 | soaring 1, siege 0.5 | 9.5 | 11 | -1.5 | 2 |
| Monster | Stormcrest Hatchling | Mid | 2 | 1 | 1 | 3/3 | soaring 1 | 7 | 7 | 0 | 1 |
| Monster | Stormcrest Hatchling | Mid | 3 | 2 | 2 | 4/3 | soaring 1 | 8 | 9 | -1 | 1 |
| Monster | The Ashen Wyrm | Legendary | 8 ★ | 6 | 5 | 7/8 | On summon 2 | 17 | 17 | 0 | 5 |
| Monster | The Deepmaw | Legendary | 8 ★ | 6 | 5 | 5/10 | On summon 0 | 15* | 17 | -2 | 4 |
| Monster | The Mere-Queen | Legendary | 8 ★ | 6 | 5 | 5/8 | shroud 1, ward 1, On summon -1.5 | 13.5 | 17 | -3.5 | 3 |

### Actions

| Action | React | Adapt | Strat | Spread |
|---|---|---|---|---|
| Blood Pact | 1* / 1.5 (-0.5) | 4* / 4 (0) | 3.75* / 6 (-2.25) | 2.25 |
| Chain Lightning | 2.5 / 1.5 (+1) | 3.5 / 4 (-0.5) | 2 / 6 (-4) | 5 |
| Firebolt | 1.25 / 1.5 (-0.25) | 3.75 / 4 (-0.25) | 6.25 / 6 (+0.25) | 0.5 |
| Foresight | 1.5 / 1.5 (0) | 4.75 / 4 (+0.75) | 6 / 6 (0) | 0.75 |
| Frost Lance | 1.5 / 1.5 (0) | 4 / 4 (0) | 6 / 6 (0) | 0 |
| Glass Veil | 0* / 1.5 (-1.5) | 4 / 4 (0) | 0* / 6 (-6) | 6 |
| Hunter's Snare | 2.5 / 1.5 (+1) | -1* / 4 (-5) | 0* / 6 (-6) | 7 |
| Mending Prayer | 2 / 1.5 (+0.5) | 3 / 4 (-1) | 0* / 6 (-6) | 6.5 |
| Night Raid | – | 0* / 2 (-2) | 0* / 4 (-4) | 2 |
| Parry | 0* / 1.5 (-1.5) | 1 / 2 (-1) | – | 0.5 |
| Sanctuary | 0* / 1.5 (-1.5) | 0* / 4 (-4) | 0* / 6 (-6) | 4.5 |
| Second Wind | 1.5 / 1.5 (0) | 1.5 / 4 (-2.5) | 3 / 6 (-3) | 3 |
| Shield Wall | 0* / 1.5 (-1.5) | 1.5 / 4 (-2.5) | 4.5 / 6 (-1.5) | 1 |
| Siege Ladders | -1 / 1.5 (-2.5) | 0* / 4 (-4) | 0.75 / 6 (-5.25) | 2.75 |
| Smoke and Mirrors | 1* / 1.5 (-0.5) | 0* / 4 (-4) | 0* / 6 (-6) | 5.5 |
| Volley | 1.25* / 1.5 (-0.25) | 1 / 4 (-3) | 0* / 6 (-6) | 5.75 |
| Wild Growth | 2.5 / 1.5 (+1) | 1.5 / 4 (-2.5) | 3 / 6 (-3) | 4 |

### Events

| Event | Release | Value | Budget | Diff | Favour (× 0.75) | Favour budget (50%) |
|---|---|---|---|---|---|---|
| Call to Arms | 1 | 6 | 2.5 | +3.5 | 6 | 1.25 |
| Desperate Gambit | 2 | 8 | 5 | +3 | 9 | 2.5 |
| Eruption | 2 | 2 | 5 | -3 | 1.5 | 2.5 |
| Harvest Festival | 1 | 0* | 2.5 | -2.5 | 1.5 | 1.25 |
| Knives in the Dark | 1 | 2.5* | 2.5 | 0 | 1.88 | 1.25 |
| Market Day | 1 | 4.5 | 2.5 | +2 | 5.63 | 1.25 |
| Rumour of Treasure | 1 | 5 | 2.5 | +2.5 | 6.38 | 1.25 |
| Spring Tide | 1 | 3 | 2.5 | +0.5 | 3.75 | 1.25 |
| Stampede | 1 | 0* | 2.5 | -2.5 | 0 | 1.25 |
| The Long Winter | 2 | 2.25 | 5 | -2.75 | 2.44 | 2.5 |
| War Drums | 1 | 0* | 2.5 | -2.5 | 0 | 1.25 |

### Items

| Item | Kind | Price | Value | Budget | Diff |
|---|---|---|---|---|---|
| Banner of the Crownlands | Held | 3 | 2 | 4.5 | -2.5 |
| Cinderfeather Amulet | Held | 3 | 2.4 | 4.5 | -2.1 |
| Draught of Vigour | Consumed | 1 | 1.5 | 1.5 | 0 |
| Flask of Wildfire | Consumed | 2 | 3.75 | 3 | +0.75 |
| Healer's Salve | Consumed | 1 | 2.5 | 1.5 | +1 |
| Hoarfrost Wand | Held | 4 | 1.6* | 6 | -4.4 |
| Runed Blade | Held | 3 | 2.8 | 4.5 | -1.7 |
| Scroll of Recall | Consumed | 3 | 2.5 | 4.5 | -2 |
| Tidebrew Tonic | Consumed | 1 | 2.5 | 1.5 | +1 |
| Tower Shield | Held | 2 | 2.4 | 3 | -0.6 |
| Venomglass Dagger | Held | 2 | 2 | 3 | -1 |
| Warhorn of the Vanguard | Consumed | 2 | 1.5 | 3 | -1.5 |
| Whetstone | Consumed | 1 | 1 | 1.5 | -0.5 |
| Wraithbone Charm | Held | 2 | 2 | 3 | -1 |

### Campaign Orders

| Campaign | Length | Order cost | Value | Budget | Diff |
|---|---|---|---|---|---|
| Lady Corwen's Commission | Long | 2 | 4 | 7 | -3 |
| The Barrow Vigil | Side-Quest | 1 | 2 | 4 | -2 |
| The Bounty Board | Side-Quest | 1 | 1.5 | 4 | -2.5 |
| The Drowned Fleet | Mid-length | 2 | 0* | 6.5 | -6.5 |
| The Ember Crown | Long | 2 | 2.5 | 7 | -4.5 |
| The Grove Accord | Mid-length | 2 | 2.25 | 6.5 | -4.25 |
| The Realms United | Long | 2 | 0* | 7 | -7 |
| The Siege of Greywater | Mid-length | 2 | 0* | 6.5 | -6.5 |
| The Smuggler's Run | Side-Quest | 1 | 1.5 | 4 | -2.5 |

### Campaign Creatures (rewards, summoned for free: no budget)

| Creature | Campaign | Stats | Abilities (VP) | Value |
|---|---|---|---|---|
| Aldric the Unbroken | lady-corwens-commission | 6/6 | armour 1.5, shield 1 | 14.5 |
| Rook, the Bounty Hunter | the-bounty-board | 4/3 | ambush 1.5 | 8.5 |
| Wren, the Smuggler | the-smugglers-run | 4/3 | On attack 1.88 | 8.88 |
| Brannoc, the Siegebreaker | the-siege-of-greywater | 5/4 | On attack 0 | 9* |
| Oakheart, the Grove Guardian | the-grove-accord | 4/8 | shield 1, On dawn 2.25 | 15.25 |
| Ysolde, the Ember Queen | the-ember-crown | 6/4 | armour 1.5, ward 1, On attack 2.5 | 15 |
| Halden, the Barrow Warden | the-barrow-vigil | 3/4 | ward 1, On summon 2.25 | 10.25 |
| Saelin, Captain of the Drowned Fleet | the-drowned-fleet | 4/4 | overrun 1, siege 1 | 10 |
| Aelinor, Voice of the Realms | the-realms-united | 5/5 | inspire 3, ward 1, On summon 0 | 14* |

### Locations (docs/58 gives Locations no budget)

| Location | Width | Rounds | Passive value |
|---|---|---|---|
| Emberfall Ruins | 3 | 3 | 1 |
| Gallows Hill | 2 | 3 | 1 |
| Ironroot Pass | 2 | 3 | 2 |
| Mistveil Marshes | 4 | 2 | 0* |
| Stormbreak Crags | 4 | 2 | 0 |
| The Ashfall | 2 | – | -1 |
| The Drowned Reach | 2 | – | 0* |
| The Glass Dunes | 3 | 2 | 1 |
| The Hollow Hills | 2 | 3 | 0* |
| The Rimefields | 2 | 3 | 1 |
| The Sunlit Shrine | 3 | 3 | 0* |
| The Thundering Plains | 4 | 2 | 0.5 |
| The Weeping Mere | 2 | – | 0* |

## The spread across the pool

### Creature costs by Round, against the new range (0 to the Round's Base Energy + 1)

Today's costs (count of forms at each Level):

| Round | New range | cost 0 | cost 1 | cost 2 | cost 3 | cost 4 | cost 5 | cost 6 |
|---|---|---|---|---|---|---|---|---|
| 1 | 0–2 |  | 39 | 17 |  |  |  |  |
| 2 | 0–3 |  | 16 | 40 |  |  |  |  |
| 3 | 0–4 |  |  | 39 | 17 |  |  |  |
| 4 | 0–5 |  |  | 16 | 40 |  |  |  |
| 5 | 0–6 |  |  |  | 39 | 17 |  |  |
| 6 | 0–7 |  |  |  | 16 | 40 | 3 |  |

The cost that fits each form's value:

| Round | New range | cost 0 | cost 1 | cost 2 | cost 3 | cost 4 | cost 5 | cost 6 |
|---|---|---|---|---|---|---|---|---|
| 1 | 0–2 | 8 | 31 | 17 |  |  |  |  |
| 2 | 0–3 | 2 | 23 | 25 | 6 |  |  |  |
| 3 | 0–4 |  | 8 | 23 | 22 | 3 |  |  |
| 4 | 0–5 |  | 2 | 18 | 25 | 11 |  |  |
| 5 | 0–6 |  |  | 4 | 18 | 28 | 6 |  |
| 6 | 0–7 |  |  | 2 | 12 | 29 | 13 | 3 |

### Attack against Health

| Lean | Forms | Swift | Steady | Slow |
|---|---|---|---|---|
| Health 3+ over Attack | 52 | 0 | 3 | 49 |
| Health 1–2 over | 132 | 6 | 78 | 48 |
| Even | 80 | 32 | 48 | 0 |
| Attack 1–2 over | 75 | 71 | 4 | 0 |
| Attack 3+ over Health | 0 | 0 | 0 | 0 |

Across all 339 creature lines: 997 Attack and 1256 Health (0.79 Attack per Health).

### Abilities per form

| Abilities | Forms |
|---|---|
| 0 | 9 |
| 1 | 108 |
| 2 | 152 |
| 3 | 55 |
| 4 | 15 |

### How often each keyword and trigger appears (creature lines)

| Keyword or trigger | Lines |
|---|---|
| On summon | 93 |
| ward | 85 |
| shield | 54 |
| tinker | 30 |
| On triumph | 24 |
| drain | 22 |
| ambush | 20 |
| siege | 20 |
| veiled | 18 |
| On rally | 16 |
| chill | 16 |
| inspire | 16 |
| riposte | 14 |
| regrow | 14 |
| On dawn | 12 |
| undying | 12 |
| soaring | 12 |
| frenzy | 12 |
| On conquest | 12 |
| shroud | 11 |
| armour | 10 |
| patient | 10 |
| On wounded | 10 |
| cleave | 10 |
| overrun | 10 |
| On defeat | 8 |
| On attack | 8 |
| venom | 6 |
| On dusk | 6 |
| On retain | 2 |

## Unpriced: docs/58 gives these no value yet

Each counts as 0 VP in the lines above. Give it a value in `docs/balance/values.json` and run the audit again.

| What | Cards that use it |
|---|---|
| Location budget | 13: Emberfall Ruins, Gallows Hill, Ironroot Pass, Mistveil Marshes, Stormbreak Crags, The Ashfall, The Drowned Reach, The Glass Dunes, The Hollow Hills, The Rimefields, The Sunlit Shrine, The Thundering Plains, The Weeping Mere |
| effect: spend | 7: Fathomless Dread, Hunter's Snare, Knives in the Dark, Night Raid, Rime Colossus, The Deepmaw, Vessa |
| scope: side (eachOwn) | 7: Harvest Festival, Mending Prayer, Stampede, The Realms United, The Siege of Greywater, Volley, War Drums |
| effect: tempKeyword | 7: Blood Pact, Sanctuary, Shield Wall, Siege Ladders, Smoke and Mirrors, Stampede, The Drowned Fleet |
| scope: side (eachOwnOther) | 4: Aelinor, Voice of the Realms, Grusha, Hilde, Oriel |
| effect: attackBonus | 2: Brannoc, the Siegebreaker, Vessa |
| effect: fullHeal | 2: Sanctuary, Tamsin |
| effect: dawnHeal | 2: Mistveil Marshes, The Sunlit Shrine |
| Prime extra: chooseBoth | 1: Maren |
| Prime extra: drainWarlord | 1: Hester |
| Prime extra: inspireHealth | 1: Brakka |
| Prime extra: forGood | 1: Gloamtide Maw |
| Prime extra: besideToo | 1: Quill |
| scope: beside (eachBeside) | 1: Aveline |
| effect: reduce | 1: Parry |
| effect: returnHand (the creature's Level isn't fixed) | 1: Glass Veil |
| effect: cancel | 1: Glass Veil |
| effect: duskDamage | 1: The Drowned Reach |
| Action mode: an Exerted alternative | 1: Blood Pact |
| effect: noHeal | 1: The Weeping Mere |
| effect: veil | 1: Smoke and Mirrors |
| effect: attackKind | 1: Hoarfrost Wand |
| effect: defeatDraw | 1: The Hollow Hills |
| scope: beside damage (besideChosen) | 1: Volley |
| scope: side damage (eachEnemy) | 1: Volley |
| effect: noDamage | 1: Sanctuary |
| effect: tempGuard | 1: Sanctuary |

