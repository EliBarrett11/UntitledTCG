# Stage PT1: play-test fixes and rarity (prompt)

Stage PT1. It covers last week's play-test feedback and the rarity system, from Elliott's decisions of 6 December 2026 (`docs/75` section 1). **If BP1c (`docs/72`) hasn't run yet, run it first.**

Do the parts in order and **push each part to main as it's finished**, with one build-log line and a three-line report. Run the tests and only the checks that cover what each part touched.

## Part 1: when a React changes what you did
**The problem:** players whose action was answered by a React often didn't understand what happened. For example, an attack they expected to defeat a creature, but it was Parried.

**For every React that changes an outcome** (Parry, Shield Wall, Glass Veil, Sanctuary, Hunter's Snare, Siege Ladders, Volley, Chain Lightning, Wild Growth, Second Wind and any later one):
1. **Pause the action at the moment the React lands,** with a clear interrupt beat:
   - the React card flies in over the scene, large enough to read (name and the mode played);
   - a sharp "interrupted" flash on the action it answers;
   - the caption names who reacted and with what, for example "Your opponent Reacts: Parry".
2. **Show what changed against what was expected,** in plain words, in a short banner beside the target. For example:
   - "Your attack: 4 → 2 damage (Parry)";
   - "Attack cancelled: Glass Veil returned the creature to hand";
   - "No damage: Sanctuary".

   The expected value is what would have happened without the React.
3. **Record it in the match log (Chronicle):** one line with the expected and the actual outcome.
4. **Pace:** hold this beat at least 1.5 s at Normal speed. It plays the same whichever player reacted.

Use the existing effects kit. A short "interrupt" effect may be built from existing textures.

## Part 2: readable attack kinds and guards
**The problem:** players couldn't tell a creature's attack kind (Martial or Arcane) or its guard (Shield or Ward). The symbols are too small and too plain, and they **disappear on Monsters on the board**.

1. **Replace the symbols with the four new icons** from `docs/75` section 4 (Martial, Arcane, Shield, Ward). Elliott sends the images; process them into `assets/icons/`. Until they arrive, use the Art Pending style.
2. **Show them clearly:**
   - the attack kind beside the Attack number, and the guard beside the Health number;
   - large enough to read at 1280×720 on board tokens;
   - **on every creature in every view:** hand, full card, board token, and **Monsters and Legendaries on the board too**.
3. **When an attack is blocked by a guard,** or a target is illegal because of one:
   - the guard icon pulses on the target;
   - the targeting hint says why, for example "Shield: guards against Martial attacks".
4. **Tooltips:** hovering an icon explains it in one line.

## Part 3: pace back to pre-FX1
**The problem:** at Normal speed, players miss Round phases, card draws, summons and most other changes.
- **Restore** Normal's durations (`T`, the gaps between beats and the AI's thinking pause) to their values before FX1 part 2. Rescale slow and fast to about 1.5× and 0.6× of that Normal.
- **Keep** FX1's grouping (effects playing together) and its tighter defeats.
- **Make sure** each of these is always seen at Normal speed: the Round phase banners (Dawn, the actions phase, Dusk), each card drawn reaching the hand, each summon landing, and each Location placed.
  - Never merge them into a group.
  - Give each at least about 0.6 s.

## Part 4: no opening Pass
**The rule** (Elliott, 6 December 2026): *a player can't Pass as their first action of a Round, unless they have no other action they can take. Retain alone doesn't count as an available action.*

**Build it:**
- **The rulebook:** update section 5.2, keeping the existing rule about creatures of unmatched Speed.
- **The engine:** in `legalActions`.
- **The AI:** it follows `legalActions`, so check it still plays a sensible first action.
- **The interface:**
  - the Pass button is disabled, with a tooltip giving the reason;
  - online play follows the same rule.
- **Tests:** an opening Pass is refused; it's allowed when nothing else can be done; a Pass after one action is allowed.

## Part 5: rarity
**The rules** (Elliott, 6 December 2026):
- **Four tiers:** Common, Rare, Epic and Legendary.
- **Deck copies:** Common 3, Rare 2, Epic 1, Legendary 1. This replaces "at most 2 copies" and the Legendary rule in section 4.
- **Locations** follow the same rule.
- **Campaigns** keep 1 copy and the 0–3 cap, with their rarity shown.

**Build it:**
1. **Data:**
   - add `rarity` to every card in `docs/cards.json` from `docs/balance/rarity.json`;
   - Items move to the new tiers;
   - Market Stock becomes Common 8, Rare 5, Epic 3 (a reading for Elliott's approval).
2. **The deck builder and validation** use the copy limits. Show the limit on each card in the Library ("2 / 2"). The built-in first deck and the AI's random decks must stay legal; adjust them if needed.
3. **On the card:** show a clean rarity mark on every card in every view.
   - **The mark:** a small cut gem at the bottom centre of the frame, in grey-silver (Common), blue (Rare), violet (Epic) or gold (Legendary), with a subtle glint on Epic and Legendary.
   - **Placement:** it must not cover the name, cost, stats or text.
   - The Library can filter by rarity.
4. **Tests:** the copy limits per tier, Locations included; Campaigns' cap unchanged; every card has a rarity.

## Finishing
Follow CLAUDE.md's "Finishing a stage". The final report should cover:
- each part's changes;
- the checks at 1920×1080, 1366×768 and 1280×720;
- screenshots: a Parry interrupt with its outcome banner, a Monster on the board with both icons, the disabled opening Pass, and a card of each rarity;
- the readings needing approval;
- the play link.
