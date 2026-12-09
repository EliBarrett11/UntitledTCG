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

| Variant | Seat 1 won | Rounds | Spread (sd) | Within ±5 | Location dominance Renown per match | Location − Character mean edge |
|---|---|---|---|---|---|---|
| Live rules | 50.5% | 8.14 | 6.5 | 107 of 188 | 42.4 | +13.4 |
| First forms cost 1 less | 49.9% | 7.50 | 5.8 | 120 of 189 | 39.9 | +8.7 |
| First forms +1 Health | 50.1% | 8.05 | 5.9 | 110 of 189 | 42.3 | +10.8 |
| Passives at half | 48.8% | 8.19 | 6.2 | 108 of 188 | 42.9 | +12.6 |
| Locations cost 1 Energy | 47.3% | 8.55 | 6.0 | 109 of 188 | 38.6 | +13.5 |
| Dominance −1 Renown | 49.9% | 8.39 | 6.0 | 109 of 189 | 35.2 | +13.1 |
| Diagnostic: no dominance Renown | 51.4% | 9.54 | 6.3 | 109 of 192 | 0.0 | +13.1 |

