# Card design principles (Elliott, 23 November 2026)

The standards every new card is designed against. This is built up from the card design discussion; it governs New Cards Batch 1 (about 30 new cards, bringing the pool to about 60).

## The mechanics budget (Elliott, 10 December 2026)

**Each future card batch introduces at most one or two new mechanics.** A new mechanic is any of these that the game doesn't have yet:
- a keyword;
- a trigger;
- a kind of effect (an engine op);
- a token type;
- a targeting or position rule;
- a new category of card behaviour.

New numbers, or new combinations of existing mechanics, don't count. The register of every mechanic the cards use, with the first card and how many use it, is `docs/mechanics.md`. `tools/mechanics.mjs` writes it, and `node tools/buildcards.mjs` runs it with every build of the cards. Compare it before and after a batch to count the batch's new mechanics.

## Goals
1. **Cards are effective and fun to play in their own right.** Each card should be worth playing on its own merits, not only as a piece of a combo.
2. **No designed decks and no ready-made decks.** Cards aren't designed with a particular deck or style in mind. Players discover deck styles themselves, as they emerge naturally from the growing card pool.
3. **Loose synergy across the pool.** Most cards work with any other card. Some cards synergise specifically with card groups, such as Fighters, Monsters, Elves or any other affiliation, without locking a deck into that group.
4. **No balancing until all 60 cards are in.** The full pool is play-tested raw first; balance tools come after that.

5. **What makes a card fun** (Elliott's words, summarised):
   - its stats, keywords, triggers, effects and affiliations are combined in a unique, interesting and exciting way;
   - it is useful in any Round;
   - it rewards being played at the right moment;
   - it synergises with other cards and makes the deck better;
   - it gives a good return for the resources spent on it.
   - **Fun examples:** the Spire Magus defeating an enemy on summon; the Deepforge healer's On Summon heal; Actions whose React turns the opponent's turn at the perfect moment, and whose Strat makes the opponent predict and counter.
   - **Fell flat:** Prime On Summon effects that aren't strong enough to repay saving the card for its Prime.
6. **No limit on what one card does,** as long as it pays for extra things with its core stats. Explore multiple keywords, triggers and effects, and modes the player chooses between. Be very creative, and make the most of the game's features.
7. **All affiliations are fair game:** ancestries, classes, Monster kinds and Realms (Realm replaced Home Group, 29 November 2026). **Realms never limit a new Monster's design:** design the Monster first, then give it the Realm it fits best. They must be clear on the card and in the Card Library, so players can see what synergises.
8. **New mechanics are welcome.** Elliott approves every new card.
9. **Campaigns.**
   - **More Campaign cards are needed.** A deck may hold up to 3 Campaigns.
   - **Three lengths:**
     - Side-Quests, meant to be completed in the early game;
     - mid-length Campaigns, for the mid-game;
     - long Campaigns like Lady Corwen's Commission, for the late game.
   - **Campaign Creatures** (like Aldric) are not Legendaries.

**Character art across forms** (Elliott, 30 November 2026): a Character's three forms show growth in expertise, gear and power, at the same age. Never make the elder form old.

**Effect identity across forms** (Elliott, 1 December 2026): every Character's effect identity is **established in its first form, developed in its second and mastered in its third**. Later forms add to the identity (a bigger number, a wider reach, a second effect that combines with it), never replace it. No form is only stats. The identity can be one effect that grows (Corvin's summon damage) or several that develop together.

- **Effect identity applies to Monsters too** (Elliott, 1 December 2026): established in form 1, developed in form 2, mastered in form 3. Legendaries (one form) are exempt.

- **Creature categories** (Elliott, 6 December 2026; the list from 4 December). Every category needs at least 8 creatures by 350 cards and about 20 by 1,000, and a few cards that name it.
  - **Realms:** today's 10; by 1,000 cards add The Hollowdeep and The Skyreach Isles (12).
  - **Races:** Human, Elf, Dwarf, Orc, Halfling, Gnome, Goblin, Tideborn and **Wildkin** (beast-folk, from Batch 3); by 1,000 add Stoneborn, Emberborn and Skyborn (12).
  - **Classes:** today's 10; by 1,000 add Warden, Duelist, Merchant and Necromancer (14).
  - **Monster Kinds:** Beast, Dragon, Undead, Elemental, Giant, Spirit, Horror, Construct and **Verdant** (living plants; replaces Treant); by 1,000 add Swarm, Fey and Leviathan (12).
  - No more than this: deepen categories rather than add new ones.
