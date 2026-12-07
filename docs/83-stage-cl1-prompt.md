# Stage CL1: creature card update (prompt)

Stage CL1, from Elliott's decision of 7 December 2026. **The cards stay exactly as they are**, with only the five changes below. The approved concept is the "The polished Character card" board in the design canvas (https://claude.ai/artifact/85pWMSrYxthFH1z6xbki6o#artboard-Final). Use it for the tab textures and the Item socket only. Where it differs from today's card in anything else, today's card wins.

**Every view of every creature:**
- Characters, Monsters (2-lane tokens included) and Legendaries;
- Campaign Creatures and tokens;
- the hand card, the full card, the Library and Codex, board tokens and wide tokens.

Run it after any card set (NC3-1, NC3-2) that's still in progress.

## The five changes
1. **Remove the attack-kind and guard icons from the card.** These are the painted Martial, Arcane, Shield and Ward icons (`ki-atk`, `ki-guard`) between the corner tabs. Keep the image files: tooltips, the Codex and PT1's targeting hint still use them.
2. **Give the corner tabs their kind's background.** Keep today's tab shapes, numbers and number colours. Only the fill and edge colour change:

   | Tab | Fill | Texture | Edge |
   |---|---|---|---|
   | **Martial** | `linear-gradient(135deg,#8a9099,#3b4048 45%,#16181c)` | fine brushed diagonal grain | `#d2a45a` |
   | **Arcane** | `radial-gradient(circle at 45% 40%,#d48bff,#6a24b0 45%,#1c0833)` | a few pale sparks | `#e1b8ff` |
   | **Shield** | `linear-gradient(#9a8466,#5a4a36 50%,#2a2118)` | three rivets and faint plate lines | `#d2a45a` |
   | **Ward** | `radial-gradient(circle at 50% 45%,#d6f1ff,#4f9fd8 40%,#0d2846)` | two faint sigil rings | `#bfe8ff` |
   | **No guard** | `radial-gradient(circle at 40% 35%,#8a2a20,#4a120c 60%,#220705)` | faint grain | `#b8664a` |

   Keep the dark outer stroke. Hovering a tab names its kind, for example "Shield: guards against Martial attacks".
3. **Held-Item socket.** Replace the held-Item text label (`cv-held`, `wide-held`) with a socket:
   - the Item's own art (`assets/cards-v3/<item id>.jpg`, centre-cropped to a circle), in a gilded ring (a conic gold gradient border with a dark outer line and a soft shadow);
   - on the card's right edge, overlapping it;
   - **on the full card:** about 56 px across, with its centre about 41% down the card;
   - **on tokens and wide tokens:** the same place in proportion (the outer right edge on wide tokens), never below 26 px.

   **Hovering or tapping it** shows the Item card in full. A short gold glint plays when a creature gains an Item.
4. **Characters and Monsters alike.** Every change above applies to both, in every view listed at the top.
5. **The same Level display for Characters and Monsters.** Monsters (hand card, full card and wide token) use the Character's Level coin, with the number and "LVL" beneath it, in the same style and place. A Legendary keeps its gold star as the coin's accent, as today.

## Checks
- **Contrast:** the cardcontrast check passes on all five tab textures, with today's number colours, at every size. Tab numbers on board tokens stay readable at 1280×720.
- **Collisions:** no socket covers the name, the cost cube, the Level coin, the rarity gem or a neighbouring card in a tight hand (the `h-hand` scenes).
- **The usual checks:** layout and real-input at 1920×1080, 1366×768 and 1280×720; cardtext; the full test suite.

## Finishing
Follow CLAUDE.md's "Finishing a stage", with a build-log entry. The report should cover:
- **Screenshots:**
  - a Character with Martial and Shield, a Monster with Arcane and Ward, and a creature with no guard;
  - a creature holding an Item, and the Item card shown on hover;
  - a Monster's Level coin beside a Character's;
  - the board with tokens and a wide Monster;
  - a tight hand.
- **The play link.**
