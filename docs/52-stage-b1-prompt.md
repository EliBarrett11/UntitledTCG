# Stage B1: New Cards Batch 2, set 1 (prompt)

Stage B1. **Run after stage U2.** Read first:
- `docs/23-card-design-principles.md` and `docs/43-v1-lists.md` (the approved V1 lists, keywords and triggers);
- the approved set: `docs/45-new-cards-batch-2-set-1.md`;
- its art notes: `docs/46-art-prompts-batch2-set1.md`.

Every card and rule in docs/45 is approved by Elliott. Add them to the game exactly as written.
- **No balancing:** Elliott play-tests the pool raw first (Balance Patch 1 comes after Batch 2).
- **"The first deck"** stays unchanged.
- **Data stays the source of truth:** card text and stats live in `docs/cards.json` only, generated into `src/data` by `tools/buildcards.mjs`. Monster stats are entered on the curve (the "Curve" column); the +1 Attack / +2 Health Monster bonus is added by the build, never typed.
- Sets 2–4 of Batch 2 (`docs/47`, `docs/49`, `docs/51`) come in later stages as their art arrives. Don't add them yet, but build each new keyword and trigger so the later sets only need data.

## 1. The cards
- **15 new deck cards:**
  - 5 Character series: Snikkit, Neris, Hester, Brakka, Tobin;
  - 3 Monster series: the Frosthewn (Giant), the Cairnlight (Spirit), the Gloamtide (Horror);
  - 2 Actions: Blood Pact, Wild Growth;
  - 1 Event: The Long Winter;
  - 2 Items: Wraithbone Charm (Uncommon), Tidebrew Tonic (Common), each with its rarity;
  - 1 Location: The Rimefields;
  - 1 Campaign: The Barrow Vigil (Side-Quest), with its Campaign Creature, Halden, the Barrow Warden.
- **New affiliations:**
  - ancestries Goblin and Tideborn;
  - classes Warlock and Druid;
  - Monster kinds Giant, Spirit and Horror.
  
  Each needs a Library filter value, Codex entries and tips, like the others.
- **Realms:** every new creature has its Realm from docs/45.
- **Art:** all 32 images are in `assets/cards-v3/<id>.jpg`, each with its crop centre in `assets/cards-v3/crops.json`. The ids are listed in docs/46.
  - Cut the card crops with `tools/artcrops.py`.
  - Give The Rimefields its tile focus point, picked by eye as in stage A, in `docs/cards.json`.
  - Any image that fails shows the Art Pending panel.
- **The Market:** its pool now holds 10 Items (reading 61), with the two new ones at their rarities.

## 2. The new keywords and triggers (engine, with tests for each)
These are the approved texts from docs/43. Each gets a keyword tip and a Codex entry in the same plain style as the others.

| Keyword or trigger | Meaning |
|---|---|
| **Veiled** | It can't be attacked until it has attacked or used an ability (reading c). |
| **Drain** | Damage it deals to a creature heals it by the same amount, including the damage it deals when it hits back. |
| **Regrow X** | At each Dawn, it heals X (at the Dawn healing step). |
| **Inspire X** | The creatures beside it on your side have +X Attack. "Beside" means the next space on either side; for a 2-lane creature, the spaces beyond each of its ends. |
| **Cleave** | When it attacks a creature, it also deals 1 damage to each enemy creature beside that one (on the target's side, as for Inspire). |
| **Triumph** | Resolves just after this creature's attack defeats a creature. |
| **On Wounded** | Resolves each time it takes damage and survives. |
| **Conquest** | Resolves at Dusk when its owner dominates its Location, after dominance is scored. |
| **Exerted:** (a prefix, like Prime:) | The line works only if Exert was spent to play that card. See section 3 for how Exert is spent. |

**The rules from docs/45:**
1. **Quest kind "Prime summons":** "Summon N creatures at their Prime" counts each creature its owner summons at its Prime Level. Campaign Creatures count: they're always Prime.
2. **Drain can heal your Warlord** (Hester's Prime): it removes that much damage from your Warlord, never below 0 damage taken.
3. **"Exerted:" on Actions** (Blood Pact): the same as on creatures, for that play of the card.

**Other card details:**
- **The Long Winter's Favour** names a Realm (reading 60): "a Frostmarch creature" means a creature of yours whose Realm is the Frostmarch.
- **The Rimefields** gives every creature there Chill.
- **"For good"** (Neris's Prime, Wild Growth, Tidebrew Tonic) gives a lasting keyword. A lasting Regrow stacks with a printed one: Regrow 1 and Regrow 1 make Regrow 2.

## 3. Readings to build and list for Elliott's approval
- **a. How Exert is spent for "Exerted:".** Today Exert only covers a shortfall (Base Energy is spent first), so "Exerted:" would work only when you're short of Energy. Build this instead: **when you play a card with an "Exerted:" line, you may choose to pay 1 or more of its cost with Exert** even if Base Energy would cover it. The Exert then goes to Exhaust as usual.
  - The Summon or play action offers both choices through `legalActions` ("Play" and "Play, Exerted"), and the interface shows the second as a clear option with the Exert icon.
  - Paying for a shortfall with Exert also counts as Exerted.
- **b. Veiled and guards.** A Veiled creature doesn't guard: its Shield or Ward starts working once it's no longer Veiled. (A guard forces attacks onto itself, which Veiled forbids.)
- **c. What ends Veiled:** only attacking. Creatures have no other actions, and On Attack is part of the attack. A creature made Veiled by an effect (Smoke and Mirrors, in set 2) follows the same rule.
- **d. Cleave and On Attack together** (Cairnlight Shade has On Attack): the On Attack resolves first, then the attack's damage and Cleave's damage at the same moment.
- **e. Trigger order** for new triggers that happen together (for example two On Wounded from one Cleave): the same fixed order as stage N: the active player's first, then left to right.

## 4. The AI
- The AI plays every new card through `legalActions`. That includes:
  - choosing "Exerted" when it's worth it;
  - placing creatures with Inspire next to its best attackers, and keeping its creatures spread out against Cleave;
  - attacking around Veiled creatures.
- **Evaluation:** Drain is worth more Health in a trade; Regrow is healing over time; On Wounded rewards being hit; Conquest values holding its Location to Dusk.
- Run 300 AI-versus-AI matches with random legal decks from the full pool, purely to catch crashes and stuck states. Don't report win rates.

## 5. Effects
Every new keyword and trigger gets a readable cue at the standard of the Firebolt template (`docs/vfx-template/`), using the painted kit in `assets/vfx/`:
- **Veiled:** a soft shadow-veil shimmer over the token; it falls away the moment it attacks.
- **Drain:** a dark crimson stream from the damaged creature back into the drainer.
- **Regrow:** small green leaves and a soft heal glow at Dawn.
- **Inspire:** a thin gold link from the inspirer to each creature beside it; a small pulse when it's summoned.
- **Cleave:** a sweeping arc that carries on into the creatures beside the target.
- **Triumph:** a short gold burst on the creature after its kill.
- **On Wounded:** a flash and a small surge as the trigger resolves.
- **Conquest:** a banner-gold pulse at Dusk.
- **Exerted:** the Exert lightning flares on the card as it's played.

Keep them within the existing timing budgets. Two new textures are coming for these (`docs/54-vfx-textures-batch2.md`): `vfx-siphon-stream` for Drain and `vfx-war-banner` for Conquest and Inspire's pulse. Use them if they're in `assets/vfx/`; if not yet, fall back as docs/54 says and note it. If any other cue needs a texture the kit doesn't have, list it in the report.

## 6. Finishing
- **Tests** for every keyword, trigger and rule above, every reading, the new Quest kind, and data validation of every deck card.
- **Checks:**
  - neat-text and contrast for every new card at every Level and size (the new keywords make some type lines longer);
  - layout and real-input checks at 1920×1080, 1366×768 and 1280×720, including playing a card "Exerted" by real input;
  - the Library filters with the new affiliations;
  - the online two-browser check.
- **A contact sheet** of the 15 new cards and Halden.
- **Screenshots:**
  - a board with the new cards;
  - Inspire's links;
  - a Veiled creature, before and after it attacks;
  - Hester played "Exerted";
  - Cleave hitting three creatures;
  - The Barrow Vigil completing.
- Commit and push to `main` with a build-log entry. Report as usual, with readings in `docs/03-look-and-feel.md` and the rulebook.
