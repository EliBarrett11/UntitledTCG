# Stage BP1b: build Balance Patch 1 (prompt)

Stage BP1b. **Run after stage BP1a.** This stage applies Balance Patch 1: every card reviewed and approved by Elliott on 1 December 2026, plus the rule changes that came with it.

## 0. What to read first
- **`docs/58-balance-model.md`**, the value model. Its end now records the points Elliott approved during the review: Campaign Creature budgets, pricing points, and the Location creature count.
- **The ten approved review docs, which are the source of truth for every card change:**

  | Doc | Cards |
  |---|---|
  | `docs/60` | Characters set 1: Garrick, Fennick, Corvin, Brenna, Ilyra, Gorran, Tilda, Elowen, Maren, Hilde |
  | `docs/61` | Characters set 2: Vessa, Tamsin, Grusha, Pell, Snikkit, Neris, Hester, Brakka, Tobin, Maelis |
  | `docs/62` | Characters set 3: Caddoc, Durgan, Vix, Posy, Kestra, Ruk, Oriel, Mott, Nessa, Vaelith |
  | `docs/63` | Characters set 4: Quill, Bramwell, Aveline, Gorza, Grizzik, Faelan |
  | `docs/64` | all 23 Monsters (with the Legendaries) |
  | `docs/65` | all 9 Campaigns: Orders and Campaign Creatures |
  | `docs/66` | all 17 Actions |
  | `docs/67` | all 11 Events |
  | `docs/68` | all 14 Items |
  | `docs/69` | the 10 placed Locations |

- **`docs/balance/bp1-numbers.json`**, the per-Level **cost** and **printed stats** of every Character and Monster, taken from docs/60–64. Use these numbers exactly.
- **`docs/23`**, the effect-identity rule (Characters and Monsters). It explains why abilities change across forms.

## 1. Rule changes
Update `docs/01-rulebook.md` for each of these, and build them.

1. **Creature cost is set per Level on the card**, no longer ⌈Level ÷ 2⌉ (section 2, line "Cost").
   - Each Level of each form has its own cost in `docs/cards.json` (`levels[L].cost`), from 0 up to that Round's Base Energy + 1. A card shows the cost of the Level it is at.
   - Legendaries keep their cost on the card (5).
   - Campaign Creatures still cost 0 (rule 6, docs/41).
2. **The Monster stat bonus is removed** (section 7.3 and reading 54). The build no longer adds +1 Attack and +2 Health. A Monster's printed stats are its stats, and Monsters' strength now comes from their larger budget, which is already in the numbers. Oakheart is included.
3. **Foresee resolves at once** (reading 89, change noted there). The choice is made as soon as Foresee resolves, before anything else happens, and an attack answered by a React waits for it. Rewrite reading 89 to say so and remove the old timing.

## 2. Card data
Change **`docs/cards.json`** only. Card text is generated from it by `tools/buildcards.mjs`; never type card text in code.

1. **Creatures:** set every Level's cost, attack and health from `bp1-numbers.json`.
2. **Abilities:** apply every changed ability in docs/60–64, shown in bold italics in their tables. Where a form now keeps what used to be its Prime-only extra, remove that Prime extra. The Prime then gives only its +2 budget.
3. **Other cards:**
   - Campaign Orders and Campaign Creatures: docs/65.
   - Action modes and costs: docs/66.
   - Events, Releases and Favours: docs/67.
   - Item prices and effects: docs/68, with rarity unchanged.
   - Locations: passives, Rounds and widths in docs/69. The Hollow Hills becomes **4 lanes**.
4. **New or extended effects.** Check each one works in the engine and in the AI, and add what's missing:
   - **"For good" grants to other creatures:**
     - Garrick: the creatures beside him get Armour 1;
     - Grusha: your other Orcs get +1 Attack;
     - Brenna: +1 Health on the creatures she heals.
   - **A standing bonus to the creatures beside it:**
     - Brakka: +1 Health (+2 at her Prime);
     - Quill's Prime: her damage also hits the creatures beside the target.
   - **Rally, Triumph, Defeat and Retain abilities:**
     - Hilde: Rally gives +1 Health to the summoned Fighter as well as to her;
     - Oriel: Rally gives +1 Health;
     - Ruk's Prime: Triumph also gives +1 Attack for good;
     - Rook: Triumph gives 2 Gold;
     - Saelin: Triumph gives 1 Gold;
     - Mott: On Defeat draw 1, kept alongside his On Summon;
     - Fennick: On Retain gain 1 Gold.
   - **Hester's Prime:** each time Drain heals her, you gain that much Renown.
   - **Tilda:** her damage can target an enemy creature or the enemy Warlord.
   - **Making creatures Spent or Frozen:**
     - Vessa's On Summon: make an enemy creature Spent;
     - Rime Elemental's On Summon: make an enemy creature Spent;
     - Stonehide Basilisk: make an enemy creature Frozen;
     - Rimebound Frost-King: make the enemy across from it Frozen.
   - **Gloamtide Horror:** −2 Attack to the enemy across from it, for good.
   - **New Action modes:**
     - temporary Riposte and Armour with an amount (Parry, Shield Wall);
     - Veiled for each of your creatures (Smoke and Mirrors);
     - −2 Attack for good (Hunter's Snare);
     - a full heal plus a temporary Ward on a Location (Sanctuary);
     - Glass Veil's "Level 6 or less";
     - Blood Pact's Exerted alternative (draw 1, or draw 3 if Exerted).
   - **Orders:**
     - temporary keywords on each of your creatures (Siege of Greywater);
     - Recall plus Renown (Barrow Vigil).
   - **Items:**
     - Warhorn of the Vanguard: affects each of your creatures, with no target;
     - Flask of Wildfire: splash damage onto the other enemy creatures in the Location.
   - **Location passives with two parts:** for example "+1 Attack and Riposte 1", "Chill and Armour 1", a Dawn heal plus Shroud, and "+2 Attack and −1 Health" (Health never below 1).
5. **Ask rather than guess.** Where a review doc's wording leaves the engine behaviour unclear, record a reading for Elliott's approval in the rulebook's readings list.

## 3. Audit tool fixes (`tools/balance-audit.mjs` and `values.json`)
Make the audit price everything the review priced by hand, so it confirms the patch on its own:
- **Per-Level costs:** read creature costs from the data. Monster stats are printed stats, and the +3 Monster budget stays.
- **"Choose one" triggers:** the best option + 0.5.
- **Prime extras:** price them from `values.json` (`primeExtras`) instead of listing them as unpriced.
- **The approved pricing points** (docs/58, end):
  - a minus counts at its size;
  - damage to each enemy creature beside one is 2.5 a point;
  - damage to each enemy creature on a side is 2 a point;
  - an Exerted alternative counts its extra × 0.6;
  - returning your own creature to hand is 0.
- **The Location formula:** passive per creature × 0.5 × (width ÷ 2) × Rounds, against a budget of 4.
- **The Campaign Creature budget:** 2 + 2 × Level + 2, +3 for Monsters.
- Put every new number in `values.json`, not in code.

**Then run the audit on the patched pool.** Every line should be within ±0.5 VP of its budget. **Don't change a card to make the audit agree.** List any line outside ±0.5 in the report, with the review doc's figure next to the audit's, and the design chat will settle it.

## 4. Card statistics
Re-run `tools/card-stats.mjs` (1,000 AI-versus-AI matches, in the background with a generous time limit) and add a **before → after** comparison with BP1a's report:
- seat win rates;
- the spread of win-rate edges by card type;
- average match length;
- Campaign Quest completion by Campaign.

## 5. Interface
- A creature card shows the cost of its current Level. The deck builder and hand show the Level it would arrive at this Round.
- The Hollow Hills tile must fit 4 lanes. Check its art crop at that width, and tell the design chat if it needs new art.
- Run the layout and real-input checks at 1920×1080, 1366×768 and 1280×720.

## 6. Tests
- **A data test:** every Character and Monster Level in `docs/cards.json` matches `bp1-numbers.json`.
- **A rules test:** no Monster gains a stat bonus at build or summon.
- **A rules test:** Foresee's choice happens before a waiting attack resolves.
- **A test for each new or extended effect in section 2.4.**
- **The audit's arithmetic test,** updated for the new costs.
- The full existing suite still passes.

## 7. Finishing
Follow CLAUDE.md's "Finishing a stage", with a build-log entry. The report should cover:
- what changed;
- the audit result: lines outside ±0.5, if any;
- the card-statistics before → after;
- the readings needing Elliott's approval;
- screenshots: a creature at two Levels with different costs, a Monster's stats, an Action, an Item, and the Hollow Hills;
- any differences from this prompt;
- the play link.
