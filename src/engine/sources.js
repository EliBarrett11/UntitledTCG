// Stage WY1 (docs/96 part 2): where each event came from. The engine tags events with `src`: the card and the ability
// or keyword behind them ({ name, ability?, uid?, rule? }). Events that are the action itself (a summon, a pass) and
// events that only drive the presentation carry none and need none.

// Events that are the player's own action, or its direct bookkeeping.
export const ACTION_EVENTS = new Set([
  'adapt', 'react', 'pass', 'decline', 'summoned', 'primeSummon', 'exerted', 'event', 'campaignOrder', 'itemBought',
  'itemUsed', 'stratSealed', 'stratResolved', 'retained', 'mulliganed', 'locationPlaced', 'foreseen', 'unveiled', 'attack',
  'pickChoice', 'honed', 'gameOver', 'reactWindow', 'countsAsPrime'
]);
// Events that only show something (no rule reads them, nothing changes).
export const SHOW_EVENTS = new Set(['trigger', 'battlePhase', 'handUnseen', 'reactWindow', 'pickChoice']);

// The source of an event, or null: its `src`, or what older fields already named.
export function sourceOf(e) {
  // (A Dawn or Dusk rule that works through a card names the card: "Heartwood Seed", "The Watchtower".)
  if (e?.src?.rule && typeof e.item === 'string') return { name: e.item, ability: e.src.name === 'Dawn' ? 'On Dawn' : 'On Dusk' };
  if (e?.src?.rule && ['watchtowerDraw', 'feast'].includes(e.type) && e.name) return { name: e.name, ability: e.src.name === 'Dawn' ? 'On Dawn' : 'On Dusk' };
  if (e?.src) return e.src;
  if (typeof e?.source === 'string' && e.source) return { name: e.source };
  return null;
}

// "Bastion Golem: +1 Health", "Venom: Spent", "Vesna: a Thrall rises".
export function sourceName(src) {
  if (!src) return '';
  if (!src.ability) return src.name;
  if (src.ability === 'attack') return `${src.name}'s attack`;
  if (['Location', 'Item', 'Event', 'Adapt', 'React', 'Strat', 'aura', 'Quest', 'Campaign', 'Campaign Order'].includes(src.ability)) return src.name;
  // A keyword named by itself ("Venom") reads as the keyword; a card's ability reads "Card (On Summon)".
  return KEYWORD_ABILITIES.has(src.ability) ? src.ability : `${src.name} (${src.ability})`;
}
const KEYWORD_ABILITIES = new Set(['Venom', 'Chill', 'Drain', 'Armour', 'Undying', 'Regrow', 'Riposte', 'Cleave', 'Overrun', 'Tinker', 'Inspire']);

// What an event changes, in a few words, or null when it changes nothing worth a label.
export function changeText(e) {
  const n = (v) => (v > 0 ? `+${v}` : `${v}`);
  switch (e.type) {
    case 'damage': return e.amount ? `${e.amount} damage` : null;
    case 'heal': case 'healed': return `+${e.amount ?? ''} Health`.replace('+ ', '+');
    case 'buff': case 'stat': {
      const parts = [];
      if (e.attack) parts.push(`${n(e.attack)} Attack`);
      if (e.health) parts.push(`${n(e.health)} Health`);
      return parts.join(', ') || null;
    }
    case 'effect': return effectText(e);
    case 'bonus': {
      const parts = [];
      if (e.attack) parts.push(`${n(e.attack)} Attack`);
      if (e.health) parts.push(`${n(e.health)} Health`);
      return parts.join(', ') || null;
    }
    case 'attackBonus': return `+${e.amount} Attack`;
    case 'goldLost': return `-${e.amount} Gold`;
    case 'renownCut': return `-${e.amount} Renown`;
    case 'energy': return `+${e.amount} Energy`;
    case 'heartwoodGrows': case 'ravenerFeeds': case 'territorial': return [e.attack ? `+${e.attack} Attack` : '', e.health ? `+${e.health} Health` : ''].filter(Boolean).join(', ') || null;
    case 'regrow': return `+${e.amount} Health`;
    case 'riposte': return `${e.amount} damage back`;
    case 'armour': return `${e.prevented} damage stopped`;
    case 'undying': return 'returns';
    case 'silenced': return 'Silenced';
    case 'guardStripped': return 'guard lost';
    case 'returned': case 'recalled': return 'back to hand';
    case 'watchtowerDraw': return `draws ${e.amount}`;
    case 'ledgerGold': case 'feast': return `+${e.amount} Gold`;
    case 'frenzy': return e.on ? 'Frenzy: +2 Attack' : null;
    case 'thaw': return 'thaws';
    case 'overrun': return `${e.amount} on to the Warlord`;
    case 'cleave': return `1 damage to each beside`;
    case 'siege': return `+${e.amount} damage to the Warlord`;
    case 'tinker': return '+1 Attack, +1 Health';
    case 'venom': return 'Spent';
    case 'chill': case 'frozen': return 'Frozen';
    case 'drain': return 'Drain';
    case 'gold': return `${n(e.amount)} Gold`;
    case 'renown': return `${n(e.amount)} Renown`;
    case 'drew': return `draws ${e.uids?.length ?? e.n ?? 1}`;
    case 'defeated': return 'defeated';
    case 'tokenCreated': return `a ${e.name}`;
    case 'thrallRises': return 'a Thrall rises';
    case 'moved': return 'moved';
    case 'auraLost': return 'aura ends';
    default: return null;
  }
}

// One label: "Bastion Golem: +1 Health".
export function sourceLabel(e) {
  const src = sourceOf(e);
  if (!src) return null;
  const what = changeText(e);
  if (what && what === src.ability) return `${src.name}: ${what}`;
  return what ? `${sourceName(src)}: ${what}` : sourceName(src);
}

const KW = (k) => (k ? k[0].toUpperCase() + k.slice(1) : '');
function effectText(e) {
  const n = (v) => (v > 0 ? `+${v}` : `${v}`);
  const stats = (a, h) => [a ? `${n(a)} Attack` : '', h ? `${n(h)} Health` : ''].filter(Boolean).join(', ');
  switch (e.op) {
    case 'damage': return `${e.amount} damage`;
    case 'heal': return `heals ${e.amount}`;
    case 'fullHeal': return 'fully healed';
    case 'attack': case 'tempAttack': return `${n(e.amount)} Attack`;
    case 'health': case 'tempHealth': return `${n(e.amount)} Health`;
    case 'stats': return stats(e.attack, e.health) || null;
    case 'grant': return [stats(e.attack, e.health), ...(e.keywords ?? []).map(KW)].filter(Boolean).join(', ') || null;
    case 'keyword': case 'tempKeyword': return `${KW(e.keyword)}${typeof e.amount === 'number' && e.amount > 1 ? ` ${e.amount}` : ''}`;
    case 'tempGuard': return e.guard ?? null;
    case 'freeze': return 'Frozen';
    case 'spend': return 'Spent';
    case 'activate': return 'ready again';
    case 'silence': return 'Silenced';
    case 'veil': return 'Veiled';
    case 'stripGuard': return 'guard lost';
    case 'returnHand': return 'back to hand';
    case 'arcaneKind': return 'attacks are Arcane';
    default: return null;
  }
}

// How long a change lasts, for the This-Round list.
export function durationOf(e) {
  if (e.type === 'bonus') return e.until;
  if (e.type === 'effect') {
    if (/^temp/.test(e.op) || e.until === 'dusk') return 'until Dusk';
    if (e.untilNext) return 'until next Dusk';
    if (['attack', 'health', 'stats', 'keyword', 'grant'].includes(e.op)) return 'for good';
    return null;
  }
  if (['tinker', 'heartwoodGrows', 'ravenerFeeds', 'territorial'].includes(e.type)) return 'for good';
  if (e.type === 'attackBonus') return 'this attack';
  if (e.type === 'frenzy') return 'while damaged';
  return null;
}

// --- This Round (docs/96 part 3): the changes to each creature since Dawn, with their sources and how long they last.
// A pure log the interface keeps: roundLogAdd(log, events, before, after) adds one action's events (before and after
// are the states either side of it, to find which creature a space named); a Dawn starts it again.
const uidAt = (st, who, space) => st?.players?.[who]?.row?.[space]?.uid ?? null;
export function roundLogAdd(log, events, before, after) {
  let out = log ? [...log] : [];
  let lastAttack = null;
  for (const e of events ?? []) {
    if (e.type === 'attack') lastAttack = e;
    if (e.type === 'dawn') { out = []; continue; }
    const src = sourceOf(e);
    const add = (uid, text, until = durationOf(e)) => { if (uid && text) out.push({ uid, text, until: until ?? null, round: after?.round ?? null }); };
    const name = src ? sourceName(src) : null;
    if (e.type === 'attack' && e.target?.kind === 'creature') {
      const foeWho = e.who === 'p1' ? 'p2' : 'p1';
      if (e.amount) add(uidAt(before, foeWho, e.target.space), `${name ?? 'An attack'}: ${e.amount} damage`, null);
      if (e.back) add(uidAt(before, e.who, e.from), `${uidAt(before, foeWho, e.target.space) ? (before.players[foeWho].row[e.target.space].name) : 'Its target'} hit back: ${e.back} damage`, null);
      continue;
    }
    const what = changeText(e);
    if (!what || !name) continue;
    const label = what === src.ability ? `${src.name}: ${what}` : `${name}: ${what}`;
    if (e.type === 'effect') {
      for (const t of e.targets ?? []) if (!t.warlord) add(t.uid ?? uidAt(after, t.who, t.space) ?? uidAt(before, t.who, t.space), e.op === 'damage' && t.dealt != null ? `${name}: ${t.dealt} damage` : label);
    } else if (e.uid && ['bonus', 'tinker', 'venom', 'chill', 'frozen', 'heartwoodGrows', 'ravenerFeeds', 'territorial', 'regrow', 'silenced', 'guardStripped', 'attackBonus', 'frenzy', 'undying', 'thaw'].includes(e.type)) {
      add(e.uid, label);
    } else if (e.type === 'riposte' && lastAttack) {
      add(uidAt(before, lastAttack.who, lastAttack.from), `${label}`, null);
    }
  }
  return out;
}
export const roundLogFor = (log, uid) => (log ?? []).filter((x) => x.uid === uid);
