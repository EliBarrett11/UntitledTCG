# Rules and interface update: decisions (Elliott, 29 November 2026)

## Rules
1. **No more Bag.** An Item is used as soon as it's bought (with its target), from the Market or from your hand. Held Items still attach to a card; Consumed Items still resolve and leave play. The Bag, its 6 spaces and every "store it" option are removed.
2. **Every Monster is 2 lanes wide**, at every Level and form.
   - **Placing one:** it needs 2 adjacent empty spaces on its owner's side, **both in the same Location or both in the Wilds**. It can never straddle two Locations, or sit half in and half out of one.
   - **Monsters get +1 Attack and +2 Health** over the stat curve, at every Level (to be revised card by card in Balance Patch 1).
   - **Legendary Monsters are 2 lanes too** (The Ashen Wyrm, The Deepmaw), and **their Location is 2 lanes**. A Legendary needs 2 adjacent empty spaces in the Wilds; its Location arrives on those 2 lanes. Everything else from the 23 November Legendary rules stands. The Wyrm's On Summon covers its 2-lane Location.
   - A Monster is one creature: it attacks and is attacked once, and its Might counts once in its Location.
   - Campaign Creatures that are Monsters (Oakheart) are 2 lanes as well. Under rule 6 they wait in hand until their player chooses 2 adjacent spaces that meet the rule above.
3. **The Market.**
   - **Every Item has an equal chance** to come up.
   - **Rarity sets only how long it stays:** Common 8 turns, Uncommon 6, Rare 4, Epic 3. Each Item gets a rarity, separate from its price. To start, the current Items keep their current Stock: price 1 → Common, 2 → Uncommon, 3 → Rare, 4 → Epic.
   - **Three phases while in Stock:**
     - **Fresh Stock** (the first 2 turns): price +50%, rounded down.
     - **Market Price** (the middle turns): the standard price.
     - **Clearance** (the last 2 turns): price −50%, rounded down.
   - **Short Stock:** with 3 or 4 turns, Fresh Stock and Clearance are 1 turn each, with Market Price between.
   - **Minimum price 1** (Elliott, 29 November 2026): no Item is ever free. So a 1-Gold Item costs 1 in every phase; a 2-Gold Item costs 3, 2, then 1; a 3-Gold Item 4, 3, then 1; a 4-Gold Item 6, 4, then 2.
4. **Exert unlocks gradually.** The Exert maximum is 0 in Round 1, 1 in Rounds 2–4, 2 in Rounds 5–7 and 3 from Round 8. Exhaust and the Recovery Positions are unchanged.
5. **Realm replaces Home Group.** Every Character and Monster belongs to one Realm: the region of the world it comes from. Characters then have Ancestry, Class and Realm; Monsters have Kind and Realm. Realm is the category Characters and Monsters share. The Realms and the current creatures' Realms are in section 3 (approved by Elliott for V1, 29 November 2026).
   - **Realms never limit a new Monster's design** (Elliott). A Monster is designed first, on its own merits, and then given the Realm it fits best. Realm sizes are a guide, not a quota.
6. **Campaign rewards go to your hand** (Elliott, 29 November 2026). When a Quest is completed:
   1. The Campaign card leaves the deck for good, as before, and you gain 2 Renown.
   2. Its **Campaign Creature card is put straight into your hand.**
   3. It **costs nothing to play** (0 Energy) and is played with the normal Summon action, whenever you choose.
   4. It has **permanent Retain:** it stays in hand through every Dusk at no cost, and it **doesn't take up a slot** in your hand (it never reduces your Dawn draw, and won't count against any hand size).

   So you see its On Summon at its best moment, and play it when it suits you rather than at once. The "waiting for space" queue and the arrival choice at Dusk and Dawn are removed.

   **Readings (approved by Elliott, 30 November 2026):**
   - **a. It's a summon,** with everything that comes with one: its On Summon resolves (with its target chosen as part of the Summon action), it's always at its Prime so its "Prime:" lines work, it earns the Prime summon's Renown, and it triggers Rally. It arrives Spent, like any summon. (Until now a Campaign Creature's arrival wasn't a summon.)
   - **b. Its Level** stays at its Campaign's Level (4, 6 or 8), whatever the Round.
   - **c. Playing it is a normal Battle Phase action:** it ends your turn and uses 1 of the Market's Stock. If the Quest completes during your own action, you play the card on a later turn, not at once.
   - **d. It can't leave your hand any other way:** it can't be discarded, Retained by choice (so no On Retain) or affected by "from your hand" effects.
   - **e. Both players can see it.** Quest progress is public, so the card shows face up in its owner's hand, marked as the Campaign reward.
   - **f. Unchanged once played:** it can't be returned to hand, and when defeated it goes to the Released Pile.
   - **g. Running out of creatures:** a Campaign Creature in hand counts as a creature left, as a waiting one did before.

## Interface
1. **The Quest Log shows all your Campaigns (up to 3).**
   - Compact stacked rows, each with the Campaign's name, its length (Side-Quest, mid-length, long), its Quest goal, a progress bar ("3 of 8 enemy creatures defeated") and a small portrait of its Campaign Creature. Hovering a row expands it to the full card.
   - **A point of progress:** a small marker flies from the event to that Campaign's bar, and the subtitle line says so ("The Ember Crown: 4 of 8").
   - **Completion:** its own moment. The wax seal breaks, the Campaign Creature's card lifts out of the row and flies into its owner's hand with its permanent-Retain mark, and the line says "The Ember Crown complete: Ysolde joins your hand".
2. **Placement preview for anything wider than one lane.** While dragging or choosing a space for a Location, a Monster or a Legendary, the board shows exactly where it would land before it's committed: a ghost of the card or tile across every lane it would cover, with legal positions lit and illegal ones (straddling a Location, not enough space) refused with a short reason. Locations are no longer placed from the leftmost lane automatically: the player chooses where (the AI chooses through `legalActions` too).

## 3. Realms (approved by Elliott for V1, 29 November 2026)
Ten Realms for V1, each with room for about 15 creatures by release. They guide; they don't limit (rule 5).

| Realm | The land | Current creatures |
|---|---|---|
| **The Crownlands** | the human heartland: roads, walled towns, towers | Garrick (Oathsworn), Maren (Lanternhall), Corvin (Ashen Spire); Aldric, Rook |
| **The Hearthvales** | green halfling and gnome hill country | Fennick (Hollowfoot), Tamsin (Hearthmoor), Tilda (Cinderwick), Pell (Cogwright) |
| **The Thornwood** | the ancient elven forest | Ilyra, Vessa (Nightglass); Gloomfang, Mossback; Oakheart |
| **The Mistveil** | marshes, lakes and willow-mist | Elowen (Duskmere); Mirefang |
| **The Highpeaks** | dwarf holds, peaks and passes | Brenna (Deepforge), Hilde (Stonewatch); Stonehide, Skyreach |
| **The Red Steppe** | orc grasslands and war camps | Gorran (Ironhide), Grusha (Redmaw); Ironclaw; Brannoc |
| **The Barrowmoor** | moorland of cairns and the restless dead | Barrow Shade, Cairn |
| **The Emberwastes** | volcanic ash plains | The Ashen Wyrm; Ysolde |
| **The Frostmarch** | the frozen north | Rime |
| **The Sunken Coast** | storm coasts and drowned towns | The Deepmaw; Wren |
