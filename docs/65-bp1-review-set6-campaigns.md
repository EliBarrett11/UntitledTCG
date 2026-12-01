# Balance Patch 1, review set 6: Campaigns (proposal for Elliott's approval, 1 December 2026)

All 9 Campaigns: each one's **Order** and its **Campaign Creature**. The Quests are unchanged.

## A new model point needing approval: the Campaign Creature's budget

docs/58 gave Campaign Orders a budget but not Campaign Creatures (reading 108: they're free rewards, so the audit only listed their value). Their values today range from 8.5 (Rook) to 20 (Aelinor), with no link to how hard their Quest is.

**Proposal:** a Campaign Creature is worth **a creature at its Prime that costs its Level's full Base Energy**. Its Round is its Level, so:

| Campaign length | Creature Level | Budget | Monster budget (+3) |
|---|---|---|---|
| Side-Quest | 4 | 2 + 2 × 4 + 2 = **12** | 15 |
| Mid-length | 6 | **16** | 19 |
| Long | 8 | **20** | 23 |

Why that size: you earn it with a whole Quest, it costs no Energy and no hand slot, and it waits in hand for the right moment (rule 6). So it should feel like the best creature you could play that Round, but not more (Base Energy + 1 is the top of the range, and stays for cards you pay for). The same ±0.5 tolerance applies.

## The Orders

Every Order was under its budget (2 × cost + 2, +0.5 Mid-length, +1 Long), by 2 to 5.5 VP. Each Order is now raised to its budget, with its theme kept. Five drop to cost 1, which makes them easier to fit into a turn.

| Campaign | Length | Order today (cost: text, value/budget) | Proposed (cost: text, value/budget) |
|---|---|---|---|
| Lady Corwen's Commission | Long | 2: Draw 2 cards. (4/7) | **2: Draw 2 cards. Gain 2 Renown.** (7/7) |
| The Bounty Board | Side-Quest | 1: Gain 1 Gold. (1.5/4) | **1: 2 damage to an enemy creature. Gain 1 Gold.** (4/4) |
| The Smuggler's Run | Side-Quest | 1: Gain 1 Gold. (1.5/4) | **1: Gain 2 Gold. Foresee 2.** (3.5/4) |
| The Siege of Greywater | Mid-length | 2: +1 Attack until Dusk to each of your creatures. (1.5/6.5) | **1: +1 Attack and Siege 1 until Dusk to each of your creatures. Gain 1 Renown.** (4.5/4.5) |
| The Grove Accord | Mid-length | 2: Heal 3 to each of your creatures in a Location. (2.25/6.5) | **1: Heal 4 to each of your creatures in a Location, and +1 Health to each of them.** (4.5/4.5) |
| The Ember Crown | Long | 2: 2 damage to an enemy creature. (2.5/7) | **2: 4 damage to an enemy creature. Gain 1 Renown.** (6.5/7) |
| The Barrow Vigil | Side-Quest | 1: Draw 1 card. (2/4) | **1: Return a creature card from your Released Pile to your hand. Gain 1 Renown.** (4/4) |
| The Drowned Fleet | Mid-length | 2: Siege 2 until Dusk to one of your creatures. (1/6.5) | **1: Siege 2 and Overrun until Dusk to one of your creatures. Gain 2 Gold.** (4.5/4.5) |
| The Realms United | Long | 2: +1 Health until Dusk to each of your creatures. (1.5/7) | **1: +1 Health to each of your creatures, and +1 Attack until Dusk.** (4.5/5) |

## The Campaign Creatures

Stats are the printed ones. Oakheart today also gets the build's Monster +1/+2 in play (4/8); BP1 removes that, as for set 5. Stats lean by speed as for every creature. Where a creature had only stats, I added an ability that matches its Campaign, so the budget isn't all stats.

| Campaign Creature | Level (budget) | Stats | Abilities | Value today → proposed |
|---|---|---|---|---|
| Aldric the Unbroken (Character, Steady) | 8 (20) | 6/6 → **8/7** | ***Shield. Armour 1. Inspire 1. Riposte 1*** | 14.5 → 20 |
| Rook, the Bounty Hunter (Character, Swift) | 4 (12) | 4/3 → **5/3** | ***Ambush. Triumph: Gain 2 Gold.*** | 8.5 → 11.75 |
| Wren, the Smuggler (Character, Swift) | 4 (12) | 4/3 → **5/4** | ***Veiled. On Attack: Gain 1 Gold.*** | 8.88 → 11.88 |
| Brannoc, the Siegebreaker (Character, Steady) | 6 (16) | 5/4 → **6/6** | ***Armour 1. Siege 2. On Attack: If it attacks the enemy Warlord, it deals +2 damage.*** | 10.25 → 15.75 |
| Oakheart, the Grove Guardian (Monster, Slow) | 6 (19) | 3/6 → **5/9** | ***Shield. Regrow 2. On Dawn: Heal 2 to each of your creatures in its Location.*** | 15.25 → 19.25 |
| Ysolde, the Ember Queen (Character, Swift) | 8 (20) | 6/4 → **9/6** | Ward. Armour 1. **On Attack:** 2 damage to each other enemy creature in its target's Location. | 15 → 20 |
| Halden, the Barrow Warden (Character, Slow) | 4 (12) | 3/4 → **4/5** | Ward. **On Summon:** Heal 3 to each of your creatures in its Location. | 10.25 → 12.25 |
| Saelin, Captain of the Drowned Fleet (Character, Steady) | 6 (16) | 4/4 → **7/6** | ***Overrun. Siege 2. Triumph: Gain 1 Gold.*** | 10 → 16.13 |
| Aelinor, Voice of the Realms (Character, Steady) | 8 (20) | 5/5 → **5/5** | Ward. Inspire 2. **On Summon:** +1 Attack to each of your other creatures. +1 Health to each of your other creatures. | 20 → 20 |

**Checked with the audit tool's own scoring:** every Order and every Campaign Creature is within ±0.5 VP of its budget.

## Worth knowing

- **Quests vary in difficulty within a length.** In the AI matches the Grove Accord (Dominate at Dusk 3 times) has the highest win edge (+16.7 points) and the Barrow Vigil the lowest (+0.2). With every reward now the same size for its length, Quest difficulty is what's left to tune. I suggest we judge it from the card statistics after BP1 is built, rather than guess now.
- **Ysolde (9/6) and Aldric (8/7)** become the biggest creatures in the game, but only after a Long Quest.
