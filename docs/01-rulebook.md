# Rulebook

These are the complete rules of a match. They're the old game's proven rules, renamed for the new setting (vocabulary in 00-START-HERE.md section 3). Numbers are starting values that later balance testing may tune.

Keywords, triggers and card effects aren't listed here. They start from nothing and are added as they're designed (section 12).

**The mechanics budget** (Elliott, 10 December 2026): each future card batch introduces **at most one or two new mechanics**. A new mechanic is a keyword, a trigger, a kind of effect (an engine op), a token type, a targeting or position rule, or a new category of card behaviour that the game doesn't have yet. New numbers, or new combinations of existing mechanics, don't count. The register of every mechanic in the game is `docs/mechanics.md` (written by `tools/mechanics.mjs`).

**How this rulebook is laid out** (stage RC1, 10 December 2026): sections 1–12 hold the general rules, each where a player would look for it. A rule whose reading or source rule isn't approved yet carries a short marker naming it. Rules for one card only are in **Appendix A**, by card name. The history of readings and approvals, and the open questions, are in **Appendix B**, which starts with a table from the old section numbers to the new ones.

**Contents**
1. Winning · 2. Renown · 3. The battlefield (3.1 Positions) · 4. Decks and setup · 5. The Round (5.1 Dawn, 5.2 The Battle Phase, 5.3 Dusk, 5.4 Timing words) · 6. Energy · 7. Characters and Monsters (7.1 Prime, 7.2 Legendaries, 7.3 Monsters, 7.4 Tokens) · 8. Battle Phase actions (8.1 Attacking, 8.2 Action cards, 8.3 Events, 8.4 Campaigns, 8.5 Moving, push and pull) · 9. Locations · 10. Items, Gold and the Market · 11. The Last Battle · 12. Keywords, triggers and effects (12.1 Keywords, 12.2 Triggers, 12.3 Triggers at the same moment, 12.4 Effects)
· Appendix A. Card rulings · Appendix B. The readings log and open questions



---

## 1. Winning

- **The first player to 100 Renown wins**, at once, at any moment, even in the middle of an action.
- **Out of creatures:** if neither player has a Character or Monster left (in play, in hand, or in their Draw Pile), the match ends at that Round's Dusk. It's checked at the end of Dusk, after hands are discarded. A Character or Monster in the **Discard Pile** counts as left, because the Discard Pile reshuffles into the Draw Pile, and so does a Campaign Creature waiting for a space. So the match only ends this way once every creature is Released or gone.
  - The player with more Renown wins.
  - On a tie, the player whose Warlord has taken less damage this match wins.
  - If that's tied too, it's a draw.

## 2. Renown

| Source | Renown |
|---|---|
| Damage to the enemy Warlord | 1 per point of damage |
| Defeating an enemy Character or Monster | +2 |
| Dominating a placed Location at Dusk | by its width: 2 lanes +4, 3 lanes +5, 4 lanes +6 (section 9) |
| Completing an Event's Favour | +3 |
| Completing a Campaign's Quest | +2 |
| Dominating the Last Battle at Dusk | +5 |
| Summoning a Character or Monster at its Prime (7.1) | +1 |

During the Last Battle, all Renown earned is increased by half, rounded up (1 → 2, 3 → 5, 5 → 8).

## 3. The battlefield

- **8 lanes.** Each lane has one space per player, facing each other. (9 until stage R, 23 November 2026.)
- **Every Monster takes 2 spaces** side by side (section 7.3), Legendaries included, and a Legendary brings its own 2-lane Location (7.2). A Character takes one space. (Stage U, decided by Elliott, 29 November 2026; a Legendary took 3 since stage R.)
- **The Wilds:** lanes not covered by a placed Location.
- **Each player's Warlord** sits off the battlefield. It has no Health and takes no space. It can be attacked, and each point of damage to it gives the attacker's player 1 Renown.
- **The Released Pile:** where defeated Characters and Monsters go, and cards Released by Events. It's never reshuffled.

### 3.1 Positions (stage RC1: gathered from section 12 and approved readings)

- **"Beside"** means the next space on either side; for a 2-lane creature, the spaces beyond each of its ends (Inspire, 12.1). It looks only at the creature's own side unless a card says otherwise, and it ignores Location borders (reading 68).
- **"Across from it"** means the enemy space in the same lane. For a 2-lane creature, either of its lanes; a 2-lane enemy across counts once (reading 55).
- **"In its Location":** the placed Location the creature stands in. In the Wilds, a creature is in a Location of its own lane only; in the Last Battle, "its Location" is the whole battlefield (reading 3).
- **Auras "beside it"** (the Bastion Golem) follow the Hushwing's "beside": only your own creatures, and only while the Golem is on the field. The +Health leaves with it. A creature whose Health falls to 0 when the aura leaves is defeated. *[docs/90 rule 4, awaiting approval]*


## 4. Decks and setup

- **A deck is exactly 40 cards.**
  - **Rarity sets the copies:** every card has a rarity, Common, Rare, Epic or Legendary, shown by a gem at the bottom of its frame. A deck may hold at most 3 copies of a Common card, 2 of a Rare, 1 of an Epic and 1 of a Legendary. Locations follow the same rule. (Decided by Elliott, 6 December 2026; it was at most 2 copies of a card, and 1 of a Legendary.)
  - 0 to 3 Campaign cards, 1 copy each, whatever their rarity.
  - Any number of different cards.
  - **Each player plays a deck of their own,** built to these rules (stage L: chosen on match setup, and online by each player for themselves). "The first deck" is built in, and is the default; both players may play it.
- **Setup:**
  1. Each player shuffles their deck into their Draw Pile, Campaign cards included.
  2. For each Campaign card in a deck, a **Quest tracker** goes into that player's Campaign area, linked to the card. It's active from Round 1, costs nothing and starts at progress 0.
  3. The Market puts its first random Item on sale (section 10).
  4. Round 1 begins with its Dawn.

## 5. The Round

Each Round has three phases: **Dawn**, the **Battle Phase** and **Dusk**.

### 5.1 Dawn, in this order
1. If the Last Battle's trigger is met, the Last Battle begins (section 11).
2. Exhaust recovers into Exert (section 6).
3. Base Energy and the Exert maximum are set.
4. Spent Characters and Monsters become Active, except a **Frozen** one: it stays Spent this once, then thaws (Chill, 12.1).
5. Each player gains 1 Gold.
6. Dawn healing: Location passives heal first. Then On Dawn triggers resolve (12.2), in the order of section 12.3.
7. Cards off the battlefield take this Round's Level (section 7).
8. Each player draws 7 cards, less one per card they Retained (a Campaign reward in hand never counts: 8.4). When a player must draw from an empty Draw Pile, their Discard Pile is shuffled to make a new one; if both are empty, they draw nothing. (The Released Pile is never used.)

**Round 1:** its Dawn runs every step (Energy, Gold, the draw). Then each player may **mulligan** once: they put any number of cards from their hand into their Discard Pile and draw as many (keeping the whole hand is allowed). Then the Battle Phase begins. Round 1's initiative is decided at random from the match's seed.

### 5.2 The Battle Phase
- **Initiative** alternates each Round.
- Players **alternate one action per turn** (the actions are listed in section 8).
- **Two Passes in a row** end the phase.
- **Passing** gives the passer +1 Base Energy for this Round, except the Pass that ends the phase.
- **You can't Pass** while you have a Ready Character or Monster with **unmatched Speed** (the opponent has no Active one of the same Speed) that has a legal target. Attack with it, or take another action, first. If none of them has a legal target, you may Pass, and they become Spent.
- **No opening Pass** (Elliott, 6 December 2026): **you can't Pass as your first action of a Round**, unless you have no other action you can take. Retaining alone doesn't count as an action you can take. (Reading 125.)

### 5.3 Dusk, in this order
1. Pending Strats resolve, in the order played. Each may open a React window for the other player. Then On Dusk triggers (12.2) and Location passives that act at Dusk resolve, in the order of section 12.3.
2. **Dominance:** each placed Location, or the Last Battle, is scored (section 9).
3. Quest progress from dominance. A Quest that completes here puts its Campaign Creature card into its player's hand (8.4).
4. Location durations count down, and expired Locations are removed. A Legendary's Location has no duration (7.2).
5. "Until Dusk" effects end.
6. Each player discards their hand, except Retained cards and Campaign rewards (8.4). Unbought Items in hand are discarded too, unless they were Retained: a Retained Item stays in hand like any Retained card.

### 5.4 Timing words (stage RC1: gathered from sections 8.2, 12.1, 12.5 and 12.6)

- **"Until Dusk" effects** end at that Round's Dusk.
- **"For good"** (approved by Elliott, 30 November 2026): a keyword given "for good" (Neris's Prime, Wild Growth, Tidebrew Tonic) is a lasting keyword. A lasting Regrow stacks with a printed one: Regrow 1 and Regrow 1 make Regrow 2.
- **Orra's Shield "until the next Dusk"** stays through the coming Round and ends at the following Dusk, as Dispel's does. *[docs/90 rule 7, awaiting approval]*
- **"The first time each Round"** resets at Dawn. *[docs/84 rule 2, awaiting approval]*


## 6. Energy

- **Base Energy** is the Round number, up to 10. Passing adds 1 (section 5.2), which can go past 10. Unspent Base Energy is lost at the end of the Round.
- **Exert:** extra points beyond Base Energy.
  - The Exert maximum is 0 in Round 1, 1 in Rounds 2–4, 2 in Rounds 5–7 and 3 from Round 8. (Decided by Elliott, 29 November 2026; it was 1, 2, then 3.)
  - Exert can only cover a shortfall: Base Energy is spent first.
  - **"Exerted:" plays** (stage B1, reading a): when you play a card with an "Exerted:" line, you may choose to pay 1 of its cost with Exert even if Base Energy would cover it. The Exert then goes to Exhaust as usual. Paying for a shortfall with Exert also counts as Exerted.
- **Exhaust:** each Exert point spent becomes Exhausted and recovers at a later Dawn, by the fastest free **Recovery Position**:

  | Recovery Position | Recovers at Dawn… |
  |---|---|
  | 1 | 2 Rounds after the Round it was spent |
  | 2 | 3 Rounds after |
  | 3 | 4 Rounds after |

  A position is free again once its point has recovered. Points never move up a position.
- **An action can't be taken** if Base Energy plus available Exert is less than its cost.
- **"+1 Attack for each of your Exhausted points"** counts your points in Exhaust right now, so it changes as they recover. *[docs/80 rule 3, awaiting approval]*
- **Recovering an Exhausted point:** it's the point at the latest Recovery Position. *[docs/80 rule 10, awaiting approval]*


## 7. Characters and Monsters

*Monsters follow every rule in this section exactly as Characters do, except that every Monster is 2 lanes wide (7.3).*

- **A series:** each card is one Character who grows over the match, through up to 6 Levels.
  - **Light series:** Levels 1–6. **Mid:** Levels 2–7. **Heavy:** Levels 3–8.
  - A series may change form (name and art) at certain Levels.
- **Levels off the battlefield** (hand, Draw Pile and Discard Pile): the series' first Level in Round 1, +1 each Round, up to its maximum.
- **On the battlefield,** a summoned card is a snapshot at the Level it was summoned and doesn't develop further.
- **Cost:** set per Level on the card (Balance Patch 1, Elliott, 1 December 2026). Each Level of each form has its own cost, from 0 up to that Round's Base Energy + 1, and a card shows the cost of the Level it is at (in the hand and the deck builder, the Level it would arrive at this Round). **Legendary** cards cost 5 and are Level 8 from the start. **Campaign Creatures** are at their Campaign's Level (8.4) and cost 0. (Before Balance Patch 1 the cost was ⌈Level ÷ 2⌉.)
- **Traits:** every Character has a Class and a Race. Traits carry no rules of their own until a keyword, trigger or effect refers to them.
- **Affiliations** (New Cards Batch 1, approved by Elliott, 23 November 2026): a card's ancestry (its Race), class, Monster kind and Realm. A card that names a group ("Rally (Fighter)", "your other Orcs", a Favour) means a creature with that affiliation.
- **Realm replaces Home Group** (decided by Elliott, 29 November 2026): every Character and Monster belongs to one Realm, the region of the world it comes from. Characters have Ancestry, Class and Realm; Monsters have Kind and Realm. Realm is the category Characters and Monsters share. Realms never limit a new Monster's design: a Monster is designed first, on its own merits, and then given the Realm it fits best.
  - **Monster kinds** so far: Beast, Construct, Dragon, Elemental, Fey, Giant, Horror, Leviathan, Spirit, Swarm, Undead and Verdant. **Swarm** (stage NC3-4, approved by Elliott, 6 December 2026; docs/87): a mass of small creatures (the Cinderwasp and its tokens). **Construct** (stage B2; the Cogforged, the first): built war engines rather than living things. Like every kind, it carries no rules of its own until a card names it. **Verdant** (stage NC3-1, approved by Elliott, 6 December 2026): living plants; it replaces Treant (the Mossback Ancient and Oakheart are Verdant). **Fey** (stage NC4; docs/90): a trickster spirit of the wild places (the Gloamsprite). **Leviathan** (stage NC4; docs/90): a creature of vast size (the Vastwing, a sky leviathan of The Thornwood, not a sea-beast).
  - **Classes** so far: Artificer, Bard, Cleric, Druid, Fighter, **Necromancer** (stage NC3-4, approved by Elliott, 6 December 2026; docs/87: a spellcaster who raises the dead), Ranger, Rogue, Seer, Warlock and Wizard; and **Merchant** (stage NC4; docs/90: a trader whose Gold works for them, Pip the first).
  - **Ancestries** (Races) so far: Dwarf, Elf, Gnome, Goblin, Halfling, Human, Orc, Tideborn and **Wildkin** (stage NC3-1, approved by Elliott, 6 December 2026: beast-folk); and **Stoneborn** (stage NC4; docs/90: people of living stone, Orra the first).
  - **The Realms** (approved by Elliott for V1, 29 November 2026; docs/41 section 3): The Crownlands, The Hearthvales, The Thornwood, The Mistveil, The Highpeaks, The Red Steppe, The Barrowmoor, The Emberwastes, The Frostmarch and The Sunken Coast. Campaign Creatures have a Realm too.
- **Stats:**
  - **Attack:** the damage it deals.
  - **Health:** the damage it can take.
  - **Speed:** Slow, Steady or Swift.
  - **Attack kind:** Martial or Arcane.
  - **Guard** (optional): Shield (against Martial) or Ward (against Arcane).
- **Summoning** (an action): pay the cost and place it in an empty space on your side (a Monster takes 2 side by side: sections 7.2 and 7.3). It arrives **Spent**. Summoned at its Prime Level, it gives its player +1 Renown (7.1).
- **Active, Ready and Spent:**
  - Active cards can act this Round.
  - A **Ready** card is one of the fastest Active cards on both sides: the highest Speed among all Active cards. Only Ready cards can attack.
  - A Spent card can't attack or hit back until the next Dawn.
  - A **Frozen** card (from Chill, 12.1) is Spent and stays Spent at the next Dawn: it skips one Dawn's return to Active, then thaws. An effect that makes it Active thaws it. Frozen again while still Frozen, it still skips just one Dawn. (Approved by Elliott, 23 November 2026, docs/35.)

### 7.1 Prime (approved by Elliott, 16 November 2026)

- **Prime:** each Character and Monster series names one **Prime Level**. A card is **Rising** below it, **Prime** at it and **Waning** above it. Because a card's Level off the battlefield is set by the Round, a series' Prime is also a Round ("Prime in Round 4"), the same for every copy and both players. On the battlefield, a card's stage is the stage it was summoned at.
- **Three forms per series,** two Levels each: young (the series' first two Levels), grown (the next two) and elder (the last two). The Prime can fall in any form.
- **The stat curve:**
  - A Rising or Waning card's Attack plus Health is its **Level + 2, less 1 per ability**. An ability is a keyword or a trigger; Shield and Ward are free, and so is a "Prime:" ability.
  - At the Prime Level a card has **+1 Attack and +1 Health** on top of the curve.
  - Swift series lean to Attack, Steady series are even, Slow series lean to Health.
- **"Prime:" abilities** (for example "Prime: On Summon: Draw 2 cards.") work only if the creature was summoned at its Prime Level. At any other Level the line shows on the card but does nothing, and asks for no target.
- **Summoning at Prime** gives **+1 Renown** (section 2), increased by half in the Last Battle like all Renown.
- **Legendary cards and Campaign Creatures** are always Prime.
- **Foil** marks the Prime Level (and Legendaries).
- Nothing else changes: costs, Levels by Round, the snapshot on summon, Retain's cost, combat and Renown.

### 7.2 Legendaries are two lanes wide (stage R; 2 lanes since stage U, decided by Elliott, 29 November 2026)

This applies to **Legendary cards** only (The Ashen Wyrm, The Deepmaw, The Mere-Queen). Campaign Creatures are not Legendaries (8.4).
- **Summoning:** a Legendary needs **2 adjacent empty spaces** on its owner's side, in lanes with no Location (the Wilds). Its player chooses where (with the placement preview). It takes both spaces. If no such place exists, it can't be summoned.
- **Its Location** arrives on those 2 lanes, on both sides, at the same moment:
  - it never overlaps another Location, and no Location can be placed over it or over any of its lanes;
  - it has **no countdown**: it's removed as soon as its Legendary is defeated or leaves play, and those lanes become the Wilds again;
  - its passive is **always negative**, and it applies to every creature there **except the Legendary**;
  - its owner can't summon into it (the Legendary fills both of their spaces); the opponent can summon into their 2 spaces across from it, where the passive hits them;
  - it's scored for dominance like any Location (section 9), with the Legendary's Might counted once;
  - it's never in a deck; when removed, it leaves the match.
- **The Ashen Wyrm's Location:** **The Ashfall**, 2 lanes. "Creatures here have −1 Attack." Attack can't go below 0. (Approved by Elliott with New Cards Batch 1.)
- **The Deepmaw's Location:** **The Drowned Reach**, 2 lanes. "At Dusk, each creature here takes 1 damage." The Deepmaw itself isn't affected. (Approved by Elliott with New Cards Batch 1, 23 November 2026.)
- **The Mere-Queen's Location:** **The Weeping Mere**, 2 lanes. "Creatures here can't be healed": healing, Regrow and Drain do nothing to creatures there. The Mere-Queen herself isn't affected. (Approved by Elliott with New Cards Batch 2, set 2, 30 November 2026.)
- **A Legendary is one creature.** It attacks and is attacked once. Its Shield or Ward, if any, guards its Location as normal. "In its Location" means its own Location's 2 lanes.
- **Defeat, the Released Pile and Renown** work as for any creature.
- **In the Last Battle,** its Location is removed like the others, and the Legendary stays 2 lanes wide. If the Last Battle starts while it's on the field, nothing moves.

### 7.3 Monsters are two lanes wide (decided by Elliott, 29 November 2026)

- **Every Monster takes 2 adjacent spaces** on its owner's side, at every Level and in every form: Legendaries (7.2) and Monster Campaign Creatures (Oakheart) too. A Character takes one space.
- **Placing one:** it needs 2 adjacent empty spaces, **both in the same Location or both in the Wilds**. It can never straddle a Location's edge (one lane in a Location, the other in the Wilds or in another Location). Its player chooses where, with the placement preview. In the Last Battle (no Locations) any 2 adjacent empty spaces will do.
- **One creature:** it stands in the first of its spaces and covers the next. It attacks and is attacked once, its Might counts once for its Location, and "the enemy across from it" can be either of its lanes.
- **Stats:** a Monster's printed stats are its stats. **There is no Monster stat bonus** (removed in Balance Patch 1, Elliott, 1 December 2026): Monsters' strength comes from their larger budget (+3 VP, `docs/58`), which is already in their numbers. Oakheart is included.
- **Locations and Monsters:** a Location can't be placed covering only one lane of a 2-lane Monster, on either side (Elliott, 29 November 2026): it covers both its lanes or neither. The placement preview refuses it with the reason.

### 7.4 Tokens (stage NC3-2; docs/80 rule 1, awaiting approval)

- **Tokens.** "Create a 1/1 Sapling" (or Militia) puts a **token** creature into an empty space on its creator's side. Tokens are listed in `docs/cards.json` under `tokens`: the **Sapling** (1/1, Slow, Martial, Verdant) and the **Militia** (1/1, Steady, Martial, Human Fighter).
  - **The Thrall** (stage NC3-4, Vesna's) is a Slow, Martial Undead whose stats follow the form of the Vesna that made it (reading 178). **The Cinderwasp** (stage NC3-4, the Cinderwasp Brood's) is a 1/1, Swift, Martial Swarm with Venom (reading 181). *[readings 178 and 181, awaiting approval]*
  - It arrives like a summoned creature (see reading 147), but it isn't summoned: no On Summon, Rally, Prime Renown or Quest count.
  - It has no Level, Realm, cost or rarity, and it's never in a deck or a hand.
  - It fights, scores Might and can be targeted like any creature.
  - When it's defeated, or removed at Dusk, it leaves the match. It never goes to the Released Pile and can't be returned to hand: an effect that would do either removes it.
  - "Each empty space beside it" means up to 2 spaces: the next space on either side.


## 8. Battle Phase actions

1. **Summon** a Character or Monster (section 7).
2. **Attack** with a Ready Character or Monster (section 8.1).
3. **Play an Action card** as Adapt or Strat (section 8.2). Reacts are played outside your turn.
4. **Play an Event** (section 8.3).
5. **Buy an Item** (section 10).
6. **Place a Location** (section 9).
7. **Play a Campaign card** as its Campaign Order (section 8.4).
8. **Retain:** pay 1 Energy to keep one card in hand through Dusk. Each Retained card means one fewer card drawn at the next Dawn (never below 0), unless it's **Patient** (12.1). A card's **On Retain** trigger resolves when it's Retained (12.2). Any card type can be Retained. There's no limit beyond Energy and turns. Like every Battle Phase action, Retaining ends your turn and uses 1 of the Market's Stock.
9. **Pass.**

**Choosing targets:** a card's target is chosen when it's played (an Action mode, an Event, an Item, a Campaign Order, or an On Summon as part of the Summon action). A Strat keeps that target until it resolves. Effects never pause mid-way for a new choice.

### 8.1 Attacking
- **Targets:** any enemy Character or Monster, or the enemy Warlord, subject to guards.
- **Trades:** the attacker deals its Attack to the target. If the target is Ready, it **hits back** with its Attack (whether it's Ready is checked when the attack resolves, after any React). Afterwards the attacker is Spent.
- **Defeat:** a card at 0 Health is defeated and goes to the Released Pile. Its opponent gains 2 Renown and 1 Gold, whatever caused the defeat. If your own effect defeats your own card, nobody is paid.
- **Guards:**
  - A Shield card protects its side's other cards in the same Location (the Wilds count as one Location) from Martial attacks: a Martial attack on a protected card must target the Shield instead.
  - A Ward does the same against Arcane attacks.
  - A guard also protects its Warlord, but only against attackers of the matching kind standing in the guard's own Location.
  - Action cards ignore guards.
- **Damage to the Warlord:** 1 Renown per point to the attacker's player.
- **"Defeat"** (Shatter): the creature is defeated and goes to the Released Pile as usual (a token leaves the match); On Defeat and Undying apply, and the defeat pays Renown and Gold as any defeat does (8.1). *[docs/84 rule 4, awaiting approval]*


### 8.2 Action cards: React, Adapt and Strat
Each Action card has up to three **modes**, each with its own cost and effect.

- **Adapt:** played on your turn as your action. It resolves at once.
- **Strat:** played face-down on your turn as your action, paid and targeted then.
  - The opponent sees only that a Strat is sealed, and its target.
  - It resolves at the start of your next turn, or at Dusk (before dominance) if the Battle Phase ends first.
  - It fizzles if its target is gone, even if another card now stands in that space. The cost stays paid.
- **React:** played outside your turn, in a **React window**. A React window opens for you only:
  - when the opponent commits an **attack**;
  - when the opponent plays an Action as **Adapt**;
  - when the opponent's **Strat resolves**.

  You can't React to summons, Events, Items, Locations, Campaign Orders, Retain, Pass or another React. A window opens only if you can pay for a React that has a target. You React with one card or let it happen. A React that names "the attacker", "your creature being attacked" or "the attack" can only be played against an attack; other Reacts can be played in any React window.
- **Timing:** the React resolves fully first. Then the committed action resolves against the new state, or fizzles, with its cost still paid, if its attacker or target is gone or the target is now guarded. A fizzled attack still makes the attacker Spent. At most one React per action.
- **On screen:** a countdown runs (5 seconds by default; 8, 12 or 20 in a setting). When it runs out, the action happens. The timer belongs to the interface only, not the engine.

### 8.3 Events: Release and Favour
- Playing an Event costs no Energy. There's no limit per Round.
- **Release N:** choose exactly N other cards from your hand and put them in the Released Pile. Then the Event resolves and is Released too.
- **Favour:** if any Released card meets the Event's Favour condition, you get the stronger effect and +3 Renown.
- **"Each time you Release a card"** (Ysra) covers any card you Release, for any reason, and triggers once per card. (Today the only way to Release a card from your hand is an Event's Release: see reading 163.) *[docs/84 rule 1, awaiting approval]*


### 8.4 Campaign cards, Quests and Campaign Creatures
- Campaign cards are shuffled into the deck. Each one's **Quest** is tracked from the start of the match, whether the card has been drawn or not.
- **A drawn Campaign card** can only be played as its **Campaign Order**: an action with its own Energy cost. The Order resolves at once and can't be Reacted to. The card is then discarded and keeps cycling through the deck. Playing it doesn't affect the Quest.
- **When a Quest is completed** (stage U, rule 6, decided by Elliott, 29 November 2026):
  1. The Campaign card is taken at once from wherever it is and leaves the deck for good.
  2. Its **Campaign Creature card is put straight into its player's hand**, the **Campaign reward**.
  3. You gain 2 Renown.

  The Quest stays ticked and makes no further progress. If the card was already Released, the Quest still completes as normal.
- **The Campaign reward:**
  - it **costs nothing to play** (0 Energy) and is played with the normal **Summon** action, whenever its player chooses, following the summoning rules (a Monster one takes 2 spaces: 7.3);
  - it has **permanent Retain:** it stays in hand through every Dusk at no cost and **doesn't take up a slot** in the hand: it never reduces the Dawn draw and never counts against a hand size;
  - it can't leave the hand any other way: it can't be discarded, Retained by choice or Released;
  - **both players see it:** it's face up in its owner's hand, marked as the Campaign reward;
  - its Level is its Campaign's, whatever the Round, and it's always at its Prime.

  (There's no waiting queue and no arrival step any more: the Campaign Creature arrives when its player summons it.)
- A defeated Campaign Creature goes to the Released Pile.
- **Quests** the engine can count: defeats, Locations dominated (each Location at a Dusk is 1; the Last Battle is 1), damage to the enemy Warlord, and Items bought from the Market.
- **Prime summons** (approved by Elliott, 30 November 2026): "Summon N creatures at their Prime" counts each creature its owner summons at its Prime Level. Campaign Creatures count: they're always Prime.
- **Realms** (approved by Elliott, 30 November 2026; The Realms United): "Summon creatures from N different Realms": each Realm counts once, whichever creature brought it. Campaign Creatures count.
- **Place Locations** (approved by Elliott, 30 November 2026; The Drowned Fleet): "Place N Locations" counts each Location its owner places. A Legendary's own Location doesn't count (it isn't placed).
- **Campaign lengths** (approved by Elliott, 23 November 2026): every Campaign is a **Side-Quest** (meant for the early game), **mid-length** (the mid-game) or **long** (the late game, like Lady Corwen's Commission). Its Campaign Creature's Level follows its length: **Level 4** for a Side-Quest, **Level 6** for a mid-length Campaign, **Level 8** for a long one. Campaign Creatures always arrive at their Prime.

### 8.5 Moving, push and pull (New Cards Batch 3, set 1, approved by Elliott, 6 December 2026; docs/77)

- **Moving a creature:** it moves to an empty space **on its own side**. A Monster needs 2 adjacent empty spaces. It keeps its damage, its Active or Spent state, its Items and every effect on it; nothing triggers On Summon; it counts as being in whatever Location its new space is in.
- **Push 1 lane:** the creature moves 1 lane left or right on its own side, into an empty space; the pushing player chooses the side. If neither space is empty, it doesn't move. Pushing doesn't stop an attack already declared.
- **Pull to across from it:** the enemy creature moves, on its own side, to the empty space across from this creature (for a Monster, either of its 2 lanes). If there's none, nothing happens.
- **Can't move:** no effect can move these creatures, their own player's included ("Enemy creatures across from it can't move").

## 9. Locations

- **Placing one** is an action that costs no Energy. It covers the lanes you choose (2, 3 or 4 side by side, set per card) on both sides: you choose where, with the placement preview (stage U). It can be placed over lanes where cards already stand, but never over only one lane of a 2-lane Monster (7.3). Either player may place one, limited only by free lanes. A Legendary's Location (7.2) arrives with its Legendary and is never placed.
- **Duration:** a Location stays for a set number of Rounds, counting down at Dusk after scoring. When it expires, it goes to its owner's Discard Pile, its lanes become the Wilds again, and cards stay where they are.
- **Removing a Location** (Raze): its lanes become the Wilds at once. Creatures stay where they are. *[docs/80 rule 9, awaiting approval]*
- **Passive:** each Location has one rule that applies to both players' cards in it, immediately and while they stay. Losing a Health bonus never defeats a card: at least 1 Health is left. A passive never takes a creature's Health below 1. A passive that acts at Dawn or at Dusk ("At Dawn, heal 2 to each creature here"; "At Dusk, each creature here takes 1 damage") acts at Dawn healing (5.1) or at Dusk before dominance (5.3).
- **Might:** a creature's Might is its current Attack plus its current Health. Damage, buffs, Prime, Items and Location passives all count, because Might uses current stats. (Decided at Elliott's request, 17 November 2026.)
- **Dominance:** at Dusk, for each Location, the player with more total Might there gains Renown by the Location's width. Ties and empty Locations give nothing. The Wilds are never scored. (Decided by Elliott, 23 November 2026; it was 3 for any Location.)

  | Width | Renown |
  |---|---|
  | 2 lanes (including a Legendary's Location) | 4 |
  | 3 lanes | 5 |
  | 4 lanes | 6 |

## 10. Items, Gold and the Market

- **Gold:** +1 at each Dawn, +1 for each enemy card defeated.
- **Buying an Item** is an action. Buy one Item from your hand or the Market and use it at once, with its target. If it has no legal target, it can't be bought. (There's no Bag: decided by Elliott, 29 November 2026.)
- **Held Items:** one per card. Lost when that card is defeated.
  - **An Item that changes attack kind** (approved by Elliott, 30 November 2026; Hoarfrost Wand): while it's held, its holder's attacks are Arcane.
- **Consumed Items:** resolve, then leave play.
- Used and lost Items go to the Market's pool (deck copies included, so the pool can hold duplicates).
- **"Your Items cost 1 less Gold"** applies to every Item you buy, from the Market or from your hand, never below 1 Gold. Two such effects add up, still never below 1. *[docs/80 rule 2, awaiting approval]*
- **"The enemy loses Gold":** they lose up to that much; Gold never goes below 0. "And you gain 1" happens even if they had none. *[docs/90 rule 2, awaiting approval]*
- **"Holding an Item"** means a creature with a Held Item. *[docs/90 rule 3, awaiting approval]*
- **The Market:** one shared pool, starting with **one copy of every Item in the game**, whatever the decks hold (decided by Elliott, 30 November 2026; it was each Item in either deck), and **one Item on sale**, always shown with its **Stock**:
  - **Every Item has an equal chance** to come up, however many copies of it the pool holds. (Decided by Elliott, 29 November 2026.)
  - **Rarity sets how long it stays:** an Item's rarity (section 4) is separate from its price. Its **Stock** is the number of turns it stays on sale: Common 8, Rare 5, Epic 3. (Approved by Elliott, 6 December 2026; it was Common 8, Uncommon 6, Rare 4, Epic 3.)
  - **Three phases while in Stock:**
    - **Fresh Stock** (the first 2 turns): price +50%, rounded down.
    - **Market Price** (the middle turns): the standard price.
    - **Clearance** (the last 2 turns): price −50%, rounded down.
  - **Short Stock:** with 3 or 4 turns, Fresh Stock and Clearance are 1 turn each, with Market Price between.
  - **Minimum price 1:** no Item is ever free. So a 1-Gold Item costs 1 in every phase; a 2-Gold Item 3, 2, then 1; a 3-Gold Item 4, 3, then 1; a 4-Gold Item 6, 4, then 2. (Decided by Elliott, 29 November 2026.)
  - An Item bought from your hand is always at its own price: the phases are the Market's.
  - Each turn taken by either player in the Battle Phase uses 1 Stock. React decisions and resolving Strats aren't turns; the Pass that ends the Battle Phase is.
  - At 0 Stock it returns to the pool, and a different random Item replaces it with full Stock.
  - Stock carries over between Rounds.
  - When bought, the Market shows **Sold out** until the buyer has finished their next turn. Then a random Item arrives with full Stock.

## 11. The Last Battle

- **Trigger:** at Dawn of Round 10, or at the first Dawn where either player has 70 or more Renown, whichever comes first.
- **The transition:**
  - All placed Locations are removed, to their owners' Discard Piles. A Legendary's Location is removed too (it leaves the match); the Legendary stays 2 lanes wide (7.2).
  - The Last Battle covers all 8 lanes, and cards stay where they are.
  - Location passives no longer apply, and no Location can be placed for the rest of the match.
  - The Last Battle lasts until the match ends.
- **Passive:** all Renown earned is increased by half, rounded up.
- **Dominance:** at each Dusk, the player with more total Might across the battlefield gains 5 Renown (8 with the passive). Ties give nothing. It counts as dominating a Location for any Quest that asks for that.
- **"In the Last Battle"** applies while the Last Battle is on. *[docs/80 rule 4, awaiting approval]*
- **Guards:** every lane is one Location, so a guard protects its whole side.

## 12. Keywords, triggers and effects

The engine supports:
- **triggered abilities:** an event, then an effect, resolved in a queue after the action that caused them, with chains capped at 4 levels (triggers caused directly by an action are level 1; each trigger that causes another adds a level; a trigger that would be level 5 doesn't resolve);
- **keywords:** constant rules on a card, whose numbers add up from different sources;
- **effects:** a small vocabulary of operations (damage, heal, draw, gain Energy, gain Gold, change Attack or Health until Dusk or for good, make Active or Spent, return to hand, and so on).

Each keyword, trigger and effect is designed with Elliott and added here with its exact rule before it's built. **Proven designs from the old game are available as a reference** (14 keywords and 9 trigger types). Reuse one only when Elliott agrees, under a new name.

**"Creature"** in card text means a Character or Monster.


### 12.1 Keywords (approved by Elliott, 13 November 2026)

| Keyword | Rule |
|---|---|
| **Ambush** | It arrives Active rather than Spent. |
| **Armour X** | Each time it would take damage from any source, it takes X less (minimum 0). Armour from different sources adds up. |
| **Riposte X** | After an attack on it resolves, if it's still on the battlefield, it deals X damage to the attacker. This works even while it's Spent, and it's separate from hitting back. |
| **Patient** | Retaining this card doesn't reduce your next draw. (Approved by Elliott, 16 November 2026.) |
| **Venom** | After this creature deals damage to a creature, that creature becomes Spent. (Approved by Elliott, 23 November 2026.) |
| **Undying** | The first time it would be defeated, it's left at 1 Health instead. Once per creature. (Approved by Elliott, 23 November 2026.) |
| **Soaring** | Shields can't guard against its attacks. Wards still can, if it's Arcane. (Approved by Elliott, 23 November 2026.) |
| **Tinker** | Whenever you buy an Item from the Market, this gets +1/+1 for good. (Approved by Elliott, 23 November 2026.) |
| **Chill** | A creature that damages this one becomes **Frozen**: Spent, and it stays Spent at the next Dawn, then thaws (section 7). (Revised and approved by Elliott, 23 November 2026, docs/35.) |
| **Frenzy** | While damaged, it has +2 Attack. (Approved by Elliott, 23 November 2026.) |
| **Veiled** | It can't be attacked until it has attacked or used an ability. (Approved by Elliott, 30 November 2026.) |
| **Drain** | Damage it deals to a creature heals it by the same amount, including the damage it deals when it hits back. (Approved by Elliott, 30 November 2026.) |
| **Regrow X** | At each Dawn, it heals X (at the Dawn healing step). (Approved by Elliott, 30 November 2026.) |
| **Inspire X** | The creatures beside it on your side have +X Attack. "Beside" means the next space on either side; for a 2-lane creature, the spaces beyond each of its ends. (Approved by Elliott, 30 November 2026.) |
| **Cleave** | When it attacks a creature, it also deals 1 damage to each enemy creature beside that one (on the target's side, as for Inspire). (Approved by Elliott, 30 November 2026.) |
| **Overrun** | When its attack defeats a creature, the damage left over goes to the enemy Warlord, and earns Renown as Warlord damage does. (Approved by Elliott, 30 November 2026.) |
| **Shroud** | Enemy Actions, Events and Items can't target it. Effects that don't target (for example "each enemy creature in a Location") still reach it. (Approved by Elliott, 30 November 2026.) |
| **Siege X** | It deals +X damage when it attacks the enemy Warlord. Siege adds to an attack on the Warlord, not to Overrun's leftover damage. (Approved by Elliott, 30 November 2026.) |
| **Nimble** | After its attack resolves, if it's still on the battlefield, its player may move it to an empty space beside it. (Approved by Elliott, 6 December 2026, docs/77.) |

- **Undying from a Location:** "the first time" counts per creature. A creature that already used its Undying elsewhere doesn't get it again. *[docs/80 rule 11, awaiting approval]*




### 12.2 Triggers (approved by Elliott, 13 November 2026)

| Trigger | Rule |
|---|---|
| **On Summon** | resolves just after the creature is placed. If it needs a chosen target, the target is chosen as part of the Summon action. If there's no legal target, the creature still arrives and the effect does nothing. |
| **On Defeat** | resolves just after the creature goes to the Released Pile. "The enemy across from it" means the enemy in the lane it stood in. |
| **On Retain** | resolves when you Retain the card. (Approved by Elliott, 16 November 2026.) |
| **Rally (group)** | resolves when another creature of that group is summoned on your side. (Approved by Elliott, 23 November 2026.) |
| **On Attack** | resolves when the creature attacks, after the target is chosen and before damage. (Approved by Elliott, 23 November 2026.) |
| **On Dawn** | resolves at each Dawn while the creature is on the battlefield, at the Dawn healing step. (Approved by Elliott, 23 November 2026.) |
| **On Dusk** | resolves at each Dusk while the creature is on the battlefield, before dominance is scored. (Approved by Elliott, 23 November 2026.) |
| **Triumph** | resolves just after this creature's attack defeats a creature. (Approved by Elliott, 30 November 2026.) |
| **On Wounded** | resolves each time it takes damage and survives. (Approved by Elliott, 30 November 2026.) |
| **Conquest** | resolves at Dusk when its owner dominates its Location, after dominance is scored. (Approved by Elliott, 30 November 2026.) |

- **"Each time you play an Action"** (Torva): playing any mode of an Action counts, a React included. It triggers once per Action, after the Action resolves. A cancelled Action (Dispel) still counts as played. *[docs/90 rule 1, awaiting approval]*

**"Prime:"** before a trigger means it works only if the creature was summoned at its Prime Level (7.1). A "Prime:" keyword ("Prime: Ambush") is the same: the creature has it only if it was summoned at its Prime Level.

**"Exerted:"** (approved by Elliott, 30 November 2026) before a line means it works only if Exert was spent to play that card (section 6). On an Action it works for that play of the card (Blood Pact).

**Choose one** (approved by Elliott, 23 November 2026): an On Summon with modes. The player picks the mode as part of the Summon action. **"Prime: Choose both."** At Prime, a choose-one card does every mode.

### 12.3 When triggers happen at the same moment (stage N)

Where two triggers or passives happen at the same moment (for example Grusha's On Dusk and The Drowned Reach), they resolve in a fixed order: the player with initiative first, then the other player; each player's in lane order, left to right. A creature counts by the lane it stands in, a Location by its first lane, and a Location's passive is its owner's. Each resolves fully, with what it causes, before the next.

### 12.4 Effects (stage RC1: gathered from sections 12, 12.2 and 12.4–12.6)

**Return to hand:** the card goes back to its owner's hand at this Round's Level; damage and anything it gained are lost; its Held Item goes to the Market's pool. A Campaign Creature can't be returned (it isn't a deck card). A Legendary returned to hand leaves play, so its Location is removed.

**Effects added with Batch 2, sets 3 and 4** (approved by Elliott, 30 November 2026):
- **Foresee N:** look at the top N cards of your Draw Pile, then put any of them on the bottom in any order and the rest back on top in any order. If the Draw Pile has fewer than N cards, look at what's there.
- **Return from the Released Pile:** "return a creature card from your Released Pile to your hand" puts it in your hand at this Round's Level, like any card in hand. Its owner chooses which. With none there, nothing happens.
- **Loses Shield and Ward until Dusk:** the creature has no guard until Dusk.
- **Takes no damage from this attack** (Sanctuary's React): the attack happens, and the attacker still takes any damage it would (hitting back, Riposte), but your creature takes none.
- **Heal fully:** heal up to the creature's full Health.

**Levels, Might and Renown** (New Cards Batch 3, set 1, approved by Elliott, 6 December 2026; docs/77):
- **Hone N:** choose a card in your hand. This Round its Level is N higher or lower, your choice, within its series' Levels. Its form, cost and stage (Rising, Prime or Waning) follow the new Level. Hone can bring a card to its Prime early, or hold a Waning card back at its Prime.
- **"Counts as summoned at its Prime":** it gives the Prime summon's +1 Renown and turns on its "Prime:" lines. Its stats stay those of its Level.
- **"Its Might counts double at Dusk":** its Might is doubled for dominance only.
- **"Enemy creatures within N lanes of it can't attack your Warlord":** enemy creatures in its own lane and up to N lanes either side, while it's on the battlefield (Active or Spent).
- **"Gains N less Renown from dominance at the next Dusk":** that Dusk's dominance Renown is reduced, never below 0. The cut applies after the Last Battle's increase.

**From New Cards Batches 3 and 4** (awaiting approval):
- **"Loses its abilities":** it loses its keywords, triggers and passive text, but keeps its stats, Items and guard (Shield or Ward). Abilities it gains later still work. *[docs/80 rule 7, awaiting approval]*
- **Seeing the enemy's hand** (Intercepted Letter): it's shown to you until your next action. On screen, the cards turn face up for you briefly. *[docs/84 rule 8, awaiting approval]*
- **"Its attacks are Arcane"** (Runeburst) changes that creature's attack kind for good. An Item that sets the attack kind wins while it's held. *[docs/90 rule 5, awaiting approval]*

## Appendix A. Card rulings

Rules that apply to one card only, by card name (stage RC1: moved here from sections 12.1 and 12.4–12.6; the readings log keeps their history). The approved ones say so; the rest are awaiting approval.

- **The Bastion Golem:** its aura follows "beside" (3.1).
- **Close Ranks' React:** the attack goes to the chosen creature as if it had been attacked, and guards and Reacts apply as normal. With no creature of yours in the attacker's Location, it can't be played. *[docs/80 rule 8, awaiting approval]*
- **The Cursed Crown** is an Item you buy and give to an **enemy** creature that has no Shroud and holds no Item. It's lost when that creature is defeated, and you gain its Renown then. *[docs/84 rule 7, awaiting approval]*
- **The Grappling Hook's pull** works as a pull does (docs/77, rule 4): its target moves on its own side to the empty space across from the holder; with none, nothing happens. An attack on the Warlord pulls nothing. *[docs/84 rule 10, awaiting approval]*
- **Hester:** **Drain can heal your Warlord** (Hester's Prime, approved by Elliott, 30 November 2026): "heals your Warlord by the same amount" means it removes that much damage from your Warlord, never below 0 damage taken.
- **Hushwing:** **"Enemy Actions and Events can't target the creatures beside it"** (the Hushwing) works like Shroud for those creatures, against enemy Actions and Events only. Items still can. *[docs/80 rule 5, awaiting approval]*
- **Hushwing Elder:** **"An enemy Strat waiting to resolve does nothing"** (the Hushwing Elder's On Summon): its player chooses one of the enemy's sealed Strats. It's discarded unresolved, with no React window. *[docs/80 rule 6, awaiting approval]*
- **Landslide** damages both sides at once. Defeats resolve together. *[docs/90 rule 6, awaiting approval]*
- **Light Fingers:** the Item moves with its bonuses to one of your creatures. It can't take an Item whose holder has Shroud. If you have no creature on the battlefield, it can't be played. *[docs/84 rule 6, awaiting approval]*
- **Pip:** Pip's Dawn picks a creature of yours holding one; with none, only the Gold happens. *[docs/90 rule 3, awaiting approval]*
- **The Ravener:** **"Whenever another creature in its Location is defeated"** (the Ravener) counts creatures on both sides, tokens included, but not itself. It counts nothing while the Ravener is in the Wilds. *[docs/84 rule 3, awaiting approval]*
- **The Riven Spire** (rule 10 of docs/87, reading 186): every attack made from a lane of the Spire is Arcane, whatever the attacker's kind or Held Item says, against creatures and the Warlord alike; the target's guard is checked as for an Arcane attack (Wards guard, Shields don't). *[reading 186, awaiting approval]*
- **Shatter's React:** the attacker becomes Frozen once the attack has resolved, even if it survived. *[docs/84 rule 5, awaiting approval]*
- **The Tor Giant:** **Territorial** (the Tor Giant; rule 6 of docs/87, reading 182) is checked at Dusk, after dominance (after Conquest), for each Tor Giant on the battlefield. *[reading 182, awaiting approval]*
- **Vesna's Thralls** (rule 1 of docs/87, reading 176): the Thrall takes the space the defeated creature stood in; for a 2-lane Monster, the lane nearer Vesna (the left one if both are as near). *[reading 176, awaiting approval]*
- **The Watchtower:** "the player who dominated it" means at the last Dusk. If nobody dominated it, or it was placed this Round, nobody draws. *[docs/84 rule 9, awaiting approval]*

## Appendix B. The readings log and open questions

(Section 13 before stage RC1. The rules above are the rules in force; this log keeps every reading and approval, so nothing is lost.)

**Old section numbers** (before stage RC1, 10 December 2026) and where their rules are now:

| Old | New |
|---|---|
| 1–11, 7.1–7.3, 8.1–8.4 | unchanged, except: 8.2's "Until Dusk" line → 5.4; 12.4–12.6 lines added to 3.1, 5.4, 6, 7.4, 8.1, 8.3, 9, 10 and 11 as below |
| 12 (Return to hand) | 12.4 |
| 12.1 ("For good") | 5.4 |
| 12.1 (Drain heals your Warlord, Hester) | Appendix A |
| 12.2 (Batch 2 effects: Foresee and the rest) | 12.4 |
| 12.2 (Position and Levels: moving, push, pull, can't move) | 8.5 |
| 12.2 (Position and Levels: Hone, counts as Prime, Might double, Warlord protection, Renown cut) | 12.4 |
| 12.3 | 12.3 |
| 12.4 tokens | 7.4 |
| 12.4 Items cost less | 10 |
| 12.4 Exhausted points, recovering a point | 6 |
| 12.4 "In the Last Battle" | 11 |
| 12.4 Hushwing, Hushwing Elder, Close Ranks | Appendix A |
| 12.4 "Loses its abilities" | 12.4 |
| 12.4 Removing a Location | 9 |
| 12.4 Undying from a Location | 12.1 |
| 12.5 "Each time you Release a card" | 8.3 |
| 12.5 "The first time each Round" | 5.4 |
| 12.5 "Defeat" | 8.1 |
| 12.5 Ravener, Shatter, Light Fingers, Cursed Crown, Watchtower, Grappling Hook | Appendix A |
| 12.5 Seeing the enemy's hand | 12.4 |
| 12.6 "Each time you play an Action" | 12.2 |
| 12.6 Gold loss, "Holding an Item" | 10 (Pip's part: Appendix A) |
| 12.6 Auras "beside it" | 3.1 |
| 12.6 "Its attacks are Arcane" | 12.4 |
| 12.6 Landslide | Appendix A |
| 12.6 "Until the next Dusk" | 5.4 |
| 13 (readings and open questions) | Appendix B |


(S1's readings were approved by Elliott on 13 November 2026 and are now in the rules above.)

### Readings from S2: approved by Elliott, 14 November 2026

3. **"In its Location" / "in a Location" in the Wilds:** for an area effect, a creature in the Wilds is in a Location of its own lane only (as in the old game). So Deepforge Priest in the Wilds heals only itself (The Ashen Wyrm always stands in its own Location since stage R), and a Location target in the Wilds (Night Raid's Strat, Mending Prayer's Adapt) covers one lane. The Wilds still count as one Location for guards (8.1). During the Last Battle, "its Location" is the whole battlefield.
4. **A Location target** is offered once per Location that holds a matching creature (once per lane in the Wilds). A Strat with a Location target finds the creatures there when it resolves; it never fizzles. If the Location has expired by then, it covers that one lane.
5. **Riposte timing:** it happens after the attack's damage, any hit back and any defeats. It doesn't happen if the attack fizzled (the attack didn't resolve). It does happen if the attack dealt 0 damage. A creature that Riposte defeats pays the Riposting creature's player (2 Renown, 1 Gold).
6. **Parry's React ("the attack deals 2 less damage"):** it lowers only the attack's damage, not the hit back, before Armour, minimum 0. It works against an attack on the Warlord too.
7. **On Summon's chosen target:** the summoned creature isn't on the battlefield when its target is chosen, so it can't choose itself (Deepforge Acolyte can't heal itself).
8. **Tower Shield on a creature with a Ward:** it has both a Ward and a Shield.
9. **On Defeat damage** that defeats a creature pays the On Defeat creature's owner, like any effect of theirs.
10. **"Gain N Energy this Round"** adds Base Energy, which is lost at the end of the Round.
11. **A creature's Level and its trigger:** Deepforge Acolyte's "L4: heal 3 instead" is stored as that Level's own trigger. The wording shown is that Level's.

### Readings from stage P: approved by Elliott, 16 November 2026

12. **The Barrow Wisp is put on the curve** (approved: it stays at 1 / 2 and 2 / 2). docs/12 gives it 2 / 2 at Level 2 and 2 / 3 at Level 3, one point above the curve with its On Defeat (Level + 2 − 1 = 3 and 4). Every other Rising and Waning Level is exactly on the curve, as the approved rule says, so the build uses **1 / 2 and 2 / 2**. (The alternative is to keep docs/12's numbers and allow this one exception.)
13. **The stage is judged by the card's Level:** off the battlefield, this Round's Level; on the battlefield, the Level it was summoned at (the snapshot), so a creature summoned at its Prime stays "summoned at Prime".
14. **The Prime summon's Renown** comes just after the creature is placed, before its On Summon. If it wins the match, the On Summon doesn't resolve (the match is over).
15. **The Ashen Wyrm** (a Legendary card, always Prime) gives the +1 Renown when summoned. ~~Aldric arriving from a Quest isn't a summon~~ (stage U: a Campaign reward is summoned from the hand, so it gives the +1 Renown: reading a.)
16. **A "Prime:" On Summon away from the Prime** asks for no target (Cinderwick Prodigy in Round 2 is summoned without choosing an enemy).
17. **Patient is judged at Dusk,** when hands are discarded, by the card as it is that Round. A Mossback Sapling or Treant Retained in Rounds 1–4 isn't Patient (Patient comes with the Ancient, from Level 7).
18. **On Retain resolves at once,** as part of the Retain action and before the turn ends. The card stays in hand. It uses the card's trigger at this Round's Level (only Hollowfoot Guildmaster has one).
19. **Wording:** "Prime:" joins the trigger's bold name ("**Prime: On Summon:** Draw 2 cards."). An On Retain effect starts with a capital like every effect ("**On Retain:** Gain 1 Gold.", where docs/12 writes "gain").
20. **Counting abilities for the curve:** Armour X and Riposte X count 1 whatever X is, and a "Prime:" ability is free at every Level (as docs/12's numbers show: Cinderwick Prodigy is 2 / 2 at Level 2 with its "Prime:" line).
21. **The Legendaries are off the curve:** The Ashen Wyrm (6 / 6 with its On Summon) and Aldric (6 / 6 with Shield and Armour 1) take docs/12's numbers as given; the curve test covers the series only.

### Readings from stage R: approved by Elliott, 23 November 2026

*Readings 22–28 (stage R) approved by Elliott, 23 November 2026.*

22. ~~When a Campaign Creature's choice is offered~~ **Removed (stage U):** there's no arrival choice any more; the Campaign Creature joins its player's hand (8.4).
23. **A Legendary summoned during the Last Battle** takes 2 adjacent empty spaces in any lanes (3 before stage U), and no Location arrives with it, since no Location can be placed in the Last Battle.
24. **A Legendary's Location when removed** leaves the match (it's never in a deck), so it goes to no Discard Pile.
25. **"Attack can't go below 0"** with The Ashfall: a creature with 0 Attack loses nothing, and when it leaves the Location (or the Location goes) it gets back only what it lost.
26. **"The enemy across from it"** (On Defeat) includes a Legendary that covers that lane.
27. **Out of creatures:** a Legendary still counts as one creature left.
28. **The Ashen Wyrm's On Summon** now hits its Location (2 lanes since stage U). In the Last Battle (no Location) it hits the whole battlefield, as "its Location" there is the whole battlefield (reading 3).

### Readings from stage N: approved by Elliott, 23 November 2026 (except 49)

*Readings 29–50 (stage N) approved by Elliott, 23 November 2026, except 49, replaced by Knives in the Dark (docs/35). Open question 3 (Chill) is answered: Chill is revised (docs/35).*

29. **Venom and Chill: which damage counts.** A creature "deals damage" with its attack, its hit back, its Riposte and its own triggers (Tilda's On Summon, Grusha's On Dusk, Ysolde's On Attack). An Action, Event, Item or Location passive isn't a creature, so Venom and Chill don't act on its damage. Only damage that gets through counts (Armour may stop it all).
30. **Undying** works once per creature, whatever gives it (its own keyword, or Cinderfeather Amulet). Left at 1 Health, it isn't defeated: nobody gains Renown or Gold, no Quest moves, no On Defeat. A creature returned to hand comes back as a new card, so its Undying is unused again. The board shows UNDYING on it until it's used.
31. **On Attack** resolves when the attack resolves, after any React window, and only if the attack doesn't fizzle. Against the enemy Warlord there's no creature to name: Ysolde's "each other enemy creature in its target's Location" does nothing then.
32. **Rally** resolves after the summoned creature's own On Summon, each Rallying creature left to right. Two Hildes Rally for each other. (Stage U: a Campaign reward is summoned, so it Rallies too: reading a.)
33. **Choose one:** a mode with no legal target is still offered and does nothing, like an On Summon with no target. "Another creature of yours" is one of your creatures: the creature being summoned isn't on the battlefield yet (reading 7). With "Prime: Choose both", each mode resolves in the card's order, and you choose the one target.
34. **"Prime:" lines on the new cards** show only on the Prime Level's card, as docs/26–32 write them ("as above" at the next Level means without the Prime line, as Rime Colossus says). The three revised old cards keep their "Prime:" line on the whole form, as before.
35. **Tilda's Prime damage to the enemy Warlord** counts like an attack's: 1 Renown a point, and it counts for a Warlord-damage Quest (The Siege of Greywater). No guard stops it: it's an effect, not an attack.
36. **The Drowned Reach** is its owner's: an enemy it defeats pays its owner (2 Renown, 1 Gold); its owner's own creature it defeats pays nobody (8.1).
37. **Stormbreak Crags' −1 Health** never takes a creature below 1 Health (its full Health too), and leaving the Location gives the Health back.
38. **Frenzy:** "damaged" means its current Health is below its full Health. The +2 shows on its Attack and counts for Might. A hit back uses its Attack from before the hit (the two strike at once).
39. **Tinker** counts any Item its owner buys: from the Market or from their hand, used at once or stored.
40. **Second Wind's Strat** gives +1 Attack only to the creatures it made Active.
41. **Knives in the Dark's Favour** (the Event once called Night Raid): "its Location" is the chosen creature's, even if the 2 damage defeated it.
42. **Glass Veil's React on a Campaign Creature:** it can't be returned to hand (section 12, and reading f: once played it's unchanged), but the attack still does nothing.
43. **Chain Lightning's React** with no other enemy creature still deals 1 damage to the attacker.
44. **Hunter's Snare's −2 Attack** can't take Attack below 0; at Dusk the creature gets back only what it lost (as reading 25).
45. **Shield Wall's React** gives Armour 2 until Dusk, which adds to any other Armour.
46. **The Deepmaw's On Summon** in the Last Battle makes every enemy creature Spent (its Location is the whole battlefield then, as reading 28).
47. ~~Home groups~~ (stage U: replaced by Realms, section 7): the eight old Character series take the home groups their names already carry (Oathsworn, Hollowfoot, Ashen Spire, Deepforge, Thornwood, Ironhide, Cinderwick, Duskmere). Campaign Creatures and Monsters have none.
48. **Card wording:** the new cards' text follows the game's card templates, with the same meaning as docs/26–32 ("this gets +1 Health for good" reads "+1 Health to it"; "an enemy creature takes 2 damage and becomes Spent" reads "2 damage to an enemy creature. Make it Spent."). Every line is generated from the card data, as before.
49. ~~Night Raid is two cards~~ **Replaced (docs/35, stage N2):** the set 4 Event is **Knives in the Dark** (`knives-in-the-dark`), with its own name and new art; Night Raid is the Action alone. A saved deck or deck code holding the Event's old id (`night-raid-event`) imports it as Knives in the Dark.
50. **The pool** has 60 deck cards: the 29 before and 31 new ones. docs/32 counts 61 because it counts The Ashfall, which isn't new and never goes in a deck.

### Readings from stage N2: needing Elliott's approval

51. **Frozen and the Dawn order:** a creature Frozen during a Round stays Spent at that Round's next Dawn (step 4) and thaws there, so it's Spent all the next Round and Active again the Dawn after. A creature Frozen on its own side's turn and one Frozen at Dusk (Grusha's On Dusk hitting a Chill creature) both skip the next Dawn.
52. **Frozen isn't a keyword:** it lasts until it thaws and can't be removed except by being made Active (Second Wind, Draught of Vigour) or by leaving the battlefield (a creature returned to hand comes back unfrozen). Venom's plain Spent doesn't cancel it or add to it.
53. **Knives in the Dark's old id:** a saved deck or deck code naming `night-raid-event` reads it as Knives in the Dark; version 2 deck codes keep its place in the card list, so they import unchanged.

### Readings from stage U

*Readings 54–60 and rule 6's readings a–g (docs/41) approved by Elliott, 30 November 2026.*

*Rule 6's readings a–g (docs/41) are used as written:*

- **a. A Campaign reward is a summon,** with everything that comes with one: its On Summon resolves (its target chosen as part of the Summon action), it's always at its Prime so its "Prime:" lines work, it earns the Prime summon's Renown, and it triggers Rally. It arrives Spent, like any summon.
- **b. Its Level** stays at its Campaign's Level (4, 6 or 8), whatever the Round.
- **c. Playing it is a normal Battle Phase action:** it ends the turn and uses 1 of the Market's Stock. If the Quest completes during your own action, you play the card on a later turn, not at once. **Elliott (30 November 2026): it can be played for free on the same Round its Campaign is completed** (on your next turn that Round) **or in any later Round.**
- **d. It can't leave the hand any other way:** it can't be discarded, Retained by choice (so no On Retain) or affected by "from your hand" effects (today: an Event's Release).
- **e. Both players can see it:** face up in its owner's hand, marked as the Campaign reward.
- **f. Unchanged once played:** it can't be returned to hand, and when defeated it goes to the Released Pile.
- **g. Running out of creatures:** a Campaign Creature in hand counts as a creature left.

*Further readings from building stage U:*

54. ~~**The Monster bonus (+1 Attack, +2 Health)** applies to every Monster form at every Level, the Legendaries' too (The Ashen Wyrm, The Deepmaw), and to Monster Campaign Creatures (Oakheart). Characters, Ysolde and the other Character Campaign Creatures are unchanged.~~ **Superseded by Balance Patch 1 (stage BP1b):** there is no Monster stat bonus (7.3).
55. **"The enemy across from it"** for a 2-lane creature is the enemy in either of its lanes; a 2-lane enemy across counts once.
56. **A Location over a 2-lane Monster:** covering both its lanes is allowed (the Monster is then in that Location); covering one is refused, whoever owns the Monster (Elliott's answer). Where no position fits, the Location can't be placed this turn.
57. **A Legendary's own Location and a straddle:** a Legendary needs both its lanes in the Wilds, since its Location arrives there; in the Last Battle any 2 adjacent empty spaces will do (reading 23).
58. **A Market phase is judged by the Stock left when you buy:** the turn the Item arrives is Fresh Stock; when its Stock reaches the Clearance turns, the lower price applies at once.
59. **The Exert maximum** is set at Dawn step 3 by the new table (0 in Round 1, 1 in Rounds 2–4, 2 in Rounds 5–7, 3 from Round 8). Exert already stored above the new maximum isn't lost (it can't happen today: the maximum only rises).
60. **A Favour or condition naming a Realm** (none on today's cards) counts the creature's Realm, as Ancestry, Class and Kind are counted.

### Readings from stage U2

*Reading 61 and the note on reading c approved by Elliott, 30 November 2026.*

61. **"Every Item in the game"** is every Item card in `docs/cards.json` (8 today), one copy each, deck copies or not. An Item in a deck is still in that deck too, so a game can hold more than one copy of it (one in the Market's pool, the others in decks); used and lost Items go to the pool as before, so the pool can hold duplicates.

### Readings from stage B1: needing Elliott's approval

*Built as docs/52 section 3 sets them out (a–e), with the readings found while building (62–72).*

- **a. How Exert is spent for "Exerted:".** When you play a card with an "Exerted:" line you may choose to pay with Exert even if Base Energy would cover it; the Exert then goes to Exhaust as usual. The Summon or play action offers both choices ("Play" and "Play, Exerted"). Paying for a shortfall with Exert also counts as Exerted.
- **b. Veiled and guards.** A Veiled creature doesn't guard: its Shield or Ward starts working once it's no longer Veiled.
- **c. What ends Veiled:** only attacking. Creatures have no other actions, and On Attack is part of the attack. A creature made Veiled by an effect follows the same rule.
- **d. Cleave and On Attack together:** the On Attack resolves first, then the attack's damage and Cleave's damage at the same moment.
- **e. Trigger order** for new triggers that happen together (for example two On Wounded from one Cleave): the same fixed order as 12.3: the active player's first, then left to right.

62. **"Play, Exerted" pays exactly 1 Exert** (or the whole shortfall, if Base Energy is short). Paying more Exert than that is never offered: it would change nothing but the cost.
63. **Veiled ends the moment the attack is made,** even if the attack then fizzles or is stopped by a React. A Veiled creature can't be chosen as an attack's target; Actions, Events, Items and triggers can still target it.
64. **Drain heals at the same moment as the damage,** before defeats are checked, so a Drain creature can survive a trade it would otherwise lose. It heals the damage dealt after Armour, up to its Health. Every kind of damage the creature itself deals counts: its attack, hitting back, Cleave, Riposte and its own triggers (Hester's "Exerted: On Summon" heals her).
65. **Triumph resolves once for each creature its attack defeats,** Cleave's defeats included. It doesn't resolve if the attacker is defeated in the same trade.
66. **On Wounded** resolves once the damage of that moment has settled, only if the creature is still on the battlefield (Undying counts as surviving). Damage that Armour reduces to 0 isn't taken, so it doesn't trigger.
67. **Conquest and "its Location":** the placed Location the creature stands in, or the whole battlefield in the Last Battle. The Wilds are never dominated, so a creature in the Wilds never has Conquest resolve.
68. **Inspire and Cleave ignore Location borders:** "beside" is the next space, whatever Location or Wilds lane it's in. Inspire's bonus works like a Location's: it comes and goes as creatures move in and out beside it, and losing Brakka's +1 Health never defeats a creature.
69. **"An enemy creature across from it"** (the Gloamtide's On Summon) is an enemy creature in either of the lanes it arrives in, chosen as part of the Summon action (as reading 55); with none, it does nothing.
70. **"Another enemy creature in its target's Location"** (Cairnlight Shade's On Attack) is chosen as part of the Attack action, like an On Summon's target. With none there, or when it attacks the enemy Warlord, it does nothing; if the chosen creature has gone by then, it does nothing.
71. **The card wording** follows the game's templates, as Batch 1's did: "this gets +1 Attack for good" reads "+1 Attack to it"; "Prime: Triumph: also draw 1 card" reads "Prime: Triumph: Draw 1 card." (it resolves after the main Triumph); "Gain 2 Gold and heal 2 to…" reads "Gain 2 Gold. Heal 2 to…"; "gets Regrow 1 for good" reads "Regrow 1 for good to…"; The Rimefields' second sentence is Chill's own tip. Neris's elder form is "Neris, the Deepmother" (docs/45; the art notes call her "Saltwhisper Deepmother").
72. **The Long Winter's "in a Location"** works as every "in a Location" effect does (section 12): a placed Location, a single Wilds lane, or the whole battlefield in the Last Battle.

### Readings from stage B2: needing Elliott's approval

*Built from docs/55 and docs/47, with the readings found while building (73–88).*

73. **Grizzik in the Wilds.** docs/55 says that summoned in the Wilds his On Summon "hits the enemy creatures in the Wilds". Built as every "in its Location" effect works (reading 3): in the Wilds it hits the enemy creature in his own lane only, as Deepforge Priest's heal and The Ashen Wyrm's On Summon do. If Elliott meant every enemy creature in all the Wilds lanes, that's a change for this card alone.
74. **Overrun's leftover damage** is the damage its attack dealt (after Armour) beyond the Health the creature it attacked had left. Only the creature it attacked counts, not a Cleave defeat. An Undying creature left at 1 Health wasn't defeated, so nothing carries over. It goes to the Warlord whatever guards stand there, counts for "Deal N damage to the enemy Warlord" Quests, and applies even if the attacker falls in the same trade (the damage was already dealt).
75. **Shroud** stops a player's Actions (React, Adapt and Strat), Events and Items from choosing it; a React can't name a Shroud attacker. An Adapt or Strat whose target has gained Shroud since it was chosen fizzles. Creatures' own triggers (an On Summon's target) and Campaign Orders aren't Actions, Events or Items, so they can still target it; Location targets ("each enemy creature in a Location") still reach it.
76. **Siege** adds to the attack's damage on the Warlord before a React's "the attack deals N less damage" takes its share.
77. **"Can't be healed"** covers heals, full heals, Regrow, Drain and a Location's Dawn heal. Gaining Health (+Health for good or until Dusk, Tinker) isn't healing and still works. A Drain creature there still deals its damage, and Hester's Prime still heals her Warlord.
78. **Faelan's Prime** ("each of your creatures in its Location becomes Active") includes Faelan herself, so she arrives and is made Active; it thaws Frozen creatures (reading 52). In the Wilds it reaches only her own lane.
79. **The Mere-Queen's −1 Attack for good** never takes Attack below 0, and it's lasting like any "for good" change.
80. **Eruption** is offered on any Location with a creature of either side in it (once per Wilds lane). Without Favour it hits your own creatures there too; with Favour, only the enemy's. It doesn't target, so Shroud creatures there are hit.
81. **Smoke and Mirrors' "Veiled (until it next attacks or uses an ability)"** follows stage B1's reading c: only attacking ends Veiled. Making a creature Veiled again restores the veil it lost.
82. **Durgan's Rally (Dwarf)** counts every other Dwarf creature summoned on your side, Campaign Creatures (Halden) included, as docs/55 says; it doesn't count Durgan himself.
83. **Vix's "each enemy creature across from it"** is the enemy creature in the lane it stands in; a 2-lane enemy across from it counts once.
84. **Grizzik's "Prime: the On Summon deals 2 damage instead"** replaces the 1; the Mastermind's own On Summon deals 2 at any Level.
85. **Placing Locations** counts when the Location is placed, even if it later expires; a Legendary's own Location never counts.
86. **Overrun from The Glass Dunes** belongs to creatures standing there at the moment of the attack, like any Location passive.
87. **The card wording** follows the game's templates (as reading 71): "this gets +1 Attack for good" reads "+1 Attack to it"; "becomes Active" reads "Make … Active"; "gets −1 Attack for good" reads "−1 Attack to …"; Siege Ladders' Adapt and Smoke and Mirrors' React are two sentences each; "becomes Veiled" reads "Make … Veiled"; the Banner's "Its holder has Inspire 1" reads "Inspire 1." (as Wraithbone Charm's "Drain."). Grizzik's Prime reads "**Prime:** The On Summon deals 2 damage instead."
88. **Saelin's "Prime"** in docs/47 is the rule every Campaign Creature follows: always at its Prime (8.4).

### Readings from stage B3: needing Elliott's approval

*Built from docs/57, docs/49 and docs/51, with the readings found while building (89–106).*

89. **When Foresee is chosen** (Elliott, 1 December 2026; built in stage BP1b). The Foresee choice is made **as soon as Foresee resolves, before anything else happens**: its player chooses before anyone acts again, and before the rest of the effect ("then draw 1 card"), any other trigger waiting, or the attack a React answered goes on. The attack waits for the choice and then resolves. The other player sees only that a Foresee is being chosen, and how many cards.
90. **Foresee with no Draw Pile** looks at nothing: the Discard Pile isn't shuffled in to look at.
91. **Two Foresees waiting at once** are chosen in the order they arose.
92. **Returning from the Released Pile.**
    - The Released Pile is public, so the card is chosen as part of the Summon (or with the Scroll's purchase), like an On Summon's target.
    - Mott's Prime chooses two together, or the one there is.
    - A Campaign Creature can't be returned: it isn't a deck card, as for Return to hand.
    - The Scroll of Recall can't be bought with no creature card there, as no Item can be bought without a legal target (section 10).
93. **"Loses Shield and Ward until Dusk"** takes every guard it has until Dusk, a Held Item's included, and a guard it gains later that Round (Sanctuary's Ward) doesn't work either.
94. **Hoarfrost Wand:** its holder's attacks are Arcane for as long as it holds the Wand (so Wards guard against them, and Soaring no longer passes them over Shields).
95. **"The enemy across from it" for a 2-lane creature** (the Fathomless Dread's Prime) is the enemy across from its first lane, or, with none there, its second.
96. **Sanctuary's React** spares only the creature attacked: hitting back, Riposte and Cleave's splash on the creatures beside it still happen. With no damage dealt, nothing is defeated, so Overrun carries nothing over and Venom or Chill on the attacker don't act on it.
97. **The Realms Quest** counts the Realm of each creature its owner summons, Legendaries and Campaign Creatures included; a creature returned to hand and summoned again brings nothing new.
98. **Spring Tide's Favour** (Level 5 or less) is offered when the card Released for it meets the Favour, so the choice of what to Release and the target go together.
99. **Aveline's "the creatures beside it"** are her own side's, as Inspire's (stage B1); The Weeping Mere still stops the heal.
100. **Oriel's "that creature"** is the creature whose summoning set off the Rally; the Tidesinger's "your other Tideborn" doesn't include her.
101. **The "Prime:" extras** change the On Summon they belong to:
     - Kestra's "it also takes 2 damage" comes after it's Frozen.
     - Posy's "draw 2 cards instead" replaces the 1.
     - Quill's "it also hits each enemy creature beside that one" deals the same 2 damage to each.
102. **Vaelith's "Prime: Exerted: On Summon"** works only when both hold: summoned at her Prime, and played Exerted.
103. **Ruk's Triumph "this becomes Active"** thaws it, as any "becomes Active" does (reading 52). If it's then Ready it may attack again that Battle Phase.
104. **The Hollow Hills' draw** is its owner's (the defeated creature's), as soon as the creature is defeated there.
105. **The card wording** follows the game's templates (as readings 71 and 87):
     - "an enemy creature becomes Frozen" reads "Make an enemy creature Frozen.";
     - "this gets +X for good" reads "+X Attack to it.";
     - "heal 2 to the creatures beside it" reads "Heal 2 to each creature beside it.";
     - Favours repeat the whole effect ("Heal 3 to each of your creatures. Draw 1 card.");
     - Hoarfrost Wand reads "+1 Attack. Chill. Its holder's attacks are Arcane.";
     - Sanctuary's Adapt and Strat, and Aelinor's and Oriel's "+1 Attack and +1 Health", are two sentences each;
     - "heal … fully" reads "Fully heal …".
106. **Counts:** sets 3 and 4 bring the pool to 120 deck cards (docs/57 says 122: 29 + 31 + 60) and the Market to 14 Items (docs/57 says 15: the 8 before Batch 2 and its 6).

### Readings from stage BP1a (the balance audit): approved by Elliott, 1 December 2026

*How `tools/balance-audit.mjs` reads docs/58 where it is silent or its examples differ from its formulas. No card or rule changed.*

107. **The worked examples' budgets.**
    - **Snikkit, the Gutterknife Cutthroat (Level 3):** docs/58 gives a budget of 5 + 2 = 7 VP. Its own formula (2 + 2 × cost, +2 at Prime) at today's cost of 2 gives 8, so the audit says 7.88 VP against 8: about right, not over.
    - **Lady Corwen's Commission:** docs/58's example uses 6, without section 7's +1 for a long Campaign. The audit uses 2 × 2 + 2 + 1 = 7.
    - In both, the audit follows the formulas; the values match docs/58 exactly.
108. **Campaign Creatures** are rewards, summoned for free. The audit gives each a value but no budget, and lists them apart.
109. **Legendaries** (always Level 8, always at their Prime) take the Prime bonus of 2 VP. Their Round counts as a Heavy creature's: Level − 2 = 6.
110. **How many creatures an effect reaches:**
    - Damage to each enemy creature in a Location has its own rate (1 VP a point).
    - Any other effect on each creature in a Location is counted × 1.5, docs/58's "about 1.5 targets on average".
    - Effects on each creature on a side (Harvest Festival, Volley's Strat), or on the creatures beside one (Cleave-like effects), are unpriced. The design chat can give them a multiplier in `docs/balance/values.json` (`scopes`).
111. **Smaller valuations:**
    - A trigger written as a "Prime:" line counts only at the Prime Level, × 0.5.
    - A Prime extra counts as the difference it makes. Posy's "draws 2 instead" is one more card; Mott's "returns two instead" is one more return.
    - "Return a creature to its owner's hand" is valued at the highest Level it may take (Spring Tide: Level 3; its Favour: Level 5).
    - A Held Item's bonuses count "for good", × 0.8, as docs/58 says.
112. **Unpriced, counted as 0 and listed** (docs/58 gives them no value yet):
    - Spent, a keyword until Dusk, a Ward until Dusk, heal fully;
    - "+N damage when…" (attackBonus), damage reduction and cancelling (Parry), Sanctuary's "takes no damage", Veiled given by an effect, the Wand's attack kind;
    - the Location passives (Dawn heal, Dusk damage, "can't be healed", The Hollow Hills' draw);
    - Action modes with an Exerted alternative, and five Prime extras (Maren's "choose both", Hester's Drain to the Warlord, Brakka's Inspire Health, the Gloamtide's "for good", "the creature beside too");
    - a budget for Locations.
113. **Card statistics:**
    - "Survives on the field" is measured in Rounds, from its summon to its defeat; those still standing at the end are counted apart.
    - "Stuck in hand" counts each card held at a Dusk. It is *unplayable* if no legal action played it that Round (Retaining doesn't count), and *held* if it could have been played but the AI didn't.
    - A Campaign Creature's plays count for its Campaign.

### Readings from stage BP1b (Balance Patch 1): approved by Elliott, 6 December 2026 (120 settled by the stat fixes in stage BP1c, docs/72)

*Where docs/60–69 or docs/70 left a choice to the build.*

114. **Pell's Prime** ("Prime: Gain 2 Gold instead", docs/62) is built as Level 4's own On Summon, "Gain 2 Gold". Level 4 is always his Prime, so it plays the same, and the card reads "On Summon: Gain 2 Gold." The audit therefore counts it in full (9 VP against 8), where the review counted the extra Gold × 0.5 (8.25).
115. **Ruk's Prime** is a "Prime:" trigger on his Level 6, "Prime: Triumph: +1 Attack to it.", beside his Triumph "Make it Active."
116. **The Barrow Vigil's Order** ("Return a creature card from your Released Pile to your hand. Gain 1 Renown.") can be played only when your Released Pile holds a creature card, like the Scroll of Recall.
117. **Smoke and Mirrors' Strat** reads "Make each of your creatures Veiled. Shroud until Dusk to one of your creatures." (docs/66: "to one of them"): the same choice, in the generator's words.
118. **Removed Prime extras.** Where a form now keeps for good what its Prime used to add, the Prime extra is gone: Mirefang (L3), Cairn Revenant (L6), Skyreach (L4), the Rime Colossus (L7 Armour), the Frosthewn Giant (L6), the Cairnlight Shade (L4), the Gloamtide Maw (L5), the Rimebound Frost-King (L8), Pell (L4, see 114) and Vessa (L5, now "Prime: Ambush"). The other Prime extras stay.
119. **The audit's new pricing** (docs/70 section 3; the numbers are in `docs/balance/values.json`):
    - A minus on an enemy counts at its size, like a plus; a minus on your own creatures (Stormbreak Crags' −1 Health) counts against the card, as docs/69 counted it.
    - Prime extras are flat VP at the Prime Level: besideToo 1.25, forGood 1, drainWarlord 0; Brakka's Prime Health 1 for each point over the form's own; "choose both" the second option × the trigger × 0.5. **Hester's new Drain-to-Renown is priced 1.5 VP** (one Renown a Drain, at the Renown rate): a new number, for approval.
    - A standing "the creatures beside it also have +N Health" (Brakka's Warchief) counts N Health × 2 creatures.
    - A Location's Dawn heal counts like Regrow (1 a point), as docs/69 says. The three Legendaries' Locations (no Round count) have no budget: they come with their Legendary.
    - A Campaign Creature's Level is its Campaign's; its budget is 2 + 2 × Level + 2, +3 for Monsters (readings 108 and 112 are superseded).
120. **Lines outside ±0.5 VP after the patch** (listed for the design chat; no card was changed to fit):
    - Pell, Level 4 (Prime): 9 against 8 (+1). The review: 8.25 (see 114).
    - Brakka, the Rimeguard Warchief, Levels 7 and 8: 13 against 14 (−1). The review counted her Health beside by hand at a higher rate.
    - The Rime Colossus, Level 7 (Prime): 16.25 against 17 (−0.75). docs/64 gives no figure; the difference may be its old Prime Armour, removed under 118.
    - The Mere-Queen: 20.5 against 17 (+3.5). The review scored her "−1 Attack to each enemy creature in its Location" as a minus against her (17.5); at its size it's +1.5.

### Readings from stage BP1c (Balance Patch 1 follow-ups): need Elliott's approval

121. **Quests that can't reach their band** (docs/71 section 3: the nearer number is kept and flagged). In 300 AI matches with random decks:
    - **The Smuggler's Run** (Side-Quest, 60–70%): Buy 7 Items is 75%, Buy 8 is 57%. Kept at **8**.
    - **The Drowned Fleet** (Mid-length, 40–50%): Place 2 Locations is 63%, Place 3 was 14% (stage BP1b). Kept at **2**.
    - **The Realms United** (Long, 25–35%): 7 Realms is 51%, 8 Realms is 22%. Kept at **8**.
122. **Snikkit:** the AI already kept his Veil unless the blow paid (a defeat, a Triumph or the Warlord); no AI change was needed. His losses look like his 3/2 body being defeated once he has struck, a card question for the design chat, not the AI's.
123. **The AI holds no card that draws or Foresees on summon for its Prime** (Posy): its cards help more now than its Prime's +1 Renown a Round later. Other cards still wait for their Prime when it's next Round.
124. **The AI's Foresee keeps on top** what it could play next Round: a creature costing more than the next Round's Base Energy + 1 goes to the bottom (unless its Prime is next Round), and an Event counts like an Action.

### Readings from stage PT1: need Elliott's approval

125. **"Your first action of a Round"** is your first turn's action in that Round's Battle Phase. A React in the other player's turn, a Foresee or mulligan choice, or a Strat resolving isn't one. "Any other action" is anything else `legalActions` offers for that turn (an attack, a summon, a card played, an Item bought or used, a Location placed, a Campaign Order); if Retain is the only one, you may Pass. It applies to both players every Round, the Last Battle included.
126. **Pace (stage PT1, part 3):** Normal is back to its times before stage FX1 (the effects at full length, the AI's pause 0.9 s); slow is 1.5× and fast 0.6× of Normal. The Round's phase banners, each draw, each summon and each Location placed are never grouped and last at least 0.6 s at Normal; cards drawn together fly into the hand one after another, 0.16 s apart, so each is seen landing.
127. **The rarity of the cards outside decks** (stage PT1, part 5): docs/balance/rarity.json lists every deck card. A Legendary's own Location, never in a deck, is given its Legendary's rarity (Legendary), and a Campaign Creature shows its Campaign's gem. Neither changes a copy limit.
128. **The deck builder's words** for a card over its limit name its rarity: "Night Raid: 3 copies, the most is 2 (a Rare card)"; a Campaign card still says "(a Campaign card)", since its limit is 1 whatever its rarity.
129. **The gem's place:** on the frame's bottom edge, at the centre. A creature's speed chevrons and word moved up 8 px to make room; on a creature on the board the gem is a little larger, and on a wide Monster it sits on the bottom edge between the two kind icons.

### Readings from stage NC3-1 (New Cards Batch 3, set 1): need Elliott's approval

130. **The choice of space is made as the effect resolves,** by the player whose effect it is (for Nimble, the creature's player): which side a push goes, which space a pull or a move goes to, and, for a pull, which enemy creature. Where only one space is possible there's no choice. An On Summon that pulls or pushes doesn't ask for a target with the Summon action; with nothing it can move, it does nothing.
131. **"Beside it" for a move** (Nimble, Manoeuvre's React) is the space next to it on either side, as for Inspire. A Monster moves 1 lane over, so it needs the lane beyond its end to be empty; this is also how a Monster is pushed. A move to "any empty space" or a pull places a Monster on 2 adjacent empty spaces (spaces it already stands on count as empty).
132. **A move never splits a Monster across two Locations,** as a Location is never placed over one lane of a Monster (stage U). A space that would split it isn't offered.
133. **Moving keeps everything** (reading 1 of docs/77): the attack or effect that chose it still follows it. An attack whose attacker was pushed resolves from its new space; if its target is now guarded or protected from there, it fizzles like any attack whose target becomes guarded.
134. **Pull: "an enemy creature"** is any enemy creature that has an empty space across from this one to go to (a Monster pulled needs both its lanes empty, one of them across from this creature). "Up to 2" picks them one at a time, and you may stop after the first. A pulled creature that can't move ("can't move") can't be chosen.
135. **Hone N moves the Level exactly N** up or down; a direction that would leave the series' Levels isn't offered (a Level 6 Light card can only be Honed down). Only creature cards in your hand can be Honed (not Legendary cards, which have one Level, nor Campaign rewards). "Up to 2 cards" means 2 different cards, chosen one at a time; you may stop. "Hone 1" on one card must be used if a card can take it.
136. **A Honed card** shows its new Level, form, cost and stage in the hand until Dawn, when cards in hand take the new Round's Level again (so Retaining a Honed card doesn't keep the Hone).
137. **"The next creature you summon this Round counts as summoned at its Prime"** applies to your next creature summoned this Round, whatever its stage; if it's already at its Prime it gains nothing more, and the effect is used up. A Campaign Creature arriving from a Quest isn't summoned from the hand and doesn't use it.
138. **Might counted double** (the Champion's line, Raise the Banners) only changes which side dominates: Renown for dominating is the Location's usual amount. The Last Battle counts as one Location. Two doublings on one creature still double it once.
139. **"Ties there go to you"** (Raise the Banners' Favour): a tie in Might there makes you dominant, if you have a creature there. If both players have it, a tie stays a tie.
140. **Warlord protection counts the lanes between them:** an attacker is covered if any lane it stands in is within N lanes of a lane the protector stands in. It covers the Warlord only; the protector's own Shield works as usual. An attack refused this way shows "Protected by Ghazra" while targeting.
141. **The Renown cut** (Whispered Slander) applies to the next Dusk's dominance Renown, the Last Battle's included, taken from the first dominance Renown that player gains that Dusk and then the next, until used up; what isn't used is lost after that Dusk. Two cuts add up.
142. **Sarrow's "no creature beside it"** looks at the target's side as Inspire does; it never applies to an attack on the Warlord.
143. **Raise the Banners' "a Location"** is a Location where you have a creature (in the Last Battle, the whole battlefield). It lasts until the end of this Dusk.
144. **Shoulder Charge's Adapt** pushes the chosen enemy creature, then you choose one of your creatures for the +1 Attack as it resolves. Its Strat pushes each enemy creature in the Location left to right, then deals 1 damage to each creature it pushed or tried to push.
145. **Nimble needs an attack that resolves:** an attack that fizzles (its attacker or target gone, or its target now guarded) doesn't offer the move. The move is offered after everything the attack causes (defeats, On Defeat, After Attack), and the player may stay.
146. **The balance audit** (docs/balance) prices push, pull, move, Hone, "counts as Prime", the Renown cut, Might counted double and Warlord protection with new values in values.json. Every new line is within ±0.5 of its budget except Shoulder Charge's Strat (3.25 against 4, −0.75; docs/77 had 3.75); the card is left as written.

### Readings from stage NC3-2 (New Cards Batch 3, set 2): need Elliott's approval

147. **A token arrives Spent.** docs/80 says "It arrives Ready, like a summoned creature", but a summoned creature arrives Spent (section 7), so the engine follows "like a summoned creature": a token can't attack the turn it's made (Ambush would let it, as for any creature). If Elliott meant Ready (able to attack at once), it's a one-line change.
148. **The tokens' details** not given in docs/80: both are Martial; the Sapling is Slow and a Verdant, the Militia Steady and a Human Fighter. Neither has a guard or keywords.
149. **A token has no Level,** so it can be chosen by "a creature of Level N or less" and is never a Prime. It is never Honed or counted for "summoned at its Prime".
150. **Defeating a token** gives the usual Renown and Gold for a defeat, like any creature. A Held Item on a token that leaves the match goes back to the Market's pool, as when its bearer is defeated.
151. **"Removed at Dusk"** (Militia) happens at the end of Dusk, after dominance is scored, so they count for Might that Dusk. Close Ranks' Strat ends at the same step.
152. **"Each empty space beside it"** (Bryony's On Summon) and "in empty spaces on your side" (Call the Militia): the player picks each space; with fewer empty spaces than tokens, it makes as many as fit. A Monster creator's "beside" is the space at either end of its 2 lanes.
153. **Grimble's discount** also applies to Items bought by the AI the same way, and the Market's shown price includes it. It stacks with the Market phase: the phase sets the price, then the discount comes off, never below 1.
154. **Ketta's bonus and the Heirloom Blade's Last Battle bonus** are counted like any standing bonus: they show on the Attack tab and change as Exhaust recovers or the Last Battle begins.
155. **The Hushwing's protection** covers the creatures in the spaces next to it on its own side (for a 2-lane Monster, the space at either end). It isn't targeting itself. A spell already targeting a creature that becomes protected before it resolves (a Strat) fizzles.
156. **The Elder's cancel** is a choice of one of the enemy's sealed Strats (the player sees only their targets, never the hidden cards). With none sealed it does nothing.
157. **"Loses its abilities until the next Dusk"** comes back at that Dusk, after dominance. Lost "for good" never comes back, but keywords given by a Location (it standing in The Barrow Mounds) or by a Held Item still work, as they belong to the Location or the Item, not the creature.
158. **Close Ranks' redirect fizzles** if the chosen creature is guarded against the attack or Veiled, like any attack whose target becomes guarded. "In the attacker's Location" in the Wilds means the attacker's lane only.
159. **Close Ranks' Adapt** ("until Dusk") ends at this Round's Dusk (8.2); its Strat ("until the next Dusk") at the Dusk after it resolves.
160. **Dispel's React** can be played in the React window of an enemy Adapt or an enemy Strat resolving (8.2). A cancelled Action still goes to the Released Pile, with its cost paid. Dispel can't be Reacted to (a React).
161. **Raze and Stand Fast** target "a placed Location": either player's, never a Legendary's own Location. Stand Fast's extra Rounds add to the Rounds left.
162. **The balance audit** prices tokens, discounts, Exhaust-scaled Attack, Last Battle lines, the Hushwing's protection, the Strat cancel, abilities lost, the redirect, Warlord protection, Location removal and extension, and Exhaust recovery with docs/80's new values. Every new line is within ±0.5 of its budget except Ketta at Level 6 and Level 7 (the Ragelord form, +0.95 each) and Dispel's Adapt (−1); the cards are left as written.

### Readings from stage NC3-3 (New Cards Batch 3, set 3): need Elliott's approval

163. **There's no Release at Dusk.** docs/84 counts "Releasing from hand at Dusk" for Ysra, but at Dusk the hand is discarded to the Discard Pile (5.3, step 6), never Released, so the only Release from the hand today is an Event's Release. Ysra counts each card Released that way, once per card. The Event itself going to the Released Pile once it resolves isn't counted (you play it; you don't Release it). If Elliott wants a Dusk Release (for example, the cards discarded at Dusk counting), that is a new rule to add.
164. **Ysra's Release lines** act at once, as the cards are Released, before the Event resolves; they're lines on the board (her Seer and Oracle forms), not triggers. The Oracle's draw is once a Round for each Ysra, the first Release after Dawn. On Retain is the hand's (Augur, Seer and Oracle forms alike): Retaining her resolves Foresee 2.
165. **"For good" stat lines** (Tamber's Conquests, the Ravener) last as long as the creature stays on the battlefield, like every "+N Attack" that isn't "until Dusk". The Warden's Conquest gives each of your creatures in its Location the +1/+1, itself included.
166. **The Ravener feeds only while it stands:** a Ravener defeated at the same moment (at 0 Health in the same attack) doesn't grow, and a Ravener in the Wilds counts nothing. "In its Location" is the placed Location its lanes are in (the whole battlefield in the Last Battle). A creature saved by Undying wasn't defeated, and a token removed at Dusk isn't defeated either.
167. **The Deadeye's +3** checks whether its target is Frozen when the attack is made (On Attack, before damage); a creature that stayed Spent at Dawn has thawed and isn't Frozen any more.
168. **Shatter's Adapt and Strat** need a Frozen enemy creature to be played (the Strat: a Location with a Frozen enemy creature in it). The Strat checks again as it resolves: it defeats the enemy creatures Frozen there then, and deals 2 damage to each other enemy creature there (with none Frozen, all of them take the 2). Its React can be played on any attack on your creatures or Warlord; if the attacker has gone, nothing happens.
169. **Muster's React** needs an empty space beside your creature being attacked (the next space on either side; a Monster's, beyond either end); with two, you choose. It can't React to an attack on your Warlord. The Adapt and Strat make as many Militia as there are empty spaces, up to two or three.
170. **Light Fingers' new holder** is one of your creatures that holds no Item, chosen as the Event resolves; with none, it can't be played. The holder's attack kind follows the Item (a Hoarfrost Wand taken makes the enemy's creature Martial again and yours Arcane).
171. **The Cursed Crown's Renown** goes to the player who gave it, whoever defeats the creature (their own effect included), and wherever the Crown has moved since. A creature that leaves the battlefield another way (returned to hand) loses the Crown with no Renown. Like every Held Item it then goes back to the Market's pool.
172. **Intercepted Letter** shows the enemy's hand as it is when the Event resolves; that look lasts until your next turn action (the Favour's Foresee choice is part of this one) or this Round's Dusk. A React, or letting an attack happen, isn't a turn action, so it doesn't end the look. The interface shows the cards face up in the enemy's hand area while it lasts. The AI reads it only from what the state records for it, and only while the enemy's hand still has as many cards as it saw.
173. **The Watchtower:** "placed this Round" is read from the Dusk: a Watchtower dominated at the Dusk of the Round it was placed doesn't make anyone draw at the next Dawn, so its first draw can come at the second Dawn after it's placed. Ties are no dominance.
174. **The Grappling Hook** pulls before damage (On Attack). If its holder is a Monster and two spaces are across from it, the target goes to the nearer one (the left one if both are as near). If the pull leaves the target guarded or protected from the attacker, the attack fizzles (reading 133). A creature that can't move isn't pulled.
175. **The balance audit** prices docs/84's new lines with its new values (the Release trigger × 1.5, the Ravener's line × 0.75, defeating a Frozen creature 4, each Frozen creature in a Location 4, taking an Item 3, seeing the hand 1, the Crown's Renown at half, the Watchtower's draw 2 × 0.5 a Round). docs/84 doesn't price two lines, which the audit reads as existing ones: Shatter's React (the attacker becomes Frozen after the attack) as a freeze, 1.5; Tamber's "+1/+1 for good" as +1 Attack and +1 Health. The Crown's −2 Attack counts at its size, because it's on an enemy creature. Every new line is within ±0.5 VP, and each Action, Event, Item and Location matches docs/84's value and budget.

### Readings from stage NC3-4 (New Cards Batch 3, set 4): need Elliott's approval

176. **Vesna's Thralls** (rule 1 of docs/87): "another creature of yours" counts tokens, Thralls and Cinderwasps included, and Vesna herself never counts. The Thrall takes the space the defeated creature stood in; for a 2-lane Monster, the lane nearer Vesna (the left one if both are as near). It arrives Spent, like every token, after the defeated creature's own On Defeat and the Location's draws. Two Vesnas each make their own Thrall, the second one only if there's still room. Vesna must be on the battlefield when the creature is defeated (defeated in the same attack, she makes none) and still there when the Thrall arrives.
177. **"Once each Round"** (rule 2) counts a Thrall made: it resets at Dawn. With no room (another effect filled the space first), nothing is made and the Round's one is still there. A creature saved by Undying wasn't defeated, and a token removed at Dusk (a Militia) isn't defeated either, so neither makes a Thrall.
178. **The Thrall's stats** are its form's: 1/1 (the Acolyte), 2/1 (the Necromancer), 2/1 with Undying (the Deathcaller). The Deathcaller's Undying is the Thrall's own, used once like any Undying.
179. **Undying given by a card** (rule 3) is fresh: a creature that has used its Undying gets a new one, and having it twice at once still saves it only once. Grave Pact's React gives Undying until Dusk, so a creature that hasn't used it by Dusk loses it then.
180. **On Wounded, several hits** (rule 4): each damage instance that leaves it alive triggers it once (Cleave's 1 damage and the attack's are two). Skreel draws 1 card and gets +1 Attack for good for each; the Hexlord's Frenzy is on while it's damaged. The Cinderwasp makes one Cinderwasp for each (the Hive one in each empty space beside it, for each).
181. **A Cinderwasp "beside it"** (rule 5) follows Inspire: the spaces beyond each end of the 2-lane Monster, on its side. With both empty, the Brood's and the Swarm's player picks one (the AI too, through the same choice); with none, nothing is made. A Cinderwasp token is Swift and arrives Spent like every token; it stays until it's defeated.
182. **Territorial** (rule 6) is checked at Dusk, after dominance (after Conquest), for each Tor Giant on the battlefield. "Its Location" is the placed Location its lanes are in, the whole battlefield in the Last Battle; in the Wilds it has no Location, so it doesn't grow (as the Ravener counts nothing there, reading 166). Tokens count as another creature of yours, a Militia "removed at Dusk" included: Militia leave after dominance and Territorial (step 4 of Dusk, with the Location countdowns), so they're still there when Territorial is checked.
183. **Hex of Forgetting** (rule 7): the enemy chooses the card (the AI as well, through the same choice) and it goes to their Released Pile as a Release, so Ysra's Release lines count it for them. With an empty hand, nothing happens. *Favour:* the wording on the card is "The enemy Releases a card from their hand; you see their hand and choose it." You see their hand only while choosing; the chosen card is shown to both players as it's Released.
184. **Last Rites** (rule 8): the gained On Defeat is the creature's own ability, so "loses its abilities" removes it (for good, or until the next Dusk if that's how long it was lost). It can't target a token. A creature with its own On Defeat keeps both; the gained one resolves after the printed one. The Favour's +1 Health is for good.
185. **Victors' Feast** (rule 9): the draw happens at the next Dusk, after dominance and Conquest. **The cards it draws stay in hand through that Dusk's discard** (step 6): otherwise the hand is discarded straight after and the Event would do nothing. They aren't Retained, so they don't reduce the next Dawn's draw. (This is the one reading here that adds to docs/87; Elliott may prefer the draw to come at the next Dawn instead.) It counts the Locations you dominate at that Dusk, the Last Battle in the Last Round included; with none, you draw nothing. Two Feasts draw twice. The Favour's Foresee 2 happens at once, as the Event resolves.
186. **The Riven Spire** (rule 10): every attack made from a lane of the Spire is Arcane, whatever the attacker's kind or Held Item says, against creatures and the Warlord alike; the target's guard is checked as for an Arcane attack (Wards guard, Shields don't). Soaring changes nothing there (Shields don't guard anyway). It doesn't change Cleave's or Riposte's damage, which aren't attacks, nor anything outside the Spire.
187. **Grave Pact and Updraft:** "The creature being attacked" is your creature being attacked (a React to an attack on your Warlord can't be played). The Strat's "each creature of yours in a Location" is a Location you choose with a creature of yours in it, like other Strats; Updraft's Strat is every creature of yours on the battlefield.
188. **Heartwood Seed**'s "At Dawn" is the Dawn healing step: Regrow 1 heals first, then +1 Attack and +1 Health for good. A Seed bought this Round first grows at the next Dawn.
189. **Viper's Kiss**: Venom and +1 Attack until Dusk, gone at this Round's Dusk like any until-Dusk change.
190. **The balance audit** prices docs/87's new lines with its new values (rule list in docs/87 section 3). Where docs/87 doesn't price a line, the audit reads it as an existing one; the NC3-4 build log lists those.

### Readings from stage NC4 (New Cards Batch 4): need Elliott's approval

191. **Torva and a Strat** (rule 1 of docs/90): a Strat is "played" when it resolves, at its owner's next turn (or when it does nothing, Dispelled or cancelled by a Hushwing); Torva's trigger comes then, not when the Strat is sealed. An Adapt or a React counts as it resolves. Torva must be on the battlefield at that moment. Two Torvas each trigger.
192. **Gold loss** (rule 2): Rusk's loss happens as he attacks (On Attack), whatever the attack's outcome. The Shadow's "and you gain 1" is a gain, so it counts for anything that counts Gold gained.
193. **Pip's holder** (rule 3): the Merchant's Dawn picks the first creature of yours from the left holding an Item, without a choice (Dawn can't host one); Pip counts if Pip holds one. The Guildmaster's is each of them.
194. **Orra's Dusk** (rule 7): "another creature of yours in its Location" is picked without a choice: the first from the left without a Shield, else the first. In the Wilds Orra has no Location, so nothing happens. The Shaper gives it to each. The Druid's +1 Health is for good.
195. **The Bastion Golem's aura** (rule 4): a creature defeated by losing the aura is defeated by its own player's effect, so the enemy gains no Renown or Gold for it. "Beside it" is the space beyond each end of the 2-lane Golem. Its Shield is the creature's guard while it stays beside; a creature with its own guard keeps that one.
196. **Runeburst and Items** (rule 5): Arcane for good is the creature's own kind; a held Item that sets the kind (the Wand) wins while held, and the creature's attacks are Arcane again once the Item is gone.
197. **Landslide's target** (rule 6) is a placed Location with an enemy creature in it. It deals its damage to every creature there at once; defeats on both sides resolve together, and each pays as a defeat by Landslide's player (your own creatures defeated pay nothing to the enemy). The Favour spares yours.
198. **A Good Bargain's Favour:** the next Item you buy this Round costs 1 less (never below 1). Unused, it ends at Dusk.
199. **Forced March:** up to 2 Spent creatures of yours become Active (you choose, and may stop); a Frozen creature chosen thaws. The Favour's +1 Attack is until Dusk.
200. **Smoke Pellet:** Veiled until Dusk, then the creature moves to an empty space beside it (your choice; with none, it stays).
201. **The Thunderhead** strikes "across" as other Dawn effects do (reading 95): the enemy creature in the lanes across from it; with none, nothing happens.
202. **Wording:** the generated card text keeps the house style: "Make up to 2 of your Spent creatures Active" for "Ready", "Riposte 1" for "Riposte", the guard written as "has a Shield" on the Granite Charm, "On Dawn:" for a creature's Dawn trigger, and "Triumph:" for "When it defeats".
203. **The balance audit** prices docs/90's lines with its new values (section 4 of docs/90). Where docs/90 doesn't price a line, the audit reads it as an existing one; the NC4 build log lists those.

### Open questions

1. **Monsters:** how will they differ from Characters? Since stage U every Monster is 2 lanes wide (7.3), and since Balance Patch 1 their strength comes from a larger budget, not a stat bonus; otherwise they're identical. Monsters carry a **Kind** (Beast, Undead, Dragon and so on) in place of a Class and a Race.
2. **The starting values** (Renown amounts, Round 10 / 70 Renown for the Last Battle, the Stock table) are untuned.
3. ~~Chill, as written, rarely changes anything in combat.~~ **Answered (docs/35, stage N2):** Chill now makes the creature that damages it Frozen (section 7, 12.1).

**Pace with the new curve (stage P):** smaller stats mean less Warlord damage per hit. No Renown values changed; Elliott will monitor match length (stage P's measurements: `docs/balance/p-before.txt` and `p-after.txt`).
