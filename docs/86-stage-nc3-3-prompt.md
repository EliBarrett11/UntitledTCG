# Stage NC3-3: New Cards Batch 3, set 3 (prompt)

Stage NC3-3. **Run after CL1** (`docs/83`), so the new creatures are built on the updated card: textured stat tabs, the held-Item socket and the Monster "LVL" coin. It adds the 12 cards of `docs/84`, approved by Elliott on 7 December 2026.

**The art is done:**
- 20 images in `assets/cards-v3/`, each named by its id in `docs/85`;
- crops in `crops.json`;
- contact sheet: `docs/mockups/style-test/batch3-set3-crops.png`.

Run `tools/artcrops.py` to write the game crops.

## 1. Rules (rulebook)
Add the ten rules from `docs/84` section 3 as readings:
1. "Each time you Release a card";
2. "The first time each Round";
3. "Whenever another creature in its Location is defeated";
4. "Defeat" (Shatter);
5. Shatter's React;
6. Light Fingers;
7. the Cursed Crown, an Item you give to an enemy creature;
8. seeing the enemy's hand;
9. The Watchtower's "dominated it";
10. the Grappling Hook's pull.

## 2. Cards
Add the 12 cards to `docs/cards.json` exactly as `docs/84` gives them:
- Levels, forms, costs and stats;
- speeds, guards, attack kinds and Prime Levels;
- Realms, traits and rarities;
- modes, Releases and Favours;
- prices, widths and Rounds.

**Build the behaviour in the engine:**
- **Ysra:** On Retain, the "each time you Release" Attack gain (any reason, once per card), and the Oracle's first-Release draw, which resets at Dawn.
- **Tamber:** each form's Conquest; the Warden's reaches every creature of yours in its Location.
- **Thalen:** Chill and Cleave as they already work; the Deadeye's +3 damage against a Frozen target.
- **The Ravener:** it counts defeats of other creatures in its Location (both sides, tokens included), and nothing while it is in the Wilds.
- **Shatter:** all three modes. The React freezes the attacker after the attack resolves.
- **Muster:** all three modes, using the Militia token from NC3-2. The React's Militia goes beside the creature being attacked. If no space is empty there, it can't be played.
- **Light Fingers:** the Item moves with its bonuses; Shroud blocks it; no creature of yours means it can't be played.
- **The Cursed Crown:** bought, then given to an enemy creature with no Shroud and no Item. You gain the Renown when that creature is defeated.
- **Intercepted Letter:** the enemy's hand is shown until your next action.
- **The Grappling Hook** and **The Watchtower.**
- **Veteran's Counsel:** Hone 2, and its Favour.

**Pricing:** add the new prices from `docs/84` section 3 to `docs/balance/values.json`, and make the audit price the new cards. Every new line should be within ±0.5 VP. Report any that aren't; don't change the cards.

**The AI must use every new effect sensibly through `applyAction`.** For example:
- it gives the Cursed Crown to the enemy creature most likely to be defeated soon, or to its strongest attacker;
- it saves Shatter's Adapt or Strat for Frozen creatures worth defeating;
- it plays Light Fingers on the best Item it can take;
- it keeps Ysra's Patient form on the board to collect On Retain;
- it holds The Watchtower to draw.

**No hidden information.** Intercepted Letter shows the enemy's hand to the player who played it, for as long as `docs/84` says. The AI may use that look only through what the game state records for it. It must not see any other hidden card.

## 3. Effects
Use the existing kit:
- **The Grappling Hook:** use the new `vfx-rope-hook` texture (`docs/84` section 5). The hook flies from its holder to the target, then the rope draws the target across to the empty space.
- **Ysra:** each Release sends a small wave of light into her Attack. The Oracle's draw adds a glint of a shell-card.
- **Tamber:** at Dusk, a banner-gleam on him and, for the Warden, on each creature it boosts.
- **The Deadeye:** an ice-shard burst on a Frozen target.
- **The Ravener:** a violet pulse travels from each defeat to it, and its spine lights flare.
- **Shatter:** the Frozen creature cracks and bursts into ice shards; the Strat does this across the Location.
- **Muster:** Militia march in, as in NC3-2.
- **Light Fingers:** the Item slides from the enemy's socket to yours.
- **The Cursed Crown:** purple smoke curls round the socket of the creature holding it.
- **Intercepted Letter:** the enemy's cards turn face up briefly, then turn back.
- **The Watchtower:** its beacon flares at Dawn for the player who draws.

If one of these truly needs a new texture, say so; otherwise build it from what exists.

## 4. Tests
- **Data:** every new card matches `docs/84`, and every card has a rarity.
- **Rules:**
  - Ysra: On Retain; the Release trigger for each reason (an Event's cost and Releasing at Dusk), once per card; the Oracle's draw once a Round;
  - Tamber's three Conquests;
  - the Deadeye's bonus with a Frozen and an unfrozen target;
  - the Ravener: both sides, tokens, not itself, nothing in the Wilds;
  - Shatter's three modes, with On Defeat and Undying applying;
  - Muster's three modes, Militia removed at Dusk or staying;
  - Light Fingers: bonuses move, Shroud, no creature;
  - the Cursed Crown: Shroud, a creature already holding an Item, the Renown on defeat;
  - Intercepted Letter: the hand is shown, then hidden again;
  - The Watchtower: dominated, not dominated, placed this Round;
  - the Grappling Hook: pull, no empty space, an attack on the Warlord.
- **Audit:** the new cards' lines.
- **The full suite.**

## 5. Finishing
Follow CLAUDE.md's "Finishing a stage", with a build-log entry. The report should cover:
- how long the stage took;
- the readings needing Elliott's approval;
- the audit lines;
- screenshots:
  - each creature on its full card at two Levels;
  - the Cursed Crown in an enemy creature's socket;
  - the Grappling Hook's pull;
  - Shatter's Strat;
  - The Watchtower on the board;
- the play link.
