# Balance Patch 1: the value model (approved by Elliott, 1 December 2026)

One scale for every cost and every effect, so every card can be measured against a budget. The numbers below are **starting values**. AI match data and testers' notes will tune them (section 8), and Elliott approves every change.

The unit is the **value point (VP)**. **1 stat point (1 Attack or 1 Health) = 1 VP.**

## 1. Exchange rates

| Thing | VP | Why |
|---|---|---|
| 1 Energy | 2 | Today a creature gains about 2 stat points for each extra Energy of cost. |
| 1 card (drawn, or Released) | 2 | A card is about one Energy's worth of options. |
| 1 Gold | 1.5 | About three quarters of an Energy: you earn it slowly, but it only buys Items. |
| 1 Renown | 1.5 | Renown wins the match, but it comes from many sources. |
| 1 Exert | 1.5 | Like an Energy, but it costs you later Rounds. |

## 2. Creatures: cost from 0 to the Round's Energy + 1 (Elliott, 1 December 2026)

**A creature's cost is tied to the Round its form is played in, never above what that Round can pay.** A form's Round is its Level for Light series, its Level − 1 for Mid and its Level − 2 for Heavy. Each form's cost is chosen freely from:

- **0**, the weakest: a free creature, which leaves the whole turn for other cards;
- up to **the Round's Base Energy**: the strongest creature playable on the first turn of that Round (no dead draws);
- up to **the Round's Base Energy + 1**, the strongest of all. A player reaches it with a strategic Pass (+1 Base Energy for the Round) or with Exert.

Base Energy is capped at 10, so the highest cost is 11.

> **Budget = 2 + 2 × cost**, plus **2 VP at the Prime Level**.

| Cost | Budget | For example |
|---|---|---|
| 0 | 2 VP | a 1/1, or a 0/1 with Patient |
| 1 | 4 VP | a 2/1 with Veiled |
| 3 | 8 VP | a 3/2 with Veiled and a Triumph |
| 5 | 12 VP | a 5/4 with Shield and Inspire 1 |
| 6 (Round 5 + 1) | 14 VP | a 6/5 with two strong abilities |

The budget is spent on stats (1 VP each) and on abilities (section 3). **Lower cost means weaker but more flexible**: more creatures, Actions and Campaign Orders in the same Round. **Higher cost means stronger**: one creature is the turn.

**Rules for variety:**
- Health is at least 1. Attack may be 0 (a wall).
- Speed still sets the lean: Swift towards Attack, Slow towards Health.
- A form may deliberately go up to **1 VP over or under budget**. The design note records why.
- Each form shows its own cost, so a series can change price as it grows: a cheap young form and an expensive elder, or the other way round.
- **Monsters get +3 VP of budget** (Elliott, 1 December 2026), in place of the fixed +1 Attack / +2 Health. It's the same value as the old bonus, but spent freely: on stats, abilities or a lower cost. It pays for taking 2 lanes. Monster cards then store their final stats, and the build no longer adds a bonus.

*Examples (from the design chat, 1 December 2026):* **Snikkit** (Light) stays cheap: cost 1, 1, 2, 2, 3, 3 across Levels 1–6, so he's always one of several plays in a turn. **Brakka** (Heavy) costs the Round's full Energy: cost 1 to 6 across Rounds 1–6, ending as a 5/5 with Shield and Inspire 2. When you play her, she's your turn.

## 3. Ability values

**Keywords** (VP; "X" means per point of X):

| Keyword | VP | Keyword | VP |
|---|---|---|---|
| Shield | 1 | Ward | 1 |
| Ambush | 1.5 | Armour X | 1.5 per X |
| Riposte X | 1 per X | Patient | 0.5 |
| Venom | 1.5 | Undying | 2 |
| Soaring | 1 | Tinker | 1 |
| Chill | 1 | Frenzy | 1 |
| Veiled | 1 | Drain | 1.5 |
| Regrow X | 1 per X | Inspire X | 1.5 per X |
| Cleave | 1.5 | Siege X | 0.5 per X |
| Overrun | 1 | Shroud | 1 |

**Shield, Ward and "Prime:" lines are no longer free** (Elliott, 1 December 2026): they're valued and balanced like every other ability.

**Effects** (VP):

| Effect | VP |
|---|---|
| Damage to one creature you choose | 1.25 per point |
| Damage to each enemy creature in a Location | 1 per point (about 1.5 targets on average) |
| Heal | 0.5 per point |
| +Attack or +Health for good | 1 per point |
| +Attack or +Health until Dusk | 0.5 per point |
| Draw a card | 2 |
| Gain Gold, Energy or Renown | by section 1 |
| Frozen | 1.5 |
| Make Active | 1.5 |
| Foresee N | 0.25 per card |
| Return a card from the Released Pile | 2.5 |
| Return a creature to its owner's hand | 1 per Level of the creature |
| Remove Shield and Ward until Dusk | 1 |

**Triggers** multiply the value of their effect:

| Trigger | × | Why |
|---|---|---|
| On Summon | 1 | happens once, when you choose |
| On Attack | 1.25 | can happen more than once |
| On Dawn, On Dusk | 1.5 | happens every Round it survives |
| Triumph, On Wounded, Conquest, Rally | 0.75 | conditional, but can repeat |
| On Defeat | 0.75 | happens once, late |
| On Retain | 0.5 | costs you a hand slot |
| Choose one | the best option + 0.5 | |

**Conditions** multiply again:

| Condition | × |
|---|---|
| "Prime:" | 0.5 (only at one Level) |
| "Exerted:" | 0.6 (costs Exert) |
| Favour | 0.75 (needs a matching card) |

**Example: Snikkit the Cutthroat (Level 3, Prime).** The budget is 5 + 2 (Prime) = 7 VP. What the card spends:
- stats 3/2: 5 VP;
- Veiled: 1 VP;
- Triumph: gain 1 Gold: 1.5 × 0.75 ≈ 1.1 VP;
- "Prime: Triumph: Draw 1": 2 × 0.75 × 0.5 = 0.75 VP.

That totals about **7.85 VP, a little over budget**. The model shows where to trim.

## 4. Actions
Each mode's effect is measured against its Energy:
- **Adapt and Strat: budget = 2 × cost.**
- **React: budget = 2 × cost − 0.5.** Acting in the opponent's turn is worth something in itself.

The three modes of one Action should each land within about ±0.5 VP of their budget, so the choice between them depends on the situation.

*Example, Firebolt:*

| Mode | Effect | Value | Budget | Result |
|---|---|---|---|---|
| React (1) | 1 damage | 1.25 | 1.5 | under |
| Adapt (2) | 3 damage | 3.75 | 4 | about right |
| Strat (3) | 5 damage | 6.25 | 6 | about right |

**Mode costs may vary** (Elliott, 1 December 2026), from 0 to 5. The order stays React cheapest, then Adapt, then Strat (two modes may share a cost).

## 5. Events
**Budget = 2.5 × N** for Release N (each Released card is 2 VP, plus 0.5 because Events cost no Energy). A Release 0 Event has a budget of 1.5.
- A **Favour** may add up to 50% more when its condition is met. That extra is counted at × 0.75.

## 6. Items
**Budget = 1.5 × price**, with one adjustment for Held Items:
- **Held:** its bonuses count as "for good" on the holder, × 0.8 (it drops to the Market when its holder is defeated).
- **Consumed:** its effect counts once.

Check prices against the Gold players actually earn: +1 at each Dawn, +1 for each enemy card defeated. A 4-Gold Epic should feel like saving up. Rarity stays separate from price: it only sets how long an Item is on sale.

## 7. Campaign Orders
**Budget = 2 × cost + 2.** A drawn Campaign card can only be played as its Order, so the Order must also make up for the card it replaced. Longer Campaigns get +0.5 a step (mid-length +0.5, long +1), because the card stays in the deck longer.

*Example, Lady Corwen's Commission:* the Order costs 2 Energy and draws 2 cards, so it's worth 4 VP against a budget of 6. **Under budget.**

## 8. Checking the numbers
1. **Audit tool (coding session).** It scores every form and mode in `docs/cards.json` against this model and lists the cards furthest from their budget, both over and under. It also charts the spread of costs, stats and abilities across the library.
2. **Card statistics from AI matches.** For each card: how often it's played, the win rate when played, Renown per play, and how often it's stuck in hand. For each ability: the same figures across all the cards that carry it. An ability that keeps winning more than its value says gets a higher value, and the other way round.
3. **Testers' notes**, which decide how a card *feels*.
4. **A card-by-card review with Elliott**, by card type. Number changes and effect changes are listed separately.
5. **Re-run the AI matches** after the changes.

## 9. Decisions (Elliott, 1 December 2026)
1. The exchange rates and ability values are accepted as starting values.
2. Creature costs run from 0 to the Round's Base Energy + 1, and Monsters get +3 VP of budget instead of a stat bonus.
3. Shield, Ward and "Prime:" lines are valued like every other ability.
4. Action mode costs may vary from 0 to 5.
5. The Prime bonus stays at 2 VP.

**Campaign Creatures' budget** (Elliott, 1 December 2026, docs/65): a creature at its Prime costing its Level's full Base Energy, with Round = Level: Side-Quest (Level 4) 12 VP, Mid-length (Level 6) 16 VP, Long (Level 8) 20 VP; Monsters +3. Tolerance ±0.5.

**Pricing points** (Elliott, 1 December 2026, docs/66): a minus counts at its size; damage to each enemy creature beside one 2.5 a point; damage to each enemy creature on a side 2 a point; an Exerted alternative counts its extra × 0.6; returning your own creature to hand is priced 0.

**Locations' creature count** (Elliott, 1 December 2026, docs/69): a Location holds half its lanes' worth of your creatures, so value = passive per creature × 0.5 × (width ÷ 2) × Rounds, against a budget of 4.
