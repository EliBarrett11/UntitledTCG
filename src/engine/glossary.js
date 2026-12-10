// The Codex's glossary (stage G). Every entry is made only of sentences quoted word for word from the
// rulebook's settled rules (docs/01-rulebook.md, with its bold and code marks taken off); nothing here is
// written fresh. tests/codex.test.js checks each quote against the rulebook. Pure: no DOM.
//
// An entry: { term, section, quotes: [sentences], see: [other entries' keys] }. `names` lists the words in
// card text and the Codex that link to it (the first is the term itself).

export const GLOSSARY = Object.freeze({
  renown: { term: 'Renown', section: '1, 2', names: ['Renown'], quotes: [
    'The first player to 100 Renown wins, at once, at any moment, even in the middle of an action.',
    'During the Last Battle, all Renown earned is increased by half, rounded up (1 → 2, 3 → 5, 5 → 8).'] },
  warlord: { term: 'Warlord', section: '3', names: ['Warlord'], quotes: [
    "Each player's Warlord sits off the battlefield. It has no Health and takes no space. It can be attacked, and each point of damage to it gives the attacker's player 1 Renown."] },
  lane: { term: 'Lanes', section: '3', names: ['lanes', 'lane'], quotes: ['8 lanes. Each lane has one space per player, facing each other.'] },
  wilds: { term: 'The Wilds', section: '3', names: ['the Wilds', 'Wilds'], quotes: [
    'The Wilds: lanes not covered by a placed Location.',
    'The Wilds are never scored.'], see: ['location'] },
  releasedPile: { term: 'The Released Pile', section: '3', names: ['Released Pile'], quotes: [
    "The Released Pile: where defeated Characters and Monsters go, and cards Released by Events. It's never reshuffled."] },
  drawPile: { term: 'The Draw Pile', section: '5.1', names: ['Draw Pile'], quotes: [
    'Each player draws 7 cards, less one per card they Retained (a Campaign reward in hand never counts: 8.4).',
    'When a player must draw from an empty Draw Pile, their Discard Pile is shuffled to make a new one; if both are empty, they draw nothing. (The Released Pile is never used.)'] },
  discardPile: { term: 'The Discard Pile', section: '5.3', names: ['Discard Pile'], quotes: [
    'Each player discards their hand, except Retained cards and Campaign rewards (8.4).',
    'When a player must draw from an empty Draw Pile, their Discard Pile is shuffled to make a new one; if both are empty, they draw nothing.'] },
  round: { term: 'Round', section: '5', names: ['Round'], quotes: ['Each Round has three phases: Dawn, the Battle Phase and Dusk.'] },
  dawn: { term: 'Dawn', section: '5.1', names: ['Dawn'], quotes: [
    'Spent Characters and Monsters become Active, except a Frozen one: it stays Spent this once, then thaws (Chill, 12.1).', 'Each player gains 1 Gold.', "Cards off the battlefield take this Round's Level (section 7)."] },
  battlePhase: { term: 'The Battle Phase', section: '5.2', names: ['Battle Phase'], quotes: [
    'Initiative alternates each Round.', 'Players alternate one action per turn (the actions are listed in section 8).', 'Two Passes in a row end the phase.'] },
  dusk: { term: 'Dusk', section: '5.3', names: ['Dusk'], quotes: [
    'Pending Strats resolve, in the order played.', 'Dominance: each placed Location, or the Last Battle, is scored (section 9).', '"Until Dusk" effects end.'] },
  pass: { term: 'Pass', section: '5.2', names: ['Pass'], quotes: [
    'Passing gives the passer +1 Base Energy for this Round, except the Pass that ends the phase.',
    'You can\'t Pass while you have a Ready Character or Monster with unmatched Speed (the opponent has no Active one of the same Speed) that has a legal target.'] },
  energy: { term: 'Energy', section: '6', names: ['Base Energy', 'Energy'], quotes: [
    'Base Energy is the Round number, up to 10. Passing adds 1 (section 5.2), which can go past 10. Unspent Base Energy is lost at the end of the Round.',
    "An action can't be taken if Base Energy plus available Exert is less than its cost."], see: ['exert'] },
  exert: { term: 'Exert', section: '6', names: ['Exert'], quotes: [
    'Exert: extra points beyond Base Energy.', 'The Exert maximum is 0 in Round 1, 1 in Rounds 2–4, 2 in Rounds 5–7 and 3 from Round 8.', 'Exert can only cover a shortfall: Base Energy is spent first.'], see: ['exhaust', 'exerted'] },
  exhaust: { term: 'Exhaust', section: '6', names: ['Exhausted', 'Exhaust'], quotes: [
    'each Exert point spent becomes Exhausted and recovers at a later Dawn, by the fastest free Recovery Position',
    'A position is free again once its point has recovered. Points never move up a position.'] },
  series: { term: 'Series', section: '7', names: ['series'], quotes: [
    'A series: each card is one Character who grows over the match, through up to 6 Levels.',
    'Light series: Levels 1–6. Mid: Levels 2–7. Heavy: Levels 3–8.'] },
  level: { term: 'Level', section: '7', names: ['Levels', 'Level'], quotes: [
    "Levels off the battlefield (hand, Draw Pile and Discard Pile): the series' first Level in Round 1, +1 each Round, up to its maximum.",
    "On the battlefield, a summoned card is a snapshot at the Level it was summoned and doesn't develop further."] },
  form: { term: 'Forms', section: '7.1', names: ['forms', 'form'], quotes: [
    "Three forms per series, two Levels each: young (the series' first two Levels), grown (the next two) and elder (the last two). The Prime can fall in any form."] },
  cost: { term: 'Cost', section: '7', names: ['cost'], quotes: [
    "Cost: set per Level on the card (Balance Patch 1, Elliott, 1 December 2026). Each Level of each form has its own cost, from 0 up to that Round's Base Energy + 1, and a card shows the cost of the Level it is at (in the hand and the deck builder, the Level it would arrive at this Round). Legendary cards cost 5 and are Level 8 from the start. Campaign Creatures are at their Campaign's Level (8.4) and cost 0."] },
  prime: { term: 'Prime', section: '7.1', names: ['Prime', 'Rising', 'Waning'], quotes: [
    'Prime: each Character and Monster series names one Prime Level. A card is Rising below it, Prime at it and Waning above it.',
    'At the Prime Level a card has +1 Attack and +1 Health on top of the curve.',
    'Summoning at Prime gives +1 Renown (section 2), increased by half in the Last Battle like all Renown.'], see: ['curve', 'primeAbility'] },
  curve: { term: 'The stat curve', section: '7.1', names: ['the curve', 'curve'], quotes: [
    "A Rising or Waning card's Attack plus Health is its Level + 2, less 1 per ability. An ability is a keyword or a trigger; Shield and Ward are free, and so is a \"Prime:\" ability.",
    'Swift series lean to Attack, Steady series are even, Slow series lean to Health.'] },
  primeAbility: { term: '"Prime:" abilities', section: '7.1, 12.2', names: ['Prime:'], quotes: [
    'work only if the creature was summoned at its Prime Level. At any other Level the line shows on the card but does nothing, and asks for no target.'] },
  traits: { term: 'Traits', section: '7', names: ['Traits', 'Class', 'Race'], quotes: [
    'Traits: every Character has a Class and a Race. Traits carry no rules of their own until a keyword, trigger or effect refers to them.'] },
  creature: { term: 'Creature', section: '12', names: ['creatures', 'creature', 'Characters', 'Character', 'Monsters', 'Monster'], quotes: [
    '"Creature" in card text means a Character or Monster.', 'Monsters follow every rule in this section exactly as Characters do, except that every Monster is 2 lanes wide (7.3).',
    'Every Monster takes 2 adjacent spaces on its owner\'s side, at every Level and in every form: Legendaries (7.2) and Monster Campaign Creatures (Oakheart) too. A Character takes one space.'] },
  attack: { term: 'Attack', section: '7, 8.1', names: ['Attack'], quotes: [
    'Attack: the damage it deals.',
    "Trades: the attacker deals its Attack to the target. If the target is Ready, it hits back with its Attack (whether it's Ready is checked when the attack resolves, after any React). Afterwards the attacker is Spent."] },
  health: { term: 'Health', section: '7, 8.1', names: ['Health'], quotes: [
    'Health: the damage it can take.', 'Defeat: a card at 0 Health is defeated and goes to the Released Pile.'] },
  speed: { term: 'Speed', section: '7', names: ['Speed', 'Slow', 'Steady', 'Swift'], quotes: [
    'Speed: Slow, Steady or Swift.', 'A Ready card is one of the fastest Active cards on both sides: the highest Speed among all Active cards. Only Ready cards can attack.'] },
  attackKind: { term: 'Attack kind', section: '7', names: ['Martial', 'Arcane'], quotes: ['Attack kind: Martial or Arcane.'], see: ['shield', 'ward'] },
  shield: { term: 'Shield', section: '8.1', names: ['Shield'], quotes: [
    "A Shield card protects its side's other cards in the same Location (the Wilds count as one Location) from Martial attacks: a Martial attack on a protected card must target the Shield instead.",
    "A guard also protects its Warlord, but only against attackers of the matching kind standing in the guard's own Location.", 'Action cards ignore guards.'] },
  ward: { term: 'Ward', section: '8.1', names: ['Ward'], quotes: [
    "A Shield card protects its side's other cards in the same Location (the Wilds count as one Location) from Martial attacks: a Martial attack on a protected card must target the Shield instead.",
    'A Ward does the same against Arcane attacks.',
    "A guard also protects its Warlord, but only against attackers of the matching kind standing in the guard's own Location.", 'Action cards ignore guards.'] },
  summon: { term: 'Summon', section: '7', names: ['Summoning', 'Summon', 'summoned'], quotes: [
    'Summoning (an action): pay the cost and place it in an empty space on your side (a Monster takes 2 side by side: sections 7.2 and 7.3). It arrives Spent. Summoned at its Prime Level, it gives its player +1 Renown (7.1).'] },
  active: { term: 'Active', section: '7', names: ['Active'], quotes: ['Active cards can act this Round.'] },
  ready: { term: 'Ready', section: '7', names: ['Ready'], quotes: ['A Ready card is one of the fastest Active cards on both sides: the highest Speed among all Active cards. Only Ready cards can attack.'] },
  spent: { term: 'Spent', section: '7', names: ['Spent'], quotes: ["A Spent card can't attack or hit back until the next Dawn."] },
  defeat: { term: 'Defeat', section: '8.1', names: ['defeated', 'Defeat'], quotes: [
    'Defeat: a card at 0 Health is defeated and goes to the Released Pile. Its opponent gains 2 Renown and 1 Gold, whatever caused the defeat. If your own effect defeats your own card, nobody is paid.'] },
  retain: { term: 'Retain', section: '8', names: ['Retained', 'Retain'], quotes: [
    "Retain: pay 1 Energy to keep one card in hand through Dusk. Each Retained card means one fewer card drawn at the next Dawn (never below 0), unless it's Patient (12.1).",
    'Any card type can be Retained.'] },
  modes: { term: 'Action modes', section: '8.2', names: ['modes', 'mode'], quotes: ['Each Action card has up to three modes, each with its own cost and effect.'], see: ['react', 'adapt', 'strat'] },
  adapt: { term: 'Adapt', section: '8.2', names: ['Adapt'], quotes: ['Adapt: played on your turn as your action. It resolves at once.'] },
  strat: { term: 'Strat', section: '8.2', names: ['Strat'], quotes: [
    'Strat: played face-down on your turn as your action, paid and targeted then.', 'The opponent sees only that a Strat is sealed, and its target.',
    'It resolves at the start of your next turn, or at Dusk (before dominance) if the Battle Phase ends first.',
    'It fizzles if its target is gone, even if another card now stands in that space. The cost stays paid.'] },
  react: { term: 'React', section: '8.2', names: ['React'], quotes: [
    'React: played outside your turn, in a React window.', 'You React with one card or let it happen.', 'At most one React per action.'] },
  untilDusk: { term: 'Until Dusk', section: '5.4, 8.2', names: ['until Dusk'], quotes: ['"Until Dusk" effects end at that Round\'s Dusk.'] },
  event: { term: 'Event', section: '8.3', names: ['Event'], quotes: ["Playing an Event costs no Energy. There's no limit per Round."], see: ['release', 'favour'] },
  release: { term: 'Release', section: '8.3', names: ['Release'], quotes: ['Release N: choose exactly N other cards from your hand and put them in the Released Pile. Then the Event resolves and is Released too.'] },
  favour: { term: 'Favour', section: '8.3', names: ['Favour'], quotes: ["Favour: if any Released card meets the Event's Favour condition, you get the stronger effect and +3 Renown."] },
  campaign: { term: 'Campaign', section: '8.4', names: ['Campaign'], quotes: [
    "Campaign cards are shuffled into the deck. Each one's Quest is tracked from the start of the match, whether the card has been drawn or not."], see: ['order', 'quest'] },
  order: { term: 'Campaign Order', section: '8.4', names: ['Campaign Order', 'Order'], quotes: [
    "A drawn Campaign card can only be played as its Campaign Order: an action with its own Energy cost. The Order resolves at once and can't be Reacted to. The card is then discarded and keeps cycling through the deck. Playing it doesn't affect the Quest."] },
  quest: { term: 'Quest', section: '8.4', names: ['Quest'], quotes: [
    "Each one's Quest is tracked from the start of the match, whether the card has been drawn or not.",
    'Quests the engine can count: defeats, Locations dominated (each Location at a Dusk is 1; the Last Battle is 1), damage to the enemy Warlord, and Items bought from the Market.',
    'The Quest stays ticked and makes no further progress.'] },
  campaignCreature: { term: 'Campaign Creature', section: '8.4', names: ['Campaign Creature'], quotes: [
    "Its Campaign Creature card is put straight into its player's hand, the Campaign reward.",
    'it costs nothing to play (0 Energy) and is played with the normal Summon action, whenever its player chooses, following the summoning rules (a Monster one takes 2 spaces: 7.3);',
    'it has permanent Retain: it stays in hand through every Dusk at no cost and doesn\'t take up a slot in the hand: it never reduces the Dawn draw and never counts against a hand size;',
    'both players see it: it\'s face up in its owner\'s hand, marked as the Campaign reward;',
    'A defeated Campaign Creature goes to the Released Pile.', 'Legendary cards and Campaign Creatures are always Prime.'] },
  legendary: { term: 'Legendary', section: '4, 7, 7.2', names: ['Legendary'], quotes: [
    'Legendary cards cost 5 and are Level 8 from the start.',
    'Summoning: a Legendary needs 2 adjacent empty spaces on its owner\'s side, in lanes with no Location (the Wilds). Its player chooses where (with the placement preview). It takes both spaces. If no such place exists, it can\'t be summoned.',
    'it has no countdown: it\'s removed as soon as its Legendary is defeated or leaves play, and those lanes become the Wilds again;',
    'its passive is always negative, and it applies to every creature there except the Legendary;'], see: ['location'] },
  location: { term: 'Location', section: '9', names: ['Locations', 'Location'], quotes: [
    'Placing one is an action that costs no Energy. It covers the lanes you choose (2, 3 or 4 side by side, set per card) on both sides: you choose where, with the placement preview (stage U).',
    'Duration: a Location stays for a set number of Rounds, counting down at Dusk after scoring.',
    'Passive: each Location has one rule that applies to both players\' cards in it, immediately and while they stay. Losing a Health bonus never defeats a card: at least 1 Health is left.'], see: ['dominance'] },
  dominance: { term: 'Dominance', section: '9', names: ['dominance', 'Dominate', 'dominated', 'dominates', 'DOMINATES', 'DOMINATE'], quotes: [
    'Dominance: at Dusk, for each Location, the player with more total Might there gains Renown by the Location\'s width. Ties and empty Locations give nothing. The Wilds are never scored.'], see: ['might'] },
  might: { term: 'Might', section: '9', names: ['Might'], quotes: [
    'Might: a creature\'s Might is its current Attack plus its current Health. Damage, buffs, Prime, Items and Location passives all count, because Might uses current stats.'], see: ['dominance'] },
  gold: { term: 'Gold', section: '10', names: ['Gold'], quotes: ['Gold: +1 at each Dawn, +1 for each enemy card defeated.'] },
  item: { term: 'Item', section: '10', names: ['Items', 'Item'], quotes: [
    'Buying an Item is an action. Buy one Item from your hand or the Market and use it at once, with its target.'], see: ['held', 'consumed'] },
  held: { term: 'Held Items', section: '10', names: ['Held'], quotes: ['Held Items: one per card. Lost when that card is defeated.'] },
  consumed: { term: 'Consumed Items', section: '10', names: ['Consumed'], quotes: ['Consumed Items: resolve, then leave play.'] },
  marketPhase: { term: 'The Market\'s phases', section: '10', names: ['Fresh Stock', 'Market Price', 'Clearance'], quotes: [
    'Fresh Stock (the first 2 turns): price +50%, rounded down.', 'Market Price (the middle turns): the standard price.', 'Clearance (the last 2 turns): price −50%, rounded down.',
    'Short Stock: with 3 or 4 turns, Fresh Stock and Clearance are 1 turn each, with Market Price between.', 'Minimum price 1: no Item is ever free.'], see: ['market', 'stock'] },
  market: { term: 'The Market', section: '10', names: ['Market'], quotes: [
    'The Market: one shared pool, starting with one copy of every Item in the game, whatever the decks hold (decided by Elliott, 30 November 2026; it was each Item in either deck), and one Item on sale, always shown with its Stock'], see: ['stock'] },
  stock: { term: 'Stock', section: '10', names: ['Stock'], quotes: [
    'Its Stock is the number of turns it stays on sale: Common 8, Rare 5, Epic 3.', 'Each turn taken by either player in the Battle Phase uses 1 Stock.'] },
  rarity: { term: 'Rarity', section: '4, 10', names: ['rarity', 'Rarity'], quotes: [
    'Rarity sets the copies: every card has a rarity, Common, Rare, Epic or Legendary, shown by a gem at the bottom of its frame. A deck may hold at most 3 copies of a Common card, 2 of a Rare, 1 of an Epic and 1 of a Legendary. Locations follow the same rule.',
    '0 to 3 Campaign cards, 1 copy each, whatever their rarity.'], see: ['stock'] },
  lastBattle: { term: 'The Last Battle', section: '11', names: ['Last Battle'], quotes: [
    'Trigger: at Dawn of Round 10, or at the first Dawn where either player has 70 or more Renown, whichever comes first.',
    'Passive: all Renown earned is increased by half, rounded up.'] },
  ambush: { term: 'Ambush', section: '12.1', names: ['Ambush'], quotes: ['It arrives Active rather than Spent.'] },
  armour: { term: 'Armour X', section: '12.1', names: ['Armour'], quotes: ['Each time it would take damage from any source, it takes X less (minimum 0). Armour from different sources adds up.'] },
  riposte: { term: 'Riposte X', section: '12.1', names: ['Riposte'], quotes: ["After an attack on it resolves, if it's still on the battlefield, it deals X damage to the attacker. This works even while it's Spent, and it's separate from hitting back."] },
  patient: { term: 'Patient', section: '12.1', names: ['Patient'], quotes: ["Retaining this card doesn't reduce your next draw."] },
  onSummon: { term: 'On Summon', section: '12.2', names: ['On Summon'], quotes: [
    "resolves just after the creature is placed. If it needs a chosen target, the target is chosen as part of the Summon action. If there's no legal target, the creature still arrives and the effect does nothing."] },
  onDefeat: { term: 'On Defeat', section: '12.2', names: ['On Defeat'], quotes: [
    'resolves just after the creature goes to the Released Pile. "The enemy across from it" means the enemy in the lane it stood in.'] },
  onRetain: { term: 'On Retain', section: '12.2', names: ['On Retain'], quotes: ['resolves when you Retain the card.'] },
  // Stage N (New Cards Batch 1).
  venom: { term: 'Venom', section: '12.1', names: ['Venom'], quotes: ['After this creature deals damage to a creature, that creature becomes Spent.'], see: ['spent'] },
  undying: { term: 'Undying', section: '12.1', names: ['Undying'], quotes: ["The first time it would be defeated, it's left at 1 Health instead. Once per creature."] },
  soaring: { term: 'Soaring', section: '12.1', names: ['Soaring'], quotes: ["Shields can't guard against its attacks. Wards still can, if it's Arcane."], see: ['shield', 'ward'] },
  tinker: { term: 'Tinker', section: '12.1', names: ['Tinker', 'Tinkers'], quotes: ['Whenever you buy an Item from the Market, this gets +1/+1 for good.'], see: ['item'] },
  chill: { term: 'Chill', section: '12.1', names: ['Chill'], quotes: ['A creature that damages this one becomes Frozen: Spent, and it stays Spent at the next Dawn, then thaws (section 7).'], see: ['frozen'] },
  frozen: { term: 'Frozen', section: '7', names: ['Frozen'], quotes: ["A Frozen card (from Chill, 12.1) is Spent and stays Spent at the next Dawn: it skips one Dawn's return to Active, then thaws. An effect that makes it Active thaws it."], see: ['chill', 'spent'] },
  frenzy: { term: 'Frenzy', section: '12.1', names: ['Frenzy'], quotes: ['While damaged, it has +2 Attack.'] },
  rally: { term: 'Rally (group)', section: '12.2', names: ['Rally'], quotes: ['resolves when another creature of that group is summoned on your side.'], see: ['affiliation'] },
  onAttack: { term: 'On Attack', section: '12.2', names: ['On Attack'], quotes: ['resolves when the creature attacks, after the target is chosen and before damage.'] },
  onDawn: { term: 'On Dawn', section: '12.2', names: ['On Dawn'], quotes: ['resolves at each Dawn while the creature is on the battlefield, at the Dawn healing step.'], see: ['dawn'] },
  onDusk: { term: 'On Dusk', section: '12.2', names: ['On Dusk'], quotes: ['resolves at each Dusk while the creature is on the battlefield, before dominance is scored.'], see: ['dusk'] },
  chooseOne: { term: 'Choose one', section: '12.2', names: ['choose one', 'Choose both'], quotes: [
    'Choose one (approved by Elliott, 23 November 2026): an On Summon with modes. The player picks the mode as part of the Summon action.',
    '"Prime: Choose both." At Prime, a choose-one card does every mode.'] },
  sameMoment: { term: 'Triggers at the same moment', section: '12.3', names: ['at the same moment'], quotes: [
    "they resolve in a fixed order: the player with initiative first, then the other player; each player's in lane order, left to right."] },
  affiliation: { term: 'Affiliations', section: '7', names: ['affiliations', 'affiliation'], quotes: [
    "Affiliations (New Cards Batch 1, approved by Elliott, 23 November 2026): a card's ancestry (its Race), class, Monster kind and Realm.",
    'A card that names a group ("Rally (Fighter)", "your other Orcs", a Favour) means a creature with that affiliation.'] },
  realm: { term: 'Realm', section: '7', names: ['Realm', 'Realms'], quotes: [
    'every Character and Monster belongs to one Realm, the region of the world it comes from. Characters have Ancestry, Class and Realm; Monsters have Kind and Realm.'], see: ['affiliation'] },
  campaignLength: { term: 'Campaign length', section: '8.4', names: ['Side-Quest', 'mid-length'], quotes: [
    "Its Campaign Creature's Level follows its length: Level 4 for a Side-Quest, Level 6 for a mid-length Campaign, Level 8 for a long one. Campaign Creatures always arrive at their Prime."], see: ['campaignCreature'] },
  returnToHand: { term: 'Return to hand', section: '12.4', names: ["owner's hand"], quotes: [
    "Return to hand: the card goes back to its owner's hand at this Round's Level; damage and anything it gained are lost; its Held Item goes to the Market's pool."] },
  // Stage B1 (New Cards Batch 2, set 1: the V1 keywords and triggers, approved by Elliott, 30 November 2026).
  veiled: { term: 'Veiled', section: '12.1', names: ['Veiled'], quotes: ["It can't be attacked until it has attacked or used an ability."], see: ['shield', 'ward'] },
  drain: { term: 'Drain', section: '12.1', names: ['Drain'], quotes: [
    'Damage it deals to a creature heals it by the same amount, including the damage it deals when it hits back.',
    '"heals your Warlord by the same amount" means it removes that much damage from your Warlord, never below 0 damage taken.'], see: ['warlord'] },
  regrow: { term: 'Regrow X', section: '12.1', names: ['Regrow', 'Regrows'], quotes: [
    'At each Dawn, it heals X (at the Dawn healing step).',
    'A lasting Regrow stacks with a printed one: Regrow 1 and Regrow 1 make Regrow 2.'], see: ['dawn', 'forGood'] },
  inspire: { term: 'Inspire X', section: '12.1', names: ['Inspire'], quotes: [
    'The creatures beside it on your side have +X Attack. "Beside" means the next space on either side; for a 2-lane creature, the spaces beyond each of its ends.'] },
  cleave: { term: 'Cleave', section: '12.1', names: ['Cleave'], quotes: [
    "When it attacks a creature, it also deals 1 damage to each enemy creature beside that one (on the target's side, as for Inspire)."], see: ['inspire'] },
  forGood: { term: 'For good', section: '5.4', names: ['for good'], quotes: [
    'a keyword given "for good" (Neris\'s Prime, Wild Growth, Tidebrew Tonic) is a lasting keyword. A lasting Regrow stacks with a printed one: Regrow 1 and Regrow 1 make Regrow 2.'] },
  triumph: { term: 'Triumph', section: '12.2', names: ['Triumph'], quotes: ["resolves just after this creature's attack defeats a creature."] },
  onWounded: { term: 'On Wounded', section: '12.2', names: ['On Wounded'], quotes: ['resolves each time it takes damage and survives.'] },
  conquest: { term: 'Conquest', section: '12.2', names: ['Conquest'], quotes: ['resolves at Dusk when its owner dominates its Location, after dominance is scored.'], see: ['dominance'] },
  // Stage NC3-4 (docs/87; readings 176 and 182, awaiting Elliott's approval).
  territorial: { term: 'Territorial', section: 'Appendix A', names: ['Territorial'], quotes: ['is checked at Dusk, after dominance (after Conquest), for each Tor Giant on the battlefield.'], see: ['dominance'] },
  exerted: { term: '"Exerted:" lines', section: '6, 12.2', names: ['Exerted:', 'Exerted'], quotes: [
    'before a line means it works only if Exert was spent to play that card (section 6). On an Action it works for that play of the card (Blood Pact).',
    'when you play a card with an "Exerted:" line, you may choose to pay 1 of its cost with Exert even if Base Energy would cover it. The Exert then goes to Exhaust as usual. Paying for a shortfall with Exert also counts as Exerted.'], see: ['exert'] },
  primeSummons: { term: 'Prime summons', section: '8.4', names: ['at their Prime'], quotes: [
    '"Summon N creatures at their Prime" counts each creature its owner summons at its Prime Level. Campaign Creatures count: they\'re always Prime.'], see: ['quest', 'prime'] },
  // Stage B2 (New Cards Batch 2, set 2: approved by Elliott, 30 November 2026).
  overrun: { term: 'Overrun', section: '12.1', names: ['Overrun'], quotes: ['When its attack defeats a creature, the damage left over goes to the enemy Warlord, and earns Renown as Warlord damage does.'], see: ['warlord', 'siege'] },
  shroud: { term: 'Shroud', section: '12.1', names: ['Shroud'], quotes: ["Enemy Actions, Events and Items can't target it. Effects that don't target (for example \"each enemy creature in a Location\") still reach it."], see: ['ward'] },
  siege: { term: 'Siege X', section: '12.1', names: ['Siege'], quotes: ["It deals +X damage when it attacks the enemy Warlord. Siege adds to an attack on the Warlord, not to Overrun's leftover damage."], see: ['warlord', 'overrun'] },
  placeLocations: { term: 'Place Locations', section: '8.4', names: ['Place 3 Locations', 'Place N Locations'], quotes: [
    '"Place N Locations" counts each Location its owner places. A Legendary\'s own Location doesn\'t count (it isn\'t placed).'], see: ['quest', 'location'] },
  cantBeHealed: { term: "Can't be healed", section: '7.2', names: ["can't be healed"], quotes: [
    '"Creatures here can\'t be healed": healing, Regrow and Drain do nothing to creatures there. The Mere-Queen herself isn\'t affected.'], see: ['legendary'] },
  construct: { term: 'Construct', section: '7', names: ['Construct', 'Constructs'], quotes: [
    'Construct (stage B2; the Cogforged, the first): built war engines rather than living things. Like every kind, it carries no rules of its own until a card names it.'], see: ['affiliation'] },
  // Stage B3 (New Cards Batch 2, sets 3 and 4: approved by Elliott, 30 November 2026).
  foresee: { term: 'Foresee N', section: '12.4', names: ['Foresee', 'Foresees'], quotes: [
    'Foresee N: look at the top N cards of your Draw Pile, then put any of them on the bottom in any order and the rest back on top in any order. If the Draw Pile has fewer than N cards, look at what\'s there.'] },
  returnReleased: { term: 'Return from the Released Pile', section: '12.4', names: ['from your Released Pile'], quotes: [
    '"return a creature card from your Released Pile to your hand" puts it in your hand at this Round\'s Level, like any card in hand. Its owner chooses which. With none there, nothing happens.'] },
  loseGuard: { term: 'Loses Shield and Ward', section: '12.4', names: ['loses Shield and Ward'], quotes: ['Loses Shield and Ward until Dusk: the creature has no guard until Dusk.'], see: ['shield', 'ward'] },
  noDamage: { term: 'Takes no damage from this attack', section: '12.4', names: ['takes no damage from this attack'], quotes: [
    "the attack happens, and the attacker still takes any damage it would (hitting back, Riposte), but your creature takes none."] },
  healFully: { term: 'Heal fully', section: '12.4', names: ['Fully heal', 'fully heal'], quotes: ["Heal fully: heal up to the creature's full Health."] },
  realmsQuest: { term: 'Realms (a Quest)', section: '8.4', names: ['different Realms'], quotes: [
    '"Summon creatures from N different Realms": each Realm counts once, whichever creature brought it. Campaign Creatures count.'], see: ['realm', 'quest'] },
  // Stage NC3-1 (docs/77, approved by Elliott, 6 December 2026): position and Levels.
  nimble: { term: 'Nimble', section: '12.1', names: ['Nimble'], quotes: ["After its attack resolves, if it's still on the battlefield, its player may move it to an empty space beside it."] },
  move: { term: 'Moving a creature', section: '8.5', names: ['Move', 'move'], quotes: [
    "it moves to an empty space on its own side. A Monster needs 2 adjacent empty spaces. It keeps its damage, its Active or Spent state, its Items and every effect on it; nothing triggers On Summon; it counts as being in whatever Location its new space is in."] },
  push: { term: 'Push 1 lane', section: '8.5', names: ['Push', 'push'], quotes: [
    "the creature moves 1 lane left or right on its own side, into an empty space; the pushing player chooses the side. If neither space is empty, it doesn't move. Pushing doesn't stop an attack already declared."], see: ['move'] },
  pull: { term: 'Pull', section: '8.5', names: ['Pull', 'pull'], quotes: [
    "the enemy creature moves, on its own side, to the empty space across from this creature (for a Monster, either of its 2 lanes). If there's none, nothing happens."], see: ['move'] },
  cantMove: { term: "Can't move", section: '12', names: ["can't move"], quotes: ['no effect can move these creatures, their own player\'s included ("Enemy creatures across from it can\'t move").'] },
  hone: { term: 'Hone N', section: '12.4', names: ['Hone'], quotes: [
    "choose a card in your hand. This Round its Level is N higher or lower, your choice, within its series' Levels. Its form, cost and stage (Rising, Prime or Waning) follow the new Level. Hone can bring a card to its Prime early, or hold a Waning card back at its Prime."], see: ['level', 'prime'] },
  // Stage NC3-2 (rulebook 7.4 and 12.4).
  token: { term: 'Token', section: '7.4', names: ['token', 'tokens'], quotes: [
    "It arrives like a summoned creature (see reading 147), but it isn't summoned: no On Summon, Rally, Prime Renown or Quest count.",
    "It has no Level, Realm, cost or rarity, and it's never in a deck or a hand.",
    "When it's defeated, or removed at Dusk, it leaves the match. It never goes to the Released Pile and can't be returned to hand: an effect that would do either removes it."], see: ['summon'] },
  losesAbilities: { term: 'Loses its abilities', section: '12.4', names: ['loses its abilities'], quotes: [
    "it loses its keywords, triggers and passive text, but keeps its stats, Items and guard (Shield or Ward). Abilities it gains later still work."] },
  countsAsPrime: { term: 'Counts as summoned at its Prime', section: '12.4', names: ['counts as summoned at its Prime'], quotes: [
    'it gives the Prime summon\'s +1 Renown and turns on its "Prime:" lines. Its stats stay those of its Level.'], see: ['prime'] },
  mightDouble: { term: 'Might counts double', section: '12.4', names: ['Might counts double'], quotes: ['its Might is doubled for dominance only.'], see: ['might', 'dominance'] },
  protectWarlord: { term: "Can't attack your Warlord", section: '12', names: ["can't attack your Warlord"], quotes: [
    "enemy creatures in its own lane and up to N lanes either side, while it's on the battlefield (Active or Spent)."], see: ['warlord'] },
  renownCut: { term: 'Less Renown from dominance', section: '12.4', names: ['less Renown from dominance'], quotes: [
    "that Dusk's dominance Renown is reduced, never below 0. The cut applies after the Last Battle's increase."], see: ['dominance'] },
  verdant: { term: 'Verdant', section: '7', names: ['Verdant'], quotes: ['living plants; it replaces Treant (the Mossback Ancient and Oakheart are Verdant).'], see: ['affiliation'] },
  // Stage NC4 (rulebook 10 and 12.2).
  onAction: { term: 'Each time you play an Action', section: '12.2', names: ['Each time you play an Action'], quotes: [
    'playing any mode of an Action counts, a React included. It triggers once per Action, after the Action resolves. A cancelled Action (Dispel) still counts as played.'] },
  holdingItem: { term: 'Holding an Item', section: '10', names: ['holding an Item'], quotes: ['means a creature with a Held Item.'] },
  loseGold: { term: 'The enemy loses Gold', section: '10', names: ['loses 1 Gold'], quotes: ['they lose up to that much; Gold never goes below 0.'] },
  gainEnergy: { term: 'Gain Energy this Round', section: 'Appendix B (reading 10)', names: ['Energy this Round'], quotes: ['"Gain N Energy this Round" adds Base Energy, which is lost at the end of the Round.'] },
  // Stage RC1 (docs/94 part 4): every token (with its stats and art, from docs/cards.json's tokens), every position
  // and timing word card text uses, and the trait groups, the six newest named on their own.
  sapling: { term: 'Sapling', section: '7.4', token: 'sapling', names: ['Sapling', 'Saplings'], quotes: [
    'the Sapling (1/1, Slow, Martial, Verdant) and the Militia (1/1, Steady, Martial, Human Fighter).'], see: ['token'] },
  militia: { term: 'Militia', section: '7.4', token: 'militia', names: ['Militia'], quotes: [
    'the Sapling (1/1, Slow, Martial, Verdant) and the Militia (1/1, Steady, Martial, Human Fighter).'], see: ['token'] },
  thrall: { term: 'Thrall', section: '7.4, Appendix A', token: 'thrall', names: ['Thrall', 'Thralls'], quotes: [
    'The Thrall (stage NC3-4, Vesna\'s) is a Slow, Martial Undead whose stats follow the form of the Vesna that made it (reading 178).',
    'The Thrall takes the space the defeated creature stood in; for a 2-lane Monster, the lane nearer Vesna (the left one if both are as near).'], see: ['token'] },
  cinderwasp: { term: 'Cinderwasp', section: '7.4', token: 'cinderwasp', names: ['Cinderwasp', 'Cinderwasps'], quotes: [
    'The Cinderwasp (stage NC3-4, the Cinderwasp Brood\'s) is a 1/1, Swift, Martial Swarm with Venom (reading 181).'], see: ['token', 'venom', 'swarm'] },
  beside: { term: 'Beside', section: '3.1', names: ['beside'], quotes: [
    '"Beside" means the next space on either side; for a 2-lane creature, the spaces beyond each of its ends (Inspire, 12.1). It looks only at the creature\'s own side unless a card says otherwise, and it ignores Location borders (reading 68).'] },
  across: { term: 'Across from it', section: '3.1', names: ['across from'], quotes: [
    '"Across from it" means the enemy space in the same lane. For a 2-lane creature, either of its lanes; a 2-lane enemy across counts once (reading 55).'] },
  inLocation: { term: 'In its Location', section: '3.1', names: ['in its Location', 'in a Location'], quotes: [
    '"In its Location": the placed Location the creature stands in. In the Wilds, a creature is in a Location of its own lane only; in the Last Battle, "its Location" is the whole battlefield (reading 3).'], see: ['location', 'wilds'] },
  untilNextDusk: { term: 'Until the next Dusk', section: '5.4', names: ['until the next Dusk'], quotes: [
    'Orra\'s Shield "until the next Dusk" stays through the coming Round and ends at the following Dusk, as Dispel\'s does.'], see: ['untilDusk', 'dusk'] },
  monsterKind: { term: 'Monster kinds', section: '7', names: ['Beast', 'Beasts', 'Dragon', 'Dragons', 'Elemental', 'Elementals', 'Giant', 'Giants', 'Horror', 'Horrors', 'Spirit', 'Spirits', 'Undead'], quotes: [
    'Monster kinds so far: Beast, Construct, Dragon, Elemental, Fey, Giant, Horror, Leviathan, Spirit, Swarm, Undead and Verdant.',
    'Traits carry no rules of their own until a keyword, trigger or effect refers to them.'], see: ['affiliation'] },
  characterClass: { term: 'Classes', section: '7', names: ['Artificer', 'Artificers', 'Bard', 'Bards', 'Cleric', 'Clerics', 'Druid', 'Druids', 'Fighter', 'Fighters', 'Ranger', 'Rangers', 'Rogue', 'Rogues', 'Seer', 'Seers', 'Warlock', 'Warlocks', 'Wizard', 'Wizards'], quotes: [
    'Classes so far: Artificer, Bard, Cleric, Druid, Fighter, Necromancer (stage NC3-4, approved by Elliott, 6 December 2026; docs/87: a spellcaster who raises the dead), Ranger, Rogue, Seer, Warlock and Wizard; and Merchant (stage NC4; docs/90: a trader whose Gold works for them, Pip the first).',
    'Traits carry no rules of their own until a keyword, trigger or effect refers to them.'], see: ['affiliation'] },
  ancestry: { term: 'Ancestries', section: '7', names: ['Dwarf', 'Dwarves', 'Elf', 'Elves', 'Gnome', 'Gnomes', 'Goblin', 'Goblins', 'Halfling', 'Halflings', 'Human', 'Humans', 'Orc', 'Orcs', 'Tideborn', 'Wildkin'], quotes: [
    'Ancestries (Races) so far: Dwarf, Elf, Gnome, Goblin, Halfling, Human, Orc, Tideborn and Wildkin (stage NC3-1, approved by Elliott, 6 December 2026: beast-folk); and Stoneborn (stage NC4; docs/90: people of living stone, Orra the first).',
    'Traits carry no rules of their own until a keyword, trigger or effect refers to them.'], see: ['affiliation'] },
  merchant: { term: 'Merchant', section: '7', names: ['Merchant', 'Merchants'], quotes: ['Merchant (stage NC4; docs/90: a trader whose Gold works for them, Pip the first).'], see: ['characterClass', 'gold'] },
  necromancer: { term: 'Necromancer', section: '7', names: ['Necromancer', 'Necromancers'], quotes: ['Necromancer (stage NC3-4, approved by Elliott, 6 December 2026; docs/87: a spellcaster who raises the dead)'], see: ['characterClass', 'thrall'] },
  stoneborn: { term: 'Stoneborn', section: '7', names: ['Stoneborn'], quotes: ['Stoneborn (stage NC4; docs/90: people of living stone, Orra the first).'], see: ['ancestry'] },
  fey: { term: 'Fey', section: '7', names: ['Fey'], quotes: ['Fey (stage NC4; docs/90): a trickster spirit of the wild places (the Gloamsprite).'], see: ['monsterKind'] },
  leviathan: { term: 'Leviathan', section: '7', names: ['Leviathan', 'Leviathans'], quotes: ['Leviathan (stage NC4; docs/90): a creature of vast size (the Vastwing, a sky leviathan of The Thornwood, not a sea-beast).'], see: ['monsterKind'] },
  swarm: { term: 'Swarm', section: '7', names: ['Swarm', 'Swarms'], quotes: ['Swarm (stage NC3-4, approved by Elliott, 6 December 2026; docs/87): a mass of small creatures (the Cinderwasp and its tokens).'], see: ['monsterKind', 'cinderwasp'] },
});

// Terms the Codex would link but the rulebook gives no settled rule to quote (listed in the stage G report).
export const UNWRITTEN = Object.freeze([
  'Damage (as a word on its own: the rulebook uses it but never defines it apart from Attack and Health)',
  'Heal (used on cards; the rulebook has no rule for it beyond the effects list)',
  'Kind (a Monster\'s Kind: only in the open questions, not a settled rule)',
]);

// Every name that links to an entry, longest first (so "Campaign Creature" wins over "Legendary").
export const TERM_NAMES = Object.freeze(Object.entries(GLOSSARY)
  .flatMap(([key, e]) => e.names.map((name) => ({ name, key })))
  .sort((a, b) => b.name.length - a.name.length));

// The rulebook text a glossary quote is checked against: bold, italics and code marks taken off, spaces made single.
export const plainRulebook = (md) => md.replace(/\*\*/g, '').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1$2').replace(/`/g, '').replace(/\s+/g, ' ');

// The search: glossary entries whose term or names match, then rulebook sections (split at their headings).
export function rulebookSections(md) {
  const out = [];
  let cur = null;
  for (const line of md.split('\n')) {
    const h = line.match(/^(#{2,3}) (.+)$/);
    if (h) { cur = { id: `sec-${out.length}`, title: h[2].trim(), depth: h[1].length, body: [] }; out.push(cur); continue; }
    if (cur) cur.body.push(line);
  }
  return out.map((x) => ({ ...x, body: x.body.join('\n').trim() }));
}
export function searchRules(query, sections = []) {
  const q = query.trim().toLowerCase();
  if (!q) return { terms: [], sections: [] };
  const terms = Object.entries(GLOSSARY)
    .filter(([, e]) => e.term.toLowerCase().includes(q) || e.names.some((n) => n.toLowerCase().includes(q)) || e.quotes.some((x) => x.toLowerCase().includes(q)))
    .map(([key, e]) => ({ key, term: e.term, exact: e.term.toLowerCase().startsWith(q) || e.names.some((n) => n.toLowerCase().startsWith(q)) }))
    .sort((a, b) => Number(b.exact) - Number(a.exact));
  const secs = sections.filter((x) => x.title.toLowerCase().includes(q) || plainRulebook(x.body).toLowerCase().includes(q))
    .map((x) => ({ id: x.id, title: x.title, inTitle: x.title.toLowerCase().includes(q) }))
    .sort((a, b) => Number(b.inTitle) - Number(a.inTitle));
  return { terms, sections: secs };
}
