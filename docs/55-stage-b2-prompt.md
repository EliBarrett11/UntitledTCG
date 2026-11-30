# Stage B2: New Cards Batch 2, set 2 (prompt)

Stage B2. **Run after stage B1.** Read first:
- `docs/47-new-cards-batch-2-set-2.md`, the approved set;
- its art notes, `docs/48-art-prompts-batch2-set2.md`;
- stage B1's prompt (`docs/52`) and its readings, since this stage builds on them.

Everything in docs/47 is approved by Elliott. Add it to the game exactly as written, with the same rules as stage B1:
- no balancing, and "the first deck" unchanged;
- card data only in `docs/cards.json`, with Monster stats entered on the curve and the Monster bonus added by the build.

## 1. The cards
- **15 new deck cards:**
  - 6 Character series: Maelis, Grizzik, Faelan, Caddoc, Durgan, Vix;
  - 2 Monster series: the Cogforged (the first Construct), the Cinderborn (Elemental);
  - **The Mere-Queen**, Legendary Spirit, with her 2-lane Location **The Weeping Mere** (never in a deck);
  - 2 Actions: Siege Ladders, Smoke and Mirrors;
  - 1 Event: Eruption;
  - 1 Item: Banner of the Crownlands (Rare);
  - 1 Location: The Glass Dunes;
  - 1 Campaign: The Drowned Fleet (mid-length), with its Campaign Creature, Saelin, Captain of the Drowned Fleet.
- **New affiliation:** the Construct Monster kind, with its filter value, Codex entry and tip.
- **Art:** all 33 images are in `assets/cards-v3/<id>.jpg`, each with its crop centre in `crops.json`.
  - Cut the crops with `tools/artcrops.py`.
  - Give The Glass Dunes and The Weeping Mere their tile focus points, as in stage A.
- **The Market** pool grows to 11 Items.

## 2. New keywords and rules (engine, with tests for each)
| Keyword or rule | Meaning |
|---|---|
| **Overrun** | When its attack defeats a creature, the damage left over goes to the enemy Warlord, and earns Renown as Warlord damage does. |
| **Shroud** | Enemy Actions, Events and Items can't target it. Effects that don't target (for example "each enemy creature in a Location") still reach it. |
| **Siege X** | It deals +X damage when it attacks the enemy Warlord. It stacks with Overrun's leftover damage only through the attack itself: Siege adds to an attack on the Warlord, not to Overrun's overflow. |
| **New Quest kind: place Locations** | "Place N Locations" counts each Location its owner places. A Legendary's own Location doesn't count. |
| **"Can't be healed"** (The Weeping Mere) | Healing, Regrow and Drain do nothing to creatures there, except the Mere-Queen herself. |

**Other card details:**
- **Faelan's Prime** ("each of your creatures in its Location becomes Active") also thaws Frozen creatures, as any "becomes Active" does (reading 52).
- **Vix's Cinderlord** has "Prime: Armour 1" at Level 5 only; Level 6 has no Armour.
- **Durgan's Rally (Dwarf)** counts any Dwarf creature summoned on your side, Campaign Creatures included.
- **Grizzik's On Summon** hits each enemy creature in its own Location; summoned in the Wilds, it hits the enemy creatures in the Wilds.
- **The Mere-Queen's On Summon** gives −1 Attack for good to each enemy creature in her Location; Attack never goes below 0.
- **Smoke and Mirrors** makes creatures Veiled using stage B1's Veiled rules (readings b and c).
- **Eruption's Favour** names a Realm (the Emberwastes), as The Long Winter does.

## 3. The AI
- The AI plays every new card through `legalActions`. That includes:
  - placing The Mere-Queen;
  - aiming Grizzik's On Summon at a crowded Location;
  - using Overrun and Siege against a low Warlord;
  - avoiding target spells against Shroud creatures.
- Run 300 random-deck AI matches to catch crashes and stuck states.

## 4. Effects
At the Firebolt template's standard, from the painted kit (`docs/54` lists which texture serves which cue):
- **Overrun:** the attack carries through the defeated creature in a shockwave and lands on the Warlord.
- **Siege:** a heavier impact with debris on the Warlord.
- **Shroud:** a distinct shimmer, tinted so it doesn't read as Ward. If it still looks like Ward, say so in the report and the design chat will supply a texture.
- **The Mere-Queen:** her arrival dims the Location; The Weeping Mere greys out any heal there.
- **Grizzik's bombs and Eruption:** fire bursts, debris and scorch marks.
- **Inspire and Siege Ladders:** the war banner.

The two new textures are in `assets/vfx/`: `vfx-siphon-stream` for Drain and `vfx-war-banner` for Conquest and Inspire. If stage B1 used fallbacks for them, swap them in now.

## 5. Finishing
- **Tests** for every keyword and rule above, the new Quest kind, and data validation of every deck card.
- **Checks:**
  - neat-text and contrast for every new card at every Level and size;
  - layout and real-input checks at 1920×1080, 1366×768 and 1280×720;
  - the Library filters;
  - the online two-browser check.
- **A contact sheet** of the new cards, The Weeping Mere and Saelin.
- **Screenshots:**
  - The Mere-Queen and The Weeping Mere on the board;
  - an Overrun into the Warlord;
  - a Shroud creature refused as a spell target;
  - Grizzik's On Summon;
  - The Drowned Fleet completing.
- Commit and push to `main` with a build-log entry. Report as usual, with readings in `docs/03` and the rulebook.
