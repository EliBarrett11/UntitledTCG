# Balance Patch 1: the value model (draft for Elliott's approval, 1 December 2026)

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

## 2. Creatures: a varied Energy cost (Elliott, 1 December 2026)

**The level-based cost becomes a reference, not a rule.** Each form's **base cost** stays Level ÷ 2, rounded up. Each series may set a **cost offset** for each of its forms, from −1 to +2 (the cost never below 1). The offset buys or sells budget:

> **Budget = Level + 2 + 2 × (cost − base cost)**, plus **2 VP at the Prime Level** (today's +1/+1).

Some examples at Level 5 (base cost 3, so 7 VP):

| Cost | Budget | What it could look like |
|---|---|---|
| 2 (offset −1) | 5 VP | a cheap 3/2 with no ability: tempo |
| 3 (no offset) | 7 VP | today's cards |
| 4 (offset +1) | 9 VP | a 5/4, or a 3/3 with a strong On Summon |
| 5 (offset +2) | 11 VP | a big creature with two strong abilities |

The budget is spent on stats (1 VP each) and on abilities (section 3).

**Rules for variety:**
- Health is at least 1. Attack may be 0 (a wall).
- Speed still sets the lean: Swift towards Attack, Slow towards Health.
- A series may deliberately go up to **1 VP over or under budget** on a form. The design note records why.
- The cost shows on each form, so a series can change price as it grows: a cheap young form and an expensive elder, or the other way round.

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

Shield and Ward are no longer free. "Prime:" lines are no longer free either (see below).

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

**Proposal:** mode costs may vary as creature costs now do, from 0 to 4. The order stays React cheapest, then Adapt, then Strat.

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

## 9. Decisions for Elliott
1. The exchange rates (section 1) and the ability values (section 3) as starting values.
2. **The creature cost offset: −1 to +2 per form.** Should costs be able to go higher still (for example a cost of 6 for big elders)?
3. Should Shield, Ward and "Prime:" lines carry a value from now on?
4. Should Action mode costs be able to vary (section 4)?
5. Should the Prime bonus stay at 2 VP?
