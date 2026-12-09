// Rulebook section 12: keywords, triggers and effects.
//
// Each keyword and trigger is designed with Elliott, written into docs/01-rulebook.md section 12 with its
// exact rule, and only then added here. tools/buildcards.mjs refuses a card that uses anything else.

// Approved keywords (rulebook 12.1, Elliott, 13 November 2026).
export const KEYWORDS = Object.freeze({
  ambush: Object.freeze({ name: 'Ambush', hasAmount: false, rule: 'It arrives Active rather than Spent.' }),
  armour: Object.freeze({ name: 'Armour', hasAmount: true, rule: 'Each time it would take damage from any source, it takes X less (minimum 0). Armour from different sources adds up.' }),
  riposte: Object.freeze({ name: 'Riposte', hasAmount: true, rule: 'After an attack on it resolves, if it\'s still on the battlefield, it deals X damage to the attacker. This works even while it\'s Spent, and it\'s separate from hitting back.' }),
  // Stage P (Prime Summons, approved by Elliott, 16 November 2026).
  patient: Object.freeze({ name: 'Patient', hasAmount: false, rule: 'Retaining this card doesn\'t reduce your next draw.' }),
  // Stage N (New Cards Batch 1, approved by Elliott, 23 November 2026).
  venom: Object.freeze({ name: 'Venom', hasAmount: false, rule: 'After this creature deals damage to a creature, that creature becomes Spent.' }),
  undying: Object.freeze({ name: 'Undying', hasAmount: false, rule: 'The first time it would be defeated, it\'s left at 1 Health instead. Once per creature.' }),
  soaring: Object.freeze({ name: 'Soaring', hasAmount: false, rule: 'Shields can\'t guard against its attacks. Wards still can, if it\'s Arcane.' }),
  tinker: Object.freeze({ name: 'Tinker', hasAmount: false, rule: 'Whenever its owner buys an Item, this gets +1 Attack and +1 Health for good.' }),
  chill: Object.freeze({ name: 'Chill', hasAmount: false, rule: 'A creature that damages this one becomes Frozen: Spent, and it stays Spent at the next Dawn, then thaws.' }),
  frenzy: Object.freeze({ name: 'Frenzy', hasAmount: false, rule: 'While damaged, it has +2 Attack.' }),
  // Stage B1 (New Cards Batch 2, the V1 keywords approved by Elliott, 30 November 2026; docs/43, docs/52).
  veiled: Object.freeze({ name: 'Veiled', hasAmount: false, rule: 'It can\'t be attacked until it has attacked or used an ability.' }),
  drain: Object.freeze({ name: 'Drain', hasAmount: false, rule: 'Damage it deals to a creature heals it by the same amount, including the damage it deals when it hits back.' }),
  regrow: Object.freeze({ name: 'Regrow', hasAmount: true, rule: 'At each Dawn, it heals X (at the Dawn healing step).' }),
  inspire: Object.freeze({ name: 'Inspire', hasAmount: true, rule: 'The creatures beside it on your side have +X Attack. "Beside" means the next space on either side; for a 2-lane creature, the spaces beyond each of its ends.' }),
  cleave: Object.freeze({ name: 'Cleave', hasAmount: false, rule: 'When it attacks a creature, it also deals 1 damage to each enemy creature beside that one (on the target\'s side, as for Inspire).' }),
  // Stage B2 (New Cards Batch 2, set 2, approved by Elliott, 30 November 2026; docs/47, docs/55).
  overrun: Object.freeze({ name: 'Overrun', hasAmount: false, rule: 'When its attack defeats a creature, the damage left over goes to the enemy Warlord, and earns Renown as Warlord damage does.' }),
  shroud: Object.freeze({ name: 'Shroud', hasAmount: false, rule: 'Enemy Actions, Events and Items can\'t target it. Effects that don\'t target (for example "each enemy creature in a Location") still reach it.' }),
  siege: Object.freeze({ name: 'Siege', hasAmount: true, rule: 'It deals +X damage when it attacks the enemy Warlord. Siege adds to an attack on the Warlord, not to Overrun\'s leftover damage.' }),
  // Stage NC3-1 (New Cards Batch 3, set 1, approved by Elliott, 6 December 2026; docs/77).
  nimble: Object.freeze({ name: 'Nimble', hasAmount: false, rule: 'After its attack resolves, if it\'s still on the battlefield, its player may move it to an empty space beside it.' }),
});

// Approved trigger types (rulebook 12.2, Elliott, 13 November 2026). `on` is the engine's trigger point.
export const TRIGGERS = Object.freeze({
  summon: Object.freeze({ name: 'On Summon', rule: 'Resolves just after the creature is placed. If it needs a chosen target, the target is chosen as part of the Summon action. If there\'s no legal target, the creature still arrives and the effect does nothing.' }),
  defeat: Object.freeze({ name: 'On Defeat', rule: 'Resolves just after the creature goes to the Released Pile. "The enemy across from it" means the enemy in the lane it stood in.' }),
  // Stage P (Prime Summons, approved by Elliott, 16 November 2026).
  retain: Object.freeze({ name: 'On Retain', rule: 'Resolves when you Retain the card.' }),
  // Stage N (New Cards Batch 1, approved by Elliott, 23 November 2026).
  rally: Object.freeze({ name: 'Rally', rule: 'Resolves when another creature of the named group is summoned on your side.' }),
  attack: Object.freeze({ name: 'On Attack', rule: 'Resolves when the creature attacks, after the target is chosen and before damage.' }),
  dawn: Object.freeze({ name: 'On Dawn', rule: 'Resolves at each Dawn while the creature is on the battlefield, at the Dawn healing step.' }),
  dusk: Object.freeze({ name: 'On Dusk', rule: 'Resolves at each Dusk while the creature is on the battlefield, before dominance is scored.' }),
  // Stage B1 (the V1 triggers approved by Elliott, 30 November 2026).
  triumph: Object.freeze({ name: 'Triumph', rule: 'Resolves just after this creature\'s attack defeats a creature.' }),
  wounded: Object.freeze({ name: 'On Wounded', rule: 'Resolves each time it takes damage and survives.' }),
  conquest: Object.freeze({ name: 'Conquest', rule: 'Resolves at Dusk when its owner dominates its Location, after dominance is scored.' }),
  // Stage NC4 (docs/90, rule 1: Torva).
  action: Object.freeze({ name: 'Each time you play an Action', rule: 'Resolves after each Action its player plays (any mode, a React included) has resolved, once per Action. An Action that was cancelled (Dispel) still counts as played.' }),
});

// Stage B1: "Exerted:" (a prefix, like "Prime:"): the line works only if Exert was spent to play that card. When you
// play a card with an "Exerted:" line, you may choose to pay with Exert even if Base Energy would cover it (reading a).
export const EXERTED_PREFIX = 'Exerted';
export const EXERTED_RULE = 'The line works only if you spent Exert to play the card. When you play a card with an "Exerted:" line you may choose to pay 1 of its cost with Exert, even if Base Energy would cover it; paying a shortfall with Exert counts too.';

// Stage N: "Choose one" (an On Summon with modes, picked as part of the Summon action) and "Prime: Choose both" (at its
// Prime, it does every mode).
export const CHOOSE_RULE = 'An On Summon with modes: you pick one as part of the Summon action. "Prime: Choose both" does every mode, if it was summoned at its Prime.';

// A trigger marked prime ("Prime:" on the card) works only if the creature was summoned at its Prime Level.
export const PRIME_PREFIX = 'Prime';

// The moments the engine raises, where a trigger can be attached (only approved ones appear on cards).
export const TRIGGER_POINTS = Object.freeze(['summon', 'attack', 'defend', 'defeat', 'dawn', 'dusk', 'rally', 'retain', 'triumph', 'wounded', 'conquest', 'action']);

// Triggers resolve in a queue after the action that caused them; chains stop at this depth.
export const MAX_CHAIN = 4;

// The effect vocabulary: plain operations (section 12). Each op is { op, amount?, to? }.
export const EFFECT_OPS = Object.freeze({
  damage: 'Deal N damage',
  heal: 'Heal N',
  draw: 'Draw N cards',
  energy: 'Gain N Base Energy (this Round)',
  gold: 'Gain N Gold',
  renown: 'Gain N Renown (stage BP1b: Campaign Orders)',
  attack: '+N Attack for good',
  health: '+N Health for good',
  tempAttack: '+N Attack until Dusk',
  tempHealth: '+N Health until Dusk',
  activate: 'Make it Active',
  spend: 'Make it Spent',
  returnHand: 'Return it to its owner\'s hand',
  reduce: 'The attack being Reacted to deals N less damage',
  // Stage N.
  tempKeyword: 'It has a keyword until Dusk (Armour 2 until Dusk)',
  fullHeal: 'Heal it fully',
  cancel: 'The attack being Reacted to does nothing',
  attackBonus: 'On Attack: the attack deals +N damage, when its condition holds (when: targetSpent or targetWarlord)',
  // Stage B1.
  keyword: 'It has a keyword for good (Regrow 1 for good); a lasting amount adds to a printed one',
  freeze: 'Make it Frozen: Spent, and it stays Spent at the next Dawn, then thaws',
  // Stage B2 (Smoke and Mirrors): Veiled, by stage B1's rules: until it next attacks (reading c).
  veil: 'Make it Veiled (until it next attacks)',
  // Stage B3 (Batch 2, sets 3 and 4; docs/49, docs/51, docs/57).
  foresee: 'Foresee N: look at the top N cards of your Draw Pile; put any on the bottom and the rest back on top, in any order',
  recall: 'Return the chosen creature card(s) from your Released Pile to your hand, at this Round\'s Level',
  stripGuard: 'It loses Shield and Ward until Dusk',
  noDamage: 'Your creature being attacked takes no damage from this attack',
  tempGuard: 'It has a guard (Shield or Ward) until Dusk',
  // Stage NC3-1 (docs/77). Moving, pushing and pulling ask the player for a space as the effect resolves, where there's a
  // choice (reading 130); so do Hone and "one of your creatures" (to: 'pickOwn').
  move: 'Move it to an empty space on its side: where "beside" (beside it) or "any" (any empty space)',
  moveOwn: 'Move up to N of your creatures to empty spaces on your side (count: N)',
  push: 'Push it 1 lane, left or right on its side into an empty space (the pusher chooses)',
  pull: 'Pull an enemy creature (up to N: count) to an empty space across from this creature',
  hone: 'Hone N: a card in your hand is N Levels higher or lower this Round (count: up to that many cards; hand: "in your hand")',
  nextPrime: 'The next creature you summon this Round counts as summoned at its Prime',
  renownCut: 'At the next Dusk, the enemy gains N less Renown from dominance',
  mightDouble: 'This Dusk, your creatures\' Might counts double in the chosen Location (ties: and ties there go to you)',
  tempStats: '+A Attack and +H Health until Dusk (attack, health)',
  // Stage NC3-2 (docs/80).
  createToken: 'Create a token (token: its id) in an empty space: where "beside" (beside it; each: in each such space) or "own" (on your side); count: how many; dusk: removed at Dusk',
  cancelStrat: 'An enemy Strat waiting to resolve does nothing (its player chooses one; it\'s discarded with no React window)',
  cancelSpell: 'The Adapt or Strat being Reacted to does nothing',
  silence: 'It loses its abilities (keywords, triggers, passive text): until: "dusk" (until the next Dusk) or "ever" (for good)',
  redirect: 'The attack on your Warlord hits the chosen creature instead (Close Ranks\' React)',
  shutWarlord: 'Enemy creatures can\'t attack your Warlord: in the chosen Location until Dusk (area), or anywhere until the next Dusk',
  removeLocation: 'Remove the chosen placed Location: its lanes are the Wilds at once',
  extendLocation: 'The chosen placed Location lasts N more Rounds',
  recoverExhaust: 'Recover N Exhausted points (each the one at the latest Recovery Position)',
  // Stage NC3-3 (docs/84).
  stats: '+A Attack and +H Health for good (attack, health)',
  freezeAfter: 'The attacker becomes Frozen once this attack has resolved (Shatter\'s React)',
  destroy: 'Defeat it (On Defeat and Undying apply; the defeat pays as any does)',
  takeItem: 'Take the Item the chosen enemy creature holds; one of your creatures with no Item, chosen as it resolves, now holds it',
  seeHand: 'Look at the enemy\'s hand (shown until your next action)',
  // Stage NC3-4 (docs/87).
  grant: 'It gets keywords and +A Attack, +H Health together (keywords, attack, health), until: "dusk" or "good"; a granted Undying is fresh',
  enemyRelease: 'The enemy Releases a card from their hand, of their choice (youChoose: you see their hand and choose it)',
  gainTrigger: 'It gains a trigger (trigger) for good, as its own ability',
  feastDraw: 'At the next Dusk, after dominance, draw N cards for each Location you dominate',
  // Stage NC4 (docs/90). (grant also takes guard: "Shield", until: "nextDusk" (Orra's), and healthGood: Health for good.)
  goldLoss: 'The enemy loses N Gold (never below 0)',
  arcaneKind: 'Its attacks are Arcane, for good (a Held Item that sets the attack kind wins while held)',
  nextItemDiscount: 'The next Item you buy this Round costs N less Gold',
  readySpent: 'Make up to N (count) of your Spent creatures Active, chosen as it resolves (attack: each also gets +A Attack until Dusk)',
  landslide: 'Damage to each enemy creature in the chosen Location (enemy) and to each of yours there (own), at once',
});

// Who an op acts on. 'chosen' is the target picked when the card was played (or, for an On Summon, as part
// of the Summon action); for a Location target, every matching creature in that Location.
export const EFFECT_TARGETS = Object.freeze({
  chosen: 'the chosen card (or each matching creature in the chosen Location)',
  self: 'this creature',
  eachEnemy: 'each enemy creature',
  eachOwn: 'each of your creatures',
  eachEnemyHere: 'each enemy creature in its Location',
  eachOwnHere: 'each of your creatures in its Location',
  acrossEnemy: 'the enemy across from it (in the lane it stood in)',
  attacker: 'the attacker (a React to an attack)',
  attacked: 'your creature being attacked (a React to an attack)',
  // Stage N. (An op may also name a group, filter: { class | race | kind }: "each of your other Fighters".)
  eachOwnOther: 'each of your other creatures',
  eachOtherEnemyThere: 'each other enemy creature in the chosen creature\'s (or attack target\'s) Location',
  // Stage B1.
  eachOwnThere: 'each of your creatures in the chosen creature\'s Location',
  // Stage B2.
  eachEnemyAcross: 'each enemy creature across from it (in any lane it stands in)',
  eachEnemyThere: 'each enemy creature in the chosen Location (Eruption\'s Favour)',
  // Stage B3.
  rallied: 'the creature whose summoning set off this Rally',
  eachBeside: 'each of its owner\'s creatures beside it (as Inspire defines "beside")',
  besideChosen: 'each enemy creature beside the chosen creature',
  // Stage NC3-1: one of your creatures, chosen as the effect resolves (Shoulder Charge's Adapt).
  pickOwn: 'one of your creatures, chosen as the effect resolves',
  // Stage NC3-3 (Shatter's Strat).
  otherEnemyInArea: 'each enemy creature in the chosen Location that this effect didn\'t defeat',
  // Stage NC4 (docs/90). Pip's and Orra's single creature is picked without a choice (readings 193, 194).
  ownHolding: 'a creature of yours holding an Item (the first from the left)',
  eachOwnHolding: 'each creature of yours holding an Item',
  otherOwnHere: 'another creature of yours in its Location (the first from the left with no Shield, else the first)',
  eachOwnOtherHere: 'each other creature of yours in its Location',
  attackTarget: 'the creature it attacks (an On Attack)',
});

// What a card asks you to choose when you play it.
export const TARGET_SPECS = Object.freeze({
  enemy: 'an enemy creature',
  own: 'one of your creatures',
  enemyLocation: 'a Location with an enemy creature in it',
  ownLocation: 'a Location with one of your creatures in it',
  attacker: 'the attacker',
  attacked: 'your creature being attacked',
  attack: 'the attack being Reacted to',
  none: 'no target',
  // Stage N.
  ownSpent: 'one of your Spent creatures',
  ownSpentLocation: 'a Location with one of your Spent creatures in it',
  enemyUpTo4: 'an enemy creature of Level 4 or less',
  otherEnemy: 'another enemy creature (a React to an attack: not the attacker)',
  enemyOrWarlord: 'an enemy creature or the enemy Warlord',
  // Stage B1.
  acrossEnemy: 'an enemy creature across from it (an On Summon: in any of the lanes it arrives in)',
  otherEnemyThere: 'another enemy creature in its target\'s Location (an On Attack: chosen as part of the Attack action)',
  // Stage B2 (Eruption): a Location with a creature of either side in it; it acts on the creatures of both sides there.
  anyLocation: 'a Location with a creature in it (either side)',
  // Stage B3.
  ownReleasedCreature: 'a creature card in your Released Pile',
  ownReleasedCharacter: 'a Character card in your Released Pile',
  enemyUpTo3: 'an enemy creature of Level 3 or less',
  enemyUpTo5: 'an enemy creature of Level 5 or less',
  // Stage BP1b (Glass Veil's Strat).
  enemyUpTo6: 'an enemy creature of Level 6 or less',
  // Stage NC3-1 (Drillmaster's Whistle): it needs a card in your hand that can be Honed; nothing is chosen with the play.
  honeable: 'no target, but a card in your hand that can be Honed',
  // Stage NC3-2 (docs/80).
  pendingSpell: 'the Adapt or Strat being Reacted to',
  ownInAttackerLocation: 'one of your creatures in the attacker\'s Location (a React to an attack on your Warlord)',
  placedLocation: 'a placed Location (not a Legendary\'s)',
  countdownLocation: 'a placed Location with a countdown',
  // Stage NC3-3 (docs/84).
  enemyFrozen: 'an enemy creature that is Frozen',
  enemyFrozenLocation: 'a Location with a Frozen enemy creature in it',
  attackedWithRoom: 'your creature being attacked, with an empty space beside it (a React to an attack)',
  enemyHolding: 'an enemy creature holding an Item (and you have a creature with no Item)',
  // Stage NC3-4 (Last Rites).
  ownNoToken: 'one of your creatures that isn\'t a token',
});

// Ops that act on the player, or on the action being Reacted to, rather than a card.
export const PLAYER_OPS = Object.freeze(['goldLoss', 'nextItemDiscount', 'readySpent', 'landslide', 'draw', 'energy', 'gold', 'reduce', 'cancel', 'attackBonus', 'foresee', 'noDamage', 'renown', 'hone', 'nextPrime', 'renownCut', 'moveOwn', 'pull', 'createToken', 'cancelStrat', 'cancelSpell', 'recoverExhaust', 'freezeAfter', 'takeItem', 'seeHand', 'enemyRelease', 'feastDraw']);
