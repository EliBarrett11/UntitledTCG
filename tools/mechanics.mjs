// The mechanics register (stage RC1, docs/94 part 3). It reads docs/cards.json and writes docs/mechanics.md: every
// mechanic the cards use, by kind (keywords, triggers, effect ops, tokens, targets and positions, card behaviours),
// with the rulebook section it lives in, the first card that used it (the first in docs/cards.json, which lists cards
// in the order they were added), how many cards use it and, for 5 or fewer, which. Mechanics only one card uses are
// flagged. Run on its own (`node tools/mechanics.mjs`) or as the last step of `node tools/buildcards.mjs`.
//
// The budget (Elliott, 10 December 2026; docs/23 and the rulebook's introduction): each future card batch introduces at
// most one or two new mechanics. `register()` is pure, so a test or a batch's build can compare before and after.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);

// Names and rulebook sections. Anything not listed here shows its data name and section "12" (the effects vocabulary).
const KEYWORDS = {
  ambush: ['Ambush', '12.1'], armour: ['Armour X', '12.1'], riposte: ['Riposte X', '12.1'], patient: ['Patient', '12.1'],
  venom: ['Venom', '12.1'], undying: ['Undying', '12.1'], soaring: ['Soaring', '12.1'], tinker: ['Tinker', '12.1'],
  chill: ['Chill', '12.1'], frenzy: ['Frenzy', '12.1'], veiled: ['Veiled', '12.1'], drain: ['Drain', '12.1'],
  regrow: ['Regrow X', '12.1'], inspire: ['Inspire X', '12.1'], cleave: ['Cleave', '12.1'], overrun: ['Overrun', '12.1'],
  shroud: ['Shroud', '12.1'], siege: ['Siege X', '12.1'], nimble: ['Nimble', '12.1'],
  Shield: ['Shield (a guard)', '8.1'], Ward: ['Ward (a guard)', '8.1'],
};
const TRIGGERS = {
  summon: ['On Summon', '12.2'], defeat: ['On Defeat', '12.2'], retain: ['On Retain', '12.2'], rally: ['Rally (group)', '12.2'],
  attack: ['On Attack', '12.2'], dawn: ['On Dawn', '12.2'], dusk: ['On Dusk', '12.2'], triumph: ['Triumph', '12.2'],
  wounded: ['On Wounded', '12.2'], conquest: ['Conquest', '12.2'], action: ['Each time you play an Action', '12.2'],
  'mod:prime': ['"Prime:" lines', '7.1, 12.2'], 'mod:exerted': ['"Exerted:" lines', '6, 12.2'], 'mod:choose': ['Choose one', '12.2'],
};
const OPS = {
  damage: ['Damage', '12'], heal: ['Heal', '12'], fullHeal: ['Heal fully', '12.4'], draw: ['Draw', '12'], gold: ['Gain Gold', '10'],
  energy: ['Gain Energy this Round', 'App. B (reading 10)'], renown: ['Gain Renown', '2'], attack: ['+Attack for good', '12'],
  health: ['+Health for good', '12'], stats: ['+Attack and +Health', '12'], tempAttack: ['+Attack until Dusk', '5.4'],
  tempHealth: ['+Health until Dusk', '5.4'], tempStats: ['+Attack and +Health until Dusk', '5.4'], keyword: ['Give a keyword', '12.1'],
  tempKeyword: ['Give a keyword until Dusk', '5.4'], guard: ['Give a guard', '8.1'], tempGuard: ['Give a guard until Dusk', '5.4'],
  stripGuard: ['Loses Shield and Ward', '12.4'], spend: ['Make Spent', '7'], activate: ['Make Active', '7'], freeze: ['Make Frozen', '7'],
  freezeAfter: ['Frozen after the attack (Shatter)', 'App. A'], veil: ['Make Veiled', '12.1'], foresee: ['Foresee N', '12.4'],
  returnHand: ['Return to hand', '12.4'], recall: ['Return from the Released Pile', '12.4'], reduce: ['The attack deals N less damage', '8.2'],
  noDamage: ['Takes no damage from this attack', '12.4'], attackBonus: ['+N damage when…', '12'], cancel: ['Cancel the attack', '8.2'],
  dawnHeal: ['A Location heals at Dawn', '9'], duskDamage: ['A Location damages at Dusk', '9'], noHeal: ["Can't be healed", '7.2'],
  attackKind: ['Set the attack kind (an Item)', '10'], defeatDraw: ['Draw when a creature is defeated here', '9'],
  push: ['Push 1 lane', '8.5'], pull: ['Pull', '8.5'], move: ['Move a creature', '8.5'], moveOwn: ['Move your creature', '8.5'],
  pullTarget: ["Pull the attack's target (the Grappling Hook)", 'App. A'], hone: ['Hone N', '12.4'],
  nextPrime: ['Counts as summoned at its Prime', '12.4'], renownCut: ['Less Renown from dominance', '12.4'],
  mightDouble: ['Might counts double', '12.4'], createToken: ['Create a token', '7.4'], cancelStrat: ['Cancel a sealed Strat', 'App. A'],
  redirect: ['Redirect an attack (Close Ranks)', 'App. A'], shutWarlord: ['Enemies nearby can\'t attack your Warlord', '12.4'],
  cancelSpell: ['Cancel an Action (Dispel)', '8.2'], silence: ['Loses its abilities', '12.4'], removeLocation: ['Remove a Location', '9'],
  extendLocation: ['A Location stays longer', '9'], recoverExhaust: ['Recover an Exhausted point', '6'], destroy: ['Defeat', '8.1'],
  takeItem: ['Take an Item (Light Fingers)', 'App. A'], seeHand: ["See the enemy's hand", '12.4'],
  defeatRenown: ['Renown when its holder is defeated (the Cursed Crown)', 'App. A'],
  dominatedDraw: ['Draw for dominating it (the Watchtower)', 'App. A'], grant: ['Give keywords or stats', '12'],
  enemyRelease: ['The enemy Releases a card', '8.3'], gainTrigger: ['Gain a trigger', '12.2'],
  feastDraw: ['Draw at the next Dusk for each Location dominated', 'App. B (reading 185)'], dawnGrow: ['Grow at Dawn (Heartwood Seed)', '12'],
  arcaneAttacks: ['Attacks here are Arcane (The Riven Spire)', 'App. A'], goldLoss: ['The enemy loses Gold', '10'],
  arcaneKind: ['Its attacks are Arcane', '12.4'], nextItemDiscount: ['The next Item costs less', '10'],
  readySpent: ['Make Spent creatures Active', '7'], landslide: ['Damage both sides at once (Landslide)', 'App. A'],
  dawnGold: ['Gain Gold at Dawn', '10'], holdingAttack: ['+Attack while holding an Item', '10'],
};
const BEHAVIOURS = {
  inspireHealth: ['The creatures beside it also have +Health', '12.1'], protectWarlord: ["Enemies nearby can't attack your Warlord", '12.4'],
  mightDouble: ['Its Might counts double', '12.4'], rootsAcross: ["Enemy creatures across from it can't move", '8.5'],
  itemDiscount: ['Your Items cost less', '10'], exhaustAttack: ['+Attack for each Exhausted point', '6'],
  lastBattle: ['A bonus in the Last Battle', '11'], hushBeside: ["Enemy Actions and Events can't target the creatures beside it", 'App. A'],
  releaseAttack: ['Each time you Release a card: +Attack', '8.3'], releaseDraw: ['Each time you Release a card: draw', '8.3'],
  feedOnDefeat: ['Grows when a creature in its Location is defeated (the Ravener)', 'App. A'],
  thrallOnDefeat: ['A Thrall rises when a creature of yours is defeated (Vesna)', 'App. A'],
  territorial: ['Territorial (the Tor Giant)', 'App. A'], besideAura: ['An aura beside it (the Bastion Golem)', '3.1'],
  'prime:summonDamage': ['Prime extra: more damage', '7.1'], 'prime:summonDraw': ['Prime extra: more cards', '7.1'],
  'prime:chooseBoth': ['Prime: Choose both', '12.2'], 'prime:drainRenown': ['Prime extra: Drain to the Warlord', 'App. A'],
  'prime:inspireHealth': ['Prime extra: +Health beside', '12.1'], 'prime:alsoDamage': ['Prime extra: also takes damage', '7.1'],
  'prime:recallCount': ['Prime extra: returns more', '12.4'], 'prime:besideToo': ['Prime extra: the creature beside too', '7.1'],
  'quest:dominate': ['Quest: dominate Locations', '8.4'], 'quest:defeat': ['Quest: defeat creatures', '8.4'],
  'quest:itemsBought': ['Quest: buy Items', '8.4'], 'quest:warlordDamage': ['Quest: damage the Warlord', '8.4'],
  'quest:primeSummons': ['Quest: Prime summons', '8.4'], 'quest:placeLocations': ['Quest: place Locations', '8.4'],
  'quest:realms': ['Quest: Realms', '8.4'],
};
const TARGETS = {
  'enemy': 'An enemy creature',
  'own': 'A creature of yours',
  'attacked': 'Your creature being attacked',
  'eachOwn': 'Each of your creatures',
  'self': 'Itself',
  'attacker': 'The attacker',
  'eachEnemyHere': 'Each enemy creature in its Location',
  'eachOwnHere': 'Each of your creatures in its Location',
  'enemyLocation': 'A Location with an enemy creature in it',
  'ownLocation': 'A Location with a creature of yours in it',
  'acrossEnemy': 'The enemy creature across from it',
  'eachOwnOther': 'Each other creature of yours',
  'eachOtherEnemyThere': "Each other enemy creature in the target's Location",
  'where beside': 'An empty space beside it',
  'eachEnemy': 'Each enemy creature',
  'ownReleasedCreature': 'A creature card in your Released Pile',
  'eachBeside': 'Each creature beside it',
  'eachEnemyAcross': 'Each enemy creature across from it',
  'enemyUpToN': 'An enemy creature of Level N or less',
  'honeable': 'A creature card in your hand (Hone)',
  'rallied': 'The creature that set off the Rally',
  'where own': 'An empty space on your side',
  'anyLocation': 'Any Location with a creature in it',
  'attack': 'The attack',
  'attackedWithRoom': 'Your attacked creature, with an empty space beside it',
  'attackTarget': "The attack's target",
  'besideChosen': 'Each enemy creature beside the chosen one',
  'countdownLocation': 'A placed Location (to extend)',
  'eachEnemyThere': 'Each enemy creature in the chosen Location',
  'eachOwnHolding': 'Each creature of yours holding an Item',
  'eachOwnOtherHere': 'Each other creature of yours in its Location',
  'eachOwnThere': 'Each creature of yours in the chosen Location',
  'enemyFrozen': 'A Frozen enemy creature',
  'enemyFrozenLocation': 'A Location with a Frozen enemy creature',
  'enemyHolding': 'An enemy creature holding an Item',
  'enemyOrWarlord': 'An enemy creature or the enemy Warlord',
  'otherEnemy': 'Another enemy creature',
  'otherEnemyInArea': 'Each other enemy creature in the Location',
  'otherEnemyThere': "Another enemy creature in its target's Location",
  'otherOwnHere': 'Another creature of yours in its Location',
  'ownHolding': 'A creature of yours holding an Item',
  'ownInAttackerLocation': "A creature of yours in the attacker's Location",
  'ownNoToken': "A creature of yours that isn't a token",
  'ownReleasedCharacter': 'A Character card in your Released Pile',
  'ownSpent': 'A Spent creature of yours',
  'ownSpentLocation': 'A Location with Spent creatures of yours',
  'pendingSpell': 'An enemy Action being played',
  'pickOwn': 'One of your creatures, chosen as it resolves',
  'placedLocation': 'A placed Location',
  'when targetAlone': '"If its target has no creature beside it"',
  'when targetFrozen': '"If its target is Frozen"',
  'when targetSpent': '"If its target is Spent"',
  'when targetWarlord': '"If it attacks the enemy Warlord"',
  'where any': 'Any empty space',
  'where besideChosen': 'An empty space beside the chosen creature',
};
const POSITION = /beside|across|here|there|location|area|attacker|attacked|rallied|self|holding/i;
const FORM_DATA = new Set(['id', 'name', 'art', 'artFull', 'cardX', 'focusY', 'tileX', 'tileY', 'levels', 'keywords', 'trigger', 'trigger2', 'text', 'prime']);

// What one card uses: a set of "kind:key" strings.
export function mechanicsOf(card) {
  const used = new Set();
  const add = (kind, key) => key != null && used.add(`${kind}:${key}`);
  const walk = (o, parent) => {
    if (Array.isArray(o)) { o.forEach((x) => walk(x, parent)); return; }
    if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      if (k === 'keywords' && v && typeof v === 'object' && !Array.isArray(v)) Object.keys(v).forEach((x) => add('keyword', x));
      else if (k === 'keyword') add('keyword', v);
      else if ((k === 'guard' && typeof v === 'string')) add('keyword', v);
      else if (k === 'on') add('trigger', v);
      else if (k === 'op') add('op', v);
      else if (k === 'target' && typeof v === 'string' && v !== 'none') add('target', v.replace(/UpTo\d+$/, 'UpToN'));
      else if (k === 'to' || k === 'where') add('target', `${k === 'where' ? 'where ' : ''}${v}`);
      else if (k === 'when') add('target', `when ${v}`);
      else if (k === 'token' && typeof v === 'string') add('token', v);
      else if (k === 'choose') add('trigger', 'mod:choose');
      else if (k === 'exerted' && v) add('trigger', 'mod:exerted');
      else if (k === 'quest' && v?.kind) add('behaviour', `quest:${v.kind}`);
      if (parent === 'form' && !FORM_DATA.has(k)) add('behaviour', k);
      if (parent === 'prime' && k !== 'keywords' && k !== 'trigger') add('behaviour', `prime:${k}`);
      if (k === 'prime' && v && typeof v === 'object') add('trigger', 'mod:prime');
      if (k === 'trigger' && parent === 'prime') add('trigger', 'mod:prime');
      walk(v, k === 'forms' ? 'form' : (k === 'prime' && typeof v === 'object') ? 'prime' : k);
    }
  };
  walk(card, '');
  if (card.forms) card.forms.forEach((f) => { if (f.levels) for (const l of Object.values(f.levels)) if (l.prime) used.add('trigger:mod:prime'); });
  return used;
}

const KINDS = [
  ['keyword', 'Keywords', KEYWORDS],
  ['trigger', 'Triggers', TRIGGERS],
  ['op', 'Effect ops', OPS],
  ['token', 'Tokens', null],
  ['target', 'Targets and positions', null],
  ['behaviour', 'Card behaviours', BEHAVIOURS],
];

// The register: { kind: [{ key, name, section, first, count, cards }] }, every card (and Campaign Creature) counted once.
export function register(data) {
  const cards = data.cards.map((c) => ({ name: c.name ?? c.forms?.[0]?.name ?? c.id, card: c }));
  const tokenNames = Object.fromEntries((data.tokens ?? []).map((t) => [t.id, t.name]));
  const uses = new Map();
  for (const { name, card } of cards) for (const m of mechanicsOf(card)) {
    if (!uses.has(m)) uses.set(m, []);
    uses.get(m).push(card.cardType === 'Character' || card.cardType === 'Monster' ? (card.firstName ? `${card.firstName}` : name) : name);
  }
  const out = {};
  for (const [kind, , names] of KINDS) {
    out[kind] = [...uses.entries()].filter(([m]) => m.startsWith(`${kind}:`)).map(([m, list]) => {
      const key = m.slice(kind.length + 1);
      const [name, section] = names?.[key] ?? (kind === 'token' ? [tokenNames[key] ?? key, '7.4'] : kind === 'target' ? [TARGETS[key] ?? key, POSITION.test(key) ? '3.1, 8' : '8'] : [key, '12']);
      return { key, name, section, first: list[0], count: list.length, cards: list };
    }).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }
  return out;
}

export function registerMd(reg) {
  const all = Object.values(reg).flat();
  const single = all.filter((r) => r.count === 1);
  const lines = [
    '# The mechanics register',
    '',
    'Generated by `tools/mechanics.mjs` from `docs/cards.json` (run by `node tools/buildcards.mjs`, or on its own); don\'t edit by hand.',
    '',
    '**The budget** (Elliott, 10 December 2026): each future card batch introduces **at most one or two new mechanics**: a keyword, a trigger, a kind of effect (an engine op), a token type, a targeting or position rule, or a new category of card behaviour that the game doesn\'t have yet. New numbers, or new combinations of existing mechanics, don\'t count.',
    '',
    `**${all.length} mechanics** in all; **${single.length}** are used by only one card (⚑). "First card": the first in \`docs/cards.json\`, which lists the cards in the order they were added. "Section": where the rulebook (\`docs/01-rulebook.md\`) gives the rule; "App. A" is the card rulings, "App. B" the readings log. Cards are counted once each (a Campaign counts its Campaign Creature).`,
    '',
    '| Kind | Mechanics | Used by one card |',
    '|---|---|---|',
    ...KINDS.map(([k, title]) => `| ${title} | ${reg[k].length} | ${reg[k].filter((r) => r.count === 1).length} |`),
    '',
  ];
  for (const [k, title] of KINDS) {
    lines.push(`## ${title}`, '', '| Mechanic | Data name | Section | First card | Cards | Which (5 or fewer) |', '|---|---|---|---|---|---|');
    for (const r of reg[k]) lines.push(`| ${r.count === 1 ? '⚑ ' : ''}${r.name} | \`${r.key}\` | ${r.section} | ${r.first} | ${r.count} | ${r.count <= 5 ? r.cards.join(', ') : ''} |`);
    lines.push('');
  }
  return lines.join('\n');
}

export function writeRegister() {
  const data = JSON.parse(readFileSync(new URL('docs/cards.json', ROOT), 'utf8'));
  const reg = register(data);
  writeFileSync(new URL('docs/mechanics.md', ROOT), registerMd(reg));
  const all = Object.values(reg).flat();
  return { total: all.length, single: all.filter((r) => r.count === 1).length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { total, single } = writeRegister();
  console.log(`Wrote docs/mechanics.md: ${total} mechanics, ${single} used by one card.`);
}
