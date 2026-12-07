# Stage CL1: creature card update (prompt)

Stage CL1, from Elliott's decisions of 7 December 2026. Elliott reviewed a preview drawn by the game's own renderer and approved it.

**The cards stay exactly as they are.** Only the stat tabs, the held Item, the Speed and the Monster's Level change. Keep today's look for everything else:
- the rarity gem;
- the Energy cost crystal;
- the Level well, with its Prime gold and star;
- the Ready and Spent states;
- the frame, art, name, type line, rules and keyword lines.

**Build to the preview:**
- `docs/mockups/cl1-preview/full-cards.png` and `socket-tokens-monsters.png` show the result.
- `docs/mockups/cl1-preview/cards.js.diff` and `r.css.diff` are the preview's changes to `src/ui/cards.js` and `src/ui/r.css`, made against main before NC3-1.
- Use the diffs as the reference, not as code to paste: fold them in cleanly, in the code's own style, and keep everything that later stages added.

**Every view of every creature:**
- Characters, Monsters (2-lane tokens included) and Legendaries;
- Campaign Creatures and tokens;
- the hand card, the full card, the Library and Codex, board tokens and wide tokens.

Run it after NC3-1 and NC3-2.

## The changes
1. **Remove the attack-kind and guard icons from the card.** These are the painted Martial, Arcane, Shield and Ward icons (`ki-atk`, `ki-guard`) between the corner tabs. Keep the image files: tooltips, the Codex and PT1's targeting hint still use them.

2. **Corner tab shapes.** Each pair of attack and guard shapes now mirrors each other:
   - **Martial:** the cut corner, as today.
   - **Shield:** the same cut corner, flipped (it replaces today's stepped notch).
   - **Arcane:** the rounded corner, as today.
   - **Ward:** the same rounded corner, flipped: it bulges outward like Arcane. (Today's Ward arc curves inward; fix it.)
   - **No guard:** the small rounded corner, as today.

   Wide tokens use the same five shapes on their tabs.

3. **Tab backgrounds by kind.** Only the fill and edge colour change:

   | Tab | Fill | Texture | Edge |
   |---|---|---|---|
   | **Martial** | `linear-gradient(135deg,#8a9099,#3b4048 45%,#16181c)` | fine brushed diagonal grain | `#d2a45a` |
   | **Arcane** | `radial-gradient(circle at 45% 40%,#d48bff,#6a24b0 45%,#1c0833)` | three pale sparks, near the tab's edges | `#e1b8ff` |
   | **Shield** | `linear-gradient(#9a8466,#5a4a36 50%,#2a2118)` | three small rivets in the tab's corners, faint plate lines | `#d2a45a` |
   | **Ward** | `radial-gradient(circle at 50% 45%,#d6f1ff,#4f9fd8 40%,#0d2846)` | two faint sigil rings | `#bfe8ff` |
   | **No guard** | `radial-gradient(circle at 40% 35%,#8a2a20,#4a120c 60%,#220705)` | faint grain, and today's small heart | `#b8664a` |

   - Keep the dark outer stroke.
   - **Keep rivets and sparks clear of the number.** Beside a digit they read as a decimal point.
   - Hovering a tab names its kind, for example "Shield: guards against Martial attacks", above today's breakdown of the number.

4. **Bigger, clearer stat numbers.** Keep today's colours: cream, green when raised, red when lowered.
   - **Sizes:** 33 px on the full card (was 27), 40 px on tokens (was 34), 29 px on wide tokens (was 24). Keep today's step-down rule for two digits and for a trend mark.
   - **Outline:** a thin dark outline (`-webkit-text-stroke: 1.1px #120a04; paint-order: stroke fill`) and a stronger shadow, so the numbers read on every background, the pale Ward centre included.

5. **A clearer Speed.** Keep today's place, between the tabs above the rarity gem.
   - **Chevrons:** larger, each about 9 × 18 px at 11 px spacing, stroke 3.2, `#ffdc8a`, with a dark drop shadow.
   - **The word** (SLOW, STEADY, SWIFT): 12 px Cinzel 700, `#f3d48a`, with a shadow. Tokens show the chevrons only, as today.

6. **Held-Item socket.** Replace the held-Item text label (`cv-held`, `wide-held`) with a socket:
   - the Item's own art (`assets/cards-v3/<item id>.jpg`), cropped to a circle, in a gilded ring: a conic gold gradient border with a dark outer line and a soft shadow;
   - on the card's right edge, overlapping it;
   - **on the full card:** about 56 px across, with its centre about 41% down the card;
   - **on tokens and wide tokens:** the same place in proportion (the outer right edge on wide tokens), never below 26 px.

   **Hovering or tapping the socket** shows the Item card in full. A short gold glint plays when a creature gains an Item.

7. **The same Level display for Characters and Monsters.**
   - On the wide token, a Monster's star badge becomes the Character's Level well: a round dark well with a brass ring, the number, and "LVL" beneath it.
   - At Prime, it turns gold with the star on its lower left, as a Character's does.
   - A Legendary or Campaign Creature keeps its star.
   - The hand card and full card already match. Don't change them.

## Checks
- **Contrast:** the cardcontrast check passes on all five tab textures at every size. Tab numbers on board tokens stay readable at 1280×720.
- **Collisions:** no socket covers the name, the cost crystal, the Level well, the rarity gem or a neighbouring card in a tight hand (the `h-hand` scenes). The bigger Speed doesn't touch the tabs, the rules or the rarity gem.
- **The usual checks:** layout and real-input at 1920×1080, 1366×768 and 1280×720; cardtext; the full test suite.

## Finishing
Follow CLAUDE.md's "Finishing a stage", with a build-log entry. The report should cover:
- **Screenshots:**
  - the five cards of `full-cards.png`, for comparison with the preview;
  - a creature holding an Item, and the Item card shown on hover;
  - a Monster's Level well beside a Character's;
  - the board with tokens and a wide Monster;
  - a tight hand.
- **The play link.**
