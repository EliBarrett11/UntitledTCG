# Stage B3: New Cards Batch 2, sets 3 and 4 (prompt)

Stage B3. **Run after stage B2.** Read first:
- the approved sets: `docs/49-new-cards-batch-2-set-3.md` and `docs/51-new-cards-batch-2-set-4.md`;
- their art notes: `docs/50` and `docs/53`;
- stages B1 and B2 (`docs/52`, `docs/55`) and their readings, which this stage builds on.

Everything in docs/49 and docs/51 is approved by Elliott. Add it exactly as written, with the same rules as B1 and B2:
- no balancing, and "the first deck" unchanged;
- card data only in `docs/cards.json`, with Monster stats on the curve and the Monster bonus added by the build.

This completes Batch 2: the pool reaches 122 deck cards.

## 1. The cards
- **Set 3 (15):**
  - 6 Character series: Posy, Kestra, Ruk, Oriel, Mott, Nessa;
  - 3 Monster series: Rimebound (Undead), Bramblehog (Beast), Stormcrest (Dragon);
  - 2 Actions: Foresight, Frost Lance;
  - 1 Event: Harvest Festival;
  - 2 Items: Hoarfrost Wand (Epic), Scroll of Recall (Rare);
  - 1 Location: The Hollow Hills.
- **Set 4 (15):**
  - 5 Character series: Vaelith, Quill, Bramwell, Aveline, Gorza;
  - 3 Monster series: Boulderback (Giant), Fathomless (Horror), Brassbound (Construct);
  - 2 Actions: Volley, Sanctuary;
  - 2 Events: Spring Tide, Stampede;
  - 1 Item: Whetstone (Common);
  - 1 Location: The Thundering Plains;
  - 1 Campaign: The Realms United (long), with its Campaign Creature, Aelinor, Voice of the Realms.
- **Art:** all 65 images are in `assets/cards-v3/` with crop centres in `crops.json`. Cut the crops with `tools/artcrops.py` and give the two Locations their tile focus points.
- **The Market** grows to 15 Items.

## 2. New rules (engine, with tests for each)
| Rule | Meaning |
|---|---|
| **Foresee N** | Look at the top N cards of your Draw Pile, then put any of them on the bottom in any order and the rest back on top in any order. With fewer than N cards, look at what's there. The choice is made through `legalActions`, with a clear interface for ordering. |
| **Return from the Released Pile** | "Return a creature card from your Released Pile to your hand": its owner chooses which; it comes back at this Round's Level, like any card in hand. With none there, nothing happens. Mott's Mourner form returns a Character only. |
| **Loses Shield and Ward until Dusk** | The creature has no guard until Dusk (Nessa). |
| **An Item that changes attack kind** | While Hoarfrost Wand is held, the holder's attacks are Arcane. |
| **Quest kind: Realms** | "Summon creatures from N different Realms": each Realm counts once, whichever creature brought it; Campaign Creatures count. |
| **Takes no damage from this attack** | Sanctuary's React: the attack happens, the attacker still takes any damage it would (hitting back, Riposte), but your creature takes none. |
| **Heal fully** | Heal up to the creature's full Health. |
| **Return to hand** (Spring Tide) | The enemy creature goes back to its owner's hand at this Round's Level; anything held drops to the Market as usual. |

**Other card details:**
- **Ruk's Triumph** ("this becomes Active") works like any "becomes Active", reading 52 included.
- **Aveline's On Dawn** heals the creatures beside it on its owner's side, as Inspire defines "beside" (stage B1).
- **Oriel's Rally (Tideborn)** and **Harvest Festival's Favour (a Halfling)** use the existing Rally and Favour rules.
- **Spring Tide's Favour** raises the Level limit from 3 to 5.
- **"Exerted: On Summon"** (Vaelith) and **"Prime: Exerted:"** (Vaelith's Prime): both conditions must hold.

## 3. The AI
- The AI plays every new card through `legalActions`. That includes:
  - Foresee choices;
  - which card to return from the Released Pile;
  - aiming Spring Tide and Volley;
  - holding Sanctuary for a big attack;
  - building toward The Realms United with mixed Realms.
- Run 300 random-deck AI matches to catch crashes and stuck states.

## 4. Effects
At the Firebolt template's standard, from the painted kit:
- **Foresee:** cards fanning up from the deck, with a soft glow.
- **Return from the Released Pile:** a ghostlight rise.
- **Frost Lance and Kestra's freezes:** ice shards and frost crust.
- **Nessa's guard-strip:** the Shield or Ward cracking away.
- **Stormcrest:** the lightning fork.
- **Boulderback's throw:** earth burst and debris.
- **Volley:** arrows.
- **Sanctuary:** the holy dome.
- **Spring Tide:** water surge.
- **Stampede:** dust burst and speed streaks.

## 5. Finishing
- **Tests** for every rule above, both new Quest kinds, and data validation of all 122 deck cards.
- **Checks:**
  - neat-text and contrast for every new card at every Level and size;
  - layout and real-input checks at 1920×1080, 1366×768 and 1280×720, including a Foresee choice and a Released Pile return by real input;
  - the Library filters;
  - the online two-browser check.
- **A contact sheet** of all 60 Batch 2 cards plus Halden, Saelin, Aelinor and The Weeping Mere.
- **Screenshots:**
  - a Foresee choice;
  - Mott returning a card;
  - Nessa stripping a Shield;
  - Sanctuary blocking an attack;
  - The Realms United completing.
- Commit and push to `main` with a build-log entry. Report as usual, with readings in `docs/03` and the rulebook.
