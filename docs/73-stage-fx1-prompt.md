# Stage FX1: faster, tighter effects, then a livelier board (prompt)

Stage FX1. Elliott's play-testing notes (1 December 2026):
- the effects are a little slow;
- nothing happens at the same time, which adds delay;
- defeats aren't smooth enough, and their effects are too large and spread away from the creature.

Then three visual additions from the design chat.

**Work through the parts in order. Finish each part completely, then push it to main before starting the next,** so Elliott can see each one on the play link as it lands.

**Keep each part lean:**
- run the tests and only the checks that cover what the part touched (the related layout scenes and the effects check on the changed effects);
- write one build-log line per part;
- give a three-line report: what changed, the checks run, anything for the design chat.

**Rules that hold for every part:**
- the engine is unchanged: this is presentation only;
- Low motion (settings) stays respected, with a calm version of anything new;
- the game speed setting (slow / normal / fast) still scales everything;
- use the existing painted effects kit (`src/ui/vfx/`). If a part truly needs a new texture, say so and the design chat will write its prompt; don't wait for it.

## Part 1: effects that happen together
Today the presenter (`src/ui/presenter.js`) plays every beat one after another.

**Group beats that don't depend on each other, and play each group at once:**
- one card's hits on several creatures;
- heals or buffs to a whole Location or side;
- a Location passive at Dawn or Dusk;
- several On Dusk triggers;
- dominance Renown from different Locations;
- the number pops of one action.

**Within a group:**
- add a short ripple of about 60–80 ms between members, so it reads as a wave;
- merge the caption into one line (for example "2 damage to 3 enemy creatures").

**Keep strict order only where one thing causes the next:** an attack, then its Riposte, then a defeat, then On Defeat; or a React, then the attack it answered.

**Check:** a Volley, a Dusk with two Location passives, and a Dawn with several heals each finish in roughly the time of one beat.

## Part 2: a quicker pace
- **Cut normal speed by about 30%:**
  - the base durations (`T` in presenter.js);
  - the gaps between beats;
  - the AI's thinking pause.
- **Rescale slow and fast** so they stay about 1.5× and 0.6× of the new normal.
- **Don't shorten** the Legendary arrival cinematics or the Last Battle transition by more than 15%: they're the big moments.
- **Check:** every caption is still readable at normal speed (on screen at least 700 ms).

## Part 3: tighter, smoother defeats
- **A normal creature's defeat stays inside its own card's frame** and lasts about 0.5 s:
  - a quick crack or flash;
  - then the card fades and sinks into a few embers;
  - then a small ember trail to the Released Pile, which may leave the frame but stays thin and short.
- **Neighbouring cards are never covered.** Remove any burst, shockwave or smoke that spreads past the frame.
- **Easing is smooth:** no pop or jump at the start or end.
- **A Monster's or Legendary's defeat** follows the same idea inside its 2-lane frame. A Legendary may run a little longer.
- **Several defeats at once** (for example from an area effect) play together, as part 1 says.
- **Check:** the effects check passes on the defeat effects, and a screenshot sequence shows a defeat between two neighbours, with neither covered.

## Part 4: Locations that feel like places
**Each Location tile gets a light, looping ambient layer that matches its theme.** For example:
- drifting ash and embers on Emberfall Ruins;
- frost glints and blowing snow on The Rimefields;
- slow mist on Mistveil Marshes;
- warm motes of light on The Sunlit Shrine;
- dust and shimmer on The Glass Dunes;
- falling leaves or stone dust on Ironroot Pass.

The Legendaries' Locations get one too.

**Keep it subtle and cheap:**
- it sits under the cards and never hides a card, a number or the dominance display;
- it uses a few CSS or canvas particles, or a slow drifting texture from the kit;
- it pauses when the tab is hidden;
- Low motion shows it still.

**Placing a Location** fades its layer in over about 0.5 s.

## Part 5: a board you can read at a glance
Give each lasting state a small idle look on the creature's card, so it reads without opening the card:
- **Prime:** a soft, slow gold edge glow;
- **Veiled:** a faint shimmer;
- **Frozen:** frost at the corners;
- **Spent:** the current dimming, kept;
- **Shroud and Ward:** a thin pale outline;
- **Undying:** a faint ember at the base.

**Keep them distinct but quiet:**
- two states on one card must both stay visible;
- no idle look may cover the card's stats, cost or name;
- Low motion shows them still.

## Part 6: moments for the big beats
Short highlights, each 1 s or less at normal speed and never blocking input once done:
- **a Quest completing:** the Campaign card lights up and the reward card flies to the hand;
- **a Location dominated at Dusk:** a brief glow on the winning side of the tile, then the Renown ribbon to the Warlord's dial, made a little richer: a few points of light, not one line;
- **reaching a Renown milestone** (every 10): a small pulse on the dial.

## After part 6
Add one build-log summary covering all six parts, and send Elliott a short report:
- what changed in each part;
- the checks;
- anything needing new art;
- screenshots: a group of hits playing at once, a defeat between two neighbours, two Location tiles with their ambience, and a creature with two idle states;
- the play link.
