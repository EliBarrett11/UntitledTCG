# Stage NC3-1: New Cards Batch 3, set 1 (prompt)

Stage NC3-1. **Run after PT1** (`docs/76`), because these cards use rarity. It adds the 12 cards of `docs/77` (approved by Elliott, 6 December 2026).

**The art is done:**
- 20 images in `assets/cards-v3/`, each named by its id in `docs/78`;
- crops in `crops.json`;
- contact sheet: `docs/mockups/style-test/batch3-set1-crops.png`.

## 1. Rules (rulebook)
Add the new terms from `docs/77` section 3 as rules, and the readings that follow from them:
- **Moving:** a creature moves to an empty space on its own side.
- **Nimble:** a new keyword.
- **Push 1 lane, and pull to across from it.**
- **Hone N:** a new term.
- **"Counts as summoned at its Prime."**
- **Might counted double at Dusk.**
- **Warlord protection within N lanes.**
- **The Renown cut from dominance.**
- **"Can't move."**

Two more rulebook changes:
- **Vocabulary:** add Nimble and Hone to `docs/00-START-HERE.md` section 3.
- **Traits:** add **Wildkin** (Race) and **Verdant** (Monster Kind). The Mossback Ancient's Kind becomes Verdant, and Treant is removed.

## 2. Cards
Add the 12 cards to `docs/cards.json` exactly as `docs/77` gives them:
- the creatures' Levels, forms, costs, stats, speeds, guards, attack kinds, Prime Levels, Realms, traits and rarities;
- the spells', Items' and Location's costs, modes, Releases, Favours, prices and widths.

**Behaviour to build in the engine:**
- **Movement:** move, push and pull, each with a choice of space where there's one to choose.
- **Nimble's move after an attack.**
- **Hone,** with the card's Level, form, cost and stage updating in hand; the hand shows the honed Level.
- **The Loremaster's "next creature counts as Prime".**
- **Might counted double, and ties going to you,** in dominance.
- **Warlord protection** (`legalActions` must refuse those attacks).
- **The Renown cut at the next Dusk.**
- **"Can't move".**
- **Sarrow's attack bonus** against a target with no creature beside it.

**Pricing:** add the new prices from `docs/77` section 3 to `docs/balance/values.json`, and make the audit price the new cards. Every new line should be within ±0.5 VP. Report any that aren't; don't change the cards.

**The AI** must use every new effect sensibly through `applyAction`:
- **Movement:** it chooses spaces that help it dominate or isolate a target.
- **Hone:** it uses Hone to reach a Prime.
- **Warlord protection:** it respects it when choosing attacks.

## 3. Effects
Use the existing kit. Each new effect needs a clear, short visual:
- **A move, push or pull:** the creature slides along the lane with a soft trail. A push gets a small shove impact; a pull gets a root-tendril or tug line from the Strangleroot.
- **Nimble:** a quick hop back after the strike.
- **Hone:** the card in hand flashes and its Level number ticks up or down. Reaching Prime gets the Prime gold glint.
- **Might counted double:** the creature's Might value doubles with a banner glow at Dusk scoring.
- **Warlord protection:** a faint red shield arc over the lanes Ghazra covers, shown while targeting; an attack it blocks gets the guard-pulse treatment from PT1 part 2, with the reason "Protected by Ghazra".
- **The Renown cut:** at Dusk, the cut Renown visibly drops out of the ribbon as violet smoke.

If one of these truly needs a new texture, say so and the design chat will write its prompt; meanwhile, build it from what exists.

## 4. Tests
- **Data:** every new card's numbers match `docs/77`, and every new card has a rarity.
- **Rules:**
  - moving, pushing and pulling, including blocked cases and Monsters' 2 spaces;
  - Nimble;
  - Hone, including landing on Prime, Waning back to Prime, and staying within the series' Levels;
  - "counts as Prime" (Renown and Prime lines);
  - Might counted double;
  - Warlord protection at 1 and 2 lanes;
  - the Renown cut, including the Last Battle;
  - "can't move";
  - Sarrow's bonus.
- **Audit:** the new cards' lines.
- **The full suite.**

## 5. Finishing
Follow CLAUDE.md's "Finishing a stage", with a build-log entry. The report should cover:
- the readings needing Elliott's approval;
- the audit lines;
- screenshots: each creature on its full card at two Levels, a push in progress, a honed card in hand, Ghazra's protection arc, and The Drovers' Road on the board;
- the play link.
