# Stage NC4: New Cards Batch 4, 24 cards (prompt)

Stage NC4. **Run after NC3-4** (`docs/89`). It adds the 24 cards of `docs/90`, approved by Elliott on 8 December 2026.

**The art is done:**
- 40 images in `assets/cards-v3/`, each named by its id in `docs/91`;
- crops in `crops.json`;
- contact sheet: `docs/mockups/style-test/batch4-crops.png`.

Run `tools/artcrops.py` to write the game crops.

## 1. Rules (rulebook)
Add the seven rules from `docs/90` section 4 as readings:
1. "Each time you play an Action";
2. the enemy losing Gold;
3. "holding an Item";
4. auras on creatures beside it;
5. "its attacks are Arcane";
6. Landslide;
7. Shield "until the next Dusk".

Add the four new categories to the vocabulary in `docs/00-START-HERE.md` section 3, and to every list of Classes, Races and Kinds in the game (the Library's filters, the Codex, trait checks):
- **Merchant** (a Class);
- **Stoneborn** (a Race);
- **Fey** (a Monster Kind);
- **Leviathan** (a Monster Kind).

## 2. Cards
Add the 24 cards to `docs/cards.json` exactly as `docs/90` gives them:
- Levels, forms, costs and stats;
- speeds, guards, attack kinds and Prime Levels;
- Realms, traits and rarities;
- modes, Releases and Favours;
- prices, widths and Rounds.

**Most of the cards use ops the engine already has.** The new pieces are:
- **Torva's trigger, "each time you play an Action":** any mode, a React included, once per Action, after it resolves. A cancelled Action still counts.
- **Gold loss** (Rusk): never below 0. "You gain 1" happens even if the enemy had none.
- **Auras on your creatures beside it** (the Bastion Golem): Health and Shield given while the Golem is on the field. When it leaves, the Health goes, and a creature at 0 Health is defeated.
- **A creature's attack kind set to Arcane for good** (Runeburst's Adapt). A held Item that sets the attack kind wins while it's held.
- **Pip's Dawn:** a creature of yours holding an Item gets +1 Attack (each of them, for the Guildmaster).
- **Landslide:** damage to both sides at once.

**Pricing:** add the new prices from `docs/90` section 4 to `docs/balance/values.json`, and make the audit price the new cards. Every line should be within ±0.5 VP. Report any that aren't; don't change the cards.

**The AI must use every new card sensibly through `applyAction`.** For example:
- it plays Actions while Torva is out;
- it keeps creatures beside the Bastion Golem;
- it gives Items to creatures when Pip is out;
- it attacks with Rusk when the enemy has Gold to lose;
- it plays Landslide only when it hurts the enemy more than itself;
- it moves creatures holding Items into The Silver Market.

## 3. Effects
Use the existing kit:
- **Gold** gained and lost: coins flying.
- **Orra's Dusk Shield:** shield sigil and armour plates.
- **The Gloamsprite's touch:** a ghost-veil, then lost abilities greyed out as usual.
- **The Thunderhead's Dawn strike:** a lightning fork.
- **The Vastwing:** a wind-gust with leaves as it arrives, and a heal-bloom for Regrow at Dawn.
- **The Bastion Golem's aura:** a shield sigil on its neighbours.
- **Torva's trigger:** rune-glyphs flaring blue.
- **Runeburst:** an arcane lance.
- **Hexfire:** shadow wisps.
- **Landslide:** an earth burst and debris.
- **Smoke Pellet:** smoke puffs.
- **The Stormspire:** wind ambience.

If one of these truly needs a new texture, say so; otherwise build it from what exists.

## 4. Lean checks (Elliott, 8 December 2026)
This section replaces item 3 of CLAUDE.md's "Finishing a stage" for NC4. CLAUDE.md itself is unchanged.
- **Run in full:** the test suite, the audit, and the cardtext and cardcontrast checks.
- **Layout:** run only the scenes that show what this stage added:
  - the new cards in hand, on the full card and on the board;
  - a Bastion Golem with neighbours;
  - Torva after an Action;
  - Rusk's Gold steal;
  - Landslide;
  - the two new Locations.

  Run them at 1366×768 only, plus 1280×720 for any scene with a lot of text.
- **Real input:** one realinput run that plays the new cards through real clicks. Skip the other real-input suites.
- **Effects:** only the new effects in section 3.
- **Failures that already happen on main** (from earlier build logs): note them and move on. Don't re-run them on main to compare unless this stage touched that area.
- **Screenshots:** one per new creature (its full card at Prime), plus the Golem's aura, The Silver Market and Landslide. No more.

## 5. Tests
- **Data:** every new card matches `docs/90`, and every card has a rarity.
- **Rules:**
  - Torva's trigger: a React, a cancelled Action, two Actions in one Round;
  - Gold loss at 0 and at 1;
  - Pip with no creature holding an Item, and the Guildmaster with two;
  - the Golem's aura given, and taken away (a neighbour defeated by losing it);
  - Runeburst's Arcane against a Shield, and with a held attack-kind Item;
  - Landslide's defeats on both sides, with and without the Favour;
  - Orra's Shield lasting to the next Dusk;
  - the Gloamsprite Monarch beside a target;
  - the Thunderhead at Dawn with nothing across;
  - the Vastwing's Regrow;
  - each Action's three modes and each Event's Favour.
- **Audit:** the new cards' lines.

## 6. Finishing
Follow CLAUDE.md's "Finishing a stage", with section 4 in place of its item 3, and a build-log entry. The report should cover:
- how long the stage took;
- which checks were skipped;
- the readings needing Elliott's approval;
- the audit lines;
- the screenshots listed in section 4;
- the play link.
