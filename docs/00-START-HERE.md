# Untitled Fantasy TCG: start here

*Working title. Elliott will name the game later.*

This pack holds everything a fresh Claude needs to rebuild Elliott's card game in a new, original high-fantasy setting. The game's rules come from an earlier, proven browser game. Its gameplay stays exactly the same; only the setting, the card names, the art and the look change.

**Read in this order:**
1. **00-START-HERE.md** (this file): the brief, the decisions, the vocabulary, how we work.
2. **01-rulebook.md**: the complete rules of a match (the source of truth; its open questions are at the bottom).
3. **02-card-types.md**: the seven card types and the first deck. The cards themselves are in **cards.json**.
4. **03-look-and-feel.md**: the art style, the board, the cards and the animation, with every look reading.
5. **04-build-plan.md**: the tech rules and the build stages; **build-log.md** has how to run the checks and every stage's log.
6. **05-reference-code-map.md**: only for the coding session, when it reads the old game's code.

**The current docs** (stage X1, 24 November 2026; superseded docs are in `archive/`):

| Doc | What it holds |
|---|---|
| 12-prime-summons.md | Prime Summons and the stat curve |
| 14-sound-prompts.md | Sound (parked) |
| 15-v5-players-experience.md, 16-next-rules-and-art.md | Player-experience and rules decisions behind stages V5 and R |
| 17-art-style-guide.md, 19-art-prompts-v3.md | The art style and the card art prompts |
| 20-vfx-style-guide.md, 21-vfx-texture-prompts.md | The effects style and the painted kit's first textures |
| 23-card-design-principles.md | How cards are designed |
| 26–33 | New Cards Batch 1 (sets 1–4) and their art prompts |
| 35-fixes-after-stage-n.md | Knives in the Dark, Chill's Frozen, six textures |
| 37-vfx-rebuild-plan.md, 38-stage-x-prompts.md, 39-vfx-final-textures.md | The effects and animation rebuild (stages X1–X3) and the complete painted kit |
| 58-balance-model.md, 60–69 (bp1-review-…), 70-stage-bp1b-prompt.md, 71-quest-difficulty-proposal.md, 72-stage-bp1c-prompt.md | Balance Patch 1: the value model, the approved card-by-card review, the build prompts and Quest difficulty |
| 73-stage-fx1-prompt.md | Faster, tighter effects and a livelier board (stage FX1) |
| 74-card-pool-review.md | Card pool review: the missing themes and effects, for the next batch |
| 75-week-plan-and-rarity.md, 76-stage-pt1-prompt.md | Week of 7 December: rarity, the play-test fixes (stage PT1) |
| 77-batch3-set1.md, 78-art-prompts-batch3-set1.md, 79-stage-nc3-1-prompt.md | New Cards Batch 3, set 1: cards, art prompts and build prompt |
| 80-batch3-set2.md, 81-art-prompts-batch3-set2.md, 82-stage-nc3-2-prompt.md | New Cards Batch 3, set 2: cards, art prompts and build prompt |
| 84-batch3-set3.md, 85-art-prompts-batch3-set3.md | New Cards Batch 3, set 3: cards (approved) and art prompts |
| 87-batch3-set4.md, 88-art-prompts-batch3-set4.md | New Cards Batch 3, set 4: cards (approved) and art prompts |
| 89-stage-nc3-4-prompt.md | Stage NC3-4 prompt: set 4 cards |
| 90-batch4-cards.md, 91-art-prompts-batch4.md | New Cards Batch 4 (24 cards): cards (approved) and art prompts |
| 92-stage-nc4-prompt.md | Stage NC4 prompt: batch 4 cards, lean checks |
| 93-stage-bp2-prompt.md | Stage BP2 prompt: balance health check (statistics, DS1 deck evolution, Character vs Location) |
| 94-stage-rc1-prompt.md | Stage RC1 prompt: readings digest, rulebook consolidation, mechanics budget and register, complete glossary |
| 96-stage-wy1-prompt.md | Stage WY1 prompt: "why" clarity (attack outcome preview, source labels, This-Round stat breakdown) |
| 86-stage-nc3-3-prompt.md | Stage NC3-3 prompt: set 3 cards |
| 83-stage-cl1-prompt.md | Creature card update: tab backgrounds, held-Item socket, Monster Level coin (stage CL1) |
| vfx-template/ | The approved quality bar: a working Firebolt (open `vfx-template/index.html` on the local server) |
| shots/ | The current key screens (the checks' full output stays local, out of git) |
| balance/, mockups/ | Simulation reports and approved mockups |

---

## 1. The brief

- **What it is:** a one-player browser card game against an AI opponent. Two players summon heroes and creatures into lanes on a shared battlefield, fight over Locations, and race to **100 Renown**.
- **Audience:** experienced adult gamers. The tone is **mature, epic, painterly, dark-leaning high fantasy**, never cartoonish.
- **The setting:** original high fantasy, **inspired by** tabletop roleplaying games, but using no trademarked names, settings or signature monsters from any published game. Generic fantasy is free to use: elves, dwarves, orcs, dragons, goblins, fighters, wizards, and so on. If a name or monster seems to belong to one publisher, invent our own.
- **What changes from the old game:** the setting, every card, the keywords, triggers and effects (they start from nothing), the art, the board's look and the animations.
- **What doesn't change:** the rules of a match (01-rulebook.md), the build approach and the quality bar (04-build-plan.md).

## 2. Decisions already made (Elliott, 13 November 2026)

| Topic | Decision |
|---|---|
| **Gameplay and rules** | The same as the old game, word for word, apart from the new names (01-rulebook.md). |
| **Card types** | Character, Monster, Action, Event, Item, Location, Campaign (02-card-types.md). |
| **Monster cards** | For now they work **exactly like Character cards**. Elliott will develop what makes them different in conversation with the new project. |
| **Keywords, triggers and effects** | Reworked from nothing. The engine supports triggered abilities and keywords, but the list starts empty, and each is designed and approved as it's needed. |
| **The first goal** | **One basic working match:** both players use copies of **one shared deck**. There's no card library or base set yet. |
| **The first deck** | Claude drafts it, small and simple; Elliott approves or changes it. |
| **Art style** | Mature, epic, painterly, dark-leaning high fantasy (03-look-and-feel.md). |
| **Art production** | Elliott generates art with ChatGPT from prompts Claude writes. The game never waits for art: a card without art shows an **Art Pending** panel. |
| **The board** | A **war-table map**: a candlelit commander's table with a painted campaign map, and Locations are regions on the map. |
| **Name** | Working title "Untitled Fantasy TCG" for now. |

**Decisions confirmed by Elliott later the same day (13 November 2026).**

| Topic | Decision |
|---|---|
| **What gives Characters their identity** | **Traits.** Every Character has at least a **Class** (Fighter, Wizard, Rogue, Cleric, Ranger and so on) and a **Race** (Human, Elf, Dwarf, Orc and so on). The design chat chooses how many of each to use. Each Class has its own play style. A Character series is one adventurer levelling up from their first Level to their last. |
| **Campaign cards** | An objective (a **Quest**) is tracked from the start of the match. Completing it brings a **Campaign Creature** onto the board. |
| **The old code** | The coding session may **read** the old game's repository, **EliBarrett11/Pok-monLegendsTCG**, as a reference for code it can reuse (engine, AI, presenter, tests, tools). Nothing from the old setting (names, card data, art) is copied over. |
| **The out-of-creatures tie-break** | On a Renown tie, the player whose Warlord has taken less damage this match wins. If that's tied too, the match is a draw. |
| **Art** | Whenever art is needed, the design chat gives Elliott the finished prompts to generate. |

## 3. The vocabulary

Every renameable term is in this table, so the final names can be swapped in one place. Use these terms everywhere: in code, docs and the interface.

| Term | Meaning |
|---|---|
| **Character card** | A hero, in a series of up to 6 Levels |
| **Monster card** | Works exactly like a Character card for now |
| **Campaign card** | Has a Quest and a Campaign Creature |
| **Quest** | Tracked from the start of the match |
| **Campaign Creature** | Arrives when the Quest is completed; a Character or a Monster. Not a deck card. (Different from a **Legendary** card, which is a deck card.) |
| **Campaign Order** | Playing the Campaign card from your hand |
| **Action card** | Three modes: React, Adapt and Strat |
| **Event card** | Release and Favour |
| **Item card** | Held or Consumed |
| **Location card** | A region on the map |
| **the Wilds** | Lanes no Location covers |
| **the Market** | One Item on sale, with Stock |
| **Gold** | The currency for buying Items (shown as a coin icon) |
| **Renown** | First to 100 wins |
| **Warlord** | Each player's commander, off the board; attacking it earns Renown |
| **the Last Battle** | The late-game finale on the whole board |
| **Dawn** | The start of each Round |
| **Dusk** | The end of each Round |
| **Traits** | A card's identity tags: a Character has a Class and a Race; a Monster has a Kind |
| **Kind** | A Monster's trait: Beast, Undead, Dragon, Verdant, Swarm, Fey, Leviathan and so on (**Swarm**, stage NC3-4: a mass of small creatures; **Fey**, stage NC4: a trickster spirit of the wild places; **Leviathan**, stage NC4: a creature of vast size, the Vastwing a sky leviathan) |
| **creature** | In card text: a Character or Monster |
| **Class** | Fighter, Wizard, Rogue, Cleric, Ranger, Necromancer, Merchant and so on (**Necromancer**, stage NC3-4: a spellcaster who raises the dead; **Merchant**, stage NC4: a trader whose Gold works for them) |
| **Race** | Human, Elf, Dwarf, Orc, Wildkin, Stoneborn and so on (**Stoneborn**, stage NC4: people of living stone) |
| **Martial / Arcane** | The two attack kinds: weapons and spells |
| **Shield / Ward** guard | A Shield guards against Martial attacks, a Ward against Arcane |
| **Health** | The damage a card can take |
| **Attack** | The damage a card deals |
| **Light / Mid / Heavy** series | Level ranges 1–6, 2–7 and 3–8 |
| **Slow / Steady / Swift** | The three Speeds |
| **Ready, Active, Spent, Retain, Release, Favour, Exert, Exhaust, Released Pile** | Game terms, defined in the rulebook |
| **Nimble** | A keyword: after its attack, it may move to an empty space beside it (stage NC3-1) |
| **Hone** | "Hone N": a card in your hand is N Levels higher or lower this Round (stage NC3-1) |
| **token** | A creature a card creates (a Sapling, Militia, Thrall, Cinderwasp): not summoned, never in a deck or hand, and it leaves the match when defeated or removed (stage NC3-2) |

## 4. How we work

The old game was built this way, and it was fast and reliable:

- **A design chat** (a Claude chat attached to the new Project) is where Elliott and Claude decide rules, design cards, review screenshots and write **build prompts**. Every decision is written into the Project's docs.
- **A coding session** (Claude Code on the new GitHub repo) builds one stage at a time from a pasted prompt. It reports back with what changed, test results, screenshots, anything it couldn't build as written, and any rule it had to read one way.
- **Elliott pastes each report into the design chat.** Claude checks it (pulls the repo, runs the tests, looks at the game), records the rulings, and writes the next prompt.
- **Don't invent rules.** Whenever a rule is unclear, ask Elliott, or record the reading as needing his approval.
- **Never wait for art.** Use the Art Pending panel.
- **The rulebook is the source of truth.** The code follows it, and it's updated whenever Elliott settles a rule. Open questions are listed at the bottom.
