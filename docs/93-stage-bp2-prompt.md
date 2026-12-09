# Stage BP2: balance health check on the full pool (prompt)

Stage BP2, from Elliott, 9 December 2026. **Run after NC4.**

It's a study, not a patch: **it changes no cards and no rules.** It has three parts:
1. **A statistics run** over the whole pool (192 deck cards).
2. **DS1, a deck-evolution study.** AI decks evolve over many matches, to show which cards competitive decks choose, which they ignore, and which they pair.
3. **An investigation of the Character-versus-Location gap at the level of rules.** It finishes with proposals for Elliott to decide on.

The game's AI plays every match through `legalActions` and `applyAction`, as always. Everything new lives in `tools/` and writes to `docs/balance/`.

## Why
After BP1c (`docs/balance/bp1c-stats-compare.md`):
- **Every Location** showed a positive win edge when played: +4 to +15.
- **Most Characters** showed a negative one, with the middle half at −7 to −1.
- **Campaigns** leaned positive.

When a whole card type points one way, the cause is probably structural, not one card. And 73 cards have been added since that run (Batch 3 and Batch 4) without ever being through the statistics.

## Part A: statistics on the full pool
1. Run `node tools/card-stats.mjs 1000 1` on the current pool. Keep the BP1c settings: random legal decks, each pair twice with the seats swapped.
2. Compare with BP1c using `tools/card-stats-compare.mjs`. Write `docs/balance/bp2-stats-compare.md`.
3. Add these to the compare:
   - **By type:** the spread table as in BP1c, plus the mean edge, and the Energy spent per play.
   - **New cards:** every card from Batch 3 and 4 with its edge, plays and stuck-in-hand rate. Flag any edge beyond ±8 with 100 plays or more.
   - **Seat, length and Quests:** seat win rates, match length, and Quest completion by Campaign against the approved bands (`docs/71`).

## Part B: DS1, the deck-evolution study
Write `tools/deck-evolve.mjs`, an evolutionary search for strong decks.
- **Decks:** legal under rulebook section 4, with rarity copy limits (`docs/balance/rarity.json`) and the Campaign rules. Every deck the tool makes is checked as legal.
- **One run:**
  1. Start with a population of random legal decks (default 32).
  2. Each generation, every deck plays a sample of the others, each pairing twice with the seats swapped and new seeds. Fitness is its win rate.
  3. The top half survive. The bottom half are replaced by mutated copies of survivors: swap 1–3 cards, staying legal. Crossover between two survivors is optional.
  4. The run ends after a set number of generations (default 20), or earlier if the top decks stop changing.
- **Many runs:** independent runs with different seeds, each from fresh random decks. The unit of study is the **final evolved deck**: the top half of each run's last generation.
- **Budget:** first time one match, then choose the population, opponents per generation, generations and number of runs so the whole study fits in about 6 hours.
  - Use worker threads across the CPU cores if that's easy.
  - Aim for at least 12 runs and at least 300 final decks. Say in the report what you chose and why.
- **Deterministic:** the same seeds give the same result.

**Write `docs/balance/deck-evolution.md`, plus a `.json` with the raw counts:**
1. **Inclusion rate per card:** the share of final decks that contain it, and its copies as a share of its rarity limit. Sort them high to low.
2. **Ignored cards:** cards in under 2% of final decks.
3. **Pairs:** card pairs that appear together more than chance would predict (lift, with a minimum count). Show the top 25, and any cluster of three or more cards that keeps appearing together.
4. **Deck shape:** the average evolved deck's counts by type (Characters, Monsters, Actions, Events, Items, Locations), its cost curve and its Campaign choice, against the random starting decks. This feeds Part C directly.
5. **Convergence:** how alike the final decks of different runs are (Jaccard similarity), and the most common "best deck" if one keeps emerging.
   - **Many different strong decks** = a healthy pool.
   - **Convergence on one** = something is dominant; name it.
6. **Cross-check with Part A:**
   - **Wins when played, but rarely chosen:** likely an AI blind spot.
   - **Rarely chosen, and loses when played:** likely a design problem.
   - **Chosen everywhere:** possibly too strong.

   List each group.

## Part C: the Character-versus-Location gap
Find the cause first, then test fixes at the level of rules.

**1. Measure first:**
- **Edge by Round played,** for Characters, Monsters and Locations.
- **Character edge by form and by Level,** to test whether early forms are the weak point.
- **Renown sources by type:** attacks, defeats, Location dominance and Quests.
- **Energy spent per Round by type,** and whether a Location's edge survives a control for spare Energy. Compare matches where its player had Energy left over with matches where they didn't. This separates "Locations win games" from "winning players can afford Locations".

**2. Then test candidate rule changes as simulator-only variants.**
- Add a variant switch to the simulator (or `card-stats.mjs`). It must never change the live game's rules or cards.
- Run each variant for 1000 matches on the same seeds and decks as the Part A run.
- Report how each one moves:
  - the type edges;
  - seat balance;
  - match length;
  - the overall spread.
- Start with these, and add others if the measurements point somewhere else:
  1. Characters' first-form Levels cost 1 less.
  2. Characters' first-form Levels get +1 Health.
  3. Location passives at half strength.
  4. Locations cost 1 more to place.
  5. Location dominance gives 1 less Renown. Use the rulebook's actual dominance rule, whatever it is.

**3. Report a recommendation table**, with one line per variant:
- what it changes;
- its effect on each type's edge;
- the side effects (seat balance, length, spread);
- your recommendation.

**Don't apply any of it to the game.** Elliott decides, and a later stage builds what he approves.

## Checks
This stage changes no game code a player sees, so it has no layout, real-input, effects or screenshot checks.
- **Tests:** the full test suite passes, with new tests for `deck-evolve.mjs`: legal decks, legal mutations, and determinism on a small run.
- **Live game untouched:** the variant switch is off by default, and a test shows the live game is unchanged.
- **Logs:** keep long runs' output in files. Read summaries, not raw logs, to save tokens.

## Finishing
Commit the tools and every report in `docs/balance/`, add a build-log entry, and push to `main`.

Report to Elliott in plain words:
1. how long it took, and how the study was sized;
2. Part A's headlines: the type table, the new cards to watch, Quests;
3. DS1's headlines:
   - the most and least chosen cards;
   - the strongest pairs;
   - the evolved deck shape;
   - whether the meta converges;
4. Part C's cause, and the recommendation table;
5. anything surprising.
