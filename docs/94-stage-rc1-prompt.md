# Stage RC1: rules consolidation (prompt)

Stage RC1, from Elliott, 10 December 2026. It has four parts. **None of it changes how the game plays:** no rule, card or AI behaviour changes.

1. **A readings digest:** every reading still waiting for Elliott's approval, boiled down to plain words, so he can settle them in one sitting with the design chat.
2. **A consolidated rulebook:** the rules added set by set are folded into the rulebook's main structure.
3. **A mechanics budget and register:** a rule for future batches, and a generated list of every mechanic in the game.
4. **A complete in-game glossary:** every keyword, trigger, token and status is one hover away wherever it appears.

## Part 1: the readings digest
Write `docs/95-readings-for-approval.md` with every reading in `docs/01-rulebook.md` section 13 that isn't marked approved. That includes stages R, N, N2, U, U2, B1, B2, B3, BP1c, PT1, NC3-1 to NC3-4 and NC4. Number them as the rulebook does.

Sort them into three groups:
- **A. Routine:** the reading is the obvious one, and no other sensible reading exists. Give one line each, in plain words, so Elliott can approve the whole group at once.
- **B. Judgement calls:** a different reading was reasonable and would change play. For each one, give:
  - the question;
  - the reading the game uses now;
  - the main alternative;
  - what difference it makes in play;
  - an example card.

  Keep each to about four lines.
- **C. Superseded or obsolete:** later rules or a later stage replaced it, or the card it was about has changed. Give one line each, naming what replaced it.

Put Group B first, since that's where Elliott's attention is needed. Say at the top how many readings fall in each group.

The design chat will go through the digest with Elliott and record his decisions. **This stage marks nothing as approved.**

## Part 2: the consolidated rulebook
**The problem:** the rulebook has grown by stage. Sections 12.4, 12.5 and later hold rules that belong elsewhere, such as tokens, moving, Items and Locations. Section 13 mixes rules that are in force with a history of readings.

**Restructure `docs/01-rulebook.md`:**
1. **Main sections 1–12: the general rules.** Each rule goes where a player would look for it:
   - tokens under Characters and Monsters;
   - moving, push and pull under Battle Phase actions;
   - Gold loss under Items, Gold and the Market;
   - auras and "beside" in a short section on positions;
   - and so on.

   A rule whose reading isn't approved yet keeps a short marker naming its reading number, so its status never gets lost.
2. **Appendix A: card rulings, by card name.** Rules that apply to one card only go here, such as Vesna's Thrall placement, Territorial and The Riven Spire. Keep it alphabetical.
3. **Appendix B: the readings log.** The history of readings and approvals, as section 13 holds now, so nothing is lost. Open questions go at its end.

**Rules for the move:**
- **No change of meaning.** Move text word for word where you can. Where joining two rules needs new wording, keep the meaning exactly, and list every reworded rule in the report.
- **Remove only true duplicates:** the same rule said twice. List each one you removed.
- **Keep every reference working:**
  - the glossary's `section` fields and its quotes (`tests/codex.test.js`);
  - any section numbers in the Codex, in code comments and in other docs.

  Add a table at the top of Appendix B that maps each old section number to the new one.
- **Contents:** the rulebook gets a short table of contents.
- **`CLAUDE.md`:** if its "The rulebook" lines need updating to the new structure (where new rules and readings go), propose the change in the report. Don't edit `CLAUDE.md` yourself.

## Part 3: the mechanics budget and register
**The budget (Elliott, 10 December 2026):** each future card batch introduces **at most one or two new mechanics**.

A new mechanic is any of these that the game doesn't have yet:
- a keyword;
- a trigger;
- a kind of effect, as an engine op;
- a token type;
- a targeting or position rule;
- a new category of card behaviour.

New numbers, or new combinations of existing mechanics, don't count. Record the budget in `docs/23` (the card design principles) and in the rulebook's introduction.

**The register:** write `tools/mechanics.mjs`. It reads `docs/cards.json` (and the engine's op list, if that helps) and writes `docs/mechanics.md`, one table per kind:
- keywords;
- triggers;
- effect ops;
- tokens;
- targets and positions.

Each row gives:
- the mechanic;
- the rulebook section it lives in;
- the first card that used it;
- how many cards use it;
- which cards use it, if 5 or fewer.

Flag mechanics used by only one card. Run it as part of the build of cards (`tools/buildcards.mjs`), or document how to run it, so the register stays current.

## Part 4: the complete glossary
**The goal:** every game term a player can meet is one hover away, wherever it appears.

**1. Cover every term.** A glossary entry for:
- every keyword and trigger;
- every token: Sapling, Militia, Thrall and Cinderwasp, with its stats and a small crop of its art;
- every status: Spent, Active, Frozen, Exhausted, Veiled, losing abilities;
- every position and timing word card text uses: beside, across, in its Location, the Wilds, until Dusk, for good, until the next Dusk;
- every new category: Merchant, Stoneborn, Fey, Leviathan, Necromancer and Swarm.

Keep the glossary's rule that its text is quoted from the rulebook. Part 2 is the time to make sure each term has a clean sentence to quote.

**2. Test it.** A new test finds every term used in card text, through the wording vocabulary, and fails if any term has no glossary entry.

**3. Make it one hover away:**
- **Card text** (hand, full card, Library and Codex): a keyword, trigger, token or status name is marked subtly, and hovering it shows the glossary entry in a small panel. The Codex already links terms; bring the same thing to the other views.
- **Board tokens:** hovering a creature shows its keywords and statuses. Each can be hovered for its entry, without opening the Codex.
- **Touch:** tap shows the entry; tapping elsewhere closes it.

Keep the panel small, never covering the card being read. It follows the existing hover and preview style.

## Checks (lean)
- **Run in full:**
  - the test suite, including the new glossary-coverage test and the Codex quote test;
  - cardtext;
  - the balance audit, which should be unchanged.
- **Layout:** only the new glossary-hover scenes (a keyword in hand, on a full card, on a board token, and a token's entry), at 1366×768 and 1280×720.
- **Real input:** one short run that hovers and taps glossary terms in hand and on the board.
- **Failures already on main:** note them and move on.
- **Screenshots:**
  - a glossary panel over a hand card and over a board token;
  - a token's entry;
  - the new rulebook contents page.

## Finishing
Commit, add a build-log entry, and push to `main`.

Report to Elliott in plain words:
- how many readings fall in each digest group;
- the new rulebook structure;
- the reworded and removed rules;
- the register's headline: how many mechanics there are, and how many only one card uses;
- the glossary's coverage;
- how long the stage took;
- the play link.
