# New Cards Batch 4: 24 cards (proposal for Elliott's approval, 8 December 2026)

Twenty-four new cards in one stage, which need 40 pictures (art prompts in `docs/91`). It's built for a cheaper build (Elliott, 8 December):
- **One stage with lean checks** (`docs/82`'s section), instead of two stages with full checks.
- **Mostly existing mechanics.** Only two pieces are new:
  - a trigger, "each time you play an Action";
  - an effect that makes the enemy lose Gold.
- **Four new categories** from the approved list (`docs/23`):
  - **Merchant,** a Class;
  - **Stoneborn,** a Race;
  - **Fey** and **Leviathan,** Monster Kinds.
- **Distinct from the Deepmaw:** the Leviathan here is a sky creature of The Thornwood, not a sea-beast.
- **It fills thin spots:**
  - the Wildkin Race, and the Druid, Wizard and Warlock Classes;
  - Elemental and Construct Monsters;
  - Riposte, Shield, Regrow and Overrun;
  - Dawn and Dusk triggers;
  - Gold.

Costs and stats follow `docs/58`. Every Level is within ±0.5 VP, priced with `values.json` (Venom 1.5, Riposte 1, Overrun 1, Shroud 1, Soaring 1, Shield 1). New prices are in section 3.

## 1. Characters (Light, Levels 1–6)

### Pip, the Copperkettle series: Halfling Merchant (Rare)
- **Card:** The Crownlands; Steady; Martial; no guard; Prime at Level 4.
- **Identity:** a trader whose money works for him: Gold every Dawn, then gear that pays off.

| Level | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 1–2 | Copperkettle Peddler | 1 | 1/1 | **At Dawn:** Gain 1 Gold. |
| 3 | Copperkettle Merchant | 2 | 1/2 | **At Dawn:** Gain 1 Gold, and a creature of yours holding an Item gets +1 Attack for good. |
| 4 **Prime** | Copperkettle Merchant | 3 | 3/4 | Same |
| 5 | Copperkettle Guildmaster | 3 | 1/3 | **At Dawn:** Gain 1 Gold, and **each** creature of yours holding an Item gets +1 Attack for good. |
| 6 | Copperkettle Guildmaster | 4 | 2/3 | Same |

### Orra, the Cinderstone series: Stoneborn Druid (Rare)
- **Card:** The Emberwastes; Slow; Arcane; Shield; Prime at Level 5.
- **Identity:** she shares her stone skin with whoever stands beside her.

| Level | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 1–2 | Cinderstone Tender | 1 | 1/1 | Shield. **At Dusk:** Another creature of yours in its Location gets Shield until the next Dusk. |
| 3 | Cinderstone Druid | 2 | 1/2 | Shield. **At Dusk:** Another creature of yours in its Location gets Shield until the next Dusk and +1 Health for good. |
| 4 | Cinderstone Druid | 3 | 2/3 | Same |
| 5 **Prime** | Cinderstone Shaper | 4 | 3/5 | Shield. **At Dusk:** **Each** other creature of yours in its Location gets Shield until the next Dusk and +1 Health for good. |
| 6 | Cinderstone Shaper | 4 | 2/4 | Same |

### Rusk, the Saltbrush series: Wildkin Rogue (Rare)
- **Card:** The Sunken Coast; Swift; Martial; no guard; Prime at Level 4.
- **Identity:** a fox-folk smuggler who lives off the enemy's purse.

| Level | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 1–2 | Saltbrush Cutpurse | 1 | 1/1 | Veiled. **On Triumph:** Gain 1 Gold. |
| 3 | Saltbrush Smuggler | 2 | 1/2 | Veiled. **On Attack:** The enemy loses 1 Gold. |
| 4 **Prime** | Saltbrush Smuggler | 3 | 4/3 | Same |
| 5 | Saltbrush Shadow | 4 | 2/2 | Veiled. Nimble. **On Attack:** The enemy loses 1 Gold, and you gain 1 Gold. |
| 6 | Saltbrush Shadow | 5 | 3/3 | Same |

### Torva, the Runeforge series: Dwarf Wizard (Epic)
- **Card:** The Frostmarch; Steady; Arcane; Ward; Prime at Level 5.
- **Identity:** every spell you cast feeds her runes.

| Level | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 1–2 | Runeforge Apprentice | 1 | 1/2 | Ward. **Each time you play an Action:** It gets +1 Attack until Dusk. |
| 3 | Runeforge Wizard | 2 | 1/3 | Ward. **Each time you play an Action:** It gets +1 Attack for good. |
| 4 | Runeforge Wizard | 3 | 2/4 | Same |
| 5 **Prime** | Runeforge Runelord | 4 | 4/6 | Ward. **Each time you play an Action:** It gets +1 Attack for good, and you Foresee 1. |
| 6 | Runeforge Runelord | 4 | 3/5 | Same |

## 2. Monsters (Mid, Levels 2–7, Prime at Level 5)

### The Gloamsprite series: Fey Monster (Epic)
- **Card:** The Mistveil; Swift; Arcane; no guard.
- **Identity:** a trickster whose touch makes enemies forget what they are.

| Level | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 2 | Gloamsprite Wisp | 1 | 2/2 | Veiled. **On Attack:** The target loses its abilities until Dusk. |
| 3 | Gloamsprite Wisp | 2 | 3/3 | Same |
| 4 | Gloamsprite | 2 | 2/3 | Veiled. Soaring. **On Attack:** The target loses its abilities until Dusk. |
| 5 **Prime** | Gloamsprite | 3 | 5/4 | Same |
| 6 | Gloamsprite Monarch | 4 | 3/3 | Veiled. Soaring. **On Attack:** The target **and each enemy creature beside it** lose their abilities until Dusk. |
| 7 | Gloamsprite Monarch | 5 | 4/4 | Same |

### The Vastwing series: Leviathan Monster (Rare)
- **Card:** The Thornwood; Slow; Martial; no guard.
- **Identity:** a sky leviathan, a vast whale-like creature that drifts above the forest, out of reach and slowly healing. It is built from keywords only.

| Level | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 2 | Vastwing Calf | 1 | 3/3 | Soaring. |
| 3 | Vastwing Calf | 2 | 4/4 | Same |
| 4 | Vastwing | 2 | 3/4 | Soaring. Regrow 1. |
| 5 **Prime** | Vastwing | 3 | 5/6 | Same |
| 6 | Vastwing Elder | 4 | 4/5 | Soaring. Regrow 2. Overrun. |
| 7 | Vastwing Elder | 5 | 5/6 | Same |

### The Thunderhead series: Elemental Monster (Common)
- **Card:** The Highpeaks; Swift; Arcane; no guard.
- **Identity:** a storm that strikes whatever stands across from it at every Dawn.

| Level | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 2 | Thunderhead Gust | 1 | 2/2 | Soaring. **At Dawn:** 1 damage to the enemy creature across from it. |
| 3 | Thunderhead Gust | 2 | 3/3 | Same |
| 4 | Thunderhead | 2 | 3/2 | Soaring. **At Dawn:** 2 damage to the enemy creature across from it. |
| 5 **Prime** | Thunderhead | 3 | 5/4 | Same |
| 6 | Thunderhead Tempest | 4 | 4/3 | Soaring. **At Dawn:** 3 damage to the enemy creature across from it. |
| 7 | Thunderhead Tempest | 5 | 5/4 | Same |

### The Bastion Golem series: Construct Monster (Common)
- **Card:** The Red Steppe; Slow; Martial; Shield.
- **Identity:** a walking wall that shields whoever stands beside it.

| Level | Form | Cost | Stats | Abilities |
|---|---|---|---|---|
| 2 | Bastion Golemling | 1 | 1/3 | Shield. Creatures of yours beside it have +1 Health. |
| 3 | Bastion Golemling | 2 | 2/4 | Same |
| 4 | Bastion Golem | 2 | 1/3 | Shield. Creatures of yours beside it have Shield and +1 Health. |
| 5 **Prime** | Bastion Golem | 3 | 3/5 | Same |
| 6 | Bastion Colossus | 4 | 2/4 | Shield. Creatures of yours beside it have Shield and +2 Health. |
| 7 | Bastion Colossus | 5 | 3/5 | Same |

## 3. Spells, Items and Locations

| Card | Type, rarity | Text | Value / budget |
|---|---|---|---|
| **Steel Answer** | Action (Fighter), Common | **React (1):** The creature being attacked gets Riposte and +2 Health until Dusk. **Adapt (1):** A creature of yours gets Riposte and +1 Attack for good. **Strat (2):** Each creature of yours in a Location gets Riposte, +1 Attack and +1 Health for good. | 1.5/1.5 · 2/2 · 4.5/4 |
| **Living Stone** | Action (Druid), Common | **React (1):** The creature being attacked gets +3 Health until Dusk. **Adapt (2):** A creature of yours gets Shield, +1 Attack and +2 Health for good. **Strat (3):** Each creature of yours gets Shield and +1 Health for good. | 1.5/1.5 · 4/4 · 6/6 |
| **Runeburst** | Action (Wizard), Rare | **React (1):** The attacker takes 2 damage. **Adapt (2):** A creature of yours gets +2 Attack for good, and its attacks are Arcane. **Strat (2):** 2 damage to each enemy creature. | 2/1.5 · 4/4 · 4/4 |
| **War Chant** | Action (Bard), Common | **React (1):** The creature being attacked gets +2 Attack and +1 Health until Dusk. **Adapt (1):** Each creature of yours gets +1 Attack until Dusk. **Strat (3):** Each creature of yours gets +1 Attack and +1 Health for good. | 1.5/1.5 · 1.5/2 · 6/6 |
| **Hexfire** | Action (Warlock), Rare | **React (1):** The attacker gets −3 Attack until Dusk. **Adapt (2):** An enemy creature loses its abilities until Dusk and gets −2 Attack for good. **Strat (3):** Each enemy creature gets −1 Attack and −1 Health for good. | 1.5/1.5 · 3.5/4 · 6/6 |
| **A Good Bargain** | Event, Common | **Release 1:** Gain 2 Gold. *Favour (a Merchant):* and the next Item you buy this Round costs 1 less. | 3/2.5 (+1) |
| **Forced March** | Event, Common | **Release 1:** Ready up to 2 Spent creatures of yours. *Favour (a Fighter):* and each gets +1 Attack until Dusk. | 3/2.5 (+1) |
| **Marching Song** | Event, Common | **Release 1:** Each creature of yours gets +1 Attack and +1 Health until Dusk. *Favour (a Bard):* and Foresee 2. | 3/2.5 (+0.5) |
| **Landslide** | Event, Rare | **Release 1:** 2 damage to each enemy creature in a Location, and 1 damage to each of your creatures there. *Favour (a Stoneborn):* your creatures there take none. | 2/2.5 (+1) |
| **Scrying Pool** | Event, Rare | **Release 1:** Foresee 3, then draw 1 card. *Favour (a Seer):* Foresee 5 instead. | 2.75/2.5 (+0.5) |
| **Merchant's Ledger** | Item, Held, 1 Gold, Rare | **At Dawn:** You gain 1 Gold. | 1.8/1.5 |
| **Granite Charm** | Item, Held, 1 Gold, Common | Shield. +1 Health. | 1.6/1.5 |
| **Duelist's Rapier** | Item, Held, 2 Gold, Rare | +2 Attack. +1 Health. Riposte. | 3.2/3 |
| **Smoke Pellet** | Item, Consumed, 1 Gold, Common | A creature of yours gets Veiled until Dusk and moves to an empty space beside it. | 1.5/1.5 |
| **The Silver Market** | Location, 4 lanes, 4 Rounds, Rare | Creatures here holding an Item get +1 Attack. | 4/4 |
| **The Stormspire** | Location, 2 lanes, 4 Rounds, Rare | Creatures here have Soaring and +1 Attack. | 4/4 |

## 4. New rules and prices (need Elliott's approval)
**Rules.** Each becomes a rulebook reading:
1. **"Each time you play an Action"** (Torva): playing any mode of an Action counts, a React included. It triggers once per Action, after the Action resolves. A cancelled Action (Dispel) still counts as played.
2. **"The enemy loses Gold":** they lose up to that much; Gold never goes below 0. "And you gain 1" happens even if they had none.
3. **"Holding an Item"** means a creature with a Held Item. Pip's Dawn picks a creature of yours holding one; with none, only the Gold happens.
4. **Auras "beside it"** (the Bastion Golem) follow the Hushwing's "beside" (NC3-2): only your own creatures, and only while the Golem is on the field. The +Health leaves with it. A creature whose Health falls to 0 when the aura leaves is defeated.
5. **"Its attacks are Arcane"** (Runeburst) changes that creature's attack kind for good. An Item that sets the attack kind wins while it's held.
6. **Landslide** damages both sides at once. Defeats resolve together.
7. **Orra's Shield "until the next Dusk"** stays through the coming Round and ends at the following Dusk, as Dispel's does.

**New prices** for `values.json`:
- "Each time you play an Action": a trigger worth 1.
- The enemy loses 1 Gold: 1.5 a Gold, the same as gaining it.
- An aura on your creatures beside it: × 2.
- A creature's attacks become Arcane for good: 2.
- Damage to your own creatures: counts as a minus at its size.

## 5. Effects
The existing kit covers every card:
- **Gold** gained and lost: coins.
- **Shield and Granite:** stone plates (armour-plates) and the shield sigil.
- **The Gloamsprite:** a ghost-veil and petals.
- **The Thunderhead's Dawn strike:** a lightning fork.
- **The Vastwing:** a wind-gust with leaves as it drifts, and a heal-bloom at Dawn.
- **The Bastion Golem's aura:** a shield sigil on its neighbours.
- **Runeburst:** an arcane lance.
- **Hexfire:** shadow wisps.
- **Landslide:** an earth burst and debris.
- **Smoke Pellet:** smoke puffs.
- **The Stormspire:** wind-gust ambience.

## 6. Coverage after this batch
- **New categories:** Merchant 1 (+2 Favours); Stoneborn 1 (+1 Favour); Fey 1; Leviathan 1.
- **Classes:** Druid +2, Wizard +2, Warlock +1, Bard +1, Rogue +1, Fighter +1.
- **Races:** Wildkin 1 → 2; Dwarf and Halfling +1.
- **Kinds:** Elemental 2 → 3; Construct 2 → 3.
- **Realms:** The Crownlands, The Emberwastes, The Sunken Coast, The Frostmarch, The Mistveil, The Thornwood, The Highpeaks and The Red Steppe.
- **Keywords:** Riposte +3, Shield +5, Soaring +3, Regrow +1, Overrun +1, Veiled +3.
- **Triggers:** Dawn +3, Dusk +1, plus the new Action trigger.
