# Quest difficulty: proposal for Elliott's approval (1 December 2026)

After Balance Patch 1, each Campaign Creature's reward is sized by its Campaign's length: 12 VP for a Side-Quest, 16 for Mid-length and 20 for Long (docs/65). How often each Quest is completed doesn't follow that order. In the stage BP1b statistics (1,000 AI matches, `docs/balance/bp1-stats-compare.md`), Side-Quests are near-certain while some Long ones almost never complete, and the easiest Quests give the biggest win edges.

## 1. The proposal: a completion target for each length

| Length | Reward | Target completion (when in a deck) |
|---|---|---|
| Side-Quest | 12 VP | **60–70%** |
| Mid-length | 16 VP | **40–50%** |
| Long | 20 VP | **25–35%** |

A bigger reward should be harder to get, and every Quest should be a real goal: not certain, not hopeless.

## 2. Today, and the starting numbers

Only each Quest's **number** changes ("Defeat 3" → "Defeat 5"). The kind of task stays the same, so each Campaign keeps its theme.

| Campaign | Length | Quest today | Completed after BP1 | Proposed start |
|---|---|---|---|---|
| The Smuggler's Run | Side | Buy 2 Items from the Market | 99.8% | **Buy 4 Items** |
| The Bounty Board | Side | Defeat 3 enemy creatures | 96.3% | **Defeat 5** |
| The Barrow Vigil | Side | Summon 3 creatures at their Prime | 84.0% | **Summon 4** |
| The Siege of Greywater | Mid | Deal 6 damage to the enemy Warlord | 82.4% | **Deal 9 damage** |
| The Grove Accord | Mid | Dominate at Dusk 3 times | 61.2% | **Dominate 4 times** |
| The Drowned Fleet | Mid | Place 3 Locations | 14.3% | **Place 2 Locations** |
| The Realms United | Long | Summon creatures from 5 different Realms | 96.8% | **7 Realms** |
| The Ember Crown | Long | Defeat 8 enemy creatures | 45.4% | **Defeat 10** |
| Lady Corwen's Commission | Long | Dominate at Dusk 8 times | 9.7% | **Dominate 6 times** |

## 3. How the numbers get settled

The starting numbers above are my estimates. The coding session then calibrates them:
1. Run the 1,000-match statistics.
2. Move each Quest's number by 1 at a time until it lands in its length's band, re-running as needed.
3. Report the final numbers and rates.

If a Quest can't reach its band (for example, one step overshoots it both ways), the coding session picks the nearer number and flags it. Nothing else about the Campaign changes: its Order, its Creature and its reward stay as approved in docs/65.

## 4. A caution

The rates come from the AI playing random decks. A deck built for one Quest will complete it more often, so these bands are for an average deck, not a dedicated one. The Grove Accord, for example, will be easier in a Location-control deck.
