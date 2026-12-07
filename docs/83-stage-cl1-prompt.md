# Stage CL1: Attack, Health and held Items on creature cards (prompt) (ON HOLD: Elliott, 7 December 2026, skipped for now)

Stage CL1. This comes from Elliott's play-test notes (7 December 2026): creature cards carry a lot of information, and Attack, Health and held Items need to be clearer.

**Every other part of the card stays exactly as it is:**
- the outline with its socket bites;
- the Monster crown;
- the cost cube and the Level coin;
- the crest line;
- the name, traits and keyword lines;
- the speed;
- the rarity gem;
- the Prime, Spent and status looks.

**The approved concept** is the "The polished Character card" board in the design canvas: https://claude.ai/artifact/85pWMSrYxthFH1z6xbki6o#artboard-Final. Match it.

**What it covers:** every creature, in every view: Characters, Monsters (including 2-lane tokens and Legendaries), Campaign Creatures and tokens. That means the full card, the hand card, the Library and Codex, the board token and the wide token.

Run it after NC3-2 if that's still in progress. Otherwise, run it now.

## 1. Attack and Health: the corner tabs return, textured
- **Keep today's tab shapes** (`src/ui/cards.js`, the stat tabs):

  | Tab | Shape |
  |---|---|
  | Martial (Attack) | cut corner |
  | Arcane (Attack) | rounded corner |
  | Shield (Health) | stepped notch |
  | Ward (Health) | rounded corner |
  | No guard (Health) | small rounded corner |

- **Fill each tab with its kind's material** (values from the concept):

  | Tab | Fill | Texture | Edge |
  |---|---|---|---|
  | **Martial** | forged steel `linear-gradient(135deg,#8a9099,#3b4048 45%,#16181c)` | fine brushed diagonal grain | bronze `#d2a45a` |
  | **Arcane** | `radial-gradient(circle at 45% 40%,#d48bff,#6a24b0 45%,#1c0833)` | a few pale sparks | `#e1b8ff` |
  | **Shield** | riveted iron `linear-gradient(#9a8466,#5a4a36 50%,#2a2118)` | three rivets and faint plate lines | `#d2a45a` |
  | **Ward** | `radial-gradient(circle at 50% 45%,#d6f1ff,#4f9fd8 40%,#0d2846)` | two faint sigil rings | `#bfe8ff` |
  | **No guard** | crimson `radial-gradient(circle at 40% 35%,#8a2a20,#4a120c 60%,#220705)` | faint grain | `#b8664a` |

  Each tab keeps the dark outer stroke.
- **The numbers:**
  - Size: Cinzel 900 at 30 px on the full card, scaled with the card.
  - Colour: white `#fff8e6`, green `#a4ff8e` when buffed, red `#ff8a78` when damaged or lowered.
  - A thin dark outline and a drop shadow, so they read on every texture.
- **Hovering a tab:**
  - names its kind, for example "Shield: guards against Martial attacks";
  - gives the number's breakdown (the existing parts text), for example "6 = 2 + 3 Runed Blade + 1 Inspire".
- **Remove the painted kind and guard icons from the card's bottom edge** (`ki-atk`, `ki-guard`). Keep the icons in `assets/icons/` for tooltips, the Codex and PT1's targeting hint ("Shield: guards against Martial attacks"), which still uses them.
- **Take Shield and Ward off the keyword line,** since the tab now says it. That includes a guard given by an Item. Temporary keywords (until Dusk) show in light blue `#9fd3ff`.
- **The speed** chevrons and word stay centred between the tabs.

## 2. Held Items: the socket
- **Replace the held-Item text label** (`cv-held`, `wide-held`) with a socket:
  - the Item's own art (`assets/cards-v3/<item id>.jpg`, centre-cropped to a circle);
  - set in a gilded ring: a conic gold gradient border with a dark outer line and a soft shadow;
  - on the card's right edge, overlapping it.
  - **Placement and size:**
    - On the full card, about 56 px across, with its centre about 41% down the card, in the art area clear of the name.
    - On tokens and wide tokens, at the same place in proportion (the outer right edge on wide tokens), never below 26 px.
- **Hovering or tapping the socket** shows the Item card in full.
- **When a creature gains an Item,** the socket pops in with a short gold glint. When the holder is defeated, the socket fades along with the card.

## 3. Checks
- **Readability:** at 1280×720 the tab numbers on board tokens stay readable. Check the size, and that the cardcontrast check passes on all five textures, with white, green and red numbers.
- **Collisions:** no socket or tab covers the name, the cost cube, the Level coin, the rarity gem or a neighbouring card in a tight hand (the `h-hand` scenes).
- **Layout and real-input checks** at 1920×1080, 1366×768 and 1280×720; the cardtext and cardcontrast checks; the full test suite.

## 4. Finishing
Follow CLAUDE.md's "Finishing a stage", with a build-log entry. The report should cover:
- **Screenshots:**
  - a Character and a Monster at full size: one with Martial and Shield, one with Arcane and Ward, one with no guard;
  - a buffed and damaged creature holding an Item;
  - the board with tokens and a wide Monster;
  - a tight hand;
  - a tab tooltip.
- **Differences from the concept,** if any.
- **The play link.**
