# Stage NC3-2: New Cards Batch 3, set 2 (prompt)

Stage NC3-2. **Run after NC3-1** (`docs/79`). It adds the 12 cards of `docs/80`, approved by Elliott on 7 December 2026.

**The art is done:**
- 20 images in `assets/cards-v3/`, each named by its id in `docs/81`;
- crops in `crops.json`;
- contact sheet: `docs/mockups/style-test/batch3-set2-crops.png`.

**The two tokens take a crop of another card's image.** `crops.json` has an entry for each, with `art` (the source image), `cardX` and, for the Sapling, `focusY` (show the lower part, where the sapling stands):
- `sapling`: from `bramblewick-druid`;
- `militia`: from `call-the-militia`.

## 1. Rules (rulebook)
Add the rules from `docs/80` section 3 as rules and readings:
- tokens;
- Item discounts, never below 1 Gold;
- "+1 Attack for each of your Exhausted points";
- "In the Last Battle";
- the Hushwing's protection from enemy spells for the creatures beside it;
- cancelling a pending Strat;
- "loses its abilities";
- Close Ranks' redirect;
- removing a Location;
- recovering an Exhausted point;
- Undying given by a Location.

Add **token** to the vocabulary in `docs/00-START-HERE.md` section 3.

## 2. Cards
Add the 12 cards, and the Sapling and Militia tokens, to `docs/cards.json` exactly as `docs/80` gives them:
- Levels, forms, costs and stats;
- speeds, guards, attack kinds and Prime Levels;
- Realms, traits and rarities;
- modes, Releases and Favours;
- prices, widths and Rounds.

**Build the behaviour in the engine:**
- **Tokens:** creating them in empty spaces, removing them at Dusk, and leaving the match when defeated. They are never Released, returned or counted as summoned.
- **Grimble's Item discount,** across the Market and Items bought from hand.
- **Ketta's Attack** tracking your Exhausted points live, and her Last Battle bonus.
- **The Hushwing:** its spell protection, and the Elder's Strat cancel.
- **Dispel:** its React against an Adapt or Strat, and "loses its abilities", both until the next Dusk and for good.
- **Close Ranks:** all three modes.
- **Raze, Stand Fast and the Barrow Mounds.**
- **Brewmaster's Stout's recovery.**
- **Heirloom Blade's Last Battle bonus.**

**Pricing:** add the new prices from `docs/80` section 3 to `docs/balance/values.json`, and make the audit price the new cards. Every new line should be within ±0.5 VP. Report any that aren't; don't change the cards.

**The AI must use every new effect sensibly through `applyAction`.** For example:
- it places tokens where they help hold a Location;
- it saves Dispel's React for a Strat worth stopping;
- it buys Items while Grimble is on the board;
- it uses Close Ranks when its Warlord is threatened.

## 3. Effects
Use the existing kit:
- **Tokens:** a Sapling sprouts out of the ground with a puff of leaves. Militia march in, and fade out at Dusk.
- **Grimble:** a small coin-glint on Items in the Market while he's on the board.
- **Ketta:** her Attack flares as Exhaust fills. In the Last Battle, Ketta and the Heirloom Blade get an ember glow.
- **The Hushwing:** a faint misty arc over the creatures it protects. The Elder's cancel shatters the pending Strat into silent shards.
- **Dispel:** the spell or abilities unravel into threads of light. A creature without its abilities shows its keyword line greyed out.
- **Raze:** the Location tile burns away from its edges.
- **Stand Fast:** the Location's Rounds counter ticks up with a stone-thud.
- **Close Ranks:** a shield-wall shimmer in front of the Warlord.

If one of these truly needs a new texture, say so; otherwise build it from what exists.

## 4. Tests
- **Data:** every new card and token matches `docs/80`, and every card has a rarity.
- **Rules:**
  - tokens: created, removed at Dusk, defeated, and not counted as summoned for On Summon, Rally, Prime or Quests;
  - the Item discount and its 1-Gold minimum;
  - Ketta's Exhaust count and her Last Battle bonus;
  - the Hushwing's protection: enemy Actions and Events refused, Items allowed;
  - the Elder's Strat cancel;
  - Dispel's three modes;
  - Close Ranks' redirect, including no creature in the Location;
  - Raze, Stand Fast, Undying from a Location, and the Stout's recovery.
- **Audit:** the new cards' lines.
- **The full suite.**

## Lean checks for this stage (Elliott, 7 December 2026: a trial)
Elliott has asked to try lighter checks on this stage only, to save time. This section replaces item 3 of CLAUDE.md's "Finishing a stage" for NC3-2. CLAUDE.md itself is unchanged.

- **Run in full:** the full test suite, the audit, and the cardtext and cardcontrast checks.
- **Layout:** run only the scenes that show something this stage added or changed. That means the new cards in hand, on the full card and on the board; the Saplings and Militia on the board; the Dispel, Close Ranks and Raze moments; Ketta in the Last Battle; and The Barrow Mounds. Run them at 1366×768 only, plus 1280×720 for any scene with a lot of text.
- **Real input:** one realinput run that plays the new cards through real clicks. Skip the other real-input suites.
- **Effects:** only the new effects listed in section 3.
- **Failures that already happen on main** (from earlier build logs): note them and move on. Don't re-run them on main to compare unless this stage touched that area.
- **The report:** say how long the stage took, and list which checks were skipped, so Elliott can judge the trial.

## 5. Finishing
Follow CLAUDE.md's "Finishing a stage" (with checks as in "Lean checks" above), with a build-log entry. The report should cover:
- the readings needing Elliott's approval;
- the audit lines;
- screenshots:
  - each creature on its full card at two Levels;
  - Bryony's Saplings on the board;
  - Dispel cancelling a Strat;
  - Ketta in the Last Battle;
  - The Barrow Mounds on the board;
- the play link.
