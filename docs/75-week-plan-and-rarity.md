# Week plan and rarity (proposal for Elliott's approval, 6 December 2026)

## 1. Elliott's decisions today
- **Rarity:**
  - Every card has one of four tiers: **Common, Rare, Epic or Legendary**.
  - Rarity sets how many copies a deck may hold: **Common 3, Rare 2, Epic 1, Legendary 1.** This replaces "at most 2 copies" and the Legendary rule in section 4.
  - **Locations follow the same rule.**
  - **Campaigns keep 1 copy each and the 0–3 cap;** their rarity is shown for collecting.
  - Rarity never sets power: every card is balanced by the same value model whatever its tier.
- **Pass:** neither player may Pass as their **first action of a Round**, unless they have no other action they can take (Retain alone doesn't count).
- **Pace:** Normal goes back to its pre-FX1 durations. FX1's effects playing together and its tighter defeats stay.

## 2. The rarity of today's cards (needs approval)
**How I chose:** rarity follows how unusual and creative a card's effect is, not how strong it is.
- **Common:** one clear idea, such as a keyword, a simple On Summon, or a plain stat passive.
- **Rare:** two parts working together, or a trigger with a condition.
- **Epic:** an effect that bends a rule or opens a strategy of its own (Released Pile returns, Drain into Renown, cancelling an attack, stripping guards).
- **Legendary:** the three Legendary Monsters. For Campaigns, which are display-only, the tier follows length: Side-Quests are Rare, Mid-length Epic, Long Legendary.

**Totals:**
- **Deck cards:** 40 Common, 48 Rare, 20 Epic and 3 Legendary.
- **Campaigns:** 3 Rare, 3 Epic and 3 Legendary.

The data is in `docs/balance/rarity.json`.

| Type | Common (3 copies) | Rare (2) | Epic (1) | Legendary (1) |
|---|---|---|---|---|
| Character | Aveline, Bramwell, Brenna, Caddoc, Corvin, Fennick, Gorran, Gorza, Ilyra, Maelis, Neris, Pell, Quill, Snikkit, Tamsin | Brakka, Durgan, Elowen, Faelan, Garrick, Grizzik, Grusha, Hilde, Kestra, Maren, Oriel, Posy, Ruk, Tilda, Tobin, Vaelith | Hester, Mott, Nessa, Vessa, Vix | – |
| Monster | Bramblehog Tusker, Brassbound Guardian, Cairn Dread Lord, Cogforged Colossus, Gloomfang Alpha, Ironclaw Warbear, Mirefang Broodmother | Barrow Lord, Boulderback Titan, Cinderborn Inferno, Elder Stonehide, Fathomless Dread, Frosthewn Jarl, Mossback Ancient, Skyreach Stormwing, Stormcrest Dragon | Cairnlight Revenant, Gloamtide Horror, Rime Colossus, Rimebound Frost-King | The Ashen Wyrm, The Deepmaw, The Mere-Queen |
| Action | Firebolt, Frost Lance, Mending Prayer, Parry, Second Wind, Shield Wall | Foresight, Hunter's Snare, Night Raid, Siege Ladders, Smoke and Mirrors, Volley, Wild Growth | Blood Pact, Chain Lightning, Glass Veil, Sanctuary | – |
| Event | Call to Arms, Harvest Festival, Knives in the Dark, Market Day, War Drums | Desperate Gambit, Rumour of Treasure, Stampede, The Long Winter | Eruption, Spring Tide | – |
| Item | Draught of Vigour, Healer's Salve, Tidebrew Tonic, Whetstone | Banner of the Crownlands, Flask of Wildfire, Runed Blade, Tower Shield, Venomglass Dagger, Warhorn of the Vanguard, Wraithbone Charm | Cinderfeather Amulet, Hoarfrost Wand, Scroll of Recall | – |
| Location | Gallows Hill, Ironroot Pass, The Sunlit Shrine | Emberfall Ruins, Mistveil Marshes, The Glass Dunes, The Rimefields, The Thundering Plains | Stormbreak Crags, The Hollow Hills | – |
| Campaign | – | The Barrow Vigil, The Bounty Board, The Smuggler's Run | The Drowned Fleet, The Grove Accord, The Siege of Greywater | Lady Corwen's Commission, The Ember Crown, The Realms United |

**Items' Market Stock** follows the new tiers: Common 8 turns, Rare 5, Epic 3. They used to be Common 8, Uncommon 6, Rare 4, Epic 3, and Uncommon no longer exists. That's a reading for Elliott's approval.

## 3. The week
1. **Stage PT1, play-test fixes** (prompt: `docs/76`):
   - clear feedback when a React changes your action;
   - readable attack-kind and guard marks, with new icon art (section 4);
   - the pace restored;
   - the opening-Pass rule;
   - the rarity system.
2. **New cards, in sets of about 20 art prompts each.** A Character or Monster series needs 3 pictures (one per form); every other card needs 1.
   - **Each set:** I design it from the pool review's gaps (`docs/74`, Position, Levels and Prime, dominance and Renown defence first), Elliott approves it, I write its art prompts, Elliott sends the 20 images, and I process them and write its build prompt.
   - **Timing:** one set's build runs while the next set is designed, so new cards land between every other session.
3. **Effects:** each new-cards set's build prompt says which effects its cards need, using the existing kit. New textures only if one is truly missing.

## 4. Art prompts: four mark icons (for PT1)
These replace the small attack-kind and guard symbols. Make each one square, centred on a plain flat dark background; the coding session cuts it out.

1. **Martial** (weapon attacks): *A painted fantasy emblem icon: a single steel longsword crossed over a war axe, bold silhouette, worn gilded bronze rim in a circle, warm torchlight, rich oil-paint texture, crisp readable shape at small size, centred, plain flat dark background, no text.*
2. **Arcane** (spell attacks): *A painted fantasy emblem icon: a glowing violet eight-pointed rune star with faint swirling sparks, inside a worn gilded bronze circular rim, rich oil-paint texture, crisp readable shape at small size, centred, plain flat dark background, no text.*
3. **Shield** (guards against Martial attacks): *A painted fantasy emblem icon: a sturdy kite shield of riveted steel with a polished boss, inside a worn gilded bronze circular rim, warm light, rich oil-paint texture, crisp readable shape at small size, centred, plain flat dark background, no text, no heraldic symbols.*
4. **Ward** (guards against Arcane attacks): *A painted fantasy emblem icon: a shimmering pale-blue circle of interlocking runes forming a protective barrier, inside a worn gilded bronze circular rim, soft glow, rich oil-paint texture, crisp readable shape at small size, centred, plain flat dark background, no text.*
