# Balance Patch 1, review set 7: Actions (proposal for Elliott's approval, 1 December 2026)

All 17 Actions, mode by mode. Budget = 2 × cost, React − 0.5 (docs/58). Mode costs may run 0–5, React cheapest, then Adapt, then Strat; two modes may share a cost.

**Pacing:** the average mode cost goes from 1.94 to 1.88. Several weak Adapt and Strat modes became cheaper rather than bigger (Second Wind, Siege Ladders, Smoke and Mirrors, Hunter's Snare, Night Raid), and four over-strong Reacts now cost 2 (Glass Veil, Chain Lightning, Volley, Sanctuary).

**Checked with the audit tool's own scoring, plus the hand pricing below:** every mode is within ±0.5 VP of its budget.

## Pricing points needing approval

The audit can't price a few things yet, so I priced them by hand as follows. These go into `values.json` and the tool fixes in the BP1 implementation prompt.

1. **A minus (−2 Attack) counts at its size**, the same as a plus. Today the tool reads it as negative value (Siege Ladders' React scored −1).
2. **Damage to each enemy creature beside one:** 2 creatures × 1.25 = **2.5 a point**.
3. **Damage to each enemy creature** (the whole side): **2 a point**, twice a Location's rate.
4. **An Exerted alternative** ("Exerted: Draw 3 instead"): the extra over the normal mode × 0.6, as for Exerted triggers.
5. **Returning your own creature to hand** (Glass Veil's React) is priced 0: it saves the creature, but you lose its tempo.

Glass Veil's Strat ("return an enemy creature") couldn't be priced at all, so it now says **Level 6 or less**, at 1 VP a Level like its Adapt.

## The Actions

Reading the table: today → proposed. Changed modes are in bold. Value / budget is shown for the proposed mode.

### Firebolt (Wizard)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: 1 damage to an enemy creature. (1.25) | unchanged | 1.25 / 1.5 |
| Adapt | 2: 3 damage to an enemy creature. (3.75) | unchanged | 3.75 / 4 |
| Strat | 3: 5 damage to an enemy creature. (6.25) | unchanged | 6.25 / 6 |

### Parry (Fighter)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: The attack deals 2 less damage. (1.5) | unchanged | 1.5 / 1.5 |
| Adapt | 1: +2 Attack until Dusk to one of your creatures. (1) | **1: +2 Attack and Riposte 2 until Dusk to one of your creatures.** | 2 / 2 |

### Night Raid (Rogue)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| Adapt | 1: Make an enemy creature Spent. (1.5) | unchanged | 1.5 / 2 |
| Strat | 2: Make each enemy creature in a Location Spent. (2.25) | **2: Make each enemy creature in a Location Spent. 2 damage to each of them.** | 4.25 / 4 |

### Mending Prayer (Cleric)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: Heal 4 to one of your creatures. (2) | unchanged | 2 / 1.5 |
| Adapt | 2: Heal 4 to each of your creatures in a Location. (3) | **2: Heal 5 to each of your creatures in a Location.** | 3.75 / 4 |
| Strat | 3: Heal 5 to each of your creatures. (7.5) | **3: Heal 4 to each of your creatures.** | 6 / 6 |

### Shield Wall (Fighter)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: Armour 2 until Dusk to your creature being attacked. (1) | **1: Armour 3 until Dusk to your creature being attacked.** | 1.5 / 1.5 |
| Adapt | 2: +2 Health until Dusk to each of your creatures in a Location. (1.5) | **2: +2 Health to each of your creatures in a Location. Armour 1 until Dusk to them.** | 3.75 / 4 |
| Strat | 3: +1 Attack to each of your creatures in a Location. +2 Health to them. (4.5) | **3: +2 Attack and +2 Health to each of your creatures in a Location.** | 6 / 6 |

### Glass Veil (Seer)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: Return your creature being attacked to your hand. The attack does nothing. (3) | **2: Return your creature being attacked to your hand. The attack does nothing.** | 3 / 3.5 |
| Adapt | 2: Return an enemy creature of Level 4 or less to its owner's hand. (4) | unchanged | 4 / 4 |
| Strat | 3: Return an enemy creature to its owner's hand. (0) | **3: Return an enemy creature of Level 6 or less to its owner's hand.** | 6 / 6 |

### Hunter's Snare (Ranger)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: 2 damage to the attacker. (2.5) | **1: 1 damage to the attacker. −1 Attack until Dusk to it.** | 1.75 / 1.5 |
| Adapt | 2: Make an enemy creature Spent. −2 Attack until Dusk to it. (2.5) | **2: Make an enemy creature Spent. −2 Attack to it for good.** | 3.5 / 4 |
| Strat | 3: Make each enemy creature in a Location Spent. (2.25) | **2: Make each enemy creature in a Location Spent. −2 Attack until Dusk to them.** | 3.75 / 4 |

### Second Wind (Fighter)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: Heal 3 to your creature being attacked. (1.5) | unchanged | 1.5 / 1.5 |
| Adapt | 2: Make one of your Spent creatures Active. (1.5) | **1: Make one of your Spent creatures Active. Heal 2 to it.** | 2.5 / 2 |
| Strat | 3: Make each of your Spent creatures in a Location Active. +1 Attack until Dusk to them. (3) | **2: Make each of your Spent creatures in a Location Active. +2 Attack until Dusk to them.** | 3.75 / 4 |

### Chain Lightning (Wizard)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: 1 damage to the attacker. 1 damage to another enemy creature. (2.5) | **2: 1 damage to the attacker. 2 damage to another enemy creature.** | 3.75 / 3.5 |
| Adapt | 2: 2 damage to an enemy creature. 1 damage to each other enemy creature in its Location. (3.5) | unchanged | 3.5 / 4 |
| Strat | 3: 2 damage to each enemy creature in a Location. (2) | **3: 3 damage to an enemy creature. 2 damage to each other enemy creature in its Location.** | 5.75 / 6 |

### Blood Pact (Warlock)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: Drain until Dusk to your creature being attacked. +2 Health until Dusk to it. (1.5) | unchanged | 1.5 / 1.5 |
| Adapt | 2: Draw 2 cards. **Exerted:** Draw 3 cards instead. (5.2) | **2: Draw 1 card. **Exerted:** Draw 3 cards instead.** | 4.4 / 4 |
| Strat | 3: 3 damage to an enemy creature. Drain until Dusk to each of your creatures in its Location. (4.5) | **3: 4 damage to an enemy creature. Drain until Dusk to each of your creatures in its Location.** | 5.75 / 6 |

### Wild Growth (Druid)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: Heal 3 to your creature being attacked. Regrow 1 for good to it. (2.5) | **1: Regrow 1 for good to your creature being attacked.** | 1 / 1.5 |
| Adapt | 2: Regrow 1 for good to each of your creatures in a Location. (1.5) | **2: Regrow 2 for good to each of your creatures in a Location. Heal 2 to them.** | 4.5 / 4 |
| Strat | 3: +2 Health to each of your creatures in a Location. (3) | **3: +2 Health and Regrow 2 for good to each of your creatures in a Location.** | 6 / 6 |

### Siege Ladders (Fighter)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: −2 Attack until Dusk to the attacker. (1) | **1: −3 Attack until Dusk to the attacker.** | 1.5 / 1.5 |
| Adapt | 2: Siege 2 until Dusk to one of your creatures. Overrun until Dusk to it. (1.5) | **1: Siege 2, Overrun and +1 Attack until Dusk to one of your creatures.** | 2 / 2 |
| Strat | 3: Siege 1 for good to each of your creatures in a Location. (0.75) | **2: Siege 2 and Overrun for good to each of your creatures in a Location. +1 Attack until Dusk to them.** | 3.75 / 4 |

### Smoke and Mirrors (Rogue)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: Shroud until Dusk to your creature being attacked. +2 Health until Dusk to it. (1.5) | unchanged | 1.5 / 1.5 |
| Adapt | 2: Make one of your creatures Veiled. (1) | **1: Make one of your creatures Veiled. Shroud until Dusk to it.** | 1.5 / 2 |
| Strat | 3: Make each of your creatures in a Location Veiled. (1.5) | **2: Make each of your creatures Veiled. Shroud until Dusk to one of them.** | 3.5 / 4 |

### Foresight (Seer)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: +2 Health until Dusk to your creature being attacked. Foresee 2. (1.5) | unchanged | 1.5 / 1.5 |
| Adapt | 2: Foresee 3. Draw 2 cards. (4.75) | **2: Foresee 2. Draw 2 cards.** | 4.5 / 4 |
| Strat | 3: Draw 3 cards. (6) | unchanged | 6 / 6 |

### Frost Lance (Wizard)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: Make the attacker Frozen. (1.5) | unchanged | 1.5 / 1.5 |
| Adapt | 2: 2 damage to an enemy creature. Make it Frozen. (4) | unchanged | 4 / 4 |
| Strat | 3: 3 damage to an enemy creature. Make each other enemy creature in its Location Frozen. (6) | unchanged | 6 / 6 |

### Volley (Ranger)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: 1 damage to the attacker. 1 damage to each enemy creature beside it. (3.75) | **2: 1 damage to the attacker. 1 damage to each enemy creature beside it.** | 3.75 / 3.5 |
| Adapt | 2: 1 damage to each enemy creature in a Location. (1) | **2: 2 damage to each enemy creature in a Location. +1 Attack until Dusk to each of your Rangers.** | 3.5 / 4 |
| Strat | 3: 1 damage to each enemy creature. +1 Attack until Dusk to each of your Rangers. (3.5) | **3: 2 damage to each enemy creature. +1 Attack until Dusk to each of your Rangers.** | 5.5 / 6 |

### Sanctuary (Cleric)

| Mode | Today | Proposed | Value / budget |
|---|---|---|---|
| React | 1: Your creature being attacked takes no damage from this attack. (3) | **2: Your creature being attacked takes no damage from this attack.** | 3 / 3.5 |
| Adapt | 2: Shroud until Dusk to one of your creatures. A Ward until Dusk to it. (1) | **2: Fully heal one of your creatures. Shroud and a Ward until Dusk to it.** | 4 / 4 |
| Strat | 3: Fully heal each of your creatures in a Location. Shroud until Dusk to them. (5.25) | **3: Fully heal each of your creatures in a Location. Shroud and a Ward until Dusk to them.** | 6 / 6 |
