# Stage BP1a: the balance audit and card statistics (prompt)

Stage BP1a. **Run after stage B3.** This stage changes **no card and no rule.** It builds the two measuring tools that Balance Patch 1 will use, and runs them on the whole pool.

Read `docs/58-balance-model.md` first: it's the value model Elliott approved on 1 December 2026.

## 1. The values file
Put every number from docs/58 into **`docs/balance/values.json`**, so the design chat can tune them without touching code:
- the exchange rates;
- the creature budget (2 + 2 × cost, +2 at Prime, +3 for Monsters);
- each keyword's value (per X where it has one);
- each effect's value;
- each trigger's and condition's multiplier;
- the Action, Event, Item and Order budgets.

Any keyword, trigger or effect in `docs/cards.json` that docs/58 doesn't price gets a value of `null`. The audit lists it as "unpriced", so the design chat can give it a value. The audit never guesses one.

## 2. The audit tool: `tools/balance-audit.mjs`
Scores every card in `docs/cards.json` against the values file, and writes **`docs/balance/audit.md`** and **`docs/balance/audit.json`**.

**For every creature form:**
- its Round: Level for Light, Level − 1 for Mid, Level − 2 for Heavy;
- **today's cost and today's stats.** Monster stats are the ones on the card, the build's bonus included;
- its value: stats plus abilities, each ability priced with its trigger and condition multipliers;
- its budget at today's cost;
- the difference, plus or minus;
- **the cost that fits:** the cost, from 0 up to the Round's Base Energy + 1, whose budget is nearest its value.

**For every other card:**
- **Actions:** each mode's value against 2 × cost, or 2 × cost − 0.5 for React, and how far apart its three modes are;
- **Events:** value against 2.5 × N for Release N, with the Favour counted separately;
- **Items:** value against 1.5 × price, Held or Consumed as docs/58 says;
- **Campaign Orders:** value against 2 × cost + 2, plus 0.5 for mid-length and 1 for long.

**The report shows:**
- the 25 cards most over budget and the 25 most under, by type;
- every card's line, in a table sorted by type and name;
- the spread across the pool:
  - creature costs by Round, against the new range of 0 to the Round's Energy + 1;
  - the Attack-to-Health balance;
  - how many abilities each form has;
  - how often each keyword and trigger appears;
- the unpriced list.

**Tests:** a test checks the audit's arithmetic on three hand-worked cards from docs/58: Snikkit the Cutthroat (about 7.85 VP against 7), Firebolt's three modes, and Lady Corwen's Commission's Order.

## 3. Card statistics: `tools/card-stats.mjs`
Plays **1,000 AI-versus-AI matches** with random legal decks from the full pool, alternating seats and seeds, and writes **`docs/balance/card-stats.md`** and **`.json`**.

**For each card:**
- how often it's in a deck, drawn and played;
- **the win rate of the side that played it**, against that side's win rate in the same matches overall;
- Renown earned per play: by its own attacks and effects, and its defeats of enemies;
- how often it's **stuck in hand**: held at Dusk without being playable, or not worth playing;
- for creatures, how long it survives on the field, in turns;
- for Items, how often they're bought from the Market and from hand.

**For each keyword and trigger:** the same figures across all the cards that carry it.

Flag any figure that rests on fewer than 100 plays as low confidence.

**Note at the top of the report:** the AI's own choices skew these figures. They point to where to look; they aren't verdicts.

## 4. Finishing
- **Run both tools** on the current pool and commit their reports. Run the 1,000 matches in the background, with a generous time limit.
- **No changes** to `docs/cards.json`, the engine, the AI or the interface.
- **Tests:** the existing suite plus the audit's arithmetic test.
- **Build log entry.** The report summary should cover:
  - the 10 cards most over budget and the 10 most under;
  - the 10 highest and 10 lowest win rates when played, by type, among those with enough plays;
  - anything unpriced;
  - anything that surprised you.
