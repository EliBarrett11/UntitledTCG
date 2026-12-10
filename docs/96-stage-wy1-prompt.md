# Stage WY1: "why" clarity on the board (prompt)

Stage WY1, from Elliott, 10 December 2026. **Run after RC1** (`docs/94`), so the glossary panel it adds can be reused here.

**The goal:** a player can always see why something happened, or is about to. There are three parts:
1. **An outcome preview** before you commit an attack.
2. **A source label** on each triggered effect as it happens.
3. **A "this Round" breakdown** on hover of any changed stat.

No rules, cards or AI behaviour change. **The game must never reveal hidden information:**
- the enemy's hand;
- a face-down Strat;
- the Draw Pile's order;
- a Veiled card's hidden details, beyond what the rules already show.

## Part 1: the attack outcome preview
**What the player sees:** when they choose an attacker and hover or select a target (and before they confirm, on touch), a small panel by the target shows:
- **the damage** it will take, and the damage the attacker takes back (Riposte and the like);
- **the result:** whether the target is defeated, survives on so much Health, or is unharmed;
- **Renown:** any the attack gives (an attack on the Warlord, a defeat);
- **what applies**, one short line each, by name:
  - Ward or Shield against this attack kind;
  - Riposte;
  - an aura (for example, "Bastion Golem: +1 Health");
  - a Location's rule (The Riven Spire makes attacks Arcane);
  - Overrun or Cleave reaching other creatures;
  - Venom, Chill or other on-hit keywords;
  - the attacker's own On Attack trigger.

**How it works:**
- **Engine:** add a pure function in `src/engine/` that forecasts an attack's outcome. It should run the real attack on a copy of the state (the same `applyAction`), not a second set of rules, so the preview can never disagree with the game.
- **Public information only:** forecast with a copy in which hidden cards are unknown. The enemy can't React from a hand the forecast doesn't know, and face-down Strats don't fire.
- **Reacts:** when the enemy holds cards or has a face-down Strat that could answer the attack, the panel adds one quiet line: "The enemy may React."
- **Several targets:** each target shows its own forecast when hovered.
- **The Warlord:** its forecast shows the Renown.
- **Look:** the panel uses the glossary panel's style from RC1. Its "applies" lines link to glossary entries. It must never cover the target's stats.
- **Choices:** an attack that triggers a choice, such as a pick for On Attack, previews up to the choice and says "then you choose…".

## Part 2: source labels on triggered effects
**What the player sees:** when an effect happens because of a card that isn't the one being played, a short label shows near the creature it changes. It names the source and the change, for example:
- "Bastion Golem: +1 Health"
- "Vesna: a Thrall rises"
- "The Silver Market: +1 Attack"
- "Venom: Spent"

This applies to triggers, auras, Location passives, Items, Dawn and Dusk effects, and keywords.

**How it works:**
- **Events carry their source.** Make sure every engine event that changes a creature, a player's Gold, Renown or hand carries its source: the card, and the ability or keyword that caused it. Many already do (the presenter's Renown captions use `e.source`); fill in the rest. Add a test that checks every event kind that changes state has a source, or is the action itself.
- **Labels play with the effect.** They show in the presenter's existing beats, with the effect they explain, and they're grouped when effects play together (FX1). They're short and readable, gone in about 1.5 s at Normal speed, longer at Slow, and never pile up over each other.
- **Settings:** honour Low motion. Add an "Effect labels" on/off switch in settings, defaulting to on.
- **The log:** the effect log or chronicle, if it lists effects, uses the same source text.

## Part 3: the "this Round" stat breakdown
**What the player sees:** hovering (or tapping) a stat that differs from the card's printed value shows the existing breakdown (`statBreakdown` in `explain.js`), plus a short **This Round** list of what changed it since Dawn, with sources. For example:
- +2 Attack: War Chant
- −1 Health: Hexfire hit
- +1 Health: Bastion Golem (while beside it)

Each change is labelled by how long it lasts: until Dusk, for good, or while beside or while held.

**How it works:**
- **Build it from events:** the source-tagged events from Part 2, collected since the last Dawn. It's read-only, from the event stream or a pure engine helper, with no change to game state that the AI or the rules depend on.
- **Lasting changes too:** a stat changed for good in an earlier Round still shows in the existing breakdown, as now. The new list covers only this Round.
- **Everywhere:** it works on board tokens, wide Monster tokens, and the full card in the hover preview. It uses the RC1 glossary panel style, with glossary links.

## Checks (lean)
- **Run in full:** the test suite, with new tests for:
  - **The forecast agreeing with the attack:** for a sample of saved states, it must match the real outcome when no React happens.
  - **No hidden information** in the forecast or labels.
  - **Every state-changing event having a source.**
  - **The This-Round list:** it resets at Dawn and labels durations.

  Also run cardtext.
- **Layout:** only the new scenes, at 1366×768 and 1280×720:
  - the preview over a token and over the Warlord;
  - a busy beat with several labels at once;
  - the This-Round breakdown on a buffed token.
- **Real input:** one run that hovers targets before attacking, and checks the preview against the result.
- **Effects:** the label timing at Normal, Slow and Low motion.
- **Failures already on main:** note them and move on.
- **Screenshots:**
  - an attack preview with several "applies" lines;
  - a beat with labels;
  - a This-Round breakdown.

## Finishing
Commit, add a build-log entry, and push to `main`.

Report to Elliott in plain words:
- what the player now sees;
- any event that had no source before;
- any case where the forecast can't be exact, and how the panel says so;
- how long the stage took;
- the play link.
