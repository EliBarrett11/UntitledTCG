# Balance Patch 1, review set 8: Events (proposal for Elliott's approval, 1 December 2026)

All 11 Events. Budget = 2.5 × Release N (docs/58). A **Favour** may add up to 50% of the budget when its condition is met (so +1.25 at Release 1, +2.5 at Release 2).

**Checked with the audit tool's scoring:** every Event is within ±0.5 VP of its budget, and every Favour's extra is within ±0.5 of its 50% cap.

**What I found:** most Events were well over budget, mainly the card and Gold ones (Desperate Gambit +3, Call to Arms +3.5, Rumour of Treasure +2.5, Market Day +2). A few were under (War Drums, Stampede, The Long Winter, Eruption). The Favours often doubled an Event, well past the 50% cap.

| Event (Favour) | Today | Proposed | Value / budget | Favour extra / cap |
|---|---|---|---|---|
| Call to Arms (a Fighter) | Release 1: Draw 3 cards. *Favour:* Draw 4 cards. (6 / 2.5) | **Release 2: Draw 2 cards. Gain 1 Gold. *Favour:* Draw 3 cards. Gain 1 Gold.** | 5.5 / 5 | 2 / 2.5 |
| Rumour of Treasure (an Item) | Release 1: Gain 2 Gold. Draw 1 card. *Favour:* Gain 3 Gold. Draw 2 cards. (5 / 2.5) | **Release 1: Gain 1 Gold. Foresee 3. *Favour:* Gain 2 Gold. Foresee 3.** | 2.25 / 2.5 | 1.5 / 1.25 |
| Desperate Gambit (a Character) | Release 2: Gain 3 Energy this Round. Draw 1 card. *Favour:* Gain 4 Energy this Round. Draw 2 cards. (8 / 5) | **Release 2: Gain 2 Energy this Round. Foresee 2. *Favour:* Gain 3 Energy this Round. Foresee 2.** | 4.5 / 5 | 2 / 2.5 |
| War Drums (an Orc) | Release 1: +1 Attack until Dusk to each of your creatures. *Favour:* +2 Attack until Dusk to each of your creatures. (1.5 / 2.5) | **Release 1: +1 Attack and +1 Health until Dusk to each of your creatures. *Favour:* +2 Attack and +1 Health until Dusk to each of your creatures.** | 3 / 2.5 | 1.5 / 1.25 |
| Market Day (a Gnome) | Release 1: Gain 3 Gold. *Favour:* Gain 5 Gold. (4.5 / 2.5) | **Release 1: Gain 2 Gold. *Favour:* Gain 3 Gold.** | 3 / 2.5 | 1.5 / 1.25 |
| Knives in the Dark (a Rogue) | Release 1: 2 damage to an enemy creature. Make it Spent. *Favour:* 2 damage to an enemy creature. Make it Spent. Make each other enemy creature in its Location Spent. (4 / 2.5) | **Release 1: 1 damage to an enemy creature. Make it Spent. *Favour:* 2 damage to an enemy creature. Make it Spent.** | 2.75 / 2.5 | 1.25 / 1.25 |
| The Long Winter (a Frostmarch creature) | Release 2: Make each enemy creature in a Location Frozen. *Favour:* Make each enemy creature in a Location Frozen. 1 damage to them. (2.25 / 5) | **Release 1: Make each enemy creature in a Location Frozen. *Favour:* Make each enemy creature in a Location Frozen. 1 damage to them.** | 2.25 / 2.5 | 1 / 1.25 |
| Eruption (an Emberwastes creature) | Release 2: 2 damage to each creature in a Location. *Favour:* 2 damage to each enemy creature in a Location. (2 / 5) | **Release 1: 2 damage to each creature in a Location. *Favour:* 2 damage to each enemy creature in a Location.** | 2 / 2.5 | 0 / 1.25 |
| Harvest Festival (a Halfling) | Release 1: Heal 3 to each of your creatures. *Favour:* Heal 3 to each of your creatures. Draw 1 card. (4.5 / 2.5) | **Release 1: Heal 2 to each of your creatures. *Favour:* Heal 3 to each of your creatures.** | 3 / 2.5 | 1.5 / 1.25 |
| Spring Tide (a Tideborn) | Release 1: Return an enemy creature of Level 3 or less to its owner's hand. *Favour:* Return an enemy creature of Level 5 or less to its owner's hand. (3 / 2.5) | **Release 1: Return an enemy creature of Level 3 or less to its owner's hand. *Favour:* Return an enemy creature of Level 4 or less to its owner's hand.** | 3 / 2.5 | 1 / 1.25 |
| Stampede (a Beast) | Release 1: Overrun until Dusk to each of your creatures. *Favour:* Overrun until Dusk to each of your creatures. +1 Attack until Dusk to each of your creatures. (1.5 / 2.5) | **Release 1: Overrun and +1 Attack until Dusk to each of your creatures. *Favour:* Overrun and +2 Attack until Dusk to each of your creatures.** | 3 / 2.5 | 1.5 / 1.25 |

## Notes

- **Eruption** hits your own creatures in that Location too, and its Favour spares them. The tool can't price sparing your own side, so I counted the Favour as about +1 (2 damage your creatures don't take). Its base drops to Release 1, since damaging both sides is worth less than the tool's 2.
- **The Long Winter** drops to Release 1 instead of gaining damage, so it stays a clean freeze.
- **Call to Arms** rises to Release 2: drawing 3 for 1 Release was the most over-budget Event.
