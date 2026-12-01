# Balance Patch 1, review set 1: Characters (approved by Elliott, 1 December 2026)

**Checked with the audit tool's own scoring** (the proposed abilities written as card data, at the proposed costs): all 60 forms are within ±0.5 VP of budget. Hilde's Prime Thane carries a Prime extra the hand count missed, so she's 3/6, not 4/7. Two scoring gaps for the coding session to fix in the audit tool: "choose one" triggers (stored as `choose`, not `modes`) score 0, and Maren's "Prime: choose both" is still unpriced; both were counted by hand here.

Ten Character series rebuilt to two standards Elliott set on 1 December 2026:
1. **The cost model** (`docs/58`, section 2): each form costs 0 to its Round's Base Energy + 1, and its stats fill its budget (2 + 2 × cost, +2 at Prime).
2. **Effect identity:** every Character's identity is **established in its first form, developed in its second and mastered in its third**. A later form adds to the identity, never replaces it. No form is only stats.

**How the identity rule affects cost and stats.** Abilities now start at Level 1, so young forms spend part of a small budget on them: a first form is often a 1/1 or 2/1 *with* its ability, where it used to be a bare 2/2. Third forms carry the most ability value, so they either cost more or have leaner stats. Every form is within ±0.5 VP of its budget.

Reading the tables: **Level (Round)** is the form's Level and the Round it's played in. **Cost** and **Stats** show today → proposed. **Abilities** in bold italics where they changed.
**Pacing:** the average cost across these 60 forms goes from 2.50 to 2.85, so players still make two or three plays a Round, with a much wider spread from cheap to big.


## Garrick (Human Fighter, Mid, Steady, Shield; Prime 5)
**Identity:** Armour: a shield-wall veteran who gets harder to hurt, then makes his line harder to hurt.

**What changed:** Armour was only on his last form. Now it's there from the start (Armour 1), grows (Armour 2), and is mastered by giving Armour to the creatures beside him.

| Level (Round) | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 2 (R1) | Oathsworn Recruit | 1 → **1** | 2/2 → **1/1** | ***Shield. Armour 1*** |
| 3 (R2) | Oathsworn Recruit | 2 → **2** | 2/3 → **2/2** | ***Shield. Armour 1*** |
| 4 (R3) | Oathsworn Captain | 2 → **3** | 3/3 → **2/2** | ***Shield. Armour 2*** |
| 5 **Prime** (R4) | Oathsworn Captain | 3 → **3** | 4/5 → **3/3** | ***Shield. Armour 2*** |
| 6 (R5) | Oathsworn Lord-Commander | 3 → **5** | 3/4 → **2/3** | ***Shield. Armour 2. On Summon: The creatures beside it get Armour 1 for good.*** |
| 7 (R6) | Oathsworn Lord-Commander | 4 → **6** | 4/4 → **4/3** | ***Shield. Armour 2. On Summon: The creatures beside it get Armour 1 for good.*** |

## Fennick (Halfling Rogue, Light, Swift; Prime 2)
**Identity:** Ambush: strike first, from nowhere.

**What changed:** The Guildmaster keeps Ambush and adds On Retain, instead of replacing it. His Prime form leans to Attack, so the Ambush hits harder.

| Level (Round) | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 1 (R1) | Hollowfoot Cutpurse | 1 → **1** | 1/1 → **1/1** | Ambush |
| 2 **Prime** (R2) | Hollowfoot Cutpurse | 1 → **1** | 3/2 → **3/2** | Ambush |
| 3 (R3) | Hollowfoot Knifemaster | 2 → **1** | 2/2 → **1/1** | Ambush |
| 4 (R4) | Hollowfoot Knifemaster | 2 → **2** | 3/2 → **2/2** | Ambush |
| 5 (R5) | Hollowfoot Guildmaster | 3 → **2** | 3/3 → **2/2** | ***Ambush. On Retain: Gain 1 Gold.*** |
| 6 (R6) | Hollowfoot Guildmaster | 3 → **3** | 4/3 → **4/2** | ***Ambush. On Retain: Gain 1 Gold.*** |

## Corvin (Human Wizard, Heavy, Slow, Ward; Prime 6)
**Identity:** Summon damage that grows: 1, then 2, then 3.

**What changed:** Unchanged: already the model identity (Ward included in the values).

| Level (Round) | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 3 (R1) | Ashen Spire Apprentice | 2 → **2** | 1/3 → **2/2** | Ward. **On Summon:** 1 damage to an enemy creature. |
| 4 (R2) | Ashen Spire Apprentice | 2 → **2** | 2/3 → **2/2** | Ward. **On Summon:** 1 damage to an enemy creature. |
| 5 (R3) | Spire Magus | 3 → **3** | 2/4 → **2/2** | Ward. **On Summon:** 2 damage to an enemy creature. |
| 6 **Prime** (R4) | Spire Magus | 3 → **4** | 4/5 → **3/5** | Ward. **On Summon:** 2 damage to an enemy creature. |
| 7 (R5) | Archmagus of the Ashen Spire | 4 → **5** | 3/5 → **3/4** | Ward. **On Summon:** 3 damage to an enemy creature. |
| 8 (R6) | Archmagus of the Ashen Spire | 4 → **6** | 4/5 → **4/5** | Ward. **On Summon:** 3 damage to an enemy creature. |

## Brenna (Dwarf Cleric, Mid, Steady, Ward; Prime 6)
**Identity:** Healing that grows: one creature, then the Location, then the Location made tougher for good.

**What changed:** The High Priest was the same as the Priest. It now masters the heal by adding +1 Health for good.

| Level (Round) | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 2 (R1) | Deepforge Acolyte | 1 → **1** | 1/2 → **1/1** | Ward. **On Summon:** Heal 2 to one of your creatures. |
| 3 (R2) | Deepforge Acolyte | 2 → **1** | 2/2 → **1/1** | Ward. **On Summon:** Heal 2 to one of your creatures. |
| 4 (R3) | Deepforge Priest | 2 → **2** | 2/3 → **2/1** | Ward. **On Summon:** Heal 3 to each of your creatures in its Location. |
| 5 (R4) | Deepforge Priest | 3 → **3** | 3/3 → **2/3** | Ward. **On Summon:** Heal 3 to each of your creatures in its Location. |
| 6 **Prime** (R5) | Deepforge High Priest | 3 → **4** | 4/5 → **4/3** | ***Ward. On Summon: Heal 3 to each of your creatures in its Location, and they get +1 Health for good.*** |
| 7 (R6) | Deepforge High Priest | 4 → **4** | 4/4 → **2/3** | ***Ward. On Summon: Heal 3 to each of your creatures in its Location, and they get +1 Health for good.*** |

## Ilyra (Elf Ranger, Light, Swift; Prime 6)
**Identity:** Scouting: card draw that grows into choosing what you draw.

**What changed:** All three forms drew 1 card. Now the Pathfinder adds Foresee and the Warden draws 2.

| Level (Round) | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 1 (R1) | Thornwood Scout | 1 → **1** | 1/1 → **1/1** | **On Summon:** Draw 1 card. |
| 2 (R2) | Thornwood Scout | 1 → **1** | 2/1 → **1/1** | **On Summon:** Draw 1 card. |
| 3 (R3) | Thornwood Pathfinder | 2 → **2** | 2/2 → **2/2** | ***On Summon: Foresee 2, then draw 1 card.*** |
| 4 (R4) | Thornwood Pathfinder | 2 → **2** | 3/2 → **2/2** | ***On Summon: Foresee 2, then draw 1 card.*** |
| 5 (R5) | Thornwood Warden | 3 → **3** | 3/3 → **2/1** | ***On Summon: Foresee 3, then draw 2 cards.*** |
| 6 **Prime** (R6) | Thornwood Warden | 3 → **3** | 5/4 → **3/2** | ***On Summon: Foresee 3, then draw 2 cards.*** |

## Gorran (Orc Fighter, Heavy, Slow; Prime 4)
**Identity:** Riposte: hit him and you get hit back, harder each form.

**What changed:** The Warchief was the same as the Champion (Riposte 2). He now masters it with Riposte 3.

| Level (Round) | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 3 (R1) | Ironhide Brawler | 2 → **2** | 1/3 → **2/3** | Riposte 1 |
| 4 **Prime** (R2) | Ironhide Brawler | 2 → **3** | 3/4 → **4/5** | Riposte 1 |
| 5 (R3) | Ironhide Champion | 3 → **4** | 2/4 → **3/5** | Riposte 2 |
| 6 (R4) | Ironhide Champion | 3 → **5** | 3/4 → **4/6** | Riposte 2 |
| 7 (R5) | Ironhide Warchief | 4 → **6** | 3/5 → **4/7** | ***Riposte 3*** |
| 8 (R6) | Ironhide Warchief | 4 → **7** | 4/5 → **5/8** | ***Riposte 3*** |

## Tilda (Gnome Wizard, Light, Swift; Prime 1)
**Identity:** Burn: fast fire at creatures or straight at the Warlord.

**What changed:** Her Adept had no abilities at all, and her Pyromancer lost the Warlord option and Ambush. Now the burn runs through all three forms, the Prime's Ambush becomes hers for good from the Adept on, and the Pyromancer masters it with 2 damage.

| Level (Round) | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 1 **Prime** (R1) | Cinderwick Prodigy | 1 → **1** | 3/2 → **2/1** | ***On Summon: 1 damage to an enemy creature or the enemy Warlord. Prime: Ambush, and the On Summon deals 2 damage instead.*** |
| 2 (R2) | Cinderwick Prodigy | 1 → **1** | 2/2 → **2/1** | ***On Summon: 1 damage to an enemy creature or the enemy Warlord. Prime: Ambush, and the On Summon deals 2 damage instead.*** |
| 3 (R3) | Cinderwick Adept | 2 → **2** | 3/2 → **2/1** | ***Ambush. On Summon: 1 damage to an enemy creature or the enemy Warlord.*** |
| 4 (R4) | Cinderwick Adept | 2 → **2** | 3/3 → **2/1** | ***Ambush. On Summon: 1 damage to an enemy creature or the enemy Warlord.*** |
| 5 (R5) | Cinderwick Pyromancer | 3 → **3** | 3/3 → **2/2** | ***Ambush. On Summon: 2 damage to an enemy creature or the enemy Warlord.*** |
| 6 (R6) | Cinderwick Pyromancer | 3 → **3** | 4/3 → **2/2** | ***Ambush. On Summon: 2 damage to an enemy creature or the enemy Warlord.*** |

## Elowen (Elf Seer, Mid, Slow, Ward; Prime 6)
**Identity:** Patience and foresight: she waits in hand, then shapes your draws.

**What changed:** Her first two forms were only Patient (a 0.5 VP ability: almost blank). Now Foresee starts in the Novice and grows into card draw. Her old Prime (draw 3, gain 1 Energy) was the most over-budget card in the game: it's toned down to draw 2 and gain 1 Energy, on top of a costlier Prime form.

| Level (Round) | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 2 (R1) | Duskmere Novice | 1 → **1** | 1/2 → **1/1** | ***Ward. Patient. On Summon: Foresee 2.*** |
| 3 (R2) | Duskmere Novice | 2 → **2** | 1/3 → **2/2** | ***Ward. Patient. On Summon: Foresee 2.*** |
| 4 (R3) | Duskmere Oracle | 2 → **3** | 2/3 → **2/2** | ***Ward. Patient. On Summon: Foresee 3, then draw 1 card.*** |
| 5 (R4) | Duskmere Oracle | 3 → **3** | 2/4 → **2/2** | ***Ward. Patient. On Summon: Foresee 3, then draw 1 card.*** |
| 6 **Prime** (R5) | Duskmere Sibyl | 3 → **4** | 4/5 → **2/4** | ***Ward. Patient. On Summon: Foresee 3, then draw 1 card. Prime: draw 2 cards instead, and gain 1 Energy this Round.*** |
| 7 (R6) | Duskmere Sibyl | 4 → **5** | 3/5 → **3/5** | ***Ward. Patient. On Summon: Foresee 3, then draw 1 card. Prime: draw 2 cards instead, and gain 1 Energy this Round.*** |

## Maren (Human Bard, Mid, Steady; Prime 4)
**Identity:** A song for every moment: a quick boost or a card, her choice.

**What changed:** Already a clear identity. Her first form used to cost 0 VP in the old audit (Choose one wasn't priced), so her stats are rebuilt on the real value.

| Level (Round) | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 2 (R1) | Lanternhall Busker | 1 → **1** | 1/1 → **1/1** | **On Summon, choose one:** +2 Attack until Dusk to one of your creatures; or draw 1 card. |
| 3 (R2) | Lanternhall Busker | 2 → **1** | 1/2 → **1/1** | **On Summon, choose one:** +2 Attack until Dusk to one of your creatures; or draw 1 card. |
| 4 **Prime** (R3) | Lanternhall Minstrel | 2 → **2** | 3/3 → **2/3** | ***On Summon, choose one: +2 Attack until Dusk to one of your creatures; or draw 1 card. Prime: choose both.*** |
| 5 (R4) | Lanternhall Minstrel | 3 → **2** | 2/3 → **2/2** | ***On Summon, choose one: +2 Attack until Dusk to one of your creatures; or draw 1 card. Prime: choose both.*** |
| 6 (R5) | Lanternhall Loremaster | 3 → **3** | 3/3 → **2/2** | **On Summon, choose one:** +3 Attack until Dusk to one of your creatures; or draw 2 cards. |
| 7 (R6) | Lanternhall Loremaster | 4 → **4** | 3/4 → **3/3** | **On Summon, choose one:** +3 Attack until Dusk to one of your creatures; or draw 2 cards. |

## Hilde (Dwarf Fighter, Heavy, Slow, Shield; Prime 7)
**Identity:** Fighters rally to her: she grows with every Fighter you summon, then makes them tougher too.

**What changed:** All three forms had the same Rally. It now develops (the summoned Fighter gains too) and is mastered (+2 Health to her).

| Level (Round) | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 3 (R1) | Stonewatch Warden | 2 → **2** | 1/3 → **2/2** | Shield. **Rally (Fighter):** +1 Health to it. |
| 4 (R2) | Stonewatch Warden | 2 → **2** | 1/4 → **2/2** | Shield. **Rally (Fighter):** +1 Health to it. |
| 5 (R3) | Stonewatch Bulwark | 3 → **3** | 2/4 → **2/4** | ***Shield. Rally (Fighter): +1 Health to it and to that creature.*** |
| 6 (R4) | Stonewatch Bulwark | 3 → **4** | 2/5 → **3/5** | ***Shield. Rally (Fighter): +1 Health to it and to that creature.*** |
| 7 **Prime** (R5) | Stonewatch Thane | 4 → **5** | 4/6 → **3/6** | ***Shield. Rally (Fighter): +2 Health to it and +1 Health to that creature.*** |
| 8 (R6) | Stonewatch Thane | 4 → **6** | 3/6 → **4/7** | ***Shield. Rally (Fighter): +2 Health to it and +1 Health to that creature.*** |
