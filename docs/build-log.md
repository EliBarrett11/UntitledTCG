# Build log and checks

How the game is built and checked, then the build log, one entry per stage. The player-facing page is the [README](../README.md).

## Running the checks

```bash
node tests/run.mjs
```

The layout check (needs Playwright with Chromium, a dev tool only), which also plays one debug match in the browser:

```bash
node tools/layout.mjs
```

The AI-vs-AI simulation (200 seeded matches; fails on any error, illegal state or stall):

```bash
node tools/simulate.mjs 200
```

The card generator (run it after editing `docs/cards.json`; `--check` only verifies `src/data/cards.js` is up to date):

```bash
node tools/buildcards.mjs
```

The real-input check (Playwright plays full matches against the AI with real mouse clicks, at three sizes):

```bash
node tools/realinput.mjs
```

The neat-text test (every card, at every Level of every form, at Full, Mini and Token size, plus Chips):

```bash
node tools/cardtext.mjs
```

The presenter check (AI-vs-AI with the animations on and random skips; the board must match the state after every action):

```bash
node tools/presenter.mjs
```

The effects check (every storyboard effect plays in real matches; missing textures fall back to stand-ins; the 2D fallback with WebGL off):

```bash
node tools/vfxcheck.mjs
```

The performance check (frame times at 1920×1080 while effects play; add `'&vfxquality=0'` to hold full quality, `'&webgl=0'` for the 2D fallback):

```bash
node tools/perf.mjs 5 60
```

**Measuring on your machine:** open the game with `?fps=1` for a corner overlay with the fps, the average and worst frame time over the last 5 seconds, and the effects' quality step.

**Clips of the effects** (before and after, frame strips; needs ffmpeg; written to `tools/clips/`, which stays out of git):

```bash
node tools/eclips.mjs
```

**Dev scenes and aids** (staged positions such as `scene=…`, `hand=…`, `fxdemo`, `fx=…`) only work with `?dev` in the address.

**Debug view:** open the page with `?dev&debug=1` (and optionally `&seed=N`) to watch one seeded AI-vs-AI match as a text log.


## Build log


### S0: Setup (13 November 2026)
- Repo skeleton: `src/engine/`, `src/data/`, `src/ai/`, `src/ui/`, `tests/`, `tools/`, `assets/cards/`, `assets/ui/`.
- `CLAUDE.md` with the working rules from `docs/04-build-plan.md` section 5.
- `src/engine/vocab.js`: every renameable term from `docs/00-START-HERE.md` section 3 as frozen constants.
- Placeholder `index.html`: a fixed 1920×1080 stage scaled to the window, on a candlelit leather table drawn in CSS, showing the working title (read from `vocab.js`) and "Stage S0".
- Test runner `tests/run.mjs` and `tests/smoke.test.js` (every term present, non-empty and frozen).
- Layout check `tools/layout.mjs` at 1920×1080, 1366×768 and 1280×720, with screenshots in `tools/screenshots/`.

### S1: Engine core (13 November 2026)
- The full rulebook (sections 1–11) in `src/engine/game.js`: Rounds (Dawn, the Battle Phase, Dusk in the rulebook's order), initiative, the Pass rules, the mulligan; Energy, Exert and Exhaust (`energy.js`); Levels, the summon snapshot, costs and Legendary cards; Ready and Spent, attacks, hitting back, Shield and Ward (with the Warlord rule), defeat and the Released Pile; Renown from every source and both win conditions; Retain, Events, Actions (React, Adapt and Strat, with the React window as engine state); Items, Gold, the Bag and the Market; Locations; Campaigns, Quests and Legendary Creatures; the Last Battle.
- Section 12's machinery: a trigger queue with chains capped at 4, keywords that add up from different sources, and a plain effect vocabulary (`abilities.js`). The approved keyword and trigger lists are empty.
- One entry point, `applyAction(state, action)`, and `legalActions(state, player)`, which lists every legal action fully specified. Deterministic from a seed.
- Placeholder cards and a legal 40-card placeholder deck in `src/data/placeholder.js`.
- The AI (`src/ai/ai.js`): a greedy one-move player that acts only through `legalActions` and `applyAction`, never sees hidden information, and is seeded.
- Tests: one file per rulebook section (`tests/rules-*.test.js`), plus the engine contract, the AI and a short simulation.
- `tools/simulate.mjs`: 200 seeded AI-vs-AI matches with no errors or stalls.
- A debug view (`?debug=1`) that plays one seeded AI-vs-AI match in the browser as a text log.
- Vocabulary: "Legendary Hero" is now "Legendary Creature"; Traits, Race and Races added; Classes confirmed.
- Readings that need Elliott's approval are listed in `docs/01-rulebook.md` section 13.

### S2: Cards as data (14 November 2026)
- `docs/cards.json`: the approved first deck (`docs/archive/06-first-deck-draft.md`) as data, the single source of truth: 26 cards and the 40-card deck list, with the ids and art paths from `docs/archive/07-art-prompts.md`, every effect as structured data in the engine's vocabulary, and the approved wording.
- `tools/buildcards.mjs` generates `src/data/cards.js`: it checks every card against the approved keywords, triggers, ops and targets, and builds the wording from the templates in `src/engine/wording.js`.
- The engine: Ambush, Armour X and Riposte X; On Summon (its chosen target is part of the Summon action) and On Defeat; area effects ("in its Location", "in a Location"), "the enemy across from it", "the attack deals N less damage", Held Items that give a guard, Attack, Health or a keyword.
- `KIND`, `KINDS` (Beast, Undead, Dragon) and `CREATURE` in `vocab.js`.
- S1's approved readings moved into the rulebook's rules text; S2's readings listed in section 13.
- Tests: the deck rules and the data, the wording round trip, every keyword and trigger with its edge cases, and the Quest. S1's placeholder cards are now test fixtures (`tests/fixtures/placeholder.js`).
- The simulation and the debug view play the first deck. The 200-match report is in `tools/reports/s2-simulation.txt`.

### S3: The board (14 November 2026)
- `index.html` opens a match against the AI on the first deck (`?seed=N` replays one; `?debug=1` still runs the text-log match). Dev aids: `?pace=ms` and `?scene=mid|react|lastbattle|end`.
- The war table, built from the approved mockup (`docs/mockups/board-s3.html`): the painted map, Locations as tinted regions with one-line cartographer's labels, the Wilds as parchment, a dark, ember-lit Last Battle; both Warlords with Renown dials and damage taken, Quest trackers, hands (the enemy's face down), piles, Bags and Gold; the right-hand column with the Round, phase, turn and initiative, the Last Battle trigger, Energy and Exert, Pass, the Market and the last actions.
- Creatures show Level, name, traits, Speed, guard, keywords, held Item and current stats with ▲/▼; Ready ones glow, Spent ones are dimmed and turned. Card art when it exists (36 of 37), Art Pending otherwise; every card shows at Full size on hover.
- Input through legalActions and applyAction only: a menu for each hand card, then highlighted spaces, lanes, Release choices and targets; attacks; the Market and the Bag; Pass; React windows with a 5-second countdown; the mulligan; the end screen with Play again. The AI's turns play out with a pause and a caption.
- The mockup's two glitches are fixed: the side marker is off the lanes, and Location labels keep to one line.
- `tools/realinput.mjs` (full matches by real clicks at three sizes) and an extended `tools/layout.mjs` (every scene at three sizes). Fonts are served from `assets/fonts/`. `tools/buildcards.mjs` also writes `src/data/art.js`, the list of art files that exist.
- Interface readings for Elliott's approval: `docs/03-look-and-feel.md` section 6.

### S4: The cards (14 November 2026)
- `src/ui/cards.js`: one card renderer, `renderCard`, used everywhere a card appears, built to the approved designs (`docs/mockups/cards-s4-*.html`). It draws any card at Full (340 × 476), Mini (200 × 280), Token (164 × 230) or Chip (24–40 px) size from the generated card data plus, on the board, its current state. No card text is typed in it.
- Seven frames by clip-path, each with a dark panel and a fine hairline: the heraldic Character, the claw-torn Monster (iron), the Action's cost notch, the Event's letter flap and wax seal, the Item's hanging tag with its hole, cord and price coin, the Location's fixed deckled edge, and the Campaign's banner peak.
- Full cards: art fading behind the text, the cost gem and Level badge (FREE and ★ for a Legendary Creature), the Level ladder, Speed, attack and guard chips, keywords and triggers, stat tabs; Action modes, the Event's Release and Favour box, the Item's price and kind, the Location's lanes, Rounds and 9-lane diagram, and the Campaign's Order, Quest pips (live in a match) and Legendary Creature.
- Foil and a slow sheen on final forms at their top Level, the Legendary and the Legendary Creature; Full cards tilt under the pointer; reduced motion turns both off. Art Pending glows in the accent colour.
- On the board: Tokens (Ready, Spent, ▲ and ▼, stat sums on hover, Held Item bands), Minis in the hand, the Market and the React tray, Full cards in the hover preview (with live stats, a placed Location's lanes, a Quest's progress), Chips in the Quest trackers and the log.
- `tools/cardtext.mjs`, the neat-text test, over 312 card renders and 216 chips; `?sheet=full|all|foil` card sheets; `tests/cards-render.test.js`.
- Readings for Elliott's approval: `docs/03-look-and-feel.md` section 7.

### S5: Feedback (14 November 2026)
- `src/ui/presenter.js`: every action is shown as beats, one at a time, each with a one-line caption: cards sliding and settling, attacks (a lunge, a strike in the attacker's accent colour, an arrow), ink-like damage and healing numbers, defeats crumbling into ash and embers towards the Released Pile, Renown flowing to the Warlord's dial as a ribbon of light; Strats sealing and resolving, Locations painting in, Items, Gold, triggers (On Summon, On Defeat, Riposte, Armour), Quest progress, a Legendary Creature's arrival, Dawn, Dusk with dominance Location by Location, and the Last Battle. The engine is unchanged; a click skips the current beat.
- Previews (`src/ui/preview.js`): each attack or effect target shows its outcome before you commit (damage both ways, defeats, Renown); React cards show the outcome with the React and without it.
- Settings (a gear in the top bar, saved in localStorage): game speed, low motion, the React timer (5, 8, 12 or 20 s). A system reduced-motion setting turns low motion on by default.
- Drag to play: hand cards onto spaces, lanes, creatures, the Warlord or the Bag; Ready creatures onto attack targets. Clicking works as before.
- The AI now values a sealed Strat by the board as if it had resolved (weighted 0.7) and counts its Energy on both turns, so it plays Strats and judges Reacts on cost.
- Monster cards: the Level badge sits clear of the claw-torn corner at every size; the neat-text test checks that no frame cuts into a badge.
- Checks: `tools/presenter.mjs`; `tools/realinput.mjs` now plays with the animations on (normal speed, at three sizes, and once in low motion), skipping beats and dragging cards; `tools/s5shots.mjs` takes the review screenshots.
- Readings for Elliott's approval: `docs/03-look-and-feel.md` section 8.

### V1: The effects layer (14 November 2026)
- `src/ui/vfx/`: a hand-written WebGL2 effects layer over the stage (no libraries).
  - GPU particles: each one written once at birth, its path worked out in the vertex shader. There is a pool per texture, with additive blending for light and normal blending for solid pieces.
  - Sprites and atlas frames from `assets/vfx/manifest.json`, tinted to the source's accent colour.
  - Ribbons and trails along curved paths.
  - Bloom, and a distortion pass for shockwaves and heat.
  - Hit-stop and screen shake scaled by damage.
  - The render loop runs only while effects are alive.
- Effects are data: each moment is a timeline in `src/ui/vfx/library.js`; `runner.js` plays it inside a presenter beat. The speed setting scales it, a click skips it, and the numbers always land.
- Wired to the storyboard (`docs/archive/10-feel-and-vfx.md` section 3):
  - attacks: Martial, Arcane, Ranger, Rogue, Beast, Undead, the Wyrm, and hitting back;
  - defeats by Kind; summons, including Heavy and Ambush;
  - Renown and Favour; healing; Strats sealing and resolving; Gold and Items;
  - guards, Armour and Riposte; card effects (Firebolt, Wildfire, the Wyrm's On Summon, the Barrow Shade's drain and others);
  - a light touch over Dusk, Dawn, Locations, Quests, the Legendary Creature and the Last Battle.
- The quiet table (`ambient.js`): dust, fog over the Wilds, candles at the map's corners, and embers, ash and the ember storm in the Last Battle. It is drawn in CSS so the WebGL loop can stop; it is off in low motion.
- Every texture the effects use is now delivered. Any texture that is missing or fails to load is drawn in code instead, never an error. Without WebGL2 (or with `?webgl=0`) the S5 animations play.
- Low motion: no shake, hit-stop, flashes, distortion or lunges; a quarter of the particles; shorter fades.
- Full quality by default. Automatic quality steps drop the bloom resolution, then the particle count, then the render scale, if frames stay over 20 ms; they step back up when there is headroom. `?fps=1` shows a frame-rate overlay.
- The engine now also reports damage effects as an `effect` event (presentation only, no rule change), so Firebolt, Wildfire and On Summon or On Defeat damage are shown.
- Checks: `tests/v1-vfx.test.js`, `tools/vfxcheck.mjs`, `tools/perf.mjs` (results in `tools/reports/v1-perf*.txt`: software rendering here, for reference only), `tools/clips.mjs` (clips and frame strips in `tools/clips/`).
- Readings for Elliott's approval: `docs/archive/10-feel-and-vfx.md` section 4.

### V2: Signature moments (14 November 2026)
- The weight pass (5.1): arcs about 1.5× larger, spanning the target; a brighter flash; a short spray of sparks thrown away from the attacker; the target recoils 6 px. A defeated card visibly burns away from the centre, under a burnt-through card and a burning edge. A stream of ash and embers then drifts to the Released Pile, which flares.
- A signature attack for every series (5.2), a little grander on each final form:
  - Oathsworn crimson arcs (the Captain crosses two); Ironhide's cleave slam (the Champion's shockwave);
  - Ashen Spire's bolt, the Magus's orb charge, and the Archmagus's lightning over a turning rune circle;
  - Hollowfoot's knives (the Knifemaster hops and fans three); Deepforge's gold hammer;
  - Thornwood's arrow (the Pathfinder's volley); Gloomfang's claws or bite (the Alpha's summon gust);
  - Barrow's soul wisp (the Lord's wail); Stonehide's body slam; the Wyrm's breath.
- Actions (5.3): each mode its own effect, and a React flare. Firebolt has a quick bolt, the full bolt, and bolt plus vortex. Parry turns the blow, or raises a crimson aura. Night Raid has a smoke burst, or poison mist with each enemy made Spent in turn. Mending Prayer has pillars, or a gold wash.
- Events (5.4): the card rises with a candle; Released cards burn in its light; drawn cards fly from the Draw Pile; a Favour's laurel. Each Event's touch: Call to Arms' war horn, Rumour of Treasure's scroll and coins, Desperate Gambit's sparks into the Energy pips.
- The Market and Items (5.5): coins fly to the Market, then the Item flies to your Bag or to the creature.
- Locations (5.6): ink spreads across the lanes, the label writes itself in with a quill, the art settles in. An expiring Location burns away like parchment.
- Dawn and Dusk (5.7): the dawn sweep, Energy pips sparking, recovered Exert glinting, new cards flying in. At Dusk a wash falls and the candles brighten; each dominated Location gets a banner planted in the winner's colour, and its Renown flows to the dial.
- The Quest (5.8): each step stamps the tracker; completion fills it with a crown of light.
- Three cinematics (5.9): the Ashen Wyrm, Aldric the Unbroken, and the Last Battle beginning. Each has letterbox bars and a dimmed board; a click skips to the result, and low motion plays a short version of about 1 s.
- The engine also reports draws, Energy gained and each effect's mode, for the presenter only (no rule changed).
- Dev aids: `?prefer=card:mode` (the autoplay AI makes those plays when legal, for the clips) and `?scene=quest`.
- Checks: `tests/v2-signature.test.js`; the effects check now requires the V2 moments to play in real matches; `node tools/clips.mjs` records the V2 clips (`node tools/clips.mjs v1` for V1's).
- Readings for Elliott's approval, including the timing budget in 5.10: `docs/archive/10-feel-and-vfx.md` section 6.

### C: Card design v4 (16 November 2026)
- The card renderer (`src/ui/cards.js`, `cards.css`) is rebuilt to the approved card design v4 (`docs/mockups/cards-v4/`), using `reference-geometry.py`'s outlines, sizes, colours and positions. The API is unchanged: one function, four sizes.
- **The look:**
  - the art fills the card, clipped to its type's outline, and darkens into the text panel;
  - an SVG frame: a dark edge, a brass hairline and an inner line;
  - one outline trait per card type;
  - the panel line with the Class or Kind glyph in its diamond;
  - the name and type line in Cinzel, the rules in Alegreya Sans (now in `assets/fonts/`).
- **Creatures:**
  - cost and Level wells in the top sockets (★ and LEGEND for Aldric);
  - Speed chevrons at the bottom centre;
  - Attack and Health tabs whose inner corners show Martial or Arcane, and Shield, Ward or no guard.
- **The other card types:**
  - Actions: mode rows with their costs;
  - Events: Release and the Favour box;
  - Items: the price well;
  - Locations: scroll rolls, with lanes and Rounds;
  - the Campaign: the Quest dots ending in Aldric's portrait, live in a match.
- **Foil** (final forms at their top Level, the Wyrm, Aldric): a gold hairline and inner line, a gold name, and a holo band that stops drifting in low motion.
- **Tokens** are the same drawing at 164 px, keeping current stats (green ▲, red ▼), stat sums on hover and the Held band. **Mini** cards (200 px) carry one line. **Chips** are a round art crop with a brass ring. The card back is the painted back, in the same rounded outline.
- **Effects** that target parts of a card now land on the new parts: the guard's sigil and Armour on the Health tab, Riposte on the Attack tab, a changed stat's tab flashes, and the burn-away fits the card. The board's Ready, target and selected glows follow the card's outline.
- **Checks:**
  - the neat-text test now also checks text and numbers against the SVG outline and the rules box;
  - `tools/compare.mjs` puts each mockup page beside the game's drawing of the same cards;
  - `?sheet=v4-types|stats|finishes|board` draws those cards in the mockups' layout.
- V2's readings are approved. Stage C's readings for Elliott's approval: `docs/03-look-and-feel.md` section 3.


### V3: Presentation (16 November 2026)
- The game now looks like the after-V6 concept stills (`docs/mockups/v6/`), from the title screen to the end screen. `skin.css` there was a sketch; the look is built into the game's own styles in `src/ui/skin.css`. Every card, the victory screen's included, is drawn by the v4 renderer.
- **The table:** the war table sits behind everything, and the board is the painted campaign map, with soft inked lane lines and a faint vellum wash under the empty spaces so lanes, spaces, Location names and "The Wilds" stay readable. When the Last Battle begins, the map crossfades to the scorched map over 1.2 s, at the start of its cinematic, and stays scorched to the end (a match loaded in the Last Battle starts scorched). Side panels and the Warlord plaques are dark leather with brass hairlines; the plaques take the banner colours.
- **Banners:** crimson for you and blue for the enemy, hanging in the table's gaps behind the panels. They sway gently and ripple when their Warlord gains Renown or takes damage; low motion holds them still. They stay whole at any Renown.
- **The title screen** opens on load: the key art drifting slowly (about 2% over 20 s), embers and ash, the lettering, a "Working title" note, and Play, Codex (the full card sheet, with a link back) and Settings. Arrow keys move between buttons, Enter presses, Escape closes or goes back.
- **Match setup:** both Warlords and the first deck as it is, with its Campaign card drawn at Full size, the existing settings, and Begin. Then a short banner reveal of who has initiative over the mulligan.
- **Victory and defeat:** victory has the gold burst, laurel and sparks; defeat is cold and ashen on the scorched map, with falling ash and the enemy's banners, never mocking. Each shows a line on how the match was won, Renown per side split by source, the match's facts (Rounds, creatures defeated, Locations dominated, the Last Battle's Round, the Legendary Creature's arrival) and up to three Heroes of the match at their final Level. Then Play again (to setup) or Title screen. Every number comes from the match's own Renown record and log (`src/ui/stats.js`).
- **Transitions** fade between screens in under half a second (instant in low motion); nothing carries over between matches. The art is decoded before the first screen shows.
- `?skip=title` and every existing test hook still go straight to a match; `?title=1` forces the title (for the clip), and `?screen=title|setup` opens a screen.
- **Checks:**
  - `tests/v3-screens.test.js`: the Renown rows add up to each side's final Renown, the facts match the log, the heroes follow their rule, and the flow between screens;
  - `tools/layout.mjs` adds the title, setup, victory and defeat screens, and a contrast check of the map's labels;
  - `tools/realinput.mjs` goes through setup after Play again;
  - `tools/v3compare.mjs` puts each concept still beside the game (`tools/screenshots/v3-compare-*.png`);
  - `tools/v3clip.mjs` records the whole flow (`tools/clips/v3-flow.webm`).
- **Performance** (`?fps=1`, 1920×1080, in the build container's software WebGL, so for reference only):
  - title screen: 60 fps;
  - victory and defeat screens: 34–52 fps;
  - the board with effects playing: 8–15 fps;
  - the Last Battle: 4–7 fps.

  Stage C, measured the same way, gives the same board and Last Battle figures, so the new skin adds no measurable cost.
- Stage C's readings are approved. V3's readings for Elliott's approval: `docs/03-look-and-feel.md` section 9.

### P: Prime Summons, the new stat curve and Location tiles (16 November 2026)
- **Prime Summons** (docs/12, approved; now in `docs/01-rulebook.md` 7.1, 12.1, 12.2 and the Renown table):
  - Every Character and Monster series names a Prime Level. A card is Rising below it, Prime at it and Waning above it, so a series' Prime is a Round, the same for everyone.
  - Summoning at Prime gives +1 Renown, its own Renown source (increased by half in the Last Battle).
  - "Prime:" abilities work only if summoned at Prime. **On Retain** (a new trigger) and **Patient** (a new keyword: Retaining it doesn't reduce your next draw).
  - Legendaries are always Prime; foil follows the Prime.
- **The cards** (`docs/cards.json`, from docs/12 section 6):
  - every series has three forms of two Levels each, on the new curve (Attack + Health = Level + 2, less 1 per ability; +1/+1 at Prime);
  - three new series: Cinderwick Prodigy (Gnome Wizard), Duskmere Oracle (Elf Seer) and Mossback Ancient (Treant);
  - The Ashen Wyrm and Aldric the Unbroken are 6 / 6;
  - the first deck is still 40 cards: one copy fewer of Hollowfoot Cutpurse, Barrow Shade and Ironhide Brawler, one of each new series;
  - the 17 new forms use their art (docs/13), which arrived on `main` during the stage.
- **The engine and the AI:**
  - the engine knows each card's stage, the Prime summon, "Prime:" conditions, On Retain and Patient;
  - the AI Retains a card whose Prime is next Round when it can afford to, and values summoning at Prime (Prime is public).
- **The match length** (50 AI-vs-AI matches, seeds 1–50; `docs/balance/p-before.txt` and `p-after.txt`). No Renown values changed.

  | | Before | After |
  |---|---|---|
  | Rounds, average | 8.20 | 8.96 |
  | Standard deviation | 1.17 | 1.48 |
  | Median | 8 | 9 |
  | Range | 6–10 | 7–13 |
  | Damage to the Warlord | 39.8% | 22.0% |
  | Defeats | 25.5% | 33.5% |
  | Location dominance | 22.9% | 21.8% |
  | Favours | 9.0% | 11.2% |
  | Prime summons | none | 6.4% |
  | Last Battle dominance | 1.8% | 3.9% |
  | Quests | 1.0% | 1.2% |

  A third of all summons were at Prime, and 93 of the AI's 96 Retains were for a Prime next Round.
- **The cards' look:**
  - a tag under the Level well: silver "▲ PRIME · ROUND N", gold "★ PRIME", muted "▼ PAST PRIME";
  - foil at the Prime; a gold star on the Level well of a creature summoned at Prime; a soft gold glow on a card in hand at its Prime; "Prime next Round" on the Retain choice;
  - the series curve strip in the hover preview of a creature in hand and in the Codex;
  - a short gold moment for a summon at Prime, with a low-motion version.
- **Location tiles** (docs/mockups/locations-v1, approved):
  - a placed Location is a raised tile with its art at full strength;
  - its label has no box: the name in gold, a brass rule, the effect with its number in gold, the Rounds as diamonds, and whose it is;
  - empty spaces on a tile are dark glass.
- **The victory screen:** the result line on a darker glow over the burst, room for the Heroes of the match, and the "Prime summons" row.
- **Checks:**
  - `tests/p-prime.test.js` covers the Prime stages, "Prime:" abilities, On Retain, Patient and the draw, the +1 Renown and its Last Battle bonus, the deck, and the curve;
  - the layout check adds two-tile and curve-strip scenes, and checks contrast on the tiles;
  - `tools/pcompare.mjs` puts each mockup beside the game; `tools/clips.mjs p` records the Prime summon;
  - `tools/simulate.mjs` reports the spread of match length, the summons at Prime and the Retains for a Prime.
- V3's readings are approved. Stage P's readings for Elliott's approval: `docs/01-rulebook.md` section 13 (rules) and `docs/03-look-and-feel.md` section 10 (look).

### F: Play-test feedback 1 (16 November 2026)
- Built to the approved feedback mockups (`docs/mockups/feedback-v1/`); their sketches are now part of the game's own code and styles.
- **One Level well:**
  - the Prime, Past Prime and Prime-in-Round tags and the "LV" label are gone; the top-right well shows only the Level;
  - at Prime it turns gold with a dark number, a soft gold glow and a small gold star, on every size (Full, Mini, the hover preview, board tokens);
  - a token summoned at Prime keeps it; Aldric keeps LEGEND, with the star; the foil still follows Prime.
- **Prime in hand:** a gold edge glow and a "★ PRIME" tab standing above the card's top edge.
- **The series line** replaces the curve strip in the hover preview and the Codex: "LEVELS", six rings, "NOW" on this Round's Level, and the Prime in gold with a star.
- **Dragging** a card from hand hides its preview at once, until it's dropped or the drag is cancelled (Escape cancels a drag).
- **React moments on the battlefield** (`src/ui/react.js`, `react.css`). For an enemy attack, Adapt or resolving Strat:
  - everything else dims and blurs, and the cards involved are lifted, with ember and pale glows;
  - the arrow shows the action, with the damage halfway along;
  - the results are shown where they happen ("☠ DEFEATED", Health changes, "+N RENOWN" by the Warlord), from the engine's own preview;
  - the headline (countdown ring, title, who does what, and why) and the plates sit in free board space;
  - hovering a plate previews its result on the board; the keys 1–9 pick a plate and Escape lets it happen;
  - the dimming lifts smoothly afterwards.
- **The targeting arrow** (`src/ui/arrow.js`) is a curved ember ribbon with travelling sparks, a blade head and a reticle that tightens over a legal target. It draws out from the source and follows the pointer. Once a target is chosen, no line stays: the attack beats no longer draw one.
- **Animation:**
  - **The defeat fix:** a defeated card now stays fully visible through the hit and its whole burn-away (a ghost of it stands in its place from the start of the action) and is removed only when the burn ends.
  - **Attacks:** a clearer wind-up and follow-through, 36 sparks, a crack mark and a rattle on the hit card, and springy damage numbers.
  - **Defeats:** cracks spreading, embers along the edges, a glowing burn line sweeping up the card, ash to the Released Pile, and a last wisp of smoke.
  - **Summons** settle as they land, and **healing** numbers spring too.
  - Low motion keeps the fades and the burn-away.
- **Checks:**
  - the card render tests cover the new well and the series line;
  - the presenter check watches every defeated card: in the page and fully visible until its burn-away ends;
  - the layout check adds React moments for an attack, an Adapt, a Strat and a hovered plate, plus the series line;
  - the real-input check checks the preview stays hidden through real drags, and cancels some with Escape;
  - `tools/fcompare.mjs` puts the mockups beside the game; `tools/fclips.mjs` records the attack and defeat, a React moment, and the targeting arrow.
- **Frame times** (`?fps=1`, 1920×1080, the build container's software WebGL, so for reference only):

  | Moment | Stage P | Stage F |
  |---|---|---|
  | The board, idle | 17–22 fps (about 50 ms a frame) | 18–20 fps (about 52 ms) |
  | AI vs AI with effects | 4–16 fps | 4–6 fps |
  | The same, low motion | | 18–44 fps |
  | A React moment (dimmed and blurred, the arrow moving) | | 11 fps (about 90 ms) |
  | Aiming with the arrow | | 10–12 fps |

  The effects figures move with quality scaling in this container. The gold glow in hand is a box-shadow, not a filter: as a filter it cost a third of the idle frame rate here.
- Stage P's readings are approved. Stage F's readings for Elliott's approval: `docs/03-look-and-feel.md` section 11.

### G: Play-test feedback 2 (17 November 2026)
- Built to the approved mockups in `docs/mockups/feedback-v2/` (m9-cards, m9-board, m9-codex). Their sketches are now part of the game's own code and styles. No rules changed.
- **Energy is crystal cyan:**
  - a faceted cyan crystal replaces the amber well for every Energy cost, on every size: creatures' and Actions' wells, Action modes, the Campaign Order, and "N Energy" in rules text, the log, prompts and menus;
  - an Item's price stays a gold coin.
- **Costs only where Energy is paid:** Events and Locations have no well, and the Campaign shows its Order's cost from the data (Lady Corwen's Commission: 2).
- **LVL** sits in tiny capitals under every Level number (dark on the gold at Prime). Legendaries keep LEGEND.
- **Event text** starts with its effect. The Release reminder sentence is gone, and "Event · Release N" says it.
- **The Energy panel:** "ENERGY", a large crystal with the number, and a row of lit crystals. Exert sits on one line: a bright starred crystal for each ready point, a dark cracked one for each exhausted point, with the Round it comes back.
- **Your Gold in the Market:**
  - "YOUR GOLD" with a coin, under the Market's title; the enemy's Gold stays where it was;
  - the Buy button is bright gold when you can afford the Item ("Buy for 2 Gold · you have 2"). Otherwise it's dimmed and says how much more you need, or why it can't be used now;
  - Gold gains and spends animate into and out of it.
- **The hover bug, found and fixed:**
  - **The cause:** the preview followed `mouseover`, which also fires when an animating card (a drawn card, the hand closing up) moves under a still pointer. Nothing fired when that card moved away, so its preview stayed.
  - **The fix:** the preview now shows only while `elementFromPoint` finds its card under the pointer. This is checked on every pointer move and every frame while it shows. Leaving, scrolling, pressing, dragging, a React moment, a change of screen and a redraw all hide it.
- **The Codex** (`src/ui/codex.js`, `codex.css`; `src/engine/explain.js` and `glossary.js`, with no DOM):
  - **Opening and moving around:**
    - right-click any card (hand, board, Market, Bag, piles, Locations, the Campaign, the log's chips, React plates), or hover one and press C;
    - choices in progress carry on, and the browser menu never opens;
    - breadcrumbs, a rules search (glossary terms and rulebook sections), Back, and ✕ or Esc to close.
  - **A card's page:**
    - the card at Full size beside its name, traits and what it means right now, with the Levels line;
    - "Where its numbers come from": each stat split into its sources, adding up to the number shown;
    - its abilities, with game terms linked to the glossary;
    - for a creature, the series' three forms; for other cards, their modes, Release and Favour, Held effect, passive and lanes, or Order, Quest and Legendary Creature.
  - **Its sources:** every number comes from the engine's state. The glossary is quoted word for word from the rulebook. Nothing hidden shows: not the enemy's hand, not a face-down Strat, not a Draw Pile's order.
- **Checks:**
  - `tests/codex.test.js` checks the glossary against the rulebook, the search, and that every breakdown adds up with no hidden information, through whole AI matches;
  - the card render tests cover the crystals, coins, LVL and the Event text;
  - the real-input check adds the hover sweep (fast, slow, diagonal, during animations and the AI's turn, after drags) and real right-clicks into the Codex, while choosing targets and in React moments;
  - the layout check adds six Codex scenes and checks the panel;
  - `tools/gcompare.mjs` puts each mockup beside the game and saves the Market and Codex screenshots.
- Stage F's readings are still waiting for approval (`docs/03-look-and-feel.md` section 11). Stage G's readings for Elliott's approval: section 12.

### M: Play a friend online (17 November 2026)
- Ported from the old game's Multiplayer M1 to M3 (its `src/net/`, `src/online.js`, `src/ui/lobby.js` and `tests/online.test.js`): the approach, not its rules. See "How to play a friend" above.
- **The engine** (`src/engine/view.js`, no DOM):
  - `viewFor(state, seat)` is the game as one seat may see it. It hides:
    - the other player's hand and both Draw Piles (unknown cards, numbered by position, only how many);
    - the other player's sealed Strats (their targets show);
    - where a hidden Campaign card is;
    - the random state and the seed.
  - `redactEvents` does the same for what an action did, and `restoreState` takes a state back from JSON.
  - The AI now plays from `viewFor` and plays exactly as before: `tools/aiprint.mjs` records 20 seeded matches, 2,999 actions, identical before and after (a reading on what its look-ahead still sees: `docs/03-look-and-feel.md` section 13).
  - A Strat's uid no longer says which card it is.
- **Either seat:** the interface works from "this screen's seat" (`setSeat` in `src/ui/text.js`): your cards at the bottom, your hand, Energy, Gold and Market, React moments, the Codex, the stats and the end screens. `?seat=p2` plays the AI from the second seat.
- **The connection:**
  - WebRTC through PeerJS 1.5.5, vendored in `src/vendor/` with its licence (checked byte for byte against npm's), and loaded only when playing a friend. The free PeerJS cloud server only introduces the two browsers.
  - `src/net/ice.js`: Google STUN, plus an empty Metered TURN slot (see "If your friend can't connect").
- **Host-authoritative sessions** (`src/net/session.js`, `protocol.js`):
  - The host's browser runs the real game; the guest only sends actions.
  - The host checks each action with `applyAction` and refuses illegal ones. A guest can only ever act for its own seat.
  - After every action, the host sends the guest only `viewFor(state, guest)` and its redacted events, which play through the normal presenter.
  - Both sides swap a build version when they connect ("Your friend is on a different version"), and each answers the first hello it hears.
- **Turns and React:**
  - "Your friend is choosing…" on their moves; their actions animate exactly like the AI's.
  - The mulligan and React windows follow `actor(state)`.
  - The React timer runs on the host's clock, with each player's own timer setting; the guest's countdown follows it.
  - The log calls the other player "Your friend".
- **Reconnect, resume, rematch, leave:**
  - The guest keeps a reconnect token: reopening the invite link, or the automatic retry, rejoins. Anyone else is told "This match already has two players".
  - The host's browser saves the match after every action; the title screen offers "Resume your match with your friend" (or Forget it), on the same room code.
  - A heartbeat drives the connection light (green, amber, red), with plain words when a connection can't be made.
  - Leave match tells the friend. Rematch needs both, and uses a new seed.
- **The lobby screens** use the title screen's look: a brass-lined panel, a large room code, Copy, and a join box.
- **Checks:**
  - `tests/online.test.js` plays whole host-and-guest matches over an in-memory link:
    - a winner;
    - the guest's view equals `viewFor(hostState, guest)` after every action;
    - no message holds the random state, a Draw Pile card, a card in the host's hand or a face-down Strat;
    - illegal and wrong-seat actions are refused with nothing changed;
    - a React window where the guest Reacts, and the host's clock;
    - a guest drop and reconnect, a host save and restore (finishing exactly as an unbroken match), rematch and leave, and a stranger turned away.
  - `tests/view.test.js` checks the views through whole matches, the same legal moves from a view, and a JSON round trip at every action.
  - `tools/online2.mjs` has two browsers play by real clicks through a local PeerServer:
    - the lobby and a whole match;
    - a guest refresh (it rejoins) and a host refresh (it resumes);
    - a rematch, then leave.
    
    It saves both screens at the same moments (`tools/screenshots/m-*.png`).
  - The layout check adds the lobby screens and online match setup at all three sizes.
- Stage F's and G's readings are approved (17 November 2026). Stage M's readings, for Elliott's approval: `docs/03-look-and-feel.md` section 13.

### V5: Keyword tips, turns, pacing, effects, dominance by Might and the Energy display (17 November 2026)
- Built to `docs/15-v5-players-experience.md` as Elliott reduced it, and its "Added with V5". Mockups: `docs/mockups/v5/` (v5-turn, v5-enemy) and `docs/mockups/dominance-v1/`, in stage G's crystal cyan, from either seat online. The guided battle, the rules overlay, "You can", the Dusk summary and the accessibility tab weren't built.
- **Dominance by Might** (rulebook 9 and 11; decided at Elliott's request):
  - **The rule:** a creature's Might is its current Attack plus current Health. The side with more total Might in a placed Location dominates it at Dusk (+3); the Last Battle works the same way across the battlefield (+5, 8 with the passive). Ties and empty Locations score nothing.
  - **The engine and the AI:** the engine's `dominantIn` uses Might. The AI's evaluation follows it, since it scores dominance through `dominantOf`.
  - **The rest:** the Codex's glossary and Location lines, the keyword tips, and `tests/v5-might.test.js` (ties, damage, buffs, Items, Prime, the Last Battle).
- **50 AI-vs-AI matches before and after** (`docs/balance/v5-before.txt`, `v5-after.txt`):

  | | Before (Health) | After (Might) |
  |---|---|---|
  | Average length | 8.96 Rounds (median 9, 7–13) | 9.08 Rounds (median 9, 7–14) |
  | Defeats | 33.5% of Renown | 31.5% |
  | Damage to the Warlord | 22.0% | 25.5% |
  | Location dominance | 21.8% | 21.0% |
  | Favours | 11.2% | 10.3% |
  | Prime summons | 6.4% | 6.7% |
  | Last Battle dominance | 3.9% | 3.9% |
  | Quests | 1.2% | 1.0% |
  | Last Battle reached | 48 of 50 | 50 of 50 |
  | Player 1's wins | 27 of 50 | 27 of 50 |

- **The dominance line:**
  - Each Location's label shows "N ENEMY ━━━|━━━ YOU N" (the bar split by share, a gold halfway mark, the leader in gold) and who scores at Dusk. The Last Battle's line runs above the board.
  - Each creature's Might shows as a hexagon only while the pointer is over the line.
  - The numbers and bar animate when Might changes.
  - At Dusk the hexagons pop and count into the totals before the Renown flies.
- **The Energy display** sits beside your hand, above your piles:
  - one cyan crystal, one big number and "ENERGY";
  - "EXERT" as three amber rune tiles (ready ones glow; exhausted ones are dark, with the Round they come back);
  - a cost preview ("4 → 1") while you hover or pick up a card, with the runes it would spend pulsing;
  - the number counts and the crystal pulses as Energy changes, and a spent rune flares into the number.
  
  The other player's Energy shows the same way, small, in their top bar.
- **Whose turn:**
  - "YOUR TURN" (crimson) or "ENEMY'S TURN · thinking" ("YOUR FRIEND'S TURN · choosing" online, blue) in the column under the Round panel, with one line of why.
  - The active Warlord glows, and a banner sweep passes over the plaque as the turn changes.
  - "MUST ATTACK BEFORE YOU PASS" sits on a creature that blocks your Pass.
- **The other player's pacing:**
  - animated dots;
  - against the AI, a minimum think time;
  - each of their actions announced over the board where it happens, from the engine's events (so a sealed Strat or a Retained card is never named);
  - pace controls on the plaque: Slow, Normal, Fast, pause after each action, Replay (online too), and hold Space to skip ahead.
- **Keyword tips:** hovering a game term on a card shows its kind and one or two sentences from the Codex's glossary. The term underlines while the tip is open; tips stay clear of the term and the hover preview, and go away under stage G's rules.
- **Effects on top:**
  - **The cause:** the presenter's copies of cards (ghosts of defeated cards, thrown Items) were in the DOM effects layer, above the WebGL effects. So an impact on a defeated card played under its ghost.
  - **The fix:** they have their own layer under every effect, and the effects check asserts that each targeted effect draws above its target.
- **Thrown Items** fly one smooth sampled arc: a wind-up, an eased launch, a spin, an ember trail, and the impact on the frame they land. Every card slide shares the gentler version of the arc. Low motion: a fade at the target.
- **Fixed from stage M:** the presenter's side colours now follow the seat.
- **Checks:**
  - new layout scenes for the tips, both plaques, an announcement, each dominance line, the Might hexagons and the Energy preview;
  - an online test that announcements never show hidden information;
  - the two-browser check compares both seats' plaques, Energy and dominance lines (they agreed 129 times) and checks that announcements name "your friend";
  - the effects check's layering assertion.
- **Tools:**
  - `tools/v5compare.mjs` saves the mockups beside the game and the Energy display at each size;
  - `tools/v5clips.mjs` records the clips, each with a frame strip;
  - `tools/aiprint.mjs` fingerprints the AI's play.
- Readings for Elliott's approval: `docs/03-look-and-feel.md` section 14.

### H: The information panels (17 November 2026)
- Built to `docs/mockups/hud-v2/` (`a2-you.png`, `a2-enemy.png`), approved by Elliott on 17 November 2026 with a slimmer Energy panel. `a2.mjs` and `a2.css` were treated as a sketch: the panels are the game's own code (`src/ui/hud.js`) and styles (`src/ui/hud.css`), and the old Warlord plaques, Quest boxes, top pile row, Round panel, turn plaque, Pass box and V5 Energy box are gone from the code and the stylesheets. Purely visual: no rule changed.
- **One grid, one panel style:**
  - **The grid:** every panel sits on the same edges with 16 px gutters. The band spans the board's width; the column's three panels share its width from the band's top to the bottom panels' bottom; your two panels reach the board's edges.
  - **The style:** a dark slab, a fine brass hairline and a 12 px radius, edged crimson for you and blue for the other player. The side whose turn it is glows. Sections are split by fading hairlines, and every value sits under a small Cinzel caption.
  - The layout check measures every gutter.
- **The other player's band:** their Warlord ring, name and damage taken; the Quest's name and pips; their hand (card backs and count); Energy and Exert (V5's crystal and runes at band size); Gold; Draw, Discard, Released and Bag; and settings.
- **Left of your hand:** a larger Renown ring with your name and damage taken, then the Quest: its name, pips, progress and the Legendary Creature it leads to.
- **Right of your hand**, about 270 px wide from x 1286 (Elliott's change):
  - the big crystal and number;
  - the three Exert runes with "1 ready";
  - the four piles in a row.
  
  All of V5's Energy behaviour is kept.
- **The hand** fills the room between your panels:
  - Up to 7 cards keep their size. With more, each card shrinks just enough that it shows as much of itself as 7 did before (97% at 8 cards, 78% at 10).
  - Hovering a card brings it to full size, on top of its neighbours.
  - With 10 cards, no name is hidden more than with 7 before (46%), and no cost well at all. `tools/handread.mjs` measures this, at every size and with Prime tabs.
- **The column:**
  - **The command panel:** Round, the Last Battle rule and the phases; the crimson or blue turn strip, with its thinking dots, its line and the pace controls; and Pass with its hint, dimmed with "Waiting for the enemy" on their turn.
  - **The Market:** the title and stock, YOUR GOLD, the Item at the largest size that fits, and Buy. Buy keeps stage G's states in shorter words, such as "Buy on your turn".
  - **Last actions:** the latest line, the one before, and "Full log ▸", which opens every line in a panel.
- **The red "MUST ATTACK BEFORE YOU PASS" tag is gone** (Elliott, 17 November 2026); the hint under Pass explains it.
- **Everything aimed at these areas follows them:**
  - Renown and Gold fly to the new rings and numbers. Warlord, pile and Quest effects land there, and cards fly to and from the hand's new fan and the band's card backs.
  - The Codex, keyword tips and right-click work on all of it; right-click also opens the Round, phases, Pass, the Market and the Bag.
  - The React moment's dimming covers the panels, and a lifted Warlord keeps its slab.
- **Fixed from V5:** the Energy sparks now land on the Energy crystal and the ready runes, instead of the Warlord.
- **Checks:**
  - `tests/h-hud.test.js`: the grid, the fan, both turns, the guest's seat, and the full log.
  - The layout check:
    - new scenes: the hand at 7, 8, 9 and 10 cards; 10 cards hovered; both turn states; the full log; Player 2's seat;
    - a readability bar for the hand;
    - the grid's gutters.
  - Real-input and presenter runs from Player 2's seat.
- **Tools:**
  - `tools/hcompare.mjs` saves the mockups beside the game and the hand at 10 cards at each size;
  - `tools/handread.mjs` measures the hand;
  - `?hand=N` (a dev aid for the scenes) sets how many cards you hold.
- **Results:**
  - all 35 test files pass;
  - the layout check passes all 164 scenes at the three sizes;
  - real input passes at each size, in low motion, and from Player 2's seat;
  - the presenter check passes all four runs, including Player 2's seat;
  - the neat-text and effects checks pass (every targeted effect on top);
  - the two-browser online check passes: a whole match, a refresh on each side, rematch and leave, with the seats agreeing 113 times.
- Readings for Elliott's approval: `docs/03-look-and-feel.md` section 15.

### A: The new art (18 November 2026)
- The whole game switches at once to Elliott's approved art (`docs/17-art-style-guide.md`, `docs/19-art-prompts-v3.md`; previews in `docs/mockups/style-test/`). No rule changed.
- **The cards:**
  - **Crops:** `tools/artcrops.py` cuts each of the 54 full-art scenes in `assets/cards-v3/` (1536 × 1024) to a 5:7 window the full height of the image, centred on its `cardX`, into `assets/cards/` at 1060 × 1484. The old art is replaced. Board tokens, Mini cards, chips and hover previews use the same crop.
  - **The data:** `tools/buildcards.mjs` records each card's `artFull` and `cardX` (and each Location's tile focus) in `docs/cards.json` from the art files themselves, and `--check` catches drift.
- **Location tiles** are drawn from the full scene, covering the tile's own shape around its landmark:
  - Ironroot Pass (760, 330), the root arch;
  - Emberfall Ruins (780, 400), the fallen king and his sword;
  - Mistveil Marshes (860, 380), the willow.
- **The Codex's "View full art"** shows the whole scene as large as fits (1440 × 960) over a dark backdrop, with the first name and title. It loads only when opened, and Esc, a click or ✕ closes it.
- **The presentation art** (`tools/uiart.py`, from `assets/ui-v3/`):
  - the war table, title key art and a new victory backdrop, cropped to 16:9;
  - both campaign maps through one board-shaped crop, so the Last Battle's crossfade lines up;
  - the card back at 5:7 with its emblem centred;
  - the banners cut out to PNG with a soft, decontaminated edge (no dark halo), hanging whole.
  
  The victory backdrop is behind both end screens, dimmed and cooled for defeat.
- **Names** (Elliott, 18 November 2026), in the card data:
  - **First names:** Garrick (Oathsworn), Fennick (Hollowfoot), Corvin (Ashen Spire), Brenna (Deepforge), Ilyra (Thornwood), Gorran (Ironhide), Tilda (Cinderwick) and Elowen (Duskmere), shared by all three forms.
  - **Renames:** Oathsworn Veteran → Lord-Commander, Hollowfoot Fence → Guildmaster, Cinderwick Hermit → Pyromancer.
  - **On the cards:** a full card shows the first name in Cinzel, with "the Thornwood Pathfinder" on a smaller line beneath. Mini cards and tokens show the first name.
  - **Everywhere else** (log, Codex, announcements, React, end screen) uses "Ilyra, the Thornwood Pathfinder".
- **Readable on the brighter art:**
  - a deeper darkening under each card's text, a deeper backing for token names, and deeper halos on Location labels and the dominance line;
  - `tools/cardcontrast.mjs` measures every label on every card at every Level and size: 1,265 labels, the lowest 5.00:1;
  - on the map the lowest is 4.96:1, the bar being 4.5:1.
- **Warmer colours:** the panels are a warm, slightly translucent dark brown with the same hairlines, and the card frame's brass is warmer and brighter. The grid, sizes and text are unchanged.
- **Checks:**
  - `tests/a-art.test.js`: the art data, tile focus, names and renames;
  - layout scenes for a 2-, 3- and 4-lane tile and the full art, with the tiles and the dominance line in the contrast check;
  - the card contrast tool;
  - `?prefer=<card>:place` places a chosen Location for the screenshots.
- **Results:**
  - all 36 test files pass;
  - neat-text passes 402 card renders and 270 chips;
  - card contrast passes all 1,265 labels (lowest 5.00:1);
  - the layout check passes all 173 scenes at the three sizes (map labels lowest 4.96:1);
  - real input passes at each size, in low motion and from Player 2's seat;
  - the presenter check passes all four runs;
  - the effects check passes;
  - the two-browser online check passes.
- Readings for Elliott's approval: `docs/03-look-and-feel.md` section 16.

### E: The effects test (18 November 2026)
- Built to `docs/archive/22-stage-e-prompt.md`, following `docs/20-vfx-style-guide.md` and the painted texture kit of `docs/21` (`assets/vfx/`). Three moments are rebuilt in the new style; every other effect is exactly as it was until Elliott approves. No rule changed.
- **The effects renderer** (`src/ui/vfx/gl.js`, still hand-written WebGL2):
  - **Shaped sprites:** they burn away along a painted noise with a thin bright edge, never just fading. Their noise and texture scroll and flow inside them, so fire licks and smoke rolls.
  - **Element palettes:** each element has core, mid and edge colours (Fire, Arcane, Holy, Shadow, Nature, Ghostlight, Steel, Earth).
  - **Sprite sheets** play in order.
  - **Light on the board:** soft pools of colour over the cards and map, or a dip that dims them.
  - **Board marks:** a scorch, a crack or a glyph ring that lies under the cards for a beat, then erodes.
  - **One timing and easing table** (`src/ui/vfx/shaping.js`) drives the new moments' hit-stop, shake and push-in.
  - **Quality steps** give up particles first. Missing textures are drawn in code, including a tileable noise.
- **The three moments**, each built in five layers (anticipation, release, impact, secondary, settle):
  - **A Martial attack and defeat:** Garrick, the Oathsworn Captain. White-gold glints; the painted crescent eroding across the target; 3 frames of hit-stop, the impact star, a shockwave, Steel sparks and a gold light; debris. Then the card burns away from its edges inward (an SVG noise filter on the card itself) with ash, a ghostlight wisp for the Barrow, a dust burst and a crack mark. The new defeat plays for every defeat.
  - **Firebolt** at each size:
    - **Adapt:** a ring of fire as the light dips warm; a flame-tongue bolt with a flowing trail; the burst eroding with heat haze and an orange light; smoke burning away; a scorch mark for about 1.5 s.
    - **React:** a quick bolt and its impact.
    - **Strat:** adds a vortex of fire tongues.
  - **A Prime summon:**
    - the Location dims as motes stream in and a glyph ring draws itself under the space;
    - the card drops as rays fan up;
    - 4 frames of hit-stop, the Prime burst, a 3 px shake, a 2% push-in and gold light;
    - the Renown star and ribbon;
    - motes settle as the ring erodes.
  - All within their existing time budgets.
  - **Low motion** keeps only their colour, light and erosion.
- **The map wash** (approved follow-up): the cream wash is down from 0.40 to 0.12, and empty spaces are outlined rather than filled. The Last Battle's map is unchanged.
- **Clips** (`tools/eclips.mjs`, in `tools/clips/`):
  - each moment old against new, side by side;
  - a 12-frame strip of each;
  - each in low motion;
  - the moments as they came up in a real match against the AI.
  
  They're recorded in slow motion (`tools/slowmo.mjs`) because this container renders WebGL in software, and are sped back up to true timing at 60 fps.
- **Dev aids:** `?fxdemo` stages each moment through the real engine; `?fx=old` plays the old effects.
- **Checks:**
  - `tests/e-effects.test.js`: palettes, erosion, sheet frames, the timing table, the light curve, and the moments' budgets and textures;
  - the effects, layout, real-input and presenter checks;
  - `tools/eperf.mjs` for frame times.
- **Results:**
  - all 37 test files pass;
  - the effects check passes (every storyboard effect, with the rebuilt ones in place of those they replace, in real matches; stand-ins; failed downloads; the 2D fallback);
  - the layout check passes at all three sizes, with the map's labels at 6.06:1 contrast or better;
  - the real-input and presenter checks pass.
- **Frame times** (software WebGL here, about 3 fps for old and new alike): the new moments average within ±5% of the old ones, and their worst frames are within about 50 ms. Automatic quality settles at "particles ½" after the Prime summon. The table is in `docs/03` section 17.
- Readings for Elliott's approval: `docs/03-look-and-feel.md` section 17.

### R: The rules update (23 November 2026)
- Built to `docs/archive/24-stage-r-prompt.md`, from Elliott's decisions in `docs/16` ("Rules for the next stage"). The rulebook is updated: sections 2, 3, 5, 7.2 (new), 8.4, 9 and 11.
- **8 lanes** instead of 9. Lanes are wider and cards on the board grow from 164 × 230 to 180 × 252. Rows, labels, lane numbers, the AI, the online view and every check's seeds follow.
- **Legendaries are three lanes wide** (today, The Ashen Wyrm):
  - **Summoning:** it needs 3 adjacent empty spaces on its side, in lanes with no Location; you choose where, and every legal place is offered through `legalActions` (the AI uses them too).
  - **Its own Location arrives with it:** **The Ashfall**, 3 lanes, "Creatures here have −1 Attack." Attack can't go below 0, and it never hits the Wyrm. It has no countdown; nothing overlaps it; it's gone the moment the Wyrm is. It's scored like any Location, and it's never in a deck.
  - **On the board:** the Wyrm is one wide token across its 3 spaces, drawn like a Location tile, under The Ashfall's tile (Art Pending until its art arrives). Its On Summon covers its 3 lanes.
  - **In the Last Battle,** The Ashfall goes like the others and the Wyrm stays 3 wide.
- **Campaign Creatures** (renamed from "Legendary Creatures" everywhere) take one space, and **their player chooses where they arrive**. A choice is offered as soon as there's an empty space: after the action that completed the Quest, at Dusk, or at Dawn. The AI and a friend online choose too.
- **Dominance Renown by width:** 2 lanes +4, 3 lanes +5, 4 lanes +6 (it was +3). The Last Battle is unchanged.
- **"Prime next Round"** shows on a hand card (and its preview) whose Prime is next Round.
- **Protection labels:** while you target an attack, each enemy you can't reach says what protects it ("Protected by Garrick (Shield)"; "Protected: Tower Shield"), and the guard glows as the one to hit.
- **Fix:** an online guest's view could name a card that a Campaign Order's own draw had just shuffled back into the hidden Draw Pile; its event no longer names it.
- **Checks:**
  - `tests/r-rules.test.js` (17 tests): 8 lanes, Legendary placement, its Location's life and passive, non-overlap, the Last Battle, "the enemy across", scaled Renown, the AI, "Prime next Round" and the protection labels;
  - the existing tests are updated to the new rules;
  - new layout scenes: `r-wyrm`, `r-arrival`, `r-prime-next` (and its hover), `r-protect`.
  - results: all 38 test files pass; the AI-vs-AI simulation runs clean; neat text, layout (every scene at 1920×1080, 1366×768 and 1280×720), real input (all three sizes, Player 2's seat, low motion), the presenter, the two-browser online match and the effects check all pass;
  - fixes from the checks: attacking a guarded target no longer asks for the target twice; the enemy Warlord's preview badge moves inside its panel, clear of the top row's badges; the effects check has more seeds for 8-lane matches.
- **Readings for Elliott's approval:** rules in `docs/01-rulebook.md` section 13 (22–28); the look in `docs/03-look-and-feel.md` section 18.

### L: The Card Library, deck building and choosing decks (23 November 2026)
- Built to `docs/archive/25-stage-l-prompt.md`. No rule changed; rulebook section 4 now says each player plays a deck of their own, with "The first deck" as the default.
- **First, the fix from the stage R review:** the empty spaces in the Wilds weren't lit when Aldric arrived (they were offered and clickable, but a style for empty spaces in the Wilds outranked the highlight). Every space you can choose now lights up, under a tile or in the Wilds, for every kind of choice. `tests/l-arrival.test.js` checks that every empty space is offered (both seats; the AI's choice never narrows yours), and the layout check now fails if any choosable space isn't lit.
- **The Card Library** (title screen, match setup, and the online lobby for host and guest):
  - every card that can go in a deck, a series as one entry, and a separate "Only in play" section (Aldric the Unbroken, The Ashfall);
  - each card's page is the Codex's: for a series, its three forms, every Level's stats, its Prime and each form's text;
  - affiliations (ancestry, class, Monster kind, home group once cards carry one) on every card's face (Mini cards now have them too) and on its page, linked to their filter, as is what a card rewards ("a Fighter");
  - filters: type, cost (by Round or by Level), speed, attack kind, guard, keyword, trigger and affiliation (Campaign length appears once Campaigns carry one); search across names and text; sort by name, cost or type;
  - all from `docs/cards.json`: new cards appear by themselves, with the Art Pending panel until their art arrives.
- **The deck builder,** beside the Library:
  - click or drag a card to add a copy; right-click it or drag its row out to remove one; copy counts under each card;
  - the rules checked live, in plain words ("38 of 40 cards", "Firebolt: 3 copies, the most is 2"), from the engine's own deck check (`deckIssues` in `src/engine/cards.js`);
  - a summary: count by type, creatures by starting Level, Actions by cost, affiliations, Campaigns;
  - decks saved in the browser as they change (wrapped, so blocked storage never breaks the game): edit, duplicate, rename, delete with a confirm; "The first deck" is built in and read-only, and can be duplicated;
  - deck codes (`src/engine/decks.js`): **Copy deck code** gives one versioned line with a checksum; **Import deck code** makes a saved deck from one, and says plainly when a code is damaged or names cards this game doesn't have.
- **Choosing decks:**
  - against the AI, match setup chooses your deck and the AI's from "The first deck" and your saved legal decks; both choices are remembered;
  - online, each player chooses their own deck on match setup; the guest sends its list to the host, and the host checks both with the engine's rules before the match, refusing an illegal one with the reason on both screens;
  - each player sees only the other's deck name and card count;
  - the match uses `decks: { p1, p2 }`, the Market's pool comes from both decks as before, and a rematch keeps the decks.
- **Checks:**
  - new tests:
    - `l-decks` (validation wording, deck codes round-trip, damaged, foreign, newer and unknown codes, saving, loading, renaming, duplicating, deleting, blocked or damaged storage, the summary);
    - `l-online-decks` (each player's deck reaching the engine, against the AI and online; the host refusing an illegal guest deck, with the reason to both; names and counts only; rematch and resume keep the decks);
    - `l-ai-decks` (the AI plays 12 whole matches with two deliberately unusual legal decks, on both seats);
    - `l-arrival`;
  - new layout scenes at all three sizes: the Library with filters, a series page with every form, the builder with a full deck, with errors and read-only, a refused import, match setup with a deck list open, online setup with a refused deck, and both lobby screens; the layout check now covers the Library's text and panels;
  - `tools/libinput.mjs`: a real-input check of the Library and deck choice at all three sizes (43 real clicks, drags, right-clicks and keys each);
  - the two-browser check now has the guest build its deck in the Library from a code, choose it on match setup, and the host's game deal it that deck.
  - results: all 42 test files pass; the AI-vs-AI simulation runs clean; neat text, layout (every scene at 1920×1080, 1366×768 and 1280×720), real input (all three sizes, Player 2's seat, low motion), the Library real-input check, the presenter, the two-browser online match and the effects check all pass;
  - fixes from the checks: "The first deck" keeps its own card order, so every seed shuffles and plays exactly as before; the deck list's counts no longer clip.
- **Readings for Elliott's approval:** the look in `docs/03-look-and-feel.md` section 19; no rule readings.

### N: New Cards Batch 1 (23 November 2026)
- Built to `docs/archive/34-stage-n-prompt.md`, from the four approved sets (`docs/26`, `28`, `30`, `32`) and their art (`docs/27`, `29`, `31`, `33`). No balancing: the full pool is for play-testing raw. "The first deck" is unchanged.
- **The cards** (all in `docs/cards.json`, generated into `src/data` by `tools/buildcards.mjs`):
  - 31 new deck cards: 11 Character and Monster series (Maren, Hilde, the Mirefang, Vessa, Tamsin, the Cairn, the Skyreach, Grusha, Pell, the Rime, the Ironclaw), 5 Actions (Shield Wall, Glass Veil, Hunter's Snare, Second Wind, Chain Lightning), 3 Events (War Drums, Market Day, Night Raid), 3 Items, 3 Locations, 5 Campaigns with their Campaign Creatures (Rook, Wren, Brannoc, Oakheart, Ysolde) and The Deepmaw with its Location, The Drowned Reach. The pool is now 60 deck cards;
  - the three Prime revisions (Tilda, Elowen, the Mossback Ancient);
  - every image from `assets/cards-v3/`, cut by `tools/artcrops.py`; tile focus points for the five new Location images (The Ashfall now shows its art);
  - **Night Raid** is two cards with one name (Elliott's choice): the Action keeps its id, its place in "The first deck" and its own picture again; the Event is `night-raid-event`, with the new picture.
- **Affiliations:** every Character has a home group, the eight old ones included (Oathsworn, Hollowfoot, Ashen Spire, Deepforge, Thornwood, Ironhide, Cinderwick, Duskmere); the new Bard and Artificer classes, the Elemental kind and six new home groups. They show on every card and in the Library, each a filter.
- **The new rules** (rulebook 5.1, 5.3, 7, 8.4, 9, 12.1–12.3), each with tests (`tests/n-rules.test.js`, 31 tests):
  - keywords Venom, Undying, Soaring, Tinker, Chill and Frenzy; triggers Rally (group), On Attack, On Dawn and On Dusk; "Choose one" and "Prime: Choose both", picked as part of the Summon through `legalActions`; "Prime:" keywords;
  - Location passives: The Sunlit Shrine's Dawn heal, Stormbreak Crags' +1 Attack and −1 Health (never below 1), Gallows Hill's Riposte 1, The Drowned Reach's Dusk damage (not to the Deepmaw);
  - a creature may have two triggers (its own and a "Prime:" one); Campaign Creatures arrive at their Campaign's Level (4, 6 or 8 by its length);
  - triggers at the same moment resolve in a fixed order: the player with initiative first, then left to right (rulebook 12.3).
- **The AI** plays every new card through `legalActions` (modes, the Deepmaw's place, Items bought), and values the new abilities. `tools/randomdecks.mjs` plays AI-vs-AI matches with random legal decks from the whole pool, to catch crashes and stuck states (no win rates).
- **Effects** (`src/ui/vfx/library.js`): Venom's green drip, Chill's frost, Undying's burst and stand-up (and its UNDYING marker until used), Frenzy's red glow while damaged, Tinker's sparks, Soaring's arc over the guard, On Dusk and On Dawn pulses; within the existing budgets.
- **Keyword tips and the Codex:** every new keyword and trigger has its glossary entry, quoted from the rulebook.
- **From the stage L review:**
  - Campaign lengths (Side-Quest, mid-length, long) on every Campaign, on the card and its Library page, and the Library's Campaign length filter;
  - home groups for every Character;
  - compact deck codes: `UTCG2.` and a version byte, the name, each card as its index in a stable card list with its copies, and a checksum, in URL-safe base64, about 60–75 characters for a 40-card deck (stage L's were about 500). Old codes still import (`tests/n-decks.test.js`).
- **Checks:**
  - new tests: `n-rules`, `n-ai-pool`, `n-effects`, `n-decks`; the older tests now cover the whole pool where they're about it;
  - neat text and contrast on every card at every Level and size; new layout scenes at all three sizes (`n-board`, `n-deepmaw`, `n-choose`, `n-undying`, the Library filtered by the new affiliations and by Campaign length, a new series' page and a Campaign's page); `tools/nshots.mjs` catches Undying as it happens;
  - results: all 46 test files pass; neat text (804 renders) and contrast (lowest 4.87:1 on cards) pass; layout passes at 1920×1080, 1366×768 and 1280×720 (236 scenes); realinput, libinput, presenter, online2 and vfxcheck pass; 60 first-deck AI matches and 300 random-deck matches finish with no crash, illegal state or stall (59 of the 60 deck cards played; Smuggler's Run was never played as an Order);
  - fixed on the way by the checks: a changed last letter of a deck code could hide in its unused bits and still import (codes must now read back exactly); event records with empty fields; the Library input checks pinned to the old card count;
- **Readings for Elliott's approval:** rules in `docs/01-rulebook.md` section 13 (29–50) and open question 3 (Chill); the look in `docs/03-look-and-feel.md` section 20.

### N2: Fixes after stage N (23 November 2026)
Built from `docs/archive/36-stage-n2-prompt.md`, with everything in `docs/35-fixes-after-stage-n.md` (approved by Elliott).
- **Knives in the Dark:** the set 4 Event once called Night Raid has its own name, id `knives-in-the-dark` and new art. A saved deck or deck code naming the old id `night-raid-event` imports it as Knives in the Dark (version 2 codes keep its place in the card list, so they import unchanged). Night Raid is the Action alone again. Rulebook reading 49 is replaced.
- **Chill, revised:** a creature that damages a Chill creature becomes **Frozen**: Spent, and it stays Spent at the next Dawn (it skips one return to Active), then thaws. An effect that makes it Active thaws it; Frozen again while Frozen, it still skips just one Dawn. Attack, hit back, Riposte and a creature's own trigger damage all count (reading 29); an Action's damage doesn't.
  - Engine (`src/engine/game.js`), tests (`tests/n-rules.test.js`: attack, hit back, Riposte, trigger damage, one Dawn exactly, thawing by Draught of Vigour, frozen again).
  - The AI values Frozen (a Frozen creature is worth about a Round of being Ready less, more with its Attack), so it would rather not attack a Chill creature when it has another target (`tests/n-ai-pool.test.js`, which fails without it).
  - On the board: a FROZEN tag and the painted frost crust until it thaws; its tip, its Codex line and glossary entry; the rulebook's Dawn step 4, section 7 and the Chill row.
- **Keyword tips** for stage N's keywords and triggers (missed in stage N) and Frozen (`tests/n2-fixes.test.js`).
- **The six new effects textures** (`assets/vfx/`): frost crust and ice shards for Chill and Frozen; venom drips for Venom; water surge for the Deepmaw's arrival and its On Summon, and The Drowned Reach at Dusk; forked lightning for Chain Lightning, the Skyreach Stormwing, Grusha the Stormcaller (red) and Stormbreak Crags; the rage aura for Frenzy. Each within the timing budgets (`tests/n-effects.test.js`). `?fxdemo` stages each moment, and `tools/n2fx.mjs` takes a frame of each.
- **Checks:** `tools/n2shots.mjs` freezes a creature with real clicks (FROZEN tag, frost crust, its Codex line); new layout scenes `n2-frozen`, `n2-frozen-codex`, `n2-tip-chill` and `n2-knives` at all three sizes.
- **Results:** all 47 test files pass; neat text (804 renders) and card contrast (lowest 4.87:1) pass; layout passes at 1920×1080, 1366×768 and 1280×720 (248 scenes); realinput, libinput, presenter, nshots, n2shots, online2 and vfxcheck pass; 60 first-deck AI matches and 300 random-deck matches finish with no crash, illegal state or stall (59 of 60 deck cards played; Smuggler's Run never as an Order). Found on the way: stage N's new keywords had glossary entries but no hover tips (fixed).
- **Readings for Elliott's approval:** rules in `docs/01-rulebook.md` (51–53); the look in `docs/03-look-and-feel.md` section 21.


### X1: The effects and animation rebuild, part 1 (24 November 2026)
Built from `docs/38-stage-x-prompts.md` (stage X1), with the plan in `docs/37-vfx-rebuild-plan.md`, the complete painted kit (`docs/39`) and the approved quality bar, `docs/vfx-template/`.
- **Cleanup and lock-in:**
  - check output out of git: `tools/screenshots/` and `tools/clips/` are ignored and stay local, and `docs/shots/` keeps 15 key screens of the current version;
  - `assets/cards-v2/` removed (the style guide points at `assets/cards-v3/`);
  - the per-stage tools removed (`compare`, `fcompare`, `gcompare`, `hcompare`, `pcompare`, `v3compare`, `v5compare`, `v3clip`, `v5clips`, `fclips`, `s5shots`, `nshots`, and stage N2's `n2shots`, `n2fx` and the V1 `clips`);
  - superseded docs moved to `docs/archive/` (06–11, 13, 18, 22, 24, 25, 34, 36), with a current index in `docs/00-START-HERE.md`;
  - the dev scenes and aids only with `?dev` (`src/ui/devparams.js`; the checks add it through `tools/serve.mjs`'s `withDev`);
  - the README is a page for players; this build log moved here.
  - The old kit's textures are all still used by the first deck's V2 signatures; they go as X2 rebuilds each.
- **The site's size** (every file in git, which GitHub Pages publishes): 2,858 MB before, 250 MB after (the check screenshots were 2,396 MB and the clips 199 MB). Git's history stays large; the published site is well under 1 GB.
- **Loading** (`src/ui/loader.js`, `tools/loadmetrics.mjs`, measured on the local server with a cold cache):
  - to an interactive title: before, 4.96 MB in 0.55 s (with the whole effects kit then downloading behind it: 34 MB within 20 s); after, 1.63 MB in 0.36 s;
  - after the title is up, a background queue fetches setup's art, both chosen decks' cards, the board's art, then the effects kit;
  - to the first match (Play, Begin, the hand dealt): before, 10.8 MB in 2.7 s; after, 3.6 s, by which time the background queue has fetched 33.5 MB (the match itself needs about 10 MB of it). If a player starts a match before its art is in, the painted loading bar shows over the board until it is.
- **The renderer, finished:**
  - Frost, Venom, Water and Storm join the eight palettes;
  - particles ride a flow field and streak along their flight;
  - a projectile's head rides an eased curve on the GPU (slow off the mark, fast in), with a light riding with it;
  - ribbons follow any path of points and burn away along noise at the tail;
  - one timing table by four weights (light, medium, heavy, legendary) for hit-stop, shake, push-in and card motion.
- **The card-motion system** (`src/ui/motion.js`): every card flight winds up, curves, casts a shadow, lands with a squash and settles: draws, the mulligan, summons, thrown Items, cards to the piles; the hand's hover, drag lean, flying home and refusal; Spent and Active with weight, and the Ready rim as painted light.
- **The core moments rebuilt** (`src/ui/vfx/core.js`, painted kit only):
  - attacks by kind: Martial (stage E), Arcane, Ranger, Rogue, Beast, Undead, Dragon and Soaring;
  - hitting back, Riposte, Armour, a guard bracing, the Warlord hit and a fizzle;
  - the damage and heal numbers as the template draws them;
  - defeats by kind (stage E's burn, stone, ghostlight, leaves, ice) and Undying;
  - summons by weight, the chosen mode inked, and Rally.
- **Clips** (`tools/x1clips.mjs`, local in `tools/clips/x1/`): every moment before and after, a frame strip, low motion, and a contact video per group.
- **Frame times** (`tools/x1perf.mjs`): this container has no GPU; Chromium renders WebGL in software (SwiftShader), at about 3 frames a second whatever plays.
  - Every rebuilt moment averages 340–450 ms a frame (worst 420–630 ms), beside stage E's approved Martial attack at 343 ms (worst 483 ms). The Undead moment is the heaviest, about 30% over that baseline; the rest are within 15%.
  - The automatic quality ignores frames over 250 ms (stalls), so it stayed on the top step; it can't be exercised here.
  - A 60 fps verdict needs a real GPU (`?fps=1` shows the frame times on any machine).
- **Results:**
  - all 51 test files pass;
  - neat text (804 renders) and card contrast (lowest 4.87:1) pass;
  - layout passes at 1920×1080, 1366×768 and 1280×720;
  - realinput, libinput, presenter, online2 and vfxcheck pass;
  - 60 first-deck AI matches and 300 random-deck matches finish with no crash, illegal state or stall.
  - The checks found two things on the way: a cancelled drag's card now flies home before it goes (the real-input check waits for it), and the effects check counts the rebuilt defeat moment.
- **Readings for Elliott's approval:** `docs/03-look-and-feel.md` section 22.

### X1b: The X1 moments brought up to the template (24 November 2026)
Built from `docs/40-stage-x1b-prompt.md`, against the approved bar, `docs/vfx-template/`.
- **The template's techniques, ported into the renderer** (`src/ui/vfx/gl.js`, `index.js`, `boardfx.js`, `runner.js`):
  - erosion on large-blob noise with a thin bright edge;
  - the template's mono recolouring (brightness × the element's colour, so a bright texture stays coloured);
  - the board dip with a soft hole;
  - light pools that brighten the board and cards beneath them (the template's c × (1 + 0.9 L)), drawn on a colour-dodge light canvas;
  - the board itself rippling and hazing under a hit (an SVG filter on the map's art);
  - embers on a flow field, sparks stretched under gravity;
  - smoke that burns away, scorch and crack marks;
  - the struck card's lift, recoil and flash;
  - the damage number's pop and gradient;
  - the template's camera shake.
- **Never a blow-out:**
  - additive light rolls off smoothly near full brightness, keeping its hue;
  - after the first 80 ms, the light added over a struck or newly summoned card is capped (opaque smoke over it keeps its colour);
  - the bloom is half what it was.
- **One impact recipe by weight** (`impact()` in `src/ui/vfx/core.js`, with the numbers in `TIMING` in `shaping.js`), at docs/40's minimums:

  | | Light | Medium | Heavy | Legendary |
  |---|---|---|---|---|
  | Hit-stop (ms) | 50 | 75 | 110 | 140 |
  | Shake (px) | 8 | 15 | 24 | 32 |
  | Ripple radius (px) | 400 | 620 | 900 | 1300 |
  | Embers | 80 | 250 | 400 | 600 |
  | Sparks | 15 | 45 | 70 | 100 |
  | Element shapes | 8 | 20 | 28 | 40 |
  | Smoke | 4 | 9 | 14 | 22 |
  | Marks | crack | scorch or crack | both | both, larger |

  Each element keeps its own textures and colours.
- **All 28 X1 moments and Martial rebuilt on it.** Martial's lunge sheds a trail, as the template's bolt does. Fizzle, Choose one, Rally and Draw are fuller. Summons keep their dust and lose the impact's smoke. The React reveal's flare no longer blows out.
- **Proof** (`tools/x1bproof.mjs`, local in `tools/clips/x1b/`):
  - for every moment, a 3840×2160 frame: the template's Firebolt on the left, the moment on the right, at impact (top) and +600 ms (bottom), each at 1920×1080;
  - "impact" is 200 ms after the moment's first hit-stop: past the hit-stop and the first 80 ms of white-hot light. A moment with no hit is caught at its peak, 500 ms in.
  - Each was looked at and fixed where it fell short, over several passes:
    - white blow-outs (Arcane, Stormwing, the summons, the React flare);
    - a thin tail at +600 ms (a third, slower burst and denser smoulder);
    - smoke that read pale;
    - a black box the cap left over smoke;
    - thin small moments.
  - **Particles alive at impact or peak** (the template's Firebolt: 756 at impact, 422 at +600 ms; most of its extra is its bolt trail and card cast):

    | Moment | At impact | +600 ms | Moment | At impact | +600 ms |
    |---|---|---|---|---|---|
    | Martial | 488 | 425 | Fizzle (peak) | 160 | 46 |
    | Arcane | 575 | 401 | Defeat (peak) | 425 | 238 |
    | Ranger | 430 | 377 | Defeat, stone (peak) | 476 | 185 |
    | Rogue | 428 | 371 | Defeat, undead (peak) | 444 | 228 |
    | Beast | 343 | 377 | Defeat, treant (peak) | 479 | 258 |
    | Undead | 583 | 401 | Defeat, ice (peak) | 360 | 280 |
    | Wyrm | 763 | 654 | Undying (peak) | 530 | 201 |
    | Soaring | 492 | 384 | Summon, light (peak) | 111 | 75 |
    | Stormwing | 484 | 374 | Summon, mid (peak) | 322 | 243 |
    | Hitting back | 489 | 537 | Summon, heavy | 524 | 422 |
    | Riposte | 498 | 425 | Prime | 550 | 467 |
    | Armour | 497 | 411 | Choose one (peak) | 183 | 51 |
    | Guard | 350 | 357 | Rally (peak) | 212 | 81 |
    | Warlord hit | 490 | 427 | Draw (peak) | 102 | 0 |
- **Clips** (`tools/x1clips.mjs` with `CLIPS_STAGE=x1b CLIPS_BEFORE=8b11bc5`, local in `tools/clips/x1b/`):
  - every moment before (X1, as approved) and after, side by side;
  - a 12-frame strip;
  - low motion;
  - a contact video per group.
  - Each runs 0.3–1.4 s longer than X1's (the Mid summon and Prime about 2.4 s longer). The blocking part keeps its length; the tail now runs on behind the next action.
- **Frame times** (`tools/x1perf.mjs`, SwiftShader software WebGL, at the top quality step):
  - every moment averages 382–570 ms a frame (worst 483–767 ms), against X1's 340–450 ms;
  - Martial is 464 ms (X1: 343 ms), about 35% heavier, from the denser recipe and the light canvas;
  - automatic quality settled on the top step;
  - a 60 fps verdict needs a real GPU (`?fps=1`).
- **Dev aids** (only with `?dev`):
  - `__match.vfxApi.debugState()` (the particles alive by texture, the lights);
  - `?fxskip=id,…` (drops textures, to find which layer does what).
- **Results:**
  - all 51 test files pass;
  - neat text (804 renders) and card contrast (lowest 4.87:1) pass;
  - layout passes at 1920×1080, 1366×768 and 1280×720;
  - realinput, libinput, presenter, online2 and vfxcheck pass;
  - 60 first-deck AI matches and 300 random-deck matches finish with no crash, illegal state or stall.
- **Readings for Elliott's approval:** `docs/03-look-and-feel.md` section 23.

### X2: Every keyword, card and system (25 November 2026)
Built from `docs/38-stage-x-prompts.md` (X2), on X1b's recipe, starting with the X1b review's fixes.
- **Each element looks like itself** (`ELEMENT` in `src/ui/vfx/core.js`):
  - every element brings its own body (three sprites), radiating shapes, falling bits, motes, smoke and tail; only Fire uses the template's fire burst and flame tongues;
  - Beast is claw rakes, fur, dust and blood-red sparks with no flames, and Undead, Steel, Arcane, Nature, Frost, Venom, Water, Storm, Earth and Holy each have their own;
  - the shared star and shockwave are now small and faint, so the element's body carries the shape;
  - the proof, one frame per element side by side, in colour and with the colour removed: `tools/clips/x2/x2-elements-colour.jpg` and `x2-elements-greyscale.jpg` (local).
- **The damage number** pops over the card's art (its upper third) at the template's size, never on its text; "Armour −N" sits at the card's top edge.
- **Keywords and triggers** each have their own moment (Venom, Chill, the thaw, Undying, Frenzy, Tinker, Retain and Patient, and On Summon, Attack, Defend, Defeat, Dawn, Dusk, Retain). What lasts is painted light on the token: Frozen's crust, Frenzy's rage aura, Undying's veil, and Armour, Ward and Shield as marks at the top corners.
- **Every card has its own signature** (`cardSignatures()` in `src/ui/vfx/x2.js`, keyed `card.<id>.<moment>`): Actions at React, Adapt and Strat; Events' Release and Favour; Items bought, held and consumed; Campaigns' Order, each Quest step and completion; each Location as it's placed, and the Dawn and Dusk pulses of Sunlit Shrine, Mistveil and the Drowned Reach.
- **The two Legendaries** arrive in cinematics at legendary weight: the Ashen Wyrm (with The Ashfall), now in the painted kit, and the Deepmaw rising out of The Drowned Reach. Each has a short low-motion version.
- **Locations** unroll in their own way, pulse, count down at Dusk (red on the last Round) and burn away when they expire.
- **The Market:** a restock, buying and an Item's Stock running out. **The economy:** Energy and Exert spent, Gold coins, and Renown's star and ribbon to the dial.
- **The old kit is gone:**
  - 106 textures (23.6 MB) and every storyboard that used them;
  - the ambient layer and the victory screen use the painted kit;
  - `tests/x2-systems.test.js` fails if any old-kit id is referenced anywhere in `src/` or `assets/vfx/manifest.json`.
- **The renderer:**
  - up to 16 palettes;
  - the cap over a card limits only light above the card's own brightness;
  - every sprite fades at its frame edge, so no square edges show;
  - mist lies level and doesn't spin.
- **Engine:** three presentation events, which no rule reads: a Location counting down, a Location's Dawn heal, and an Item's Stock running out.
- **Clips** (`tools/x2clips.mjs`, local in `tools/clips/x2/`):
  - all 149 moments in 10 groups: elements 13, keywords 13, Actions 21, Events 12, Items 16, Campaigns 18, Locations 14, Legendaries 5, systems 18, attacks 19;
  - each is shown before (307a277, X1b as reviewed) and after, side by side, with a 12-frame strip;
  - there is a contact video per group.
- **Frame times** (`tools/x1perf.mjs`, SwiftShader software WebGL, 1920×1080, at the top quality step):
  - every moment averages 403–501 ms a frame (worst 517–850 ms), against X1b's 382–570 ms;
  - automatic quality settled on the top step;
  - a 60 fps verdict needs a real GPU (`?fps=1`).
- **Results:**
  - all 52 test files pass;
  - neat text and card contrast pass;
  - layout passes at 1920×1080, 1366×768 and 1280×720;
  - realinput, libinput, presenter, online2 and vfxcheck pass;
  - 60 first-deck AI matches and 300 random-deck matches finish with no crash, illegal state or stall.
- **Site size:** 226.5 MB in git (the effects kit is 15.8 MB).
- **Differences from the prompt:**
  - the clips play each moment on a live board through a dev showcase (`fxdemo.js`), not in a staged match;
  - there are no separate low-motion clips this stage.
- **Readings for Elliott's approval:** `docs/03-look-and-feel.md` section 24.

### X3: The Round, the match and the screens (29 November 2026)
Built from `docs/38-stage-x-prompts.md` (X3), starting with the fixes from Elliott's play-test of X2.
- **A Location leaving the board is one smooth moment** (`src/ui/presenter.js`):
  - Until its own beat, what leaves stays exactly as it was drawn: the tile, its label and dominance line, and the cells on its lanes with their bonus stats.
  - At its beat, the tile burns away along painted noise from its edges inward, over the Wilds' map art already beneath it. Its label and line fade with it.
  - The lanes then settle: the Wilds' labels fade in, and the creatures' stats cross-fade to their new values.
  - The same holds when a Location expires, goes with its Legendary, or is swept away by the Last Battle. The Last Battle's own look (the class, label, line and embers) also waits for its beat.
- **A Legendary keeps its 3-lane size through its defeat:**
  - A defeated creature's ghost is now its slot card as drawn, so a Legendary stays wide, and a Spent card stays tilted and dimmed.
  - A new `defeat.legendary` effect burns at the legendary weight.
  - Its Location's burn starts as the token finishes.
- **Event text out of the way:**
  - The caption pill over the map and the centred announcement are gone.
  - A subtitle line sits in the band under the board (`src/ui/subtitle.js`): each line is queued and stays at least 2.5 s plus 60 ms a word. Big moments are in gold once they land, and the cards a line names are outlined.
  - The Chronicle replaces "Last actions" (`src/ui/chronicle.js`): the last 4 events with a thumbnail, an icon and the side's colour; hovering a row outlines its cards, and clicking opens the full log.
  - The opponent's announcement sits in the turn plaque.
  - A new setting, Event text: Both, Chronicle only, or Off.
  - The layout check now proves the line and the announcement never cover the battlefield, a card or a panel.
- **The Armour glint is gone:** Armour played twice on every hit, once inside it and again in its own beat. It now plays once, at the card's top edge.
- **The Round** (`src/ui/vfx/x3.js`):
  - Dawn's light sweeps the map. The creatures that ready stay Spent until the beat turns them upright. The Round's number lights, and a ribbon of initiative runs between the Warlords if it passed.
  - The Battle Phase opens with a banner and crossed steel. Dusk's light falls from amber to violet.
  - A ribbon of light marks each change of turn.
- **The match's end:** victory and defeat play as cinematics over the battlefield before the end screen.
- **The screens** (`src/ui/screenfx.js`, `src/ui/motion.css`):
  - Panels unfold open and settle closed. Buttons lift on hover and settle on press.
  - A change of screen wipes a band of light across.
  - The title rises; setup's sides swing in, and the VS moment plays before the match.
  - The Codex's pages turn. The Library's filtered cards settle in, and the deck builder's rows flare as cards are added or taken out.
  - The lobby's room code glows, and the loading bar's embers drift.
- **Dev scenes:** `x3-expire`, `x3-legend`, `x3-lastbattle`, `x3-win` and `x3-lose`, with `__match.actWhere` and `act`.
- **Clips** (local in `tools/clips/x3/`):
  - The leaving moments, before and after, with frame logs: `tools/x3leave.mjs` (no flash, snap or resize after; the old version shows all three).
  - Dusk into Dawn, the Last Battle, victory, defeat, the enemy's turn (subtitle, Chronicle, plaque), an Armour hit and the screens: `tools/x3clips.mjs`.
  - Each of these is before and after with a strip, and in low motion, with a contact video per group.
- **A complete match, every moment together** (`tools/x3match.mjs`, seed 21, AI against AI with every action presented):
  - recorded at Normal speed and in low motion: 316 beats, won by Renown in Round 7;
  - frame times per moment are in `x3-match-frames.txt`.
- **Frame times** (SwiftShader software WebGL, 1920×1080, the top quality step):
  - **The core moments** (`tools/x1perf.mjs`): 329–417 ms a frame on average (worst 583 ms), against X2's 403–501 ms.
  - **In the full match:** most moments average 400–600 ms, among them Dawn 515, Dusk 248, Battle 434, a Location burning away 543 and victory 522 ms.
  - **In low motion:** Dawn 320, Dusk 190 and Battle 274 ms.
  - **Automatic quality** settled on the top step, both after the core moments and at the end of each match.
  - A 60 fps verdict needs a real GPU (`?fps=1`).
- **Results:**
  - all 52 test files pass;
  - neat text and card contrast pass;
  - layout passes at 1920×1080, 1366×768 and 1280×720, with the X3 scenes;
  - realinput, libinput, presenter, online2 (with the local PeerJS server) and vfxcheck pass;
  - 60 first-deck AI matches and 300 random-deck matches finish with no crash, illegal state or stall.
- **Site size:** 216.2 MB of tracked files (the effects kit is 15.0 MB).
- **Differences from the prompt:**
  - **The band is very tight.** There's only about 17 px between the board and the hand, so a "★ PRIME" tab steps aside while a line shows over it.
  - **The Chronicle shows 4 rows**, which is what fits its panel, against "five or so".
  - **"Off" leaves the Chronicle in the column**: it turns off the subtitle line and its outlines.
  - **The VS moment plays only against the AI.** Online, the host starts the match.
  - **The full match was recorded in real time on software WebGL**, so it's choppy where the effects are heavy; the frame times say how heavy.
- **Readings for Elliott's approval:** `docs/03-look-and-feel.md` section 25.

### U: The rules and interface update (30 November 2026)
Built from `docs/42-stage-u-prompt.md`, with the rules and interface of `docs/41-rules-and-ui-update.md` (the Realms in section 3 approved).
- **The Bag is gone:** from the engine, the AI, the interface, the tips, the Codex and the tests. Items are bought from the hand or the Market.
- **Monsters are 2 lanes wide** (`src/engine/game.js`, rulebook 7.2 and 7.3):
  - A 2-lane creature takes 2 adjacent spaces in the same Location or both in the Wilds, never straddling a Location's edge (`wideRefusal` gives the reason).
  - A Location may not cover only one lane of a 2-lane Monster, on either side (Elliott's answer); covering both is allowed (`locationRefusal`).
  - Legendaries are now 2 lanes, with 2-lane Locations.
  - The +1 Attack and +2 Health are in the card data, generated by `tools/buildcards.mjs`.
  - The AI tries every position. On the board, Monsters use the Legendaries' wide token, labelled MONSTER or CAMPAIGN CREATURE.
- **The Market:** every Item has a rarity (its Stock: Common 8, Uncommon 6, Rare 4, Epic 3), drawn with equal chances. Its three phases are Fresh Stock +50%, Market Price and Clearance −50%, with a minimum price of 1. The panel shows the phase, its price change, the turns left in it and the three phases.
- **Exert's maximum by Round:** 0 in Round 1, 1 in Rounds 2–4, 2 in Rounds 5–7, 3 from Round 8.
- **Campaign rewards go to hand** (rule 6, readings a–g):
  - On completion, the Campaign Creature's card joins the hand. It costs 0, is always kept, doesn't reduce the Dawn draw, shows face up with a reward mark, and is played with the Summon action.
  - The waiting queue and the arrival steps at Dusk and Dawn are removed (`tests/l-arrival.test.js` with them).
- **Realm replaces Home Group** in the data, on the card face, in the Library's filters and in card text.
- **The Quest Log** (`src/ui/questlog.js`):
  - Up to 3 Campaigns sit under your Warlord, each with its portrait and wax seal, name, bar, length and goal in words. The other player's Quest Log is compact, in their band.
  - A point of progress flies to its bar, which fills; the subtitle says "Name: k of n".
  - A completion breaks the seal, lifts the card out of the row in gold and flies it into the hand. The gold line reads "X complete: Y joins your hand". The other player's reward flies to a face-up chip in their band.
- **The placement preview** (`src/ui/placement.js`) for every Location, Monster and Legendary, by click or drag:
  - The legal lanes are lit, with a diamond at each legal position. A ghost follows the pointer.
  - A refused position shows the engine's reason; a click there shakes and shows a toast, and a refused drop sends the card home.
  - The preview always shows, so the player chooses where a Location goes even when only one place fits.
- **The rulebook** (`docs/01-rulebook.md`): sections 3, 5, 7, 8.4 and 9 rewritten; readings updated; new readings from stage U (a–g and 54–60). The Codex's glossary quotes match it.
- **Dev scenes:** `u-quests`, `u-complete`, `u-place`, `u-market` (`&phase=fresh|market|clearance`) and `reward`. Earlier scenes were re-laid for 2-lane Monsters.
- **Checks:** `tools/urealinput.mjs` (new) checks the Quest Log and the placement preview by real input at three sizes. `tools/layout.mjs` takes `WIDTH=` to rerun one size.
- **Results:**
  - all 52 test files pass;
  - layout passes at 1920×1080, 1366×768 and 1280×720, with the U scenes;
  - urealinput, realinput, libinput, presenter, cardtext, online2 (with the local PeerJS server) and vfxcheck pass;
  - 200 first-deck AI matches finish with no errors or stalls (7.96 Rounds on average; the Round 1 initiative won 51.5%);
  - 300 random-deck matches finish with no crash, illegal state or stall (7.7 Rounds on average; 59 of 60 cards played, never The Smuggler's Run): `docs/balance/u-randomdecks.txt`.
- **Differences from the prompt:**
  - **A Campaign Creature's card type line** leaves out its Realm, because it doesn't fit there. The Realm shows in the Codex and the Library.
  - **The Market's phase line** reads "FOR N TURNS" to fit the panel.
  - **Your Renown ring is smaller** (78 px, was 96) to fit three Quest rows.
- **Readings for Elliott's approval:**
  - rules: `docs/01-rulebook.md`, "Readings from stage U";
  - interface: `docs/03-look-and-feel.md` section 26.

### U2: Fixes after stage U (30 November 2026)
Built from `docs/44-fixes-after-stage-u.md`: Elliott's three bugs first, then the four review fixes.
- **A1. A Campaign reward can be played** (`src/ui/app.js`):
  - The click died: `openHand()` built every menu row's text first, and the "Play" row looked the card up with `cardDef`. A reward isn't a deck card, so that threw "Unknown card rook-the-bounty-hunter". Now rows are built only when they have actions, and the lookup can't throw.
  - The other paths a reward goes through were checked: hover, the Codex by right-click (in hand and on the board), keyword tips, drag and the Chronicle.
  - The rule (Elliott): a reward can be played for free on the same Round its Campaign completes (your next turn) or in any later Round. Added to reading c, with a test.
  - New dev scene `u-later` (`&camp=the-grove-accord` for Oakheart): the Quest completed by the engine a Round ago.
  - Real input (`tools/urealinput.mjs` section 3), at three sizes:
    - the same Round: an attack completes the Quest, then on your next turn Rook is clicked and summoned;
    - a Round later: Rook by drag;
    - a Round later: Oakheart (2 lanes) by click and the preview.
- **A2. Monsters keep their card shape on the board** (`wideOutline` in `src/ui/cards.js`):
  - The 2-lane token is cut to the Monster outline made for its width: the corner sockets, and the crown teeth once per lane. Its rim follows the edge.
  - This covers Legendaries, Monster Campaign Creatures and the placement ghost.
  - The Level badge sits in the corner socket, and the Ready glow follows the edge.
  - A 2-lane token now shows its Held Item (it didn't before).
- **A3. The Market sells every Item** (rule 10, Elliott): the pool starts with one copy of every Item in the game, whatever the decks hold (8 today; the first deck has 5).
  - `gameItems` in `src/engine/cards.js` lists the game's own Items, never a test's.
  - Updated: the rulebook (section 10, reading c, and new reading 61) and the Codex glossary.
  - Tests in `tests/u2-market.test.js`: the pool holds all 8, and over 400 restocks every Item comes up. The online test now treats a reward as public, as rule 6 e says.
  - Every Item can be bought and used:
    - `tools/u2items.mjs`: every legal purchase by either player, from a mid-match position. Held Items are held by their creature; Consumed Items are used and go back to the pool.
    - Real input: each of the 8 bought from the Market by clicks (urealinput section 4).
    - The AI buys all 8 in 200 matches (`docs/balance/u2-simulation.txt`): Cinderfeather Amulet 128, Venomglass Dagger 251 and Warhorn of the Vanguard 407 times, besides the deck's 5.
- **B1. Prime tabs never overlap:** a crowded tab shortens to "★ NEXT ROUND", then to the star alone. The layout check now fails on overlapping hand tabs.
- **B2. Full names on 2-lane tokens:** the name steps down in size, then takes a second line; never an ellipsis.
- **B3. A refused placement says its reason once,** in the pill, clear of the prompt bar; the shake stays. The layout check fails if the pill and a toast say the same thing.
- **B4. The Market card shows the price you pay now,** with the standard price struck through beside it in Fresh Stock and Clearance. Its tip does the same.
- **Scenes:**
  - new: `u2-reward-later`, `u2-oak-preview`, `u2-oak-placed`; `u-market` takes `&item=`.
  - `u-quests` and `n-deepmaw` are set up whatever the seed's board. The new Market pool changes the random draws, so the seeds' boards changed.
  - New seeds, because the old ones no longer reach their moment: `react-adapt` 6 → 4, `defeat` 3 → 4, `v5-tip-token` 10 → 11 and `v5-dom-tie` 6 → 10. Each passes on the Stage U code with its old seed.
- **Two real faults the new boards showed:**
  - A completed Campaign's line ran past the Quest Log ("Complete · Aldric the Unbroken joined your hand"). It now takes the longest form that fits: "… in your hand", then "Complete · in your hand". The full name stays in the row's tip.
  - A dominance number read 4.2:1 on a bright patch of map. The dark halo in `skin.css` was overridden by `v5.css`, so it was never drawn. It is now in `v5.css`, and the lowest label is 6.2:1.
- **Before and after** at three sizes: `tools/screenshots/u2/` (local).
- **Checks:**
  - tests: 53 of 53;
  - layout: 293 scenes, all three sizes, all pass, with the lowest map label at 6.2:1;
  - Stage U real input at three sizes (sections 1–4, all 8 Items bought by clicks at 1920);
  - real input, Library input, presenter, card text (804 renders) and the two-browser online match all pass;
  - effects check: every storyboard effect played;
  - 300 random-deck matches: no crash, stall or illegal state, 7.7 Rounds on average; 59 of 60 cards played (never The Smuggler's Run, which docs/44 says to leave);
  - 200-match simulation: no failures, 7.79 Rounds;
  - `tools/u2items.mjs`: all 8 Items bought and used by both players.

### B1: New Cards Batch 2, set 1 (30 November 2026)
Built from `docs/52-stage-b1-prompt.md`: the 15 cards of docs/45 and Halden, with their keywords, triggers and rules.
- **Cards** (`docs/cards.json`, rebuilt into `src/data` by `tools/buildcards.mjs`; 77 cards, 75 for decks):
  - creatures: Snikkit (Gutterknife Cutthroat), Neris (Saltwhisper Tidecaller), Hester (Cairnbound Hexer), Brakka (Rimeguard Huscarl), Tobin (Hearthbell Chaplain), the Frosthewn Giant, the Cairnlight Shade and the Gloamtide Maw;
  - Actions: Blood Pact and Wild Growth; Event: The Long Winter; Items: Wraithbone Charm and Tidebrew Tonic; Location: The Rimefields; Campaign: The Barrow Vigil, with Halden as its Campaign Creature.
  - New affiliations: Goblin and Tideborn; Warlock and Druid; Giant, Spirit and Horror. Every new creature has a Realm.
  - Art crops from `tools/artcrops.py`; The Rimefields' tile focus is on the frozen siege engine.
  - The Market pool now holds 10 Items.
- **Keywords and triggers**, each with tests, a tip and a Codex entry: Veiled, Drain, Regrow X, Inspire X, Cleave, Triumph, On Wounded, Conquest, and the "Exerted:" prefix.
- **Rules** (rulebook sections 6, 8.4, 12.1 and 12.2):
  - Quests of the Prime-summons kind;
  - Drain can heal your Warlord (Hester's Prime);
  - "Exerted:" on Actions;
  - keywords gained "for good".
- **Readings a–e from the prompt**, in the rulebook:
  - a. Exerting is a choice: "Play" and "Play, Exerted" are both offered.
  - b. A Veiled creature doesn't guard.
  - c. Only attacking ends Veiled.
  - d. Cleave comes after On Attack.
  - e. The trigger order.
- **Engine** (`src/engine/`):
  - Exert paid by choice, through `splitCost` and `payCost`;
  - On Summon targets that depend on the space (across from it);
  - an On Attack second pick (another enemy in its target's space);
  - the `keyword` and `freeze` effects;
  - Prime extras;
  - On Wounded in depth order;
  - Conquest after dominance scoring;
  - Triumph on every defeat, Cleave's included.
- **AI** (`src/ai/ai.js`):
  - plays cards Exerted when it pays;
  - places for Inspire;
  - spreads out against an enemy with Cleave;
  - values each new ability. It plays only through `applyAction`.
- **Interface:**
  - the hand menu offers "Summon" and "Summon, Exerted" (also for Adapt and Strat);
  - a second pick for an On Attack;
  - a veil mark on Veiled creatures, and Inspire's links between creatures;
  - "Exerted:" in bold in Action text;
  - a Library filter for Exerted;
  - an effect cue for every new keyword and trigger, and signatures for the new Actions, Event, Items, Location and Campaign.
  - The two textures of `docs/54` are in use:
    - `vfx-siphon-stream` for Drain: a crimson stream from the wounded creature, pouring its thick end into the drainer. The beam step can now lay a diagonal sheet frame along its line (`square`, `rotOffset`).
    - `vfx-war-banner`, tinted banner-gold, for Conquest (raised over the Location held at Dusk) and for Inspire's summon pulse.
  - `tools/x2clips.mjs` lists the B1 cues. Clips and strips of Drain, Inspire and Conquest are in `tools/clips/x2/` (local).
- **Other fixes:**
  - A Spent token's tilt overlapped the hand's PRIME tabs; Spent tokens in the bottom row now lift 4 px.
  - The subtitle line slid 5 px into place as it appeared and left, briefly covering the hand's top or the map's bottom: its 17 px band has no room to spare. It now only fades in and out.
- **Scenes** (dev aids):
  - new: `b1-board`, `b1-veiled` (`&go=1` attacks), `b1-hester`, `b1-cleave`, `b1-shade` and `b1-vigil`;
  - the contact sheet takes `&ids=`.
  - New seeds, because the larger Market pool changes the random draws and the old seeds no longer reach their moment: `react-adapt` 4 → 2, `defeat` 4 → 1, `v5-tip-token` 11 → 1 and `v5-dom-tie` 10 → 3.
  - `tools/libinput.mjs` counts the 75-card pool.
- **Checks:**
  - tests: 55 of 55, including the new `b1-rules` (28 tests) and `b1-ai` (4 tests);
  - Stage B1 real input (`tools/b1realinput.mjs`) at three sizes, 48 checks:
    - Hester played Exerted and plain;
    - Snikkit's veil;
    - the Shade's second pick;
  - real input, Stage U real input, Library input, presenter, and the two-browser online match: all pass;
  - layout at all three sizes: 323 scenes pass. The two B1 scenes that end mid-moment wait for the camera and the cards to settle before they are judged; each then passed three runs at every size;
  - card text: 1063 renders pass; card contrast: the lowest label is 4.87:1;
  - effects check: every coverage run passes, with every targeted effect drawn on top of its target; every storyboard effect played; the fallbacks for missing textures and no WebGL pass;
  - 300 random-deck matches: no crash, stall or illegal state; 8.1 Rounds on average; 74 of 75 cards played (never The Smuggler's Run).
- **Differences from the prompt:**
  - "Play, Exerted" pays exactly 1 Exert.
  - The new effect cues are checked by the B1 scenes, the real-input tool and their clips, not added to the effects check's storyboard.
  - The effects check ran before the two new textures were swapped in. After the swap, the tests and the three cues' clips were checked, with no page errors.
  - Card wording comes from the templates.
  - Neris's Prime form is named "Neris, the Deepmother".
  - The Spent-tilt lift and the subtitle's fade (above) are small visual changes.
- **Readings needing Elliott's approval:**
  - rulebook "Readings from stage B1": a–e and 62–72;
  - `docs/03-look-and-feel.md` section 28: 1–7.
- **Screenshots** in `tools/screenshots/`:
  - `b1-contact-sheet.png`, the new cards;
  - `b1-b1-board`, `b1-b1-veiled` and `b1-b1-veiled-after`;
  - `b1-ri-exerted-menu`, `b1-ri-exerted-cue` and `b1-b1-hester-exerted`;
  - `b1-cleave-moment` (Cleave hitting three; the layout scene's own shot is taken once things settle), `b1-b1-vigil` and `b1-b1-shade-pick`;
  - `b1-b1-codex-veiled` and `b1-b1-library`.

### B2: New Cards Batch 2, set 2 (30 November 2026)
Built from `docs/55-stage-b2-prompt.md` and `docs/47`: the 15 cards, with The Weeping Mere and Saelin.
- **Cards** (`docs/cards.json`, rebuilt into `src/data`; 93 cards, 90 for decks):
  - Characters: Maelis (Wavecutter), Grizzik (Cinderfuse), Faelan (Thornheart), Caddoc (Gallant), Durgan (Hammerchant), Vix (Ashbound);
  - Monsters: the Cogforged (the first **Construct**) and the Cinderborn;
  - **The Mere-Queen,** Legendary Spirit, with her 2-lane Location **The Weeping Mere**;
  - Siege Ladders, Smoke and Mirrors, Eruption, the Banner of the Crownlands (Rare), The Glass Dunes, The Drowned Fleet (with Saelin, Captain of the Drowned Fleet).
  - The 33 crops are cut with `tools/artcrops.py` (only set 2's are kept: the art for sets 3 and 4 waits for its stage). The Glass Dunes and The Weeping Mere have their tile focus points.
  - The Market pool holds 11 Items.
- **Rules** (rulebook 7, 7.2, 8.4 and 12.1), each with tests:
  - Overrun, Shroud and Siege;
  - the place-Locations Quest;
  - "can't be healed";
  - the `veil` effect (Smoke and Mirrors), and Attack never below 0 for good.
  - A React, an Adapt or a Strat that targets a creature can't choose an enemy Shroud creature, and fizzles if its target gains Shroud before it resolves.
- **AI:** values Shroud, Overrun and Siege. Its look-ahead already sees the damage they and Grizzik's bombs do, and `legalActions` keeps its spells off Shroud creatures.
- **Interface:** a pearl-mist Shroud mark; Shroud creatures refused as a spell's target, with the reason; tips and Codex entries for Overrun, Shroud, Siege, "can't be healed" and Construct; Library filters from the data.
- **Effects:** Overrun, Siege, the greyed heal, the Mere-Queen's own cinematic, Grizzik's bombs, the Cinderborn's and Vix's fire, and every new card's signatures. The war banner is used for Siege Ladders, the Banner, Conquest and Inspire (the docs/54 textures were already in from stage B1).
- **Other fixes:**
  - A 2-lane token's name steps down in size sooner: "Cogforged Golem" lost its last letters.
  - A Legendary's Location card read "Location · 2 lanes · null Rounds" (it has no countdown): the Rounds are now left out (found on the contact sheet; The Ashfall and The Drowned Reach had it too).
  - New seed for one AI test (`r-rules`, the Wyrm summoned: 9 → 5), since the larger Market pool changes the draws.
- **Scenes** (dev aids): `b2-board`, `b2-overrun`, `b2-shroud`, `b2-grizzik` and `b2-fleet` (`&go=1` plays the moment). The contact sheet shows the new set.
- **Also fixed:** a React moment's panel was offered no clear place beside a 2-lane target at the end of the row once the Warlord was lifted in a corner, so it covered the target and its DEFEATED chip (`src/ui/react.js`). It now also tries the space beside each card involved, and keeps the chips under a card clear.
- **Seeds** for four older layout scenes, which no longer reach their moment with the larger Market pool: `react-adapt` 2 → 4, `react-strat` 2 → 4, `v5-tip-token` 1 → 4, `v5-dom-tie` 3 → 9. `tools/libinput.mjs` counts the 90-card pool.
- **Checks:**
  - tests: 57 of 57, including the new `b2-rules` (23 tests) and `b2-ai` (4 tests);
  - layout at all three sizes: every B2 scene passes at each size, including the Shroud refusal by real clicks; the reseeded scenes and the React scenes pass at each size after the fixes above;
  - real input (a whole match by clicks), Stage U and B1 real input, Library input, presenter, and the two-browser online match: all pass;
  - card text: every render passes once a long keyword line closes up (the Cogforged Colossus's four keywords overran its box); card contrast passes;
  - 300 random-deck matches: no crash, stall or illegal state; 8.2 Rounds on average; 89 of 90 cards played (never The Smuggler's Run);
  - effects check: every coverage run passes with every targeted effect on top of its target; every storyboard effect played; the fallbacks for missing textures and no WebGL pass.
- **Differences from the prompt:**
  - Grizzik in the Wilds hits the enemy creature in his own lane, as every "in its Location" effect does (reading 73). docs/55 could be read as every enemy creature in the Wilds.
  - Card wording comes from the templates (reading 87).
  - The Shroud mark uses the painted fog texture, tinted grey, rather than a new texture.
  - A real-input check for Shroud is part of the layout scenes (clicks at three sizes), not a separate tool.
- **Readings needing Elliott's approval:**
  - rulebook "Readings from stage B2": 73–88;
  - `docs/03-look-and-feel.md` section 29: 1–6.
- **Screenshots** in `tools/screenshots/`:
  - `b2-contact-sheet`;
  - `b2-b2-board` (The Mere-Queen and The Weeping Mere);
  - `b2-overrun-moment` and `b2-b2-overrun`;
  - `b2-b2-shroud-refused`;
  - `b2-b2-grizzik`;
  - `b2-b2-fleet`;
  - `b2-b2-codex-shroud`, `b2-b2-library` and `b2-react-strat`.

### B3: New Cards Batch 2, sets 3 and 4 (30 November 2026)
Built from `docs/57-stage-b3-prompt.md`, with docs/49 (set 3) and docs/51 (set 4).
- **Cards:** the 30 cards of sets 3 and 4, plus Aelinor, Voice of the Realms (The Realms United's Campaign Creature), in `docs/cards.json`, built into `src/data` (123 cards, 244 art images). Crops for every new card; tile focus for The Hollow Hills and The Thundering Plains.
- **New rules** (rulebook 8.4, 10 and 12, each with tests in `tests/b3-rules.test.js`):
  - **Foresee N** is a choice the player makes through `legalActions`: every order of the cards seen, and every split between top and bottom. The effect waits for it (`s.choices`), and the other seat sees only "Foresee N".
  - **Return from the Released Pile:** its owner chooses which creature card (Mott's Mourner form, a Character only; his Prime, two). It comes back at this Round's Level.
  - **Loses Shield and Ward until Dusk** (Nessa), and **a Ward until Dusk** (Sanctuary's Adapt).
  - The **Hoarfrost Wand** makes its holder's attacks Arcane.
  - **The Realms Quest:** summon creatures from 5 different Realms.
  - **Sanctuary's** "takes no damage from this attack", and **heal fully**.
  - **Spring Tide's** return to hand, its Favour raising the Level limit to 5 and choosing its own targets.
  - **Vaelith's "Prime: Exerted:"** needs both.
  - The new Prime extras (draw more, damage too, return two, the creature beside too) and a second trigger per form.
- **AI** (`tests/b3-ai.test.js`): it orders Foresee cards by what it wants to draw (Prime next Round first), and picks the best card to bring back from the Released Pile. It aims Spring Tide and Volley, plays Sanctuary against a big hit, and counts new Realms for The Realms United. It plays only through `applyAction`.
- **Interface:**
  - the Foresee dialog (`src/ui/view.js`, `src/ui/b2.css`): the cards face up, BACK ON TOP and TO THE BOTTOM rows, click to move one to the bottom, arrows to reorder, Done;
  - a menu of the cards in your Released Pile that can come back (`src/ui/app.js`).
- **Effects** (`src/ui/vfx/x2.js`, `src/ui/presenter.js`):
  - Foresee: glyphs, with the cards fanning up;
  - the ghostlight rise and the card drifting to the hand;
  - the Shield or Ward cracking away;
  - Sanctuary's holy dome;
  - Stormcrest's lightning fork;
  - Boulderback's boulder, earth burst and debris;
  - frost for Frost Lance and Kestra;
  - Volley's arrows, Spring Tide's surge, and Stampede's dust and streaks;
  - a signature for every new Action, Event, Item, Location and the Campaign.
- **Also fixed:** an Action's mode text is estimated by word wrap. Frost Lance's long Strat ran out of its box at full size; it's now set denser. No other card changed size.
- **Scenes:** `b3-foresee`, `b3-mott`, `b3-nessa`, `b3-sanctuary` and `b3-realms` (dev aids, `?scene=`). The layout scenes include a Foresee choice made by real clicks, checked against the Draw Pile afterwards, and a Released Pile return by real clicks, at all three sizes. `tools/libinput.mjs` counts the 120-card pool.
- **Checks:**
  - tests: 59 of 59, including the new `b3-rules` (14 tests) and `b3-ai` (3 tests);
  - layout at all three sizes: every B3 scene passes at each size, including the Foresee choice made by clicks (checked against the hand and the Draw Pile's bottom card afterwards) and Mott's Released Pile menu and return by clicks;
  - Library input (43 real inputs at each size, with the 120-card counts): passes;
  - real input (a whole match by clicks at each size), B1 real input, presenter, and the two-browser online match (lobby, a whole match by real clicks with a refresh on each side, rematch and leave): all pass;
  - card text: every render passes once Frost Lance is set denser; card contrast passes (lowest 4.87:1);
  - 300 random-deck matches: no crash, stall or illegal state; 7.8 Rounds on average; 119 of 120 cards played (never The Smuggler's Run);
  - effects check: passes;
  - Stage U real input: every check passes except "dragged where it fits", which fails at one size in some runs. It fails the same way on B2's commit with B2's own copy of the check (one run of two), so it predates this stage. When it fails, the placement preview still shows the earlier refusal while the pointer is over a space where the Location fits.
- **Differences from the prompt:**
  - Card wording comes from the templates (reading 105).
  - The counts are 120 deck cards and 14 Market Items, not 122 and 15 (reading 106).
  - The screenshot of The Realms United is taken just after it completes (Aelinor in the hand and the Quest Log's "Complete" row), not mid-effect.
  - The real-input checks for the Foresee choice and the Released Pile return are part of the layout scenes (clicks at three sizes), not a separate tool.
- **Readings needing Elliott's approval:**
  - rulebook "Readings from stage B3": 89–106;
  - `docs/03-look-and-feel.md` section 30: 1–7;
  - still open from B2: 73–88 and section 29.
- **Screenshots** in `tools/screenshots/`:
  - `b3-contact-sheet`;
  - `b3-b3-foresee` (a Foresee choice) and `b3-b3-foresee-done`;
  - `b3-moment-mott-return`, `b3-b3-mott-menu` and `b3-b3-mott-after`;
  - `b3-moment-nessa-shield`;
  - `b3-moment-sanctuary` and `b3-b3-sanctuary-moment`;
  - `b3-b3-realms-after`;
  - `b3-b3-library`;
  - the strips `b3-strip-nessa`, `b3-strip-mott` and `b3-strip-sanctuary`.

### BP1a: the balance audit and card statistics (1 December 2026)
Built from `docs/59-stage-bp1a-prompt.md`, with the value model of `docs/58-balance-model.md`. No card, rule, AI or interface changed; one engine crash fix (below).
- **Values:** every number of docs/58 is in `docs/balance/values.json`: exchange rates, the creature budget, keywords, effects, triggers and conditions, and the Action, Event, Item and Order budgets. Whatever docs/58 doesn't price is `null`.
- **Audit:** `tools/balance-audit.mjs` scores every card and writes `docs/balance/audit.md` and `audit.json`:
  - every creature form at every Level: value, budget at today's cost, difference, and the cost that fits (0 to the Round's Base Energy + 1);
  - Action modes, Events (with the Favour apart), Items, Campaign Orders, Campaign Creatures and Locations;
  - the 25 most over and under by type, every card's line, the spread (costs by Round, Attack against Health, abilities per form, keyword and trigger counts) and the unpriced list.
- **Card statistics:** `tools/card-stats.mjs` writes `docs/balance/card-stats.md` and `.json`:
  - 1,000 AI matches with random decks, each pair of decks twice with the seats swapped, 986 s;
  - per card: in decks, drawn, played, win rate when played against the seat's, Renown per play (own, and from defeats), stuck in hand, life on the field, and Items bought from the Market or hand;
  - per keyword and trigger: the same figures;
  - low confidence under 100 plays, and the note that the AI skews these figures.
- **Fixed (an engine change; the prompt asked for none):** the card statistics crashed in match 572.
  - The cause: Foresight's React Foresee waited for its choice while the attack it answered went on resolving, and a card seen was drawn in between. The choice then put an empty place into the Draw Pile, which crashed the AI's view.
  - The choice now moves only the cards still in the Draw Pile (`src/engine/game.js`), with a test in `tests/b3-rules.test.js`.
  - The bug came from stage B3. The 300-match check never met it.
- **Checks:** tests 60 of 60, including the new `bp1a-audit` (Snikkit, Firebolt and Lady Corwen's Commission, worked as in docs/58) and the Foresee fix. 1,000 matches with no crash after the fix.
- **The audit's summary** (VP; + over budget, − under):
  - creature lines: 233 of 339 within ±1 VP, 80 more than 1 over, 26 more than 1 under;
  - **most over:** Elowen, Duskmere Sibyl L6 Prime +4.5 · Corvin, Archmagus L8 +3.75 · Posy, Tealeaf Diviner L4 Prime +3.75 · Call to Arms +3.5 (draw 3 for Release 1) · Tobin, Hearthbell Chaplain L4 Prime +3.38 · Tobin, Hearthbell Abbot L6 +3.38 · Faelan, Thornheart Wildshaper L8 Prime +3.38 · Vaelith, Thornpact Briarlord L8 +3.1 · Brakka, Rimeguard Warchief L8 +3 · Quill, Starglass Astromancer L6 Prime +3 (partial);
  - **most under** (fully priced): Siege Ladders' Strat −5.25 · The Ember Crown's Order −4.5 · The Grove Accord's Order −4.25 · Chain Lightning's Strat −4 · The Mere-Queen −3.5 · Volley's Adapt −3 · Eruption −3 · Wild Growth's Strat −3 · Second Wind's Strat −3 · Lady Corwen's Commission's Order −3;
  - **unpriced** (27): a budget for Locations; Spent; a keyword or a Ward until Dusk; heal fully; effects on a whole side or beside a creature; attackBonus; damage reduction and cancelling; "takes no damage"; Veiled given by an effect; the Wand's attack kind; the Location passives; Exerted Action alternatives; five Prime extras. The full list, with each card, ends `docs/balance/audit.md`.
- **The statistics' summary** (win rate when played; edge in points over the seat's rate; 100 plays or more):
  - **highest:** The Grove Accord 66.7% (+16.7) · The Realms United 64.8% (+14.8) · The Drowned Fleet 64.4% (+14.4) · The Siege of Greywater 60.4% (+10.4) · The Sunlit Shrine 59.7% (+9.7) · Brassbound Windup 59.5% (+9.5) · Emberfall Ruins 59.0% (+9.0) · The Bounty Board 58.8% (+8.8) · The Thundering Plains 57.7% (+7.7) · Cogforged Sentry 57.1% (+7.1);
  - **lowest:** Vix, the Ashbound Firestarter 37.3% (−12.7) · Grusha, the Redmaw Bonecaster 38.5% (−11.5) · Posy, the Tealeaf Reader 38.8% (−11.2) · Oriel, the Reedsong Piper 40.4% (−9.6) · Volley 41.6% (−8.4) · Call to Arms 41.6% (−8.4) · Boulderback Runt 41.6% (−8.4) · Barrow Wisp 41.9% (−8.1) · Smoke and Mirrors 42.5% (−7.5) · Snikkit, the Gutterknife Sneak 42.5% (−7.5);
  - the lists by type are in `docs/balance/card-stats.md`. Only Night Raid (47 plays) and Lady Corwen's Commission (95) are low confidence.
- **What surprised me:**
  - Every Campaign and every Location but one shows a positive edge. That's very likely selection: they're played by a side with time and Energy to spare, which is a side already doing well. It needs a careful look before anyone reads them as too strong.
  - The two cards most over budget by the audit (Elowen, Posy) show low win rates when played. Cards strong on paper aren't winning for the AI, perhaps because it plays them early, in their weak forms.
  - Call to Arms is the most over-budget Event on paper (draw 3 for Release 1), yet one of the lowest win rates. Releasing a card for three cards may cost more tempo than the model says.
  - Among abilities, On Dawn (+4.7), Inspire (+3.5) and On Attack (+3.0) win most. On Dusk (−11.5), On Wounded (−10.0), Frenzy (−8.3) and Patient (−8.0) win least.
  - Most creature forms sit within ±1 VP, so docs/58's starting values fit today's cards fairly well. The fit leans over budget: 80 lines over against 26 under. Several Round 1 forms fit cost 0.
  - The Snikkit and Lady Corwen worked examples in docs/58 use budgets of 7 and 6 where its formulas give 8 and 7 (reading 107).
- **Readings needing Elliott's approval:** rulebook "Readings from stage BP1a", 107–113.

### BP1b: Balance Patch 1 (1 December 2026)
Built from the approved review docs 60–69 and `docs/balance/bp1-numbers.json` (prompt: `docs/70-stage-bp1b-prompt.md`).
- **Rules** (rulebook section 2 "Cost", 7.3, readings 54 and 89):
  - a creature's cost is set per Level on the card (`levels[L].cost`); Legendaries 5; Campaign Creatures 0;
  - no Monster stat bonus: printed stats are the stats (Oakheart too); `RULES.monsterAttack/monsterHealth` and the build's bonus are gone;
  - Foresee resolves at once: a React's Foresee is chosen before the attack it answered resolves (the attack waits in `choice.resume`).
- **Cards** (`docs/cards.json`, patched by script, text regenerated): every Character and Monster Level's cost, Attack and Health from bp1-numbers.json; the bold-italic ability changes of docs/60–64; Prime extras removed where a form now keeps them (reading 118); Campaign Orders and Campaign Creatures (docs/65, with a new `renown` op); Actions (docs/66), Events (docs/67), Items (docs/68) and Locations (docs/69; The Hollow Hills is 4 lanes). New engine pieces: `renown` op, `enemyUpTo6`, standing and Prime `inspireHealth`, Hester's `drainRenown`.
- **Audit** (`tools/balance-audit.mjs`, numbers in `values.json`): per-Level costs, printed Monster stats with the +3 budget, "choose one" = best + 0.5, Prime extras priced, minus at its size, damage beside 2.5 / side 2 a point, Exerted alternatives × 0.6, own return 0, Location budget 4 (per creature × 0.5 × width ÷ 2 × Rounds), Campaign Creature budget 2 + 2 × Level + 2 (+3 Monsters). Nothing unpriced. **5 lines outside ±0.5 VP:** Pell L4 +1, Brakka L7 and L8 −1, the Rime Colossus L7 −0.75, the Mere-Queen +3.5 (reading 120).
- **Card statistics:** `tools/card-stats.mjs` now counts Campaign Quest completion; `tools/card-stats-compare.mjs` writes `docs/balance/bp1-stats-compare.md` (BP1a's run, same seeds and decks, is `card-stats-bp1a.json`). Matches 7.99 → 7.33 Rounds; seat 1 50.2% → 48.6%; edge spread (std. dev.) 5.5 → 6.0 overall: Monsters 4.6 → 3.7 and Events 3.9 → 3.0 tighter, Items 3.5 → 5.4 and Campaigns 5.0 → 8.4 wider; Locations all now positive (+3.7 to +11.3).
- **Interface:** the Library tiles and the deck list show each creature at the Level and cost of the Round the cost filter shows (Round 1 otherwise); the Codex's every-Level table has a Cost column; the hand already re-levels each Round. The Hollow Hills tile crops its full scene at 4 lanes (scene `bp1-hills`). Dev aid: `?sheet=pick&cards=id@Level,…`.
- **Tests:** `tests/bp1b-rules.test.js` (19: the data against bp1-numbers.json, no Monster bonus, Foresee before the waiting attack, each new effect); `tests/bp1a-audit.test.js` rewritten (8). Many older tests moved to the BP1 numbers.
- **Readings needing Elliott's approval:** rulebook 114–120.
- **Fixes found by the checks:** Prime tabs in the hand now step down instead of covering the Level well of the card to their left; a dense Action (Chain Lightning's three long modes) may raise its panel line 20 px; the real-input check confirms Foresee choices that now come mid-turn; dev scenes adjusted to the new numbers (the defeat scene's seed, Posy's Foresee scene, the Market scene's Held Item).
- **Checks:** tests 61 of 61; cardtext, cardcontrast, presenter, realinput (5 of 5), b1realinput and libinput pass; vfxcheck passed every part it reached before the 2-hour limit. Layout passes every scene but: h-hand-8/9/10 (an Action's top-centre cost is 19–21% covered by the next card in a tight hand: a design question for the design chat), and v5-dom-tie and b3-sanctuary-moment, which fail on main too. urealinput: "dragged where it fits" fails at 1366 and 1280; it fails on main too. The Hollow Hills' tile crops cleanly at 4 lanes (no new art needed).

### FX1: faster, tighter effects, then a livelier board (1 December 2026)
- **Part 1, effects together:** the presenter groups beats that don't depend on each other (a group of defeats, each with its own Gold, Renown and On Defeat; Location passives; On Dawn and On Dusk triggers with their effects; dominances; ticks; number pops) and plays each group at once, 70 ms apart, under one merged caption ("Volley: 2 damage to 4 enemy creatures"). Attacks, Ripostes, defeats after them and Reacts keep strict order. Scene `fx1-group`; a 3-defeat Volley's defeats take 8.1 s together against about 20 s in turn (headless).
- **Part 2, a quicker pace:** normal speed is 0.7 of the old times (durations, waits and gaps all go through one factor), slow 1.05 and fast 0.42 (1.5x and 0.6x of the new normal); the AI's pause 630 ms (945 / 380). Cinematics, Legendary and Campaign Creature arrivals and the Last Battle are cut by 15% only. Captions are unchanged: the subtitle holds each line at least 2.5 s. The fx1-group Dusk-to-Dawn ran 35.6 s → 28.8 s (headless).
- **Part 3, tighter defeats:** a normal defeat is now about 0.45 s at normal speed and stays in its own card's frame: a short shudder and a small crack, the card burns from its edges and sinks (a new smooth `sink` move), a few embers that barely drift, then a thin three-point ember trail to the Released Pile. No hit-stop, light, heat, dust burst, smoke or board mark spreads to the neighbours; the stone, leaf and ice variants keep their look inside the frame. A Monster's or Legendary's defeat does the same in its wide frame, about 0.7 s. As a defeat starts, the blow's lingering slashes and sparks fade out (`fadeRecent`), so the burn never sits under someone else's effect. Scene `fx1-defeat`; a slow-motion frame sequence shows both neighbours clear from 0.3 s.
- **Part 4, Locations that feel like places:** each Location tile has a looping CSS ambience under its name, dominance display and cards (`src/ui/vfx/ambient.js`): embers and ash (Emberfall Ruins, The Ashfall), snow and frost glints (The Rimefields), mist (Mistveil Marshes, Gallows Hill, The Drowned Reach, The Weeping Mere), warm motes (The Sunlit Shrine), dust and glints (The Glass Dunes, The Thundering Plains), leaves and stone dust (Ironroot Pass), rain (Stormbreak Crags, The Weeping Mere), ghostlight motes (The Hollow Hills). Kit textures where they exist, dots drawn in code otherwise; one clock, so redraws never jump; a newly placed Location fades its layer in over 0.5 s; still in low motion; paused while the tab is hidden.
- **Part 5, a board at a glance** (`src/ui/fx1.css`): each lasting state has a quiet idle look, clear of stats, cost and name and distinct from the others: Prime a soft, slow gold glow round the edge (new); Veiled a shimmer over the upper art only; Frozen frost at the corners along the rim; Spent the dimming as before; Shroud a thin silver outline outside the edge and Ward a thin pale cyan line inside it (Shroud no longer mists over the face); Undying a faint ember glow under the base. Still in low motion.
- **Part 6, moments for the big beats:** a Location dominated at Dusk keeps its glow on the winner's side of the tile, and its Renown now flies to the dial as five points of light with short trails beside the ribbon; reaching a Renown milestone (every 10) pulses the Warlord's dial once with the new ten under it (a still glow in low motion). A Quest completing already lights its Quest Log row, banners and flies the reward card to the hand; every Campaign's completion is 840 ms or less at normal speed.
- **Summary (FX1):** independent beats play together; normal speed about 30% quicker; defeats tight, smooth and in their frames; each Location has its own ambience; each lasting state reads at a glance on the token; dominance Renown and milestones have their moments. Presentation only: the engine is unchanged. Tests 61 of 61; the presenter check (fast, normal, low motion, Player 2's seat) passes, 386 beats, all 18 defeats burning away in full; the tile and token layout scenes pass at three sizes. Dev aids: scenes `fx1-group` and `fx1-defeat`, the beat log (`__match.beatLog()`), `LAYOUT_ONLY` lists.

### BP1c: Balance Patch 1 follow-ups (6 December 2026)
- **Stat fixes** (settles reading 120): the Mere-Queen 7/7, Pell L4 2/2, Brakka L7 3/4 and L8 4/4, the Rime Colossus L7 5/8, in `docs/cards.json` and `bp1-numbers.json`. The audit: every line within ±0.5 VP.
- **The Action cost badge** sits in the top-left corner, in the same socket bite as a creature's (the frame's top-centre dip is gone); the range form ("1–3") fits. `h-hand-8/9/10` now pass (costs 0% hidden).
- **The AI and four series** (`src/ai/ai.js`, tests `bp1c-ai`): its look-ahead now answers its own Foresee choice before judging a move (since BP1b's "Foresee at once", a Foresee-then-draw summon like Posy's was judged without its draw); a card that draws or Foresees on summon isn't held for its Prime; Foresee keeps on top what it can play next Round; On Wounded is worth more across from an enemy (Vix); On Defeat counts in any trigger (Mott's second). Snikkit needed no change (reading 122).
- **Quests calibrated** (docs/71): Smuggler's Run 8, Bounty Board 7, Barrow Vigil 4, Siege of Greywater 22, Grove Accord 5, Drowned Fleet 2, Realms United 8, Ember Crown 9, Lady Corwen's Commission 7. Three can't reach their band (reading 121).
- **Statistics** (`docs/balance/bp1c-stats-compare.md`, 1,000 matches): Vix −15.7 → −12.3, Posy −14.5 → −10.2, Snikkit −10.5 → −8.0, Mott −9.9 → −5.6; matches 7.33 → 7.98 Rounds; edge spread 6.0 → 5.8.
- **Readings needing Elliott's approval:** 121–124.
- **Checks:** tests 62 of 62. Layout: 370 scenes pass; `b3-sanctuary-moment` fails as on main; `x3-chronicle` at 1366×768 has the subtitle line over a hand card's Prime tab (new with this seed's hand; for a later fix); a few effect-timing scenes time out on some runs and pass when rerun (the layout tool now records a step timeout as a FAIL instead of stopping). Scene seeds and Quest scenes updated for the new Quests and AI. realinput 5/5, b1realinput, libinput pass; urealinput's "dragged where it fits" fails at 1366 as on main.

## Stage PT1 (docs/76): play-test fixes

- **Part 1, the React interrupt** (`src/ui/interrupt.js`, `presenter.js`, `chronicle.js`, tests `pt1-interrupt`): a React that changes an outcome now stops the action: the React card flies in large ("REACT · Parry"), a sharp INTERRUPTED flash (the kit's `impact.hit`) strikes the answered attacker, the caption says "You React: Parry" / "Your opponent Reacts: Parry", and a banner beside the target gives expected → actual ("The enemy's attack: 5 → 3 damage (Parry)", "Attack cancelled: Glass Veil returned the creature to hand", "No damage: Sanctuary"). The outcome without the React is worked out by playing the same state on with "let it happen". Held 1.5 s at Normal for either player; never grouped; the Chronicle gets an "Interrupted: …" line with expected and dealt damage. Dev scene `?scene=pt1-react&card=parry&go=1&dev=1`. Checks: tests 63 of 63; react layout scenes pass at three sizes (`b3-sanctuary-moment` fails as on main).
- **Part 2, attack kind and guard icons** (`src/ui/cards.js`, `app.js`, tests `pt1-icons`): the four icons in `assets/icons/` replace the small glyphs: the attack kind beside the Attack number and the guard beside the Health number, on every creature in hand, at Full size, as a board token and on wide Monsters and Legendaries (which showed none before), with one-line tooltips ("Shield: guards against Martial attacks"). While targeting an attack, a guarded enemy is refused with its reason, the prompt and the protection label say what guards against what, and the guard's icon pulses. Checks: tests 64 of 64; layout 356 scenes pass; `b3-sanctuary-moment` fails as on main; `x3-chronicle` at 1366 and 1280 (the subtitle over a Prime tab, as noted in BP1c); `b1-cleave` and `b2-grizzik` time out at the smaller sizes in the layout tool on Part 1's code too, and play correctly when run alone.
- **Part 3, pace back to pre-FX1** (`src/ui/presenter.js`, `app.js`; reading 126): Normal's effect times, gaps and the AI's pause (0.9 s) are back to their values before FX1 part 2; slow and fast are 1.5× and 0.6× of Normal. FX1's grouping and tighter defeats stay. The Round's phase banners, draws, summons and Locations placed are never grouped and last at least 0.6 s at Normal; cards drawn together land 0.16 s apart. In a 150 s match at Normal none of these beats was under 0.6 s or grouped (draws 0.63–1.7 s, summons about 4 s, Dawn and Dusk about 3.4 s). Checks: tests 64 of 64; layout of the timing scenes (fx1, react, b1–b3, x3, v5, endings): 137 pass; `b3-sanctuary-moment` and `x3-chronicle` (1366) fail as before; `x3-subtitle` passed on its own; `b1-cleave` and `b2-overrun` time out at the smaller sizes in the layout tool and play their moment within 10 s alone.
- **Part 4, no opening Pass** (Elliott, 6 December 2026; rulebook 5.2, reading 125; `src/engine/game.js`, `app.js`, `hud.js`, tests `pt1-pass`): a player can't Pass as their first action of a Round while anything other than Retain can be done. The engine tracks each player's first action (reset at Dawn; a React, letting it happen and a Foresee choice don't count) and leaves Pass out of `legalActions`, so the AI and online play follow it. The Pass button is disabled with the reason as its tooltip and note. Test helpers: `endPhase` no longer adds a Pass in the next Round, and `passTurn` skips a turn for tests about other things; `view.test` allows a card brought back from the face-up Released pile. The AI's first action in 678 Rounds (40 matches): summon 417, attack 109, Event 48, Action 44, Location 41, Item 15, Retain 4, never an opening Pass while anything else could be done. Checks: tests 65 of 65; realinput 5 of 5; b1realinput 48; libinput 3; urealinput all pass, after giving a refused card 1.5 s to fly home before the next drag (this also fixes the 1366 drag that failed on main since stage U).
- **Part 5, rarity** (Elliott, 6 December 2026; rulebook 4 and 10, readings 127–129; `docs/cards.json`, `src/engine/rules.js`, `cards.js`, `decks.js`, `library.js`, `src/ui/cards.js`, `library.js`, tests `pt1-rarity`):
  - **Data:** every card has a `rarity` from `docs/balance/rarity.json` (40 Common, 51 Rare, 23 Epic, 6 Legendary). A Legendary's own Location takes its Legendary's, and a Campaign Creature shows its Campaign's. `buildcards` checks every card has one of the four tiers. Items moved to the new tiers, and their Stock is Common 8, Rare 5, Epic 3.
  - **Copies:** Common 3, Rare 2, Epic 1, Legendary 1, Locations included. Campaigns keep 1 copy and the 0–3 cap. One function (`copyLimit`) serves validation, the deck builder and the AI's random decks. The first deck was already legal. The words name the tier: "Night Raid: 3 copies, the most is 2 (a Rare card)".
  - **The gem:** a small cut gem on the frame's bottom edge, at the centre, on every card at every size, on the wide Monsters too: grey-silver, blue, violet or gold, with a slow glint on Epic and Legendary (still in low motion). Its tip gives the copy limit. To make room, a creature's speed line moved up and narrowed, clear of the kind icons too.
  - **Library:** each tile shows its rarity and "n / max" while you build a deck ("up to n" otherwise), and the filters have a Rarity group with gem chips.
  - **Also fixed:** a Quest of more than 10, the Siege of Greywater's 22, shows a bar instead of dots that ran off the card. The online and view tests allow a card recalled from the face-up Released pile.
  - **Checks:** tests 66 of 66 (the older tests updated to the new limits); cardtext passes 1868 renders; layout 64 scenes pass (board, hover, Library, the new rarity scene); libinput 3 sizes (now with Night Raid over its limit, and a change detector that sees "1 / 3" → "2 / 3"); realinput 5 of 5; 60 random-deck AI matches with no crash, every card played.

## Stage NC3-1 (docs/79): New Cards Batch 3, set 1 (7 December 2026)
- **Summary:** the 12 cards of docs/77 are in the game: Sarrow (Nimble; isolated targets), Lioren (Hone; next creature counts as Prime), Ghazra (protects the Warlord; Might counted double), the Strangleroot (pulls; enemies across can't move), Manoeuvre, Shoulder Charge, Bright Omens, Whispered Slander, Raise the Banners, Drillmaster's Whistle, Fleetfoot Boots and The Drovers' Road. 132 deck cards. Readings 130–146 need Elliott's approval.
- **Rules and engine** (`src/engine/game.js`, `cards.js`, `abilities.js`, `glossary.js`): one pick choice for every move, push, pull, Nimble move and Hone, asked of the player whose effect it is as it resolves (`{type:'pick', key}`, with Skip/Stay where optional), for both players and the AI through `applyAction`. Monsters move 2 spaces and never split across a Location's edge; "can't move"; Hone within the series' Levels, shown until Dawn; "counts as Prime"; Might counted double (Ghazra, Raise the Banners) and Favour's ties; Warlord protection by lanes; the Renown cut through the next Dusk and the Last Battle; Sarrow's bonus.
- **Pricing** (`docs/balance/values.json`, `tools/balance-audit.mjs`): move 1, push and pull 1.5, Hone 1.5 per step, next Prime 2, Renown cut 1, Might double 2, ties 1, Warlord protection 2 / 3 by reach, Nimble 1, "can't move across" 0.5. 0 unpriced. Every new line is within ±0.5 but Shoulder Charge's Strat, 3.25 of 4 (−0.75; reported, card unchanged).
- **AI** (`src/ai/ai.js`): picks each choice by looking one step ahead; values a lone target for Sarrow, the lanes Ghazra covers, a Strangleroot with enemies across, and Hone to a Prime (with Whistle and Lioren); never attacks a protected Warlord (it isn't legal).
- **Interface** (`src/ui/view.js`, `app.js`, `nc3.css`, `presenter.js`, `vfx/x2.js`): a choice plate with Skip / Stay / Done; spaces and creatures light up to pick; a Hone chooser of mini cards by Level (gold at Prime); a "HONED · L2 ▲ L4" mark on the hand card (at its top left, clear of the next card and the screen's edge); Ghazra's faint red arc over the lanes she covers while targeting, and a click on the Warlord refused with "Protected by Ghazra"; the might hexagon doubled. Beats: slide with a soft trail, push shove and dust, pull tendril, Nimble hop, Hone flash and Level tick (Prime glint), "MIGHT ×2" banner glow at Dusk, the Renown cut as violet smoke. Signatures for the Actions, Events, Items and the Location. Tips and Codex entries for every new term. A full Action with three long modes (Manoeuvre) may raise its panel line 20 px more.
- **Tests:** `tests/nc3-1.test.js` (16) and the older tests moved to the 132-card pool; 67 of 67 files pass.
- **Checks:** cardtext passes 2004 renders; realinput 5 of 5 (it now answers pick choices with real clicks); libinput 3 sizes (counts for 132 cards); layout: 118 scenes at three sizes, 339 of 354 pass. `react-adapt`, `victory`, `defeat` and `v5-dom-tie` don't reach their moment with their seeds, on main too; `b3-sanctuary-moment` fails as on main; `x3-subtitle` and `b2-overrun` time out at one size or another from run to run, each passing at the other sizes when rerun (as in BP1c and PT1). Dev scenes `nc3-push`, `nc3-honed`, `nc3-protect`, `nc3-road`; `tools/nc3shots.mjs` makes the report's screenshots. Layout scenes `react-strat` and `v5-dom-you` moved to seeds 6 and 3 (the new Market Items changed those seeds' games).

## Stage NC3-2 (docs/82): New Cards Batch 3, set 2 (7 December 2026)

- **Rules** (`docs/01-rulebook.md` 12.4 and readings 147–162; `docs/00-START-HERE.md` adds **token**): docs/80 section 3's eleven rules: tokens, Item discounts (never below 1 Gold), Attack per Exhausted point, "In the Last Battle", the Hushwing's protection from enemy Actions and Events, cancelling a sealed Strat, "loses its abilities", Close Ranks' redirect, removing a Location, recovering the latest Exhausted point, and Undying from a Location. Reading 147 needs a decision: docs/80 says a token "arrives Ready, like a summoned creature", but summoned creatures arrive Spent, so tokens arrive Spent.
- **Cards** (`docs/cards.json`, `src/data` rebuilt: 147 cards, 286 images): Bryony, Grimble, Ketta, the Hushwing, Close Ranks, Dispel, Raze, Call the Militia, Stand Fast, Brewmaster's Stout, the Heirloom Blade and The Barrow Mounds, plus a `tokens` list (Sapling, Militia) whose art is cropped from Bryony's and Call the Militia's scenes (`tools/artcrops.py`, `focusY`). The generated text matches docs/80 but for Raze's Favour ("Gain 1 Renown.") and the Elder's line order.
- **Engine** (`src/engine/game.js`, `cards.js`, `abilities.js`, `wording.js`): new ops (create tokens, cancel a Strat or a spell, abilities lost until Dusk or for good, redirect, Warlord shut, remove or extend a Location, recover Exhaust); standing lines (Item discount, Attack per Exhausted point, protection beside it, Last Battle keywords and Attack); tokens leave the match when defeated, returned or removed at Dusk.
- **Pricing** (`docs/balance/values.json`, `tools/balance-audit.mjs`): docs/80's new values; 0 unpriced. Outside ±0.5: Ketta at Levels 6 and 7 (+0.95) and Dispel's Adapt (−1); the cards are left as written.
- **AI** (`src/ai/ai.js`): it values tokens where they hold a Location, saves Dispel's React for a Strat worth stopping (judged from its target, never the hidden card), buys Items while its Grimble is out, and plays Close Ranks when its Warlord is threatened. In 20 AI matches every new card was played.
- **Interface and effects** (`src/ui/cards.js`, `view.js`, `hud.js`, `presenter.js`, `vfx/x2.js`, `nc3.css`): tokens show "◆ TOKEN" in place of a Level; a creature that lost its abilities shows its lost keywords greyed and struck through; the Market price includes Grimble's discount, with a coin-glint. Effects: a Sapling sprouts with a puff of leaves, Militia march in and go home at Dusk, Dispel's threads unravel, the Elder's cancel shatters the Strat into shards, the Hushwing's hush is a misty arc, Close Ranks raises a shield wall, Raze burns the tile from its edges, Stand Fast's Rounds counter thuds, and Ketta and the Blade's bearer glow with embers in the Last Battle; each new card has its own signatures. Glossary entries for "token" and "loses its abilities". Dev scenes `nc3b-hand`, `nc3b-saplings`, `nc3b-dispel`, `nc3b-closeranks`, `nc3b-lastbattle`, `nc3b-barrow`; `tools/nc3bshots.mjs` makes the report's screenshots.
- **Tests:** `tests/nc3-2.test.js` (15) and the older tests moved to the 144-card pool; 68 of 68 files pass.
- **Checks** (lean, per docs/82): tests 68 of 68; balance audit (0 unpriced; lines outside ±0.5 above); cardtext passes 2140 renders and 1428 chips; cardcontrast passes 7993 labels on 2140 renders (lowest 4.87:1); layout: `react-strat` (moved to seed 2, as the bigger pool changed seed 6's game) at three sizes and the new `nc3b-*` scenes at 1366×768 (and 1280×720 for the hand, hover and Dispel scenes) all pass; realinput with a deck holding the 12 new cards (`NEW_CARDS=1`) passes at 1366×768, every new card but Dispel played in that match (Dispel was played in the AI sims and the Dispel scene). Skipped: the full layout run of older scenes, realinput's other four runs, vfxcheck, b1realinput, urealinput, libinput, perf and clips.

## Stage CL1 (docs/83): creature card update (7 December 2026)

Built to Elliott's approved preview (`docs/mockups/cl1-preview`), its diffs folded into `src/ui/cards.js`, `cards.css` and `r.css` in the code's own style, keeping everything NC3-1 and NC3-2 added (tokens' "◆ TOKEN" well, lost keywords, Last Battle marks). Every view of every creature: hand and full cards, the Library and Codex, board tokens and wide tokens (Monsters, Legendaries, Campaign Creatures, tokens).

- **Kind icons off the cards:** PT1's painted Martial, Arcane, Shield and Ward icons no longer sit between the tabs. The image files and their tips stay. The "protected by" refusal now pulses the guard's Health tab.
- **Corner tabs:** Martial keeps its cut corner and the Shield is the same cut, flipped (the stepped notch is gone). Arcane keeps its rounded corner and the Ward is the same curve, flipped, bulging outward. No guard keeps the small rounded corner. Wide tokens use the same five shapes (`wideTab`).
- **Tab materials:** each tab has its kind's fill, texture and edge from docs/83's table, over the dark outer stroke. The rivets and sparks keep clear of the number. Hovering a tab names its kind ("Shield: guards against Martial attacks", "No guard: any attack can strike it") above its sums.
- **Numbers:** 33 px on the full card, 40 px on tokens and 29 px on wide tokens, with a thin dark outline and a stronger shadow. The step-down for two digits and trend marks stays. A token's number takes the tab's full height, so the bigger size fits its box.
- **Speed:** larger chevrons (9 × 18 px at 11 px, stroke 3.2, `#ffdc8a`, with a drop shadow), and the word in 12 px Cinzel 700 `#f3d48a`. Tokens show the chevrons only.
- **Held-Item socket:** the `cv-held` and `wide-held` labels are replaced by the Item's own art in a gilded ring on the card's right edge, 41% down: 56 px on the full card, the same in proportion on tokens, and on the outer right edge of wide tokens. Hovering or tapping it shows the Item card in full. A short gold glint plays the first time it shows on its creature (none in low motion).
- **Monster Level:** the wide token's star badge is now the Character's Level well (dark, a brass ring, the number and "LVL"). It turns gold with the star at Prime. A Legendary or Campaign Creature keeps its star.
- **Tests:** `tests/cl1.test.js` (6). `pt1-icons` now checks the icons are gone and `cards-render` checks the mirrored shapes and the tab tips; 69 of 69 files pass.
- **Checks tools:** cardtext also renders every creature's full card holding an Item, and fails if a socket covers the name, type line, Level well, rarity gem, Speed or a tab. urealinput reads held Items from the sockets. Layout scenes `cl1-board` and `cl1-socket-hover`. Dev scene `cl1-board`; `tools/cl1shots.mjs` makes the report's screenshots.
- **Checks:** tests 69 of 69 files. cardtext PASS on 2,536 renders (Full 872, Mini 476, Token 1,188) and 1,428 chips, with the held-Item socket check. cardcontrast PASS, 7,993 labels on 2,140 renders (lowest 4.87:1); `--tabs` PASS, 477 tab numbers over the five materials on 216 renders, wide tokens included (lowest 8.55:1). Layout at 1920×1080, 1366×768 and 1280×720: every CL1 scene, the `h-hand` tight hands and `u-wide-monster` pass; the scenes that fail also fail on main before this stage (react-adapt, defeat, v5-dom-tie, v5-dom-you, b3-sanctuary-moment), plus the known x3-subtitle flake. Real input at 1366, 1280, 1366 low motion, the second seat and 1920×1080: all PASS (1920: 189 real clicks to the end of the match, 2 Hone picks). The real-input tool now also answers Hone's chooser (its own window, not the pick panel): the 1920 run had stalled on it, a gap in the tool since NC3-1. It also takes `ONLY=<size>` and saves a screenshot when it stalls.

## Stage NC3-3 (docs/86): New Cards Batch 3, set 3 (7 December 2026)

- **Rules** (`docs/01-rulebook.md`, readings 163–175): docs/84 section 3's ten rules (each Release, "the first time each Round", another creature in its Location defeated, Shatter's "Defeat", Shatter's React, Light Fingers, the Cursed Crown, seeing the enemy's hand, The Watchtower's "dominated it", the Grappling Hook's pull), plus readings for the "for good" stat lines, the Deadeye's Frozen check and the audit's pricing. Reading 163 needs a decision: docs/84 counts Ysra's Release "from hand at Dusk", but the hand is discarded at Dusk, never Released, so only an Event's Release counts.
- **Cards** (`docs/cards.json`, `src/data` rebuilt: 156 cards, 304 images; `docs/balance/rarity.json`): Ysra, Tamber, Thalen, the Ravener (with its Spawn and Matriarch forms), Shatter, Muster, Veteran's Counsel, Light Fingers, Intercepted Letter, the Cursed Crown, the Grappling Hook and The Watchtower, art cropped with `tools/artcrops.py`. Every form now carries `"trigger": null` where it has none.
- **Engine** (`src/engine/game.js`): Release lines (+Attack each Release, the Oracle's first-Release draw), On Retain Foresee, Conquest stats for good, the Ravener feeding on defeats in its Location, the Deadeye's +3 on a Frozen target, Shatter's three modes (defeat Frozen; freeze after; the Strat's defeat-or-2-damage), Muster's Militia beside the attacked creature, taking an Item, giving the Crown to an enemy creature (its Renown to the giver), seeing the enemy's hand until your next turn action, The Watchtower's Dawn draw for the last Dusk's dominator, and the Hook pulling the target across before damage. A fix found by random matches: at Dusk, after until-Dusk Health ends and Militia leave, each creature's Health is capped at its new maximum (Stormbreak Crags' −1 Health with War Drums' until-Dusk Health left one above it).
- **Pricing** (`docs/balance/values.json`, `tools/balance-audit.mjs`): docs/84's new values (destroy 4, take an Item 3, see the hand 1, the Crown's Renown 0.75, the Watchtower's draw 2, Release 1.5, feeding 0.75); 0 unpriced, every new line within ±0.5 (Shatter 1.5/4/6, Muster 1/2/6 against 1.5/2/6, the three Events 3 against 2.5, the Crown 2.8 against 3, the Hook 1.5, the Watchtower 4; creature lines −0.25 to +0.5).
- **AI** (`src/ai/ai.js`): it keeps Ysra's Patient card for her On Retain, counts a Crown on its creature as Renown it would hand over, plays for The Watchtower's dominance, values Release lines, feeding and the Hook, and reads the enemy's hand only from its own `peek` (from the Letter), while the hand's size still matches; it then plays around an affordable React it has seen.
- **Interface and effects** (`src/ui/hud.js`, `presenter.js`, `chronicle.js`, `view.js`, `cards.js`, `vfx/x2.js`, `nc3.css`): the seen hand shows face up in the enemy's band (each card hovers to its full card); a Cursed Crown in a socket has a violet ring; Item text renders its bold trigger. Effects: the Hook flies on a rope (`vfx-rope-hook`) and draws the target across; Ysra's Release is a light wave and a shell glint; Tamber's Conquest a banner-gleam; the Deadeye's shot bursts ice shards; the Ravener's feeding a violet pulse and spine flare; Shatter cracks its target and bursts it into shards; Muster's Militia march in; Light Fingers slides the Item between sockets; the Crown is bought and held in purple smoke; the Letter flips the enemy's cards face up; The Watchtower's beacon flares at its Dawn draw. The subtitle and Chronicle name a pulled creature (not the Warlord). Renown sources gain "Crowned defeats". The Watchtower's tile line uses a short form ("Dawn: its dominator draws 1") when the full one doesn't fit. Dev scenes `nc3c-hand`, `nc3c-board`, `nc3c-hook`, `nc3c-shatter`; `tools/nc3cshots.mjs` makes the report's screenshots.
- **Tests:** `tests/nc3-3.test.js` (18) and the older tests moved to the 156-card pool; 70 of 70 files pass.
- **Checks tools:** the layout check adds `nc3c-hand`, `nc3c-hand-hover`, `nc3c-board`, `nc3c-hook` and `nc3c-shatter`; realinput's `NEW_CARDS=1` deck is now this set's 12 cards, and a failed Codex right-click names what was under the pointer and saves a screenshot. The Cursed Crown's Mini card keeps its text's first sentence (its full text was too long for the Mini; the full card has it all).
- **Checks:** tests 70 of 70 files. Balance audit: 0 unpriced, every new line within ±0.5. cardtext PASS on 2,696 renders (Full 928, Mini 508, Token 1,260) and 1,524 chips. Layout at 1920×1080, 1366×768 and 1280×720: the five `nc3c-*` scenes, `cl1-board`, `cl1-socket-hover`, the `h-hand` tight hands and `u-wide-monster` all pass (`nc3c-board` after The Watchtower's short tile line). Real input: 1920×1080, 1366×768, 1366×768 low motion, 1280×720 and 1280×720 from Player 2's seat all PASS; with the new cards (`NEW_CARDS=1`, 1366×768) PASS, 233 real clicks, all 12 new cards came up in the match's log but Ysra. That run's first try failed once on a Codex right-click on the Quest panel while choosing a target (run alongside other checks); it didn't repeat. Random matches: 150 with 0 failures after the Dusk Health fix. cardcontrast PASS, 8,513 labels on 2,276 renders (lowest 4.87:1).

## Stage NC3-4 (docs/89): New Cards Batch 3, set 4 (8 December 2026)

- **Rules** (`docs/01-rulebook.md`, readings 176–190): docs/87's ten rules (Vesna's Thralls and "once each Round", the Thrall's stats per form, Undying given by a card, On Wounded with several hits, a Cinderwasp "beside it", Territorial, Hex of Forgetting, Last Rites, Victors' Feast, The Riven Spire), plus readings for Grave Pact's and Updraft's targets, the Heartwood Seed's Dawn order, Viper's Kiss and the audit. Reading 185 adds one thing to docs/87: the Feast's cards drawn at Dusk stay in hand through that Dusk's discard (otherwise the Event would do nothing). Vocabulary (`docs/00-START-HERE.md`): Necromancer (a Class), Swarm (a Monster Kind), Thrall and Cinderwasp (tokens).
- **Cards** (`docs/cards.json`, `src/data` rebuilt: 168 deck cards and 4 tokens, 324 images; `docs/balance/rarity.json`; `assets/cards-v3/tiles.json`): Vesna, Skreel, the Cinderwasp Brood (Swarm, Hive), the Tor Giant (Youngling, Elder), Grave Pact, Updraft, Hex of Forgetting, Last Rites, Victors' Feast, the Heartwood Seed, Viper's Kiss and The Riven Spire, with the Thrall (from Vesna's art) and Cinderwasp (from the Brood's) tokens. Tokens can now carry keywords (the Cinderwasp's Venom), checked against their text by `tools/buildcards.mjs`.
- **Engine** (`src/engine/game.js`, `wording.js`, `abilities.js`, `cards.js`): Vesna's Thrall when another creature of hers is defeated (once each Round, in its space or a Monster's lane nearer her, the Prime's with Undying); On Wounded draws and grows Skreel; the Cinderwasp's token beside the Monster (a choice of two spaces, the Hive in each); Territorial at Dusk after dominance; `grant` (keywords and stats until Dusk or for good, a fresh Undying), Hex's Release from the enemy's hand (their choice, or yours with the Favour, the hand shown only to the chooser), a gained On Defeat (lost to "loses its abilities"), the Feast's Dusk draw for each dominated Location (the Last Battle counts as one), the Heartwood Seed's Dawn growth after Regrow, and The Riven Spire's Arcane attacks (`attackKindOf`, used by guards and the effects).
- **Pricing** (`docs/balance/values.json`, `tools/balance-audit.mjs`): docs/87's values (grant, enemy Release 2 and 1 for the choice, the Feast's draw 3, Arcane attacks 2, Dawn growth, until-Dusk 0.5, "alone" 0.5, the Thrall's trigger 0.75); 0 unpriced, every new line within ±0.5 (Vesna +0.5 to −0.25, Skreel +0.5 and +0.25, the Cinderwasp +0.13 and −0.25, the Tor Giant −0.25 to +0.5; Grave Pact 1.5/4/6 and Updraft 1.5/2/6 on budget; Hex 2 against 2.5, Last Rites and the Feast 3 against 2.5, the Seed 3.2 against 3, Viper's Kiss 1.25 against 1.5, the Spire 4).
- **AI** (`src/ai/ai.js`): Vesna is worth more the more creatures she stands behind, so she stays back while they trade; Skreel and the Cinderwasp are worth more across an enemy that can't kill them, and Health or Undying that ends at Dusk is worth little beyond the hit it answers, so Grave Pact's and Updraft's Reacts are saved for a creature about to fall; the Tor Giant is worth its growth alone in a Location; Hex is judged as a card gone from the enemy's hand, worth more the fewer they hold; in The Riven Spire a Shield is worth less and a Ward more. Its Hex choice with the Favour sees the enemy's hand only through the choice's own options.
- **Interface and effects** (`src/ui/presenter.js`, `view.js`, `app.js`, `cards.js`, `vfx/x2.js`, `vfx/library.js`, `nc3.css`, `src/engine/glossary.js`): a Thrall climbs out of an earth-burst with bone shards and ghostlight; a Cinderwasp flies from its Monster on embers and sparks, and its sting drips venom; Skreel's wounds raise teal rune-glyphs; Territorial is a low earth-burst at Dusk; Grave Pact is pale green ghostlight; Updraft a wind-gust with leaves; Hex burns its card away into violet ash; Last Rites holy motes; the Feast a laurel flash at Dusk; the Seed a leaf-bloom at Dawn; an attack in the Spire runs an arcane ribbon and plays as Arcane. Hex opens a panel of cards to choose from (yours, or theirs face up for the Favour). The Codex adds Territorial and Thrall. A Mini card's trait line sets its letters closer when it runs long ("HUMAN · NECROMANCER · THE FROSTMARCH"). Dev scenes `nc3d-hand`, `nc3d-low`, `nc3d-high`, `nc3d-thrall`, `nc3d-hive`, `nc3d-spire`, `nc3d-hex`; `tools/nc3dshots.mjs` makes the report's screenshots.
- **Tests:** `tests/nc3-4.test.js` (18) and the older tests moved to the 168-card pool.
- **Checks:** tests 71 of 71 files. Balance audit: 0 unpriced, every new line within ±0.5. cardtext PASS on 2,856 renders and 1,620 chips (after the Mini trait-line fix for Vesna). Layout at 1920×1080, 1366×768 and 1280×720: the six `nc3d-*` layout scenes pass, and `h-hand`, `u-wide-monster`, `cl1-*`, `nc3b-*` and `nc3c-*` (51 checks) pass; the contact-sheet screenshot after the run timed out (report-only). Real input: 1920×1080, 1366×768, 1366×768 low motion, 1280×720 and 1280×720 from Player 2's seat all PASS; with the new cards (`NEW_CARDS=1`, 1366×768) PASS, 210 real clicks, all 12 new cards came up in the log and a Thrall rose. Random matches: `simulate.mjs` 40 and 30 more with the new cards' deck, 0 failures (34 Thralls, 91 Territorial growths, 81 Hex Releases, 28 Feasts, 30 Seed growths). cardcontrast PASS, 9,060 labels on 2,412 renders (lowest 4.87:1); it now takes about two hours here.

## Stage NC4 (docs/92): New Cards Batch 4, 24 cards (9 December 2026)

- **Rules** (`docs/01-rulebook.md` section 12.6 and readings 191–203): docs/90 section 4's seven rules (Torva's "each time you play an Action", Gold loss, Pip's Item holder, the Bastion Golem's aura and losing it, Runeburst's Arcane for good, Landslide, Orra's Dusk), plus readings for A Good Bargain, Forced March, Smoke Pellet, the Thunderhead "across", the wording and the audit. Vocabulary (`docs/00-START-HERE.md`, `src/engine/vocab.js`): Merchant (class), Stoneborn (race), Fey and Leviathan (Monster kinds), in every trait list. Glossary: Each Action, holding an Item, lose Gold.
- **Cards** (`docs/cards.json`, `src/data` rebuilt: 192 deck cards, 364 images; `docs/balance/rarity.json`; `assets/cards-v3/tiles.json`): Pip, Orra, Rusk, Torva, the Gloamsprite, the Vastwing, the Thunderhead (Tempest), the Bastion Golem; Steel Answer, Living Stone, Runeburst, War Chant, Hexfire; A Good Bargain, Forced March, Marching Song, Landslide, Scrying Pool; the Merchant's Ledger, Granite Charm, Duelist's Rapier, Smoke Pellet; The Silver Market and The Stormspire.
- **Engine** (`src/engine/game.js`, `abilities.js`, `wording.js`, `cards.js`): the `action` trigger (a Strat counts when it resolves), Gold loss (never below 0; the Shadow's gain only of Gold really lost), Pip's leftmost holder at Dawn, the Golem's "beside it" aura (Shield and +1 Health, a defeat by its own player when lost), Arcane for good, Landslide (both sides at once, the Favour spares yours), Orra's pick, the Gloamsprite's until-Dusk silence (and beside it at Prime), the Vastwing's Regrow, the Thunderhead across, the next-Item discount, Forced March's Spent pick, Smoke Pellet's move, the Locations' holder and Soaring bonuses.
- **Pricing** (`docs/balance/values.json`, `tools/balance-audit.mjs`): docs/90's values plus `nc4Prices` (Gold loss 1.5, next-Item discount 1.5, Arcane for good 2, silence beside 1, holding-attack 1, the Action trigger 1, the aura 2; Forced March as Activate, Landslide as enemy damage less your own). 0 unpriced, no older card's price changed. Lines outside ±0.5, reported and not changed: Pip L3 and L4 +0.75; the Thunderhead L4 and L5 +0.75, the Tempest L6 and L7 +0.63; Runeburst's React +1.0 (docs/90 counts a point of damage at 1, the audit at 1.25); Landslide −1.5 (1 against 2.5, as the audit counts the 1 damage to your own side against it).
- **AI** (`src/ai/ai.js`): Torva makes Actions worth more while he's out; the Golem's neighbours count its Shield and Health, and every empty space is tried for a summon while it's out (so creatures land beside it); Pip makes buying an Item for a creature worth more; Rusk's attack is worth more the more Gold the enemy has; Landslide is judged by the damage each side takes, so it's played when it hurts the enemy more; an Item-holder is worth more in The Silver Market; the next-Item discount is worth a little while unused.
- **Interface and effects** (`src/ui/presenter.js`, `view.js`, `app.js`, `cards.js`, `vfx/x2.js`), from the existing kit, no new textures: Gold lost flies off as coins to the thief; Pip's Ledger coins at Dawn; the Golem's shield sigil on each neighbour (and on a creature summoned beside it); Orra's Dusk a shield sigil; Torva's blue rune-glyphs on each Action; Steel Answer a crescent parry and sparks; Living Stone armour plates; Runeburst an arcane lance and runes; War Chant and Marching Song the war banner; Hexfire shadow wisps; Forced March speed streaks and dust; Landslide an earth burst, debris and dust across the Location, with a shake; Scrying Pool water and rune-glyphs; Smoke Pellet smoke puffs; the Gloamsprite's ghost-veil; the Thunderhead's lightning fork at Dawn; the Vastwing's arrival gust with leaves and its Regrow heal-bloom; The Stormspire placed in wind and lightning. "AURA LOST" and "LANDSLIDE" tags, a Spent-creature pick for Forced March. A Mini Event line over 100 letters (Landslide, War Drums, Stampede) is set at 20 px instead of 22. Dev scenes `nc4-hand`, `nc4-hand2`, `nc4-hand3`, `nc4-low`, `nc4-high`, `nc4-golem`, `nc4-torva`, `nc4-rusk`, `nc4-landslide`, `nc4-locations`; `tools/nc4shots.mjs` makes the report's screenshots.
- **Tests:** `tests/nc4.test.js` (17: every card's rules, the audit's exact outliers, an AI match with the new cards, and the AI's choices: Torva's Action, summoning beside the Golem, an Item with Pip out, Rusk attacking for Gold, Landslide only when it hurts the enemy more, an Item for the Silver Market holder); the older tests moved to the 192-card pool.
- **Checks** (lean, per docs/92 section 4): tests 72 of 72 files. Balance audit: 483 creature lines and 121 other cards, 0 unpriced (outliers above). cardtext PASS on 3,176 renders (Full 1,096, Mini 604, Token 1,476) and 1,812 chips, after the Mini Event size step for Landslide. Layout at 1366×768 (and 1280×720 for the hands, their hover previews and the Locations): the 13 `nc4-*` scenes pass; the 24 cards are shown as hands of 10, 10 and 4, as a 12-card hand (beyond the 10 the hand is laid out for) put a neighbour's Prime-next tab over Pip's Level well. Real input with the new cards (`NEW_CARDS=1`, 1366×768) PASS: 178 real clicks, 201 beats; 17 of the 24 new cards came up in the match's log (not Orra, Rusk, Torva, the Vastwing, Living Stone, Runeburst or Smoke Pellet; those are played in `tests/nc4.test.js`'s AI match and rules tests). cardcontrast PASS, 10,133 labels on 2,684 renders (lowest 4.87:1); it ran on the code before the Mini Event size step, which changes only the font size. Skipped: the layout run of older scenes, realinput's other runs, vfxcheck, b1realinput, urealinput, libinput, perf and clips.
- **Time:** started 17:20 UTC; checks done and pushed by about 18:15 UTC (about 55 minutes); cardcontrast, run alongside, finished about two hours later.
- **Screenshots** (`tools/screenshots/`): `nc4-creatures.png` (the eight creatures at Prime), `nc4-golem.png` (the aura on Hilde and Gorran), `nc4-locations.png` (The Silver Market), `nc4-landslide.png`.

## Stage BP2 (docs/93): balance study on the 192-card pool (9–10 December 2026)

A study: no card, rule or AI change. The one engine change is an inert hook for simulator variants.

- **Part A** (`tools/card-stats.mjs`, now parallel across workers with `--workers`, `--variant` and `--out`; `tools/bp2-report.mjs`): 1,000 matches on random legal decks, BP1c's settings. `docs/balance/card-stats.md`/`.json` and `bp2-stats-compare.md`. Seat 1 50.5% (BP1c 48.0), 8.14 Rounds (7.98). Mean edge by type: Characters −4.9, Monsters −2.2, Actions −2.7, Events −2.5, Items −0.8, Locations +8.5, Campaigns +5.3; spread 6.5 (BP1c 5.8). 19 Batch 3–4 cards beyond ±8 with 100 plays or more (Stand Fast +14.7 … Close Ranks −21.4). Quests in band: Siege of Greywater and Smuggler's Run; The Drowned Fleet 11.5 points above, The Barrow Vigil 17.9 below.
- **Part B, DS1** (`tools/deck-evolve.mjs`): an evolutionary search over legal decks (population 32, 4 opponents twice with seats swapped, top half survive, 1–3-card mutations and a quarter by crossover, early stop after 4 stable generations), deterministic by seed and resumable. 20 runs × 16 generations, 40,960 matches, 320 final decks, about 4.2 hours on 4 workers (across one container restart). `docs/balance/deck-evolution.md`/`.json`, raw `deck-evolution-runs.json`. The Drowned Fleet is in 79% of final decks (16 of 20 best decks); evolved decks hold more Monsters and Campaigns (53% hold three) and fewer Characters; runs don't converge on one deck (Jaccard across runs 0.12, random 0.11).
- **Part C** (`tools/variants.mjs`, `docs/balance/bp2-type-gap.md`, `bp2-variants.json`, `bp2-recommendations.md`): the Location-over-Character gap measured by Round, form, Level, Renown source and Energy, and five simulator-only variants (1,000 matches each on the same seeds) plus two diagnostics. The gap is mostly a selection effect (losing sides summon replacement Characters; Locations are placed where already winning); no rule change recommended for it. Cheaper first forms narrows it most (13.4 → 8.7) and tightens the spread.
- **Engine** (`src/engine/game.js`): `createGame(seed, { decks, variant })` keeps a variant only when one is given; `locationCost` and `dominanceDelta` read it. Nothing in the game passes one.
- **Workers:** `tools/parallel.mjs`, `tools/worker.mjs`.
- **Tests:** `tests/bp2.test.js` (5: random decks and mutations legal, evolve deterministic, variants off by default and the live game unchanged, variant values).
- **Checks:** tests 73 of 73 files. No layout, real-input or screenshot checks (per docs/93).

## Stage RC1 (docs/94): readings digest, one rulebook, mechanics budget and register, the complete glossary (10 December 2026)

No rule, card or AI change.

- **Readings digest** (`docs/95-readings-for-approval.md`): 136 readings waiting for Elliott, in three groups: B, judgement calls (18, first); A, routine (116); C, superseded (2: 94 and 106). Nothing is marked approved.
- **One rulebook** (`docs/01-rulebook.md`): sections 1–12 hold the general rules, each where a player would look (new 3.1 Positions, 5.4 Timing words, 7.4 Tokens, 8.5 Moving, push and pull, 12.4 Effects); Appendix A holds the rulings for one card, by name; Appendix B is the readings log, opening with a table from old section numbers to new. Unapproved rules carry a marker naming the reading or rule. Every old line survives word for word except the ones listed in the report (the 3.1 sentences, the R and N headings, the Appendix A copies, the "Holding an Item" split). No duplicates were removed. New quotable sentences for the glossary: Fey, Leviathan, Merchant and Stoneborn in section 7's lists (docs/00 and docs/90's words) and the Thrall and Cinderwasp in 7.4 (readings 178 and 181).
- **Mechanics budget and register:** the budget (one or two new mechanics a batch) in the rulebook's introduction and `docs/23`; `tools/mechanics.mjs` writes `docs/mechanics.md` (193 mechanics, 104 used by one card), run at the end of `tools/buildcards.mjs`.
- **The complete glossary** (`src/engine/glossary.js`, `src/ui/glossary-ui.js`, `src/ui/app.js`, `cards.js`, `v5.css`): entries for the four tokens (stats and art), beside, across from, in its Location, until the next Dusk, the trait groups and the six newest categories. Card text marks its terms with a faint dotted underline (hand, board, Library, Codex and a hand card's Full preview, which now stays up while the pointer moves onto it); hovering one shows its entry in the V5 tip's look, placed clear of the term, the card being read and the preview. A hovered board creature shows chips for its token type, status, guard and keywords, each with its entry. Touch: a tap shows the entry, a tap elsewhere closes it. This replaces V5's caret-based tips.
- **Tests:** `tests/glossary-coverage.test.js` (every vocabulary term card text uses has an entry; every keyword, trigger and token too) and `tests/rc1-glossary-ui.test.js`.
- **Checks:** tests 75 of 75 files. cardtext PASS on 3,176 renders and 1,812 chips. Balance audit unchanged. Layout PASS for the four glossary scenes (`rc1-gl-*`) at 1366×768 and 1280×720. Real input (`tools/rc1shots.mjs`): 12 of 12, mouse hovers in hand, on the preview and on board chips, and touch taps in hand and on the board.
- **Screenshots** (`tools/screenshots/`): `rc1-gl-hand.png`, `rc1-gl-full.png`, `rc1-gl-token.png`, `rc1-gl-token-entry.png`, `rc1-gl-touch.png`, `rc1-rulebook-contents.png`.

## Stage WY1 (docs/96): the "why" stage, attack forecast, effect labels, This Round (10 December 2026)

No rule, card or AI change. Nothing hidden is shown: the forecast works from the player's own view of the game (`viewFor`), without the enemy's hand, face-down Strats or the Draw Pile's order.

- **Sources (engine):** every event that changes the game now carries its source (`src`: the card's name and the ability, keyword or rule). The ones that had none before: an aura ending (Bastion Golem), Tinker, Inspire, a Thrall rising and every token made, Quest and Campaign progress and rewards, the Market's stock, Shatter's freeze, Dispel's cancel, the Cursed Crown, Favour's Renown, the mulligan's draws, and an effect that resumes after a choice (Foresee, a pick). The standing bonuses (a Location's, a Held Item's, Inspire from beside, a Bastion Golem's aura) had no event at all; a new `bonus` event now says when one starts, changes or ends. `src/engine/sources.js` turns events into words ("Bastion Golem: +1 Health"), durations ("until Dusk", "while beside", "for good") and This Round's list.
- **Attack forecast** (`src/engine/forecast.js`, `src/ui/why-ui.js`): with an attacker chosen, hovering a target shows a panel beside it, never over its stats: the damage each way, whether the target is defeated, survives on N Health or is unharmed, Renown and Gold, and the lines that apply (Location, Ward or Shield, auras, Held Items, Armour, Riposte, Overrun, Cleave, Venom and other on-hit effects, On Attack). It runs the real rules on a copy of what the player can see. Where it can't be exact it says so: "The enemy may React." (the enemy holds cards or a Strat), "Then you choose…" (the attack leads to a choice) and "Part of this is left to chance." On touch the first tap shows the panel and the second attacks. Each target's badge now shows the forecast in short ("3 dmg · 3 left", "defeated").
- **Effect labels** (`src/ui/presenter.js`): short labels by the creature as each beat plays ("Armour: 1 damage stopped", "Bastion Golem: +1 Health"), at most three per creature (then "+N more"), 1.5 s at Normal, 2.25 s at Slow, fade only with Low motion. New setting EFFECT LABELS (on by default). The Chronicle's full log gives the same words under each line ("↳ Venom: Spent").
- **This Round** (`src/ui/app.js`): hovering (or tapping) a green or red stat on a board token, a wide token or the preview's full card shows the stat's breakdown, then what changed it since Dawn with sources and durations. It empties at Dawn.
- **Breakdown fixes** (`src/engine/explain.js`): the Silver Market's bonus for holding an Item showed as "Attack can't go below 0", and a Bastion Golem's aura and Frenzy counted as "for good". Fixed.
- **Tests:** `tests/wy1.test.js` (the forecast matches the real outcome in AI matches; no hidden information changes it; every event in 8 matches has a source; labels and durations; This Round resets at Dawn).
- **Checks:** full suite, cardtext, layout for `wy1-forecast`, `wy1-forecast-warlord`, `wy1-labels` and `wy1-this-round` at 1366×768 and 1280×720, real input (`tools/wy1shots.mjs`) at both sizes: results in the report.
- **Screenshots** (`tools/screenshots/`): `wy1-forecast.png`, `wy1-forecast-warlord.png`, `wy1-forecast-touch.png`, `wy1-labels.png`, `wy1-this-round.png` (and `-1280` versions).
