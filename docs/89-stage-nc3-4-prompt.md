# Stage NC3-4: New Cards Batch 3, set 4 (prompt)

Stage NC3-4. **Run after NC3-3** (`docs/86`). It adds the 12 cards and two tokens of `docs/87`, approved by Elliott on 7 December 2026.

**The art is done:**
- 20 images in `assets/cards-v3/`, each named by its id in `docs/88`;
- crops in `crops.json`;
- contact sheet: `docs/mockups/style-test/batch3-set4-crops.png`.

Run `tools/artcrops.py` to write the game crops.

**The two tokens take a crop of another card's image**, as the Sapling and Militia do (NC3-2). `crops.json` has an entry for each, with `art` (the source image), `cardX` and `focusY`:
- `thrall`: from `gravebind-necromancer` (the two Thralls on the left);
- `cinderwasp`: from `cinderwasp-brood` (the large wasp on the right).

## 1. Rules (rulebook)
Add the ten rules from `docs/87` section 3 as readings:
1. "Whenever another creature of yours is defeated" (Vesna);
2. "Once each Round";
3. Undying given by a card is a fresh Undying;
4. On Wounded, once for each hit;
5. "An empty space beside it" (the Cinderwasp);
6. Territorial;
7. Hex of Forgetting;
8. Last Rites;
9. Victors' Feast;
10. The Riven Spire.

Add the new categories **Necromancer** (a Class) and **Swarm** (a Monster Kind) to the vocabulary in `docs/00-START-HERE.md` section 3, and to every list of Classes and Kinds in the game (the Library's filters, the Codex, trait checks).

## 2. Cards
Add the 12 cards, and the Thrall and Cinderwasp tokens, to `docs/cards.json` exactly as `docs/87` gives them:
- Levels, forms, costs and stats;
- speeds, guards, attack kinds and Prime Levels;
- Realms, traits and rarities;
- modes, Releases and Favours;
- prices, widths and Rounds.

**Build the behaviour in the engine:**
- **Vesna:**
  - a Thrall in the defeated creature's space, once each Round, tokens counted;
  - each form's Thrall (1/1, then 2/1, then 2/1 with Undying);
  - no Thrall, and no use of the Round's one, when there's no room.
- **Skreel:**
  - On Wounded for each hit he survives;
  - the Warlock's +1 Attack for good;
  - the Hexlord's Frenzy.
- **The Cinderwasp:**
  - On Wounded creates Cinderwasps beside it, using "beside" as Inspire does;
  - the Hive fills each empty space beside it.
- **The Tor Giant:** Territorial at Dusk, after dominance, with tokens counting as creatures of yours.
- **Grave Pact and Updraft:** all three modes. Undying given by a card is a fresh one.
- **Hex of Forgetting:**
  - the enemy chooses the card;
  - with the Favour, you see their hand and choose;
  - a card Released this way triggers its owner's "Each time you Release a card".
- **Last Rites:** a gained On Defeat that "loses its abilities" removes. It can't target a token.
- **Victors' Feast:** a delayed draw at the next Dusk, after dominance.
- **Heartwood Seed and Viper's Kiss.**
- **The Riven Spire:** every attack in it is Arcane, whatever the attacker or its Item says.

**Pricing:** add the new prices from `docs/87` section 3 to `docs/balance/values.json`, and make the audit price the new cards. Every new line should be within ±0.5 VP. Report any that aren't; don't change the cards.

**The AI must use every new effect sensibly through `applyAction`.** For example:
- it keeps Vesna back while its other creatures trade;
- it lets Skreel and the Cinderwasp take hits they survive;
- it leaves the Tor Giant alone in a Location when it can;
- it plays Hex of Forgetting when the enemy holds few cards, and saves Grave Pact's React for a creature about to fall;
- it moves Shield creatures out of The Riven Spire and Ward creatures into it.

**No hidden information.** Hex of Forgetting's Favour shows the enemy's hand to the player who played it, only while they choose. The AI may use that look only through what the game state records for it.

## 3. Effects
Use the existing kit:
- **A Thrall rising:** an earth-burst with bone-shards and pale ghostlight-flames.
- **Cinderwasps:** ember particles (noise-embers and sparks) burst from the Cinderwasp as each token appears. Venom drips on a Venom hit.
- **Skreel's On Wounded:** teal rune-glyphs flare across him.
- **Territorial:** at Dusk, a low earth-burst under the Tor Giant as it grows.
- **Grave Pact:** pale green ghostlight curls around each creature given Undying.
- **Updraft:** a wind-gust with leaves lifts the creature.
- **Hex of Forgetting:** the Released card burns away into violet ash.
- **Last Rites:** a soft holy-motes glow when the On Defeat draw triggers.
- **Victors' Feast:** a warm laurel-wreath flash at Dusk with the draw.
- **Heartwood Seed:** a leaf-bloom at Dawn on its holder.
- **The Riven Spire:** a violet arcane-ribbon over every attack in it.

If one of these truly needs a new texture, say so; otherwise build it from what exists.

## 4. Tests
- **Data:** every new card and token matches `docs/87`, and every card has a rarity.
- **Rules:**
  - Vesna: tokens counted; once each Round; no room; each form's Thrall; the Prime Thrall's Undying;
  - Skreel: two hits in one turn trigger twice; the Frenzy bonus;
  - the Cinderwasp: one empty space, two, none; a 2-lane Monster's "beside";
  - Territorial: alone, not alone, a token of yours there;
  - Grave Pact and Updraft: three modes each; Undying given again after it was used;
  - Hex of Forgetting: an empty hand; the Favour; Ysra triggering for the enemy;
  - Last Rites: the draw on defeat; lost to "loses its abilities"; no token target;
  - Victors' Feast: draws at Dusk for each dominated Location, the Last Battle included;
  - Heartwood Seed's Dawn growth, and Viper's Kiss until Dusk;
  - The Riven Spire: a Martial attack against a Shield and against a Ward.
- **Audit:** the new cards' lines.
- **The full suite.**

## 5. Finishing
Follow CLAUDE.md's "Finishing a stage", with a build-log entry. The report should cover:
- how long the stage took;
- the readings needing Elliott's approval;
- the audit lines;
- screenshots:
  - each creature on its full card at two Levels;
  - Thralls on the board after a defeat;
  - Cinderwasps spreading from a wounded Hive;
  - The Riven Spire on the board;
- the play link.
