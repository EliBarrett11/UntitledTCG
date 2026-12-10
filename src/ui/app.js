// The match against the AI, in the browser. Every action goes through legalActions and applyAction; the
// UI never edits the state. A choice is narrowed one click at a time: the legal actions for what you
// clicked, then (one field at a time) the space, the leftmost lane, the cards to Release, the target.
import { placementFor, placeLayerHtml, showGhost, hideGhost, startAt, refusalAt, lanesWord } from './placement.js';
import { RULES } from '../engine/rules.js';
import { defineCards, cardAtRound, cardDef, campaignCreatureOf, creatureAtLevel, honedCard, tokenCard } from '../engine/cards.js';
import { CARDS, FIRST_DECK } from '../data/cards.js';
// (A hand card that isn't a deck card, a Campaign reward, has no definition: never let a lookup throw.)
const safeDef = (c) => { try { return cardDef(c.id); } catch { return null; } };
import { createGame, applyAction, legalActions, actor, actionKey, lanesHere, lanesOf, passBlockers, meetsCondition, protections, primeNextRound, onBoard, syncBonuses, summonChoiceTrigger, marketPhase, hasKeyword, creaturesOf, priceOf, bonusParts } from '../engine/game.js';
import { effectText, triggerLine } from '../engine/wording.js';
import { splitCost } from '../engine/energy.js';
import { chooseAction } from '../ai/ai.js';
import { makeRng } from '../engine/random.js';
import { render, fitLabels, primeNextTab, ROW_Y, protectArcHtml } from './view.js';
import { fitMarket } from './hud.js';
import { renderCard, seriesLine, TOKEN_H, KIND_TIPS } from './cards.js';
import { HAND as HAND_MOTION, fly } from './motion.js';
import { displayLine, HUMAN, AI, esc, foe, foes, setSeat, protectionText } from './text.js';
import { createPresenter } from './presenter.js';
import { createVfx } from './vfx/index.js';
import { outcome, diff, badgeFor, summary, outcomeLine } from './preview.js';
import { buildMoment, tickMoment, stageBox } from './react.js';
import { arrowSvg } from './arrow.js';
import { titleScreen, setupScreen, openingBanner } from './screens.js';
import { firstScreen, nextScreen } from './flow.js';
import { createCodex } from './codex.js';
import { announcement, costPreview, energyDisplay } from './turn.js';
import { chronicleOf } from './chronicle.js';
import { createSubtitles } from './subtitle.js';
import { watchPanels, screenWipe, vsMoment } from './screenfx.js';
import { glossaryTipHtml, boardChipsHtml } from './glossary-ui.js';
import { forecastAttack } from '../engine/forecast.js';
import { statBreakdown } from '../engine/explain.js';
import { forecastPanelHtml, forecastBadge, statPanelHtml, whyLines } from './why-ui.js';
import { roundLogAdd, roundLogFor } from '../engine/sources.js';
import { createOnline, lobbyScreen, netOverlay, savedHostMatch, forgetHostMatch } from './online.js';
import { createLibrary } from './library.js';
import { createDeckStore, chosenDecks, FIRST_ID } from './deckstore.js';
import { cardCount, listToIds } from '../engine/decks.js';
import { createLoader, showLoadingBar } from './loader.js';
import { ART as CARD_ART } from '../data/art.js';

// The presentation art: stage X1's loader (src/ui/loader.js) fetches the title's own art first and the rest after.
defineCards(CARDS);

const STAGE_W = 1920;
const STAGE_H = 1080;
const SETTINGS_KEY = 'untitled-tcg-settings';

// Settings (game speed, low motion, the React timer), kept in localStorage. Storage can be missing or
// blocked, so every read and write is wrapped; the defaults always work. A system reduced-motion setting
// turns low motion on by default.
export function loadSettings(params) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') ?? {}; } catch { saved = {}; }
  let reduced = false;
  try { reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { reduced = false; }
  const out = {
    speed: ['slow', 'normal', 'fast'].includes(saved.speed) ? saved.speed : 'normal',
    lowMotion: typeof saved.lowMotion === 'boolean' ? saved.lowMotion : reduced,
    reactSeconds: [5, 8, 12, 20].includes(saved.reactSeconds) ? saved.reactSeconds : 5,
    // (V5: against the AI, pause after each of its actions until you go on.)
    pauseAfter: saved.pauseAfter === true,
    // (Stage X3: event text: the subtitle line and the Chronicle, the Chronicle only, or off.)
    eventText: ['both', 'chronicle', 'off'].includes(saved.eventText) ? saved.eventText : 'both',
    // (Stage WY1: the effect labels, "Bastion Golem: +1 Health", by the creature an effect changes.)
    effectLabels: saved.effectLabels !== false,
  };
  // Dev aids for the checks: ?speed=slow|normal|fast&lowmotion=0|1 (not saved).
  if (params?.has('speed')) out.speed = params.get('speed');
  if (params?.has('lowmotion')) out.lowMotion = params.get('lowmotion') === '1';
  if (params?.has('labels')) out.effectLabels = params.get('labels') !== '0';
  return out;
}
function saveSettings(v) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(v)); } catch { /* storage unavailable: keep them for this visit */ }
}

const tkey = (t) => (!t ? '-' : t.none ? 'none' : t.released ? `${t.who}:rel:${t.released.join('+')}` : t.warlord ? `${t.who}:warlord` : t.kind ? `${t.kind}:${t.space ?? ''}` : `${t.who}:${t.space}${t.area ? ':area' : ''}`);
const MODE = { adapt: 'Adapt', strat: 'Strat', react: 'React' };

export function startApp(params) {
  // Dev aid (stage M): ?seat=p2 plays the AI from the second seat, to check the interface from either seat.
  if (params.get('seat') === 'p2') setSeat('p2');
  const stage = document.getElementById('stage');
  // (Stage WY1: the attack forecast panel shown now, and how the last press came: mouse, pen or touch.)
  let fc = { key: null, el: null };
  let lastPointerType = 'mouse';
  let fcHideTimer = 0;
  let fcSwapTimer = 0;
  const pace = Math.max(0, Number(params.get('pace') ?? 500));
  const autoplay = params.get('autoplay') === '1';
  let settings = loadSettings(params);
  const applyMotionClass = () => document.body.classList.toggle('low-motion', !!settings.lowMotion);
  applyMotionClass();
  // Stage G: the Codex, in its own layer over the right-hand column (made first, so its Escape comes before the game's).
  // (Stage L: in the Card Library its pages read a quiet reference game: Round 1, nothing in play.)
  let libRef = null;
  const libState = () => (libRef ??= createGame(1, { decks: { p1: FIRST_DECK, p2: FIRST_DECK } }));
  const codex = createCodex(document.getElementById('viewport'), { state: () => (screen === 'match' ? s : screen === 'library' ? libState() : null), viewer: () => (screen === 'library' ? 'p1' : HUMAN), lowMotion: () => !!settings.lowMotion,
    library: { active: () => screen === 'library', filterBy: (g, v) => library.filterBy(g, v) } });
  // Stage L: the decks saved in this browser, and the Card Library with its deck builder.
  const decks = createDeckStore();
  const library = createLibrary({ stage, codex, store: decks, toast: (m) => libToast(m), onBack: (from) => go(from === 'lobby' && !online.active() ? 'title' : from), onChange: () => {} });
  function libToast(msg) {
    let el = document.getElementById('lib-toast');
    if (!el) { el = document.createElement('div'); el.id = 'lib-toast'; el.setAttribute('role', 'status'); document.getElementById('viewport').appendChild(el); }
    el.textContent = msg;
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(libToast.t);
    libToast.t = setTimeout(() => el.classList.remove('show'), 2200);
  }
  function openLibrary() {
    const from = screen === 'library' ? library.from : screen;
    return go('library', () => library.open({ from }));
  }
  // Stage M: playing a friend online (src/ui/online.js). Its connection light, banner and news sit in their own
  // layer over the stage, so they never disturb a redraw or an animation.
  const netLayer = document.createElement('div');
  netLayer.id = 'net-layer';
  document.getElementById('viewport').appendChild(netLayer);
  // Stage X3: the subtitle line, in its own layer over the stage (redraws never touch it), in the band between the
  // battlefield and the hand; while a line shows, the cards it names are outlined on the board.
  // (Stage X3: panels unroll open and settle closed; see screenfx.js.)
  watchPanels(stage, { lowMotion: () => !!settings.lowMotion });
  let subMarks = [];
  let chrMarks = [];
  const subs = createSubtitles({ settings: () => settings, onMarks: (m) => { subMarks = m; applyMarks(); }, tabs: () => [...stage.querySelectorAll('.hand-card .prime-tab')], boxOf: (el) => stageBox(stage, el) });
  // The outlines: the subtitle's cards (while its line shows) and a hovered Chronicle entry's.
  function applyMarks() {
    for (const el of stage.querySelectorAll('.sub-mark, .chr-mark')) el.classList.remove('sub-mark', 'chr-mark');
    if (screen !== 'match') return;
    const find = (m) => (m.warlord ? [stage.querySelector(`[data-region="warlord-${m.warlord}"]`)] : [...stage.querySelectorAll(`[data-region="map"] .slot-card[data-uid="${CSS.escape(m.uid)}"], .hand-card[data-uid="${CSS.escape(m.uid)}"]`)]);
    if ((settings.eventText ?? 'both') === 'both') for (const m of subMarks) for (const el of find(m)) el?.classList.add('sub-mark');
    for (const m of chrMarks) for (const el of find(m)) el?.classList.add('chr-mark');
  }
  // Gold lines (a Prime, a Legendary, a Quest completing, the Last Battle) wait for their effect to land.
  let goldWaiting = [];
  let lastActor = null;
  let skipHeld = false;       // Space held: skip ahead
  let paceWaiting = false;    // paused after the AI's action, until you go on
  let pausedFor = null;       // (the action that pause was for, once you've gone on)
  function goOn() { paceWaiting = false; pausedFor = lastShown; advance(); }
  // Hold Space to skip ahead: every beat is skipped and the AI doesn't wait; it also goes on after a pause.
  document.addEventListener('keydown', (e) => {
    if (e.key !== ' ' || screen !== 'match' || e.target.closest?.('input, textarea, button, [contenteditable]')) return;
    e.preventDefault();
    if (paceWaiting) { goOn(); return; }
    if (skipHeld) return;
    skipHeld = true;
    clearAnnouncement();
    if (presenting) presenter.skip();
    else if (timer && actor(s) === AI && !online.active()) { clearTimeout(timer); timer = setTimeout(() => aiStep(AI), 0); }
  });
  document.addEventListener('keyup', (e) => { if (e.key === ' ') skipHeld = false; });
  window.addEventListener('blur', () => { skipHeld = false; });
  let lastShown = null;       // the last action presented, for Replay
  let lastWhose = null;       // whose turn the plaque last showed (for its sweep)
  let lastDom = {};           // each dominance line's last totals (for their count)
  let lastEnergy = null;      // the Energy number last shown, and the Exert spent (for the count and the flare)
  let lastExhaust = null;
  let previewResume = null;   // (the ?lobby=title dev aid)
  let notice = '';            // a line of news for the title screen ("Your friend left the match.")
  const updates = [];         // online: actions the host has applied, waiting to be played in turn
  let waiting = false;        // online guest: an action sent, its answer not back yet
  let hostClock = null;       // online host: the countdown of the guest's React window
  const online = createOnline({
    draw: () => { renderNet(); if (screen !== 'match' && !presenting) draw(); },
    // (Stage L: while you're in the Card Library, the lobby's moves only change where its Back button goes.)
    screen: (name) => { renderNet(); if (screen === 'library' && (name === 'setup' || name === 'lobby')) { library.setFrom(name); return; } go(name); },
    start: (game, opts) => startOnline(game, opts),
    update: (prev, next, who) => onlineUpdate(prev, next, who),
    clock: (left, total) => { if (ui?.react) { ui.react.total = total; ui.react.deadline = performance.now() + left; tickMoment(stage, ui.react); } },
    rejected: (message) => { waiting = false; toast(message); advance(); },
    toTitle: (msg) => { stopHostClock(); updates.length = 0; waiting = false; notice = msg ?? ''; renderNet(); go('title'); },
    reactSeconds: () => (params.get('timer') === 'off' ? 0 : settings.reactSeconds),
    myDeck: () => { const d = decks.get(decks.choice().you) ?? decks.get(FIRST_ID); return { name: d.name, cards: d.cards }; },
  });
  const renderNet = () => { netLayer.innerHTML = online.active() && screen !== 'title' && screen !== 'lobby' ? netOverlay(online.state) : ''; };
  // This screen's seat: online, the host is the first seat and the guest the second; against the AI, the first
  // (or the second with ?seat=p2).
  const placeSeat = () => {
    if (online.active()) setSeat(online.role === 'host' ? 'p1' : 'p2', { online: true });
    else setSeat(params.get('seat') === 'p2' ? 'p2' : 'p1');
  };
  window.addEventListener('pagehide', () => online.goodbye());
  let presenting = false;
  let suppressClick = false;
  let skips = 0;
  // The effects layer (stage V1); without WebGL it is off and the S5 animations play.
  const vfx = createVfx(stage, { settings: () => settings, params });
  // (Stage X1: the background loader; a card image is known when its file exists, so Art Pending cards aren't fetched.)
  const loader = createLoader({ known: (u) => !u.startsWith('assets/cards/') || CARD_ART.has(u), vfx });
  const deckIdsNow = () => { const c = chosenDecks(decks); return [...c.you, ...c.ai]; };
  document.body.dataset.vfx = vfx.on ? 'webgl' : '2d';
  if (params.get('fps') === '1') import('./vfx/fps.js').then((m) => m.startFpsOverlay(vfx));
  const presenter = createPresenter(stage, {
    vfx,
    settings: () => settings,
    onBeat: ({ kind, caption, started, done, gold }) => {
      document.body.dataset.beat = kind ?? '';
      document.body.dataset.beatsStarted = String(started);
      document.body.dataset.beatsDone = String(done);
      if (kind) ui.caption = caption;
      // (Stage X3: a big moment's gold line once its effect has landed.)
      if (!kind && gold && goldWaiting.length) { const x = goldWaiting.shift(); subs.say({ text: x.text, gold: true, marks: x.marks }); }
      // (V5: while Space is held, every beat is skipped.)
      if (kind && skipHeld) setTimeout(() => presenter.skip(), 0);
    },
  });
  let seed = params.has('seed') ? Number(params.get('seed')) >>> 0 : (Date.now() % 1000000);
  let s;
  let rng;
  let ui;
  // The screen showing: title, setup, match or end (the flow is src/ui/flow.js).
  let screen = firstScreen(params);
  let timer = null;
  let reactTick = null;
  let version = 0;

  // --- Starting and advancing ----------------------------------------------------------------------------
  function newMatch({ opening = false } = {}) {
    // Nothing carries over from the last match: timers, effects, the presentation, the scorched map (it follows the state).
    clearTimeout(timer);
    stopReact?.();
    // (Stage L: the decks chosen on match setup, for you and for the AI; "The first deck" until you choose.)
    const chosen = chosenDecks(decks);
    s = createGame(seed, { decks: { [HUMAN]: chosen.you, [AI]: chosen.ai } });
    // (Stage X1: if the board's art or either deck's cards aren't in yet, the painted loading bar shows over it.)
    const need = loader.essentials([...chosen.you, ...chosen.ai]);
    // (The checks, with ?dev, skip the bar unless they ask for it with &loadbar: their scenes are drawn at once.)
    if (!loader.ready(need)) { loader.decks([...chosen.you, ...chosen.ai]); if (!params.has('dev') || params.has('loadbar')) showLoadingBar(document.body, loader, need); }
    rng = makeRng(seed * 7919);
    ui = freshUi();
    vfx.clear();
    ui.log = s.log.map(displayLine);
    const scene = params.get('scene');
    if (scene) fastForward(scene);
    presenting = false;
    document.body.dataset.presenting = '';
    screen = 'match';
    advance();
    // The opening (from match setup): who has initiative, a short banner reveal over the mulligan.
    if (opening && s.phase === 'mulligan') {
      stage.insertAdjacentHTML('beforeend', openingBanner(s.initiative));
      setTimeout(() => stage.querySelector('[data-region="opening"]')?.remove(), settings.lowMotion ? 900 : 1600);
    }
  }
  // The screens around a match, with a quick crossfade (instant in low motion).
  let fading = null;
  let goCount = 0;
  async function go(next, then = null) {
    if (!next) return;
    hidePreview();   // (stage G: a change of screen ends any hover)
    const lm = !!settings.lowMotion;
    // (Stage M: screens can change twice in a moment online, connecting then setup: each change ends any fade still
    // running and keeps its own, so none is left holding the stage faded out.)
    const mineGo = ++goCount;
    if (fading) { fading.cancel(); fading = null; }
    let fade = null;
    if (!lm && stage.animate) {
      // (Stage X3: a band of warm light wipes across as the old screen fades.)
      screenWipe(document.getElementById('viewport'), { lowMotion: lm });
      fade = stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards', easing: 'ease-in' });
      fading = fade;
      await fade.finished.catch(() => {});
      if (mineGo !== goCount) { fade.cancel(); return; }
    }
    clearTimeout(timer);
    stopReact();
    if (screen === 'match' && next !== 'match') { vfx.clear(); presenting = false; document.body.dataset.presenting = ''; }
    if (screen === 'library' && next !== 'library') library.close();
    screen = next;
    ui = ui ?? freshUi();
    ui.settingsOpen = false;
    if (then) then(); else draw();
    if (fade) { fade.cancel(); if (fading === fade) fading = null; if (!lm) stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); }
  }
  function freshUi() {
    return { sel: null, menu: null, picks: {}, prompt: '', caption: '', log: [], mulligan: new Set(), react: null, toast: '', previews: {}, settingsOpen: false, settings };
  }

  // Dev aid (?scene=mid|react|lastbattle|end): both sides play as the AI until that moment, for screenshots and checks.
  function fastForward(scene) {
    const done = {
      mid: () => s.round >= 4 && s.phase === 'battle' && !s.reactWindow && actor(s) === HUMAN,
      react: () => s.reactWindow?.reactor === HUMAN,
      // (Stage F: a React moment of each kind, for the checks' scenes.)
      'react-attack': () => s.reactWindow?.reactor === HUMAN && s.reactWindow.pending.type === 'attack',
      'react-adapt': () => s.reactWindow?.reactor === HUMAN && s.reactWindow.pending.type === 'action',
      'react-strat': () => s.reactWindow?.reactor === HUMAN && s.reactWindow.pending.type === 'strat',
      lastbattle: () => s.lastBattle && s.phase === 'battle' && !s.reactWindow && actor(s) === HUMAN,
      // (V5: the other player's turn, for the turn plaque's scene.)
      enemy: () => s.round >= 4 && s.phase === 'battle' && !s.reactWindow && actor(s) === AI,
      end: () => s.phase === 'gameOver',
      quest: () => s.phase === 'battle' && !s.reactWindow && Object.values(s.players).some((p) => (p.quests ?? []).some((qq) => !qq.complete && qq.progress >= qq.quest.need - 2)),
    }[scene] ?? (R_SCENES[scene] ? () => s.round >= 4 && s.phase === 'battle' && !s.reactWindow && actor(s) === HUMAN : null);
    if (!done) return;
    for (let i = 0; i < 4000 && !done() && s.phase !== 'gameOver'; i++) apply(preferred(actor(s)) ?? chooseAction(s, actor(s), rng));
    if (R_SCENES[scene]) R_SCENES[scene]();
    // (Stage H, a dev aid for the hand's layout scenes: ?hand=N moves cards between your Draw Pile and your hand
    // until you hold N. Only the checks use it; it is never part of play.)
    if (params.has('hand')) {
      const n = Math.max(0, Math.min(12, Number(params.get('hand')) || 0));
      s = structuredClone(s);
      const me = s.players[HUMAN];
      while (me.hand.length > n) me.drawPile.unshift(me.hand.pop());
      while (me.hand.length < n && me.drawPile.length) me.hand.push(me.drawPile.shift());
    }
  }

  // Stage R's scenes (dev aids for the screenshots and checks, from the mid-match position; never part of play):
  //   wyrm       you summon The Ashen Wyrm (a real Summon action), its Location arriving with it;
  //   reward     your Quest is complete: its Campaign Creature card is in your hand (stage U), face up for both;
  //   prime-next a creature in your hand whose Prime is next Round;
  //   protect    your Martial creature is Ready and an enemy Shield guards another enemy (click it to target).
  const R_SCENES = {
    wyrm: () => {
      s = structuredClone(s);
      const me = s.players[HUMAN];
      me.hand.push(cardAtRound('the-ashen-wyrm', s.round, 'scene-wyrm'));
      me.baseEnergy = Math.max(me.baseEnergy, 5);
      const list = legalActions(s, HUMAN, 'summon').filter((a) => a.uid === 'scene-wyrm');
      if (list.length) apply(list[Math.floor(list.length / 2)]);
    },
    reward: () => {
      s = structuredClone(s);
      const me = s.players[HUMAN];
      const camp = CARDS.find((d) => d.id === (params.get('camp') ?? 'the-grove-accord')) ?? CARDS.find((d) => d.cardType === 'Campaign');
      me.hand.push({ ...campaignCreatureOf(cardDef(camp.id), 'scene-lc'), reward: true, campaignId: camp.id });
    },
    'prime-next': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN];
      if (me.hand.some((c) => primeNextRound(s, c))) return;
      const i = me.drawPile.findIndex((c) => primeNextRound(s, c));
      const id = i >= 0 ? null : CARDS.find((d) => (d.cardType === 'Character' || d.cardType === 'Monster') && primeNextRound(s, cardAtRound(d.id, s.round, 'x')))?.id;
      if (i >= 0) me.hand.splice(1, 0, me.drawPile.splice(i, 1)[0]);
      else if (id) me.hand.splice(1, 0, cardAtRound(id, s.round, 'scene-prime-next'));
    },
    protect: () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid) => onBoard(s, creatureAtLevel(cardDef(id), level, uid));
      me.row = me.row.map(() => null); them.row = them.row.map(() => null); s.locations = [];
      me.row[1] = { ...L('ironhide-brawler', 5, 'scene-atk'), spent: false };
      them.row[3] = { ...L('oathsworn-recruit', 5, 'scene-shield'), spent: true };
      them.row[4] = { ...L('gloomfang-wolf', 4, 'scene-wolf'), spent: true };
      them.row[6] = { ...L('deepforge-acolyte', 4, 'scene-priest'), spent: true };
      syncBonuses(s);
    },
  };

  // Stage N's scenes (dev aids for the screenshots and checks, from the mid-match position; never part of play):
  //   n-board    a mid-game board of Batch 1's cards, with Gallows Hill and Stormbreak Crags placed;
  //   n-deepmaw  you summon The Deepmaw (a real Summon action), The Drowned Reach arriving with it;
  //   n-choose   Maren in your hand, to summon with her "choose one" (the checks click through it);
  //   n-undying  your Ready Gorran and an enemy Cairn it will defeat, so its Undying saves it (the checks attack).
  //   n2-frozen, n2-chill (stage N2): see below.
  const N_SCENES = {
    'n-board': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid, over = {}) => ({ ...onBoard(s, creatureAtLevel(cardDef(id), level, uid)), spent: true, ...over });
      me.row = me.row.map(() => null); them.row = them.row.map(() => null); s.locations = [];
      const place = (id, start, owner) => { const c = cardAtRound(id, s.round, `scene-loc-${id}`); s.locations.push({ uid: `loc-scene-${id}`, owner, card: c, name: c.name, start, width: c.width, roundsLeft: c.rounds, passive: c.passive }); };
      place('gallows-hill', 0, HUMAN);
      place('stormbreak-crags', 4, AI);
      // (Stage U: a Monster takes 2 lanes, both in one Location or both in the Wilds.)
      me.row[0] = L('stonewatch-bulwark', 6, 'scene-hilde', { health: 7, currentHealth: 7 });
      me.row[1] = L('lanternhall-minstrel', 4, 'scene-maren', { primeSummon: true });
      me.row[2] = L('cairn-revenant', 5, 'scene-cairn');
      me.row[4] = L('ironclaw-bear', 5, 'scene-bear', { spent: false });
      me.row[6] = L('nightglass-blade', 4, 'scene-vessa', { spent: false });
      me.row[7] = L('cogwright-inventor', 4, 'scene-pell', { primeSummon: true, attack: 4, health: 5, currentHealth: 5 });
      them.row[0] = L('redmaw-shaman', 5, 'scene-grusha', { primeSummon: true });
      them.row[1] = L('hearthmoor-keeper', 4, 'scene-tamsin');
      them.row[2] = L('rime-elemental', 5, 'scene-rime');
      them.row[4] = L('skyreach-wyvern', 4, 'scene-wyvern', { primeSummon: true });
      them.row[6] = L('mirefang-stalker', 4, 'scene-mirefang');
      syncBonuses(s);
      me.row[4].currentHealth = 2;
      syncBonuses(s);
      const hand = ['shield-wall', 'glass-veil', 'chain-lightning', 'knives-in-the-dark', 'market-day', 'warhorn-of-the-vanguard', 'the-ember-crown'];
      me.hand = hand.map((id, i) => cardAtRound(id, s.round, `scene-hand-${i}`));
    },
    'n-deepmaw': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN];
      me.hand.push(cardAtRound('the-deepmaw', s.round, 'scene-deepmaw'));
      me.baseEnergy = Math.max(me.baseEnergy, 5);
      if (s.phase === 'battle' && !s.reactWindow) s.turn = HUMAN;   // (stage U2: on your turn, whenever it's set up)
      let list = legalActions(s, HUMAN, 'summon').filter((a) => a.uid === 'scene-deepmaw');
      // (Stage U2: it needs 2 empty spaces side by side in the Wilds; if the seed's board has none, yours in the Wilds
      // make way.)
      if (!list.length) {
        for (let l = 0; l < me.row.length; l++) if (!s.locations.some((x) => l >= x.start && l < x.start + x.width)) me.row[l] = null;
        syncBonuses(s);
        list = legalActions(s, HUMAN, 'summon').filter((a) => a.uid === 'scene-deepmaw');
      }
      if (list.length) apply(list[Math.floor(list.length / 2)]);
    },
    'n-choose': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN];
      if (!me.row.some(Boolean) || !me.row.some((c) => !c)) return;
      me.hand.splice(0, 0, cardAtRound('lanternhall-minstrel', s.round, 'scene-maren'));
      me.baseEnergy = Math.max(me.baseEnergy, 6);
    },
    'n-undying': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid) => onBoard(s, creatureAtLevel(cardDef(id), level, uid));
      me.row = me.row.map(() => null); them.row = them.row.map(() => null); s.locations = []; s.strats = [];
      me.row[3] = { ...L('ironhide-brawler', 5, 'scene-gorran'), spent: false };
      them.row[3] = { ...L('cairn-revenant', 5, 'scene-cairn'), spent: true, currentHealth: 2 };
      them.row[6] = { ...L('rime-elemental', 4, 'scene-rime'), spent: true };
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
      syncBonuses(s);
    },
    // Stage N2: Chill's Frozen. n2-frozen: the n-board scene a Round on, your Vessa Frozen by the Rime Sprite (frost
    // crust and FROZEN tag). n2-chill: your Ready Hilde and an enemy Rime Sprite, Spent, for a real attack to freeze her.
    'n2-frozen': () => {
      N_SCENES['n-board']();
      const me = s.players[HUMAN];
      Object.assign(me.row[6], { spent: true, frozen: true });
    },
    'n2-chill': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid) => onBoard(s, creatureAtLevel(cardDef(id), level, uid));
      me.row = me.row.map(() => null); them.row = them.row.map(() => null); s.locations = []; s.strats = [];
      me.row[3] = { ...L('stonewatch-bulwark', 4, 'scene-hilde'), spent: false };
      them.row[3] = { ...L('rime-elemental', 5, 'scene-rime'), spent: true };
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
      syncBonuses(s);
    },
  };
  Object.assign(R_SCENES, N_SCENES);
  // Stage X3's scenes (dev aids for the clips and checks of a Location leaving the board; never part of play):
  //   x3-expire     n-board with Gallows Hill on its last Round and the enemy already passed: your Pass ends the
  //                 Battle Phase, and at Dusk it expires with creatures on its lanes;
  //   x3-legend     an enemy Ashen Wyrm at 1 Health on The Ashfall, and your Ready Gorran to defeat it (the checks
  //                 attack it with __match.actWhere);
  //   x3-lastbattle n-board in Round 9 with the enemy already passed: your Pass ends the Round, and at the next Dawn
  //                 the Last Battle sweeps both Locations away.
  const X3_SCENES = {
    'x3-expire': () => {
      N_SCENES['n-board']();
      s.locations[0].roundsLeft = 1;
      s.strats = [];
      for (const c of s.players[HUMAN].row) if (c) c.spent = true;
      s.passesInARow = 1;
    },
    'x3-legend': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid) => onBoard(s, creatureAtLevel(cardDef(id), level, uid));
      me.row = me.row.map(() => null); them.row = them.row.map(() => null); s.locations = []; s.strats = [];
      const wyrm = { ...onBoard(s, cardAtRound('the-ashen-wyrm', s.round, 'scene-wyrm')), spent: true };
      them.row[2] = wyrm;
      const loc = cardAtRound(wyrm.ownLocation, s.round, 'loc-of-scene-wyrm');
      s.locations.push({ uid: 'loc-scene-wyrm', owner: AI, card: loc, name: loc.name, start: 2, width: wyrm.width, roundsLeft: null, passive: loc.passive, legendaryUid: wyrm.uid });
      me.row[3] = { ...L('ironhide-brawler', 5, 'scene-gorran'), spent: false };
      me.row[6] = { ...L('stonewatch-bulwark', 4, 'scene-hilde'), spent: true };
      them.row[6] = { ...L('rime-elemental', 4, 'scene-rime'), spent: true };
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
      syncBonuses(s);
      them.row[2].currentHealth = 1;
    },
    'x3-lastbattle': () => {
      N_SCENES['n-board']();
      s.round = RULES.lastBattleRound - 1;
      s.strats = [];
      for (const c of s.players[HUMAN].row) if (c) c.spent = true;
      s.passesInARow = 1;
    },
    // x3-win / x3-lose: x3-expire with you (or the enemy) one Renown short of winning: Dusk's dominance decides it.
    'x3-win': () => { X3_SCENES['x3-expire'](); s.players[HUMAN].renown = RULES.win - 1; s.players[AI].renown = 40; },
    'x3-lose': () => { X3_SCENES['x3-expire'](); s.players[AI].renown = RULES.win - 1; s.players[HUMAN].renown = 40; },
  };
  Object.assign(R_SCENES, X3_SCENES);

  // Stage U's scenes (dev aids for the screenshots and checks; never part of play):
  //   u-quests    both sides hold 3 Campaigns at different progress; your Bounty Board is one defeat from complete,
  //               your Ready Ironhide Brawler faces a wounded enemy (attack it to complete the Quest by real input);
  //   u-complete  u-quests, and that attack is made: the Quest's completion moment plays.
  const U_SCENES = {
    'u-quests': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid, over = {}) => ({ ...onBoard(s, creatureAtLevel(cardDef(id), level, uid)), ...over });
      const camp = (who, id, progress, complete = false) => {
        const c = cardAtRound(id, s.round, `scene-camp-${who}-${id}`);
        return { uid: `quest-scene-${who}-${id}`, cardUid: c.uid, id, name: c.name, quest: c.quest, progress: progress < 0 ? c.quest.need + progress : progress, complete, completedRound: complete ? s.round - 1 : undefined };   // (a negative progress: that many short of its number, whatever the number is)
      };
      me.quests = [camp(HUMAN, 'the-bounty-board', -1), camp(HUMAN, 'the-ember-crown', 3), camp(HUMAN, 'lady-corwens-commission', 1)];
      them.quests = [camp(AI, 'the-siege-of-greywater', 4), camp(AI, 'the-grove-accord', 3, true), camp(AI, 'the-smugglers-run', 1)];
      if (!them.hand.some((c) => c.reward)) them.hand.push({ ...campaignCreatureOf(cardDef('the-grove-accord'), 'scene-oak'), reward: true, campaignId: 'the-grove-accord' });
      me.row = me.row.map(() => null); them.row = them.row.map(() => null);
      // (Lane 8 stays in the Wilds, whatever the seed's AI placed: a Location's bonus there would change the attack.)
      s.locations = s.locations.filter((l) => !l.legendaryUid && l.start + l.width <= 7);
      me.row[7] = L('ironhide-brawler', 5, 'scene-gorran', { spent: false });
      them.row[7] = L('oathsworn-recruit', 4, 'scene-foe', { spent: true, currentHealth: 1 });
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');   // (no React to turn the attack aside)
      syncBonuses(s);
    },
    'u-complete': () => {
      U_SCENES['u-quests']();
      const a = legalActions(s, HUMAN, 'attack').find((x) => x.from === 7 && x.target?.kind === 'creature' && x.target.space === 7);
      if (a) setTimeout(() => act(a), 600);
    },
    // u-later: (stage U2) u-quests, the attack made and The Bounty Board completed by the engine, then both sides pass
    // into the next Round: Rook, earned a Round ago, waits in your hand on your turn. ?camp=the-grove-accord gives
    // Oakheart (2 lanes) instead.
    'u-later': () => {
      U_SCENES['u-quests']();
      if (params.get('camp') === 'the-grove-accord') {
        const me = s.players[HUMAN];
        me.quests = me.quests.map((q) => (q.id === 'the-bounty-board' ? { ...q, id: 'the-grove-accord', name: cardDef('the-grove-accord').name, quest: { ...q.quest } } : q));
        s.players[AI].quests = s.players[AI].quests.filter((q) => q.id !== 'the-grove-accord');
        s.players[AI].hand = s.players[AI].hand.filter((c) => !c.reward);
      }
      if (s.phase === 'battle' && !s.reactWindow) s.turn = HUMAN;   // (the scene starts on your turn, whenever it's set up)
      const a = legalActions(s, HUMAN, 'attack').find((x) => x.from === 7 && x.target?.kind === 'creature' && x.target.space === 7);
      if (a) apply(a);
      const r0 = s.round;
      for (let i = 0; i < 12 && (s.round === r0 || s.turn !== HUMAN); i++) {
        const pass = legalActions(s, s.turn, 'pass')[0];
        if (!pass) break;
        apply(pass);
      }
      ui.log.length = 0;
    },
    // u-place: for the placement preview's checks. Your hand: Ironroot Pass (a Location, 2 lanes), the Gloomfang Wolf (a
    // Monster, 2 lanes) and The Deepmaw (a Legendary, 2 lanes, with The Drowned Reach); Emberfall Ruins over lanes 6–8
    // and the enemy's Wolf in lanes 2–3 (so a Location over lanes 1–2 or 3–4 would split it).
    'u-place': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid, over = {}) => ({ ...onBoard(s, creatureAtLevel(cardDef(id), level, uid)), ...over });
      me.row = me.row.map(() => null); them.row = them.row.map(() => null);
      const emb = cardAtRound('emberfall-ruins', s.round, 'scene-emb');
      s.locations = [{ uid: 'loc-scene-emb', owner: AI, card: emb, name: emb.name, start: 5, width: emb.width, roundsLeft: 2, passive: emb.passive }];
      them.row[1] = L('gloomfang-wolf', s.round, 'scene-foe-wolf', { spent: true });
      me.row[6] = L('oathsworn-recruit', s.round, 'scene-mine', { spent: true });
      me.hand = [cardAtRound('ironroot-pass', s.round, 'scene-pass'), cardAtRound('gloomfang-wolf', s.round, 'scene-wolf'), cardAtRound('the-deepmaw', Math.max(s.round, 6), 'scene-deepmaw'), ...me.hand.filter((c) => c.cardType === 'Action').slice(0, 2)];
      me.baseEnergy = Math.max(me.baseEnergy, 8);
      s.lastBattle = null;
      syncBonuses(s);
    },
    // u-market: the Market in one phase (?phase=fresh|market|clearance), a 2-Gold Item on sale with 6 Stock (?item=id
    // sells that Item instead, at its own price: stage U2).
    'u-market': () => {
      s = structuredClone(s);
      const m = s.market;
      const item = cardAtRound(params.get('item') ?? 'healers-salve', s.round, 'scene-market-item');
      m.onSale = params.has('item') ? { ...item, stock: 6 } : { ...item, price: 2, stock: 6 }; m.full = 6; m.soldOut = null;
      m.stock = { fresh: 6, market: 4, clearance: 1 }[params.get('phase') ?? 'market'] ?? 4;
      s.players[HUMAN].gold = Math.max(s.players[HUMAN].gold, 4);
      // (Stage BP1b: a Held Item needs a creature of yours with free hands; with the new cards the AI's play-through
      // can leave every one holding an Item, so the first gives its up.)
      const mine = s.players[HUMAN].row.filter(Boolean);
      if (item.kind === 'Held' && mine.length && mine.every((c) => c.held)) { mine[0].held = null; syncBonuses(s); }
    },
  };
  Object.assign(R_SCENES, U_SCENES);

  // Stage B1's scenes (dev aids for the screenshots and checks, from the mid-match position; never part of play):
  //   b1-board    a board of set 1's cards: Brakka's Inspire links, Snikkit and the Cairnlight Wisp Veiled, a Jarl;
  //   b1-veiled   your Veiled Snikkit is Ready to attack (&go=1: it attacks, and its veil falls away);
  //   b1-hester   Hester (Level 4) in your hand with Exert ready and an enemy to hit: "Summon, Exerted";
  //   b1-cleave   your Frosthewn Jarl attacks the middle of three enemy creatures (&go=1: it attacks);
  //   b1-vigil    The Barrow Vigil at 2 of 3, a creature at its Prime in your hand (&go=1: it's summoned).
  const B1_SCENES = {
    'b1-board': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid, over = {}) => ({ ...onBoard(s, creatureAtLevel(cardDef(id), level, uid)), ...over });
      s.locations = [];
      me.row = me.row.map(() => null); them.row = them.row.map(() => null);
      me.row[0] = L('gutterknife-cutthroat', 3, 'b1-snikkit', { spent: false, primeSummon: true });
      me.row[1] = L('ironhide-brawler', 5, 'b1-gorran', { spent: false });
      me.row[2] = L('rimeguard-huscarl', 5, 'b1-brakka', { spent: true });
      me.row[3] = L('saltwhisper-tidecaller', 4, 'b1-neris', { spent: true });
      me.row[4] = L('frosthewn-giant', 7, 'b1-jarl', { spent: true });
      them.row[0] = L('cairnlight-shade', 2, 'b1-wisp', { spent: true });
      them.row[2] = L('gloamtide-maw', 4, 'b1-maw', { spent: true });
      them.row[4] = L('hearthbell-chaplain', 4, 'b1-tobin', { spent: true, primeSummon: true });
      them.row[5] = L('cairnbound-hexer', 6, 'b1-hester', { spent: true, primeSummon: true });
      them.row[6] = L('frosthewn-giant', 3, 'b1-young', { spent: true });
      const card = cardAtRound('the-rimefields', s.round, 'b1-rime');
      s.locations.push({ uid: 'loc-b1-rime', owner: AI, card, name: card.name, start: 4, width: 2, roundsLeft: 3, passive: card.passive });
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');   // (no React to turn the scenes' attacks aside)
      syncBonuses(s);
    },
    'b1-veiled': () => {
      B1_SCENES['b1-board']();
      const me = s.players[HUMAN];
      for (const x of me.row) if (x && x.uid !== 'b1-snikkit') x.spent = true;
      for (const x of s.players[AI].row) if (x) x.spent = true;
      if (params.get('go')) {
        const a = legalActions(s, HUMAN, 'attack').find((x) => x.from === 0 && x.target?.kind === 'creature' && x.target.space === 2);
        if (a) setTimeout(() => act(a), 600);
      }
    },
    'b1-hester': () => {
      B1_SCENES['b1-board']();
      const me = s.players[HUMAN];
      me.row[6] = null; me.row[7] = null;
      me.hand = [creatureAtLevel(cardDef('cairnbound-hexer'), 4, 'b1-hand-hester'), ...me.hand.filter((c) => c.cardType !== 'Item').slice(0, 4)];
      me.baseEnergy = Math.max(me.baseEnergy, 4);
      me.exertMax = Math.max(me.exertMax, 2);
      me.exhaust = [];
    },
    'b1-cleave': () => {
      B1_SCENES['b1-board']();
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid, over = {}) => ({ ...onBoard(s, creatureAtLevel(cardDef(id), level, uid)), ...over });
      s.locations = [];
      for (const x of me.row) if (x) x.spent = true;
      me.row[4].spent = false;
      them.row = them.row.map(() => null);
      them.row[4] = L('hollowfoot-cutpurse', 5, 'b1-c1', { spent: true });
      them.row[5] = L('ironhide-brawler', 5, 'b1-c2', { spent: true });
      them.row[6] = L('thornwood-scout', 5, 'b1-c3', { spent: true });
      syncBonuses(s);
      if (params.get('go')) {
        const a = legalActions(s, HUMAN, 'attack').find((x) => x.from === 4 && x.target?.kind === 'creature' && x.target.space === 5);
        if (a) setTimeout(() => act(a), 600);
      }
    },
    // b1-shade: your Cairnlight Shade is Ready; its On Attack picks another enemy in its target's Location.
    'b1-shade': () => {
      B1_SCENES['b1-board']();
      const me = s.players[HUMAN];
      for (const x of me.row) if (x) x.spent = true;
      me.row[6] = { ...onBoard(s, creatureAtLevel(cardDef('cairnlight-shade'), 3, 'b1-shade')), spent: false };
      // (A 4-lane Location over Tobin, Hester and the Youngling, so its On Attack has two to choose from.)
      const card = cardAtRound('stormbreak-crags', s.round, 'b1-crags');
      s.locations = [{ uid: 'loc-b1-crags', owner: AI, card, name: card.name, start: 4, width: 4, roundsLeft: 2, passive: card.passive }];
      syncBonuses(s);
    },
    'b1-vigil': () => {
      B1_SCENES['b1-board']();
      const me = s.players[HUMAN];
      const c = cardAtRound('the-barrow-vigil', s.round, 'b1-vigil-card');
      me.quests = [{ uid: 'quest-b1-vigil', cardUid: c.uid, id: 'the-barrow-vigil', name: c.name, quest: c.quest, progress: c.quest.need - 1, complete: false }];   // (one short, whatever its number)
      me.row[6] = null; me.row[7] = null;
      const prime = creatureAtLevel(cardDef('saltwhisper-tidecaller'), 7, 'b1-hand-neris');
      me.hand = [prime, ...me.hand.filter((c2) => c2.cardType !== 'Item').slice(0, 4)];
      me.baseEnergy = Math.max(me.baseEnergy, 5);
      if (params.get('go')) {
        const a = legalActions(s, HUMAN, 'summon').find((x) => x.uid === 'b1-hand-neris' && x.space === 6);
        if (a) setTimeout(() => act(a), 600);
      }
    },
  };
  Object.assign(R_SCENES, B1_SCENES);

  // Stage B2's scenes (dev aids for the screenshots and checks; never part of play; &go=1 plays the moment):
  //   b2-board   The Mere-Queen and The Weeping Mere on your side, set 2's creatures on the board, The Glass Dunes;
  //   b2-overrun your Caddoc (Overrun) is Ready across from a hurt enemy: it carries on into the Warlord;
  //   b2-shroud  an enemy Maelis (Shroud) and Firebolt in your hand: it can't be her target;
  //   b2-grizzik Grizzik in your hand at his Prime, two enemies in The Glass Dunes across from where he goes;
  //   b2-fleet   The Drowned Fleet at 2 of 3, a Location in your hand: placing it completes it.
  const B2_SCENES = {
    'b2-board': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid, over = {}) => ({ ...onBoard(s, creatureAtLevel(cardDef(id), level, uid)), ...over });
      s.locations = [];
      me.row = me.row.map(() => null); them.row = them.row.map(() => null);
      me.row[0] = L('wavecutter-harpooner', 3, 'b2-maelis', { spent: false });
      me.row[1] = L('gallant-knight', 5, 'b2-caddoc', { spent: true });
      me.row[2] = L('the-mere-queen', 8, 'b2-queen', { spent: true, primeSummon: true });
      me.row[4] = L('hammerchant-warsinger', 4, 'b2-durgan', { spent: true });
      me.row[5] = L('cogforged-golem', 5, 'b2-golem', { spent: true, primeSummon: true });
      me.row[7] = L('ashbound-pyrebinder', 4, 'b2-vix', { spent: true });
      them.row[0] = L('cinderfuse-bombardier', 4, 'b2-grizzik', { spent: true });
      them.row[2] = L('thornheart-grovewarden', 5, 'b2-faelan', { spent: true, currentHealth: 2 });
      them.row[3] = L('ironhide-brawler', 3, 'b2-gorran', { spent: true, attack: 1 });
      them.row[5] = L('cinderborn-flamewalker', 4, 'b2-cinder', { spent: true });
      them.row[7] = L('wavecutter-harpooner', 5, 'b2-maelis2', { spent: true });
      const mere = cardAtRound('the-weeping-mere', s.round, 'loc-of-b2-queen');
      s.locations.push({ uid: 'loc-b2-queen', owner: HUMAN, card: mere, name: mere.name, start: 2, width: 2, roundsLeft: null, passive: mere.passive, legendaryUid: 'b2-queen' });
      const dunes = cardAtRound('the-glass-dunes', s.round, 'b2-dunes');
      s.locations.push({ uid: 'loc-b2-dunes', owner: AI, card: dunes, name: dunes.name, start: 5, width: 3, roundsLeft: 2, passive: dunes.passive });
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');   // (no React to turn the scenes' attacks aside)
      syncBonuses(s);
    },
    'b2-overrun': () => {
      B2_SCENES['b2-board']();
      const me = s.players[HUMAN]; const them = s.players[AI];
      for (const x of me.row) if (x) x.spent = true;
      me.row[1].spent = false;
      for (const x of them.row) if (x) x.spent = true;
      them.row[3].currentHealth = 1;
      syncBonuses(s);
      if (params.get('go')) {
        const a = legalActions(s, HUMAN, 'attack').find((x) => x.from === 1 && x.target?.kind === 'creature' && x.target.space === 3);
        if (a) setTimeout(() => act(a), 600);
      }
    },
    'b2-shroud': () => {
      B2_SCENES['b2-board']();
      const me = s.players[HUMAN];
      for (const x of me.row) if (x) x.spent = true;
      me.hand = [cardAtRound('firebolt', s.round, 'b2-hand-bolt'), ...me.hand.filter((c) => c.cardType !== 'Item' && c.cardType !== 'Action').slice(0, 4)];
      me.baseEnergy = Math.max(me.baseEnergy, 4);
    },
    'b2-grizzik': () => {
      B2_SCENES['b2-board']();
      const me = s.players[HUMAN]; const them = s.players[AI];
      for (const x of me.row) if (x) x.spent = true;
      me.row[5] = null; me.row[7] = null;
      void them;
      me.hand = [creatureAtLevel(cardDef('cinderfuse-bombardier'), 5, 'b2-hand-grizzik'), ...me.hand.filter((c) => c.cardType !== 'Item' && c.cardType !== 'Action').slice(0, 4)];
      me.baseEnergy = Math.max(me.baseEnergy, 4);
      syncBonuses(s);
      if (params.get('go')) {
        const a = legalActions(s, HUMAN, 'summon').find((x) => x.uid === 'b2-hand-grizzik' && x.space === 6);
        if (a) setTimeout(() => act(a), 600);
      }
    },
    'b2-fleet': () => {
      B2_SCENES['b2-board']();
      const me = s.players[HUMAN];
      for (const x of me.row) if (x) x.spent = true;
      s.locations = s.locations.filter((l) => l.legendaryUid);
      const c = cardAtRound('the-drowned-fleet', s.round, 'b2-fleet-card');
      me.quests = [{ uid: 'quest-b2-fleet', cardUid: c.uid, id: 'the-drowned-fleet', name: c.name, quest: c.quest, progress: c.quest.need - 1, complete: false }];   // (one short, whatever its number)
      me.hand = [cardAtRound('ironroot-pass', s.round, 'b2-hand-pass'), ...me.hand.filter((c2) => c2.cardType !== 'Item' && c2.cardType !== 'Action').slice(0, 4)];
      syncBonuses(s);
      if (params.get('go')) {
        const a = legalActions(s, HUMAN, 'placeLocation').find((x) => x.uid === 'b2-hand-pass' && x.start === 0);
        if (a) setTimeout(() => act(a), 600);
      }
    },
  };
  Object.assign(R_SCENES, B2_SCENES);

  // Stage B3's scenes (dev aids for the screenshots and checks, from B2's board; never part of play):
  //   b3-foresee    Posy (Tealeaf Diviner) in your hand: summon her and Foresee 3 (?go=1 summons her);
  //   b3-mott       Mott (Lichlamp Gravelord) in your hand and three creature cards in your Released Pile;
  //   b3-nessa      Nessa (Deepdelver Sapper) in your hand, a Shielded enemy across from space 7;
  //   b3-sanctuary  the enemy has attacked your creature and you hold Sanctuary (?go=1 plays its React);
  //   b3-realms     The Realms United at 4 of 5 Realms, a Frostmarch creature in your hand.
  const b3Hand = (card, energy = 6) => {
    const me = s.players[HUMAN];
    for (const x of me.row) if (x) x.spent = true;
    me.row[7] = null;   // (the space the scene's creature is summoned to, across from the enemy in space 7)
    me.hand = [card, ...me.hand.filter((c) => c.cardType !== 'Item' && c.cardType !== 'Action').slice(0, 4)];
    me.baseEnergy = Math.max(me.baseEnergy, energy);
    syncBonuses(s);
  };
  const b3Go = (find) => { if (params.get('go')) { const a = find(); if (a) setTimeout(() => act(a), 1500); } };
  const B3_SCENES = {
    'b3-foresee': () => {
      B2_SCENES['b2-board']();
      const me = s.players[HUMAN];
      if (me.drawPile.length < 6) { me.drawPile.push(...me.discard.splice(0)); }
      s.players[AI].gold = 0;   // (stage BP1b: Posy L4 has 2 Health now, so the enemy's Flask would defeat her before the screenshot)
      b3Hand(creatureAtLevel(cardDef('tealeaf-diviner'), 4, 'b3-hand-posy'));
      b3Go(() => legalActions(s, HUMAN, 'summon').find((x) => x.uid === 'b3-hand-posy' && x.space === 7));
    },
    'b3-mott': () => {
      B2_SCENES['b2-board']();
      const me = s.players[HUMAN];
      me.released = [cardAtRound('gallant-knight', s.round, 'b3-rel-caddoc'), cardAtRound('hoarfrost-mage', s.round, 'b3-rel-kestra'), cardAtRound('tealeaf-diviner', s.round, 'b3-rel-posy'), ...me.released.filter((c) => c.cardType !== 'Character' && c.cardType !== 'Monster')];
      b3Hand(creatureAtLevel(cardDef('lichlamp-mourner'), 6, 'b3-hand-mott'));
      b3Go(() => legalActions(s, HUMAN, 'summon').find((x) => x.uid === 'b3-hand-mott' && x.space === 7 && x.target?.released?.[0] === 'b3-rel-caddoc'));
    },
    'b3-nessa': () => {
      B2_SCENES['b2-board']();
      const them = s.players[AI];
      them.row[7] = { ...onBoard(s, creatureAtLevel(cardDef('oathsworn-recruit'), 5, 'b3-shield')), spent: true };
      b3Hand(creatureAtLevel(cardDef('deepdelver-sapper'), 5, 'b3-hand-nessa'));
      b3Go(() => legalActions(s, HUMAN, 'summon').find((x) => x.uid === 'b3-hand-nessa' && x.space === 7));
    },
    'b3-sanctuary': (rid = 'sanctuary') => {
      B2_SCENES['b2-board']();
      const me = s.players[HUMAN]; const them = s.players[AI];
      me.hand = [cardAtRound(rid, s.round, 'b3-hand-sanctuary'), ...me.hand.filter((c) => c.cardType !== 'Action').slice(0, 4)];
      me.baseEnergy = Math.max(me.baseEnergy, 4);
      for (const x of [...me.row, ...them.row]) if (x) x.spent = true;
      them.row[3].spent = false; them.row[3].attack = 5;
      s.turn = AI;
      syncBonuses(s);
      const atk = legalActions(s, AI, 'attack').find((x) => x.from === 3 && x.target?.kind === 'creature' && x.target.space === 4) ?? legalActions(s, AI, 'attack').find((x) => x.from === 3 && x.target?.kind === 'creature');
      if (!atk) console.warn('b3-sanctuary: no attack', JSON.stringify(legalActions(s, AI).slice(0, 8)), s.turn, s.phase);
      if (atk) apply(atk);
      if (params.get('go') && s.reactWindow?.reactor === HUMAN) b3Go(() => legalActions(s, HUMAN, 'react').find((x) => x.uid === 'b3-hand-sanctuary'));
    },
    'b3-realms': () => {
      B2_SCENES['b2-board']();
      const me = s.players[HUMAN];
      const c = cardAtRound('the-realms-united', s.round, 'b3-realms-card');
      me.quests = [{ uid: 'quest-b3-realms', cardUid: c.uid, id: 'the-realms-united', name: c.name, quest: c.quest, progress: c.quest.need - 1, realms: ['The Crownlands', 'The Hearthvales', 'The Highpeaks', 'The Sunken Coast', 'The Thornwood', 'The Red Steppe', 'The Barrowmoor', 'The Mistveil', 'The Emberwastes'].slice(0, c.quest.need - 1), complete: false }];   // (one Realm short, Kestra's Frostmarch the last)
      b3Hand(creatureAtLevel(cardDef('hoarfrost-mage'), 4, 'b3-hand-kestra'));
      b3Go(() => legalActions(s, HUMAN, 'summon').find((x) => x.uid === 'b3-hand-kestra' && x.space === 7));
    },
  };
  Object.assign(R_SCENES, B3_SCENES);
  // Stage PT1, part 1: the React interrupt: b3-sanctuary's attack answered with ?card= (Parry by default; ?go=1 plays it).
  R_SCENES['pt1-react'] = () => B3_SCENES['b3-sanctuary'](params.get('card') || 'parry');
  // Stage BP1b: The Hollow Hills, now 4 lanes wide, over lanes 1–4 (the tile's crop at its new width).
  const BP1_SCENES = {
    'bp1-hills': () => {
      B2_SCENES['b2-board']();
      const hills = cardAtRound('the-hollow-hills', s.round, 'bp1-hills');
      s.locations = s.locations.filter((l) => l.start >= 4);
      s.locations.push({ uid: 'loc-bp1-hills', owner: HUMAN, card: hills, name: hills.name, start: 0, width: hills.width, roundsLeft: hills.rounds, passive: hills.passive });
      syncBonuses(s);
    },
  };
  Object.assign(R_SCENES, BP1_SCENES);
  // Stage FX1: beats that play together. Volley in hand against five enemy creatures (two at 1 Health, so its Strat
  // defeats them together); Mistveil Marshes over lanes 1–4 and The Sunlit Shrine over lanes 5–7, each holding damaged
  // creatures of yours, so the next Dusk scores two dominances and the next Dawn heals several at once.
  const FX1_SCENES = {
    'fx1-group': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid, over = {}) => ({ ...onBoard(s, creatureAtLevel(cardDef(id), level, uid)), spent: true, ...over });
      me.row = me.row.map(() => null); them.row = them.row.map(() => null);
      const place = (id, start) => { const c = cardAtRound(id, s.round, `fx1-${id}`); s.locations.push({ uid: `loc-fx1-${id}`, owner: HUMAN, card: c, name: c.name, start, width: c.width, roundsLeft: 3, passive: c.passive }); };
      s.locations = [];
      place('mistveil-marshes', 0); place('the-sunlit-shrine', 4);
      me.row[0] = L('oathsworn-recruit', 4, 'fx1-g', { currentHealth: 1 });
      me.row[2] = L('stonewatch-bulwark', 4, 'fx1-h', { currentHealth: 1 });
      me.row[4] = L('deepforge-acolyte', 4, 'fx1-b', { currentHealth: 1 });
      me.row[6] = L('hearthbell-chaplain', 4, 'fx1-t', { currentHealth: 1 });
      them.row[1] = L('ironhide-brawler', 3, 'fx1-e1', { currentHealth: 1 });
      them.row[3] = L('ironhide-brawler', 3, 'fx1-e2', { currentHealth: 1 });
      them.row[5] = L('thornheart-grovewarden', 5, 'fx1-e3');
      them.row[7] = L('wavecutter-harpooner', 5, 'fx1-e4');
      them.hand = []; them.gold = 0; s.market.onSale = null;   // (the enemy does nothing: only the beats being timed play)
      me.hand = [cardAtRound('volley', s.round, 'fx1-volley'), ...me.hand.filter((c) => c.cardType !== 'Action').slice(0, 4)];
      me.baseEnergy = Math.max(me.baseEnergy, 6);
      syncBonuses(s);
    },
    // A defeat between two neighbours: enemy creatures in spaces 3, 4 and 5 (the middle one at 1 Health); with &go=1
    // your Ready creature across from space 4 attacks it.
    'fx1-defeat': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid, over = {}) => ({ ...onBoard(s, creatureAtLevel(cardDef(id), level, uid)), spent: true, ...over });
      me.row = me.row.map(() => null); them.row = them.row.map(() => null);
      s.locations = [];
      them.row[3] = L('ironhide-brawler', 4, 'fx1-left');
      them.row[4] = L('hollowfoot-cutpurse', 4, 'fx1-mid', { currentHealth: 1 });
      them.row[5] = L('cinderwick-prodigy', 4, 'fx1-right');
      me.row[4] = L('oathsworn-recruit', 6, 'fx1-mine', { spent: false });
      them.hand = []; them.gold = 0;
      syncBonuses(s);
      if (params.get('go')) setTimeout(() => { const a = legalActions(s, HUMAN, 'attack').find((x) => x.from === 4 && x.target?.kind === 'creature' && x.target.space === 4); if (a) act(a); }, 1500);
    },
  };
  Object.assign(R_SCENES, FX1_SCENES);

  // Stage NC3-1's scenes (dev aids for the screenshots, from the mid-match position; never part of play):
  //   nc3-push     your Ready Bran with Shoulder Charge in hand, two enemy creatures across (the checks play its Adapt);
  //   nc3-honed    a Honed Sarrow in your hand (Level 2 Honed to 4, her Prime);
  //   nc3-protect  enemy Ghazra, the Sworn Shield, at Level 6, and your Ready Arcane creature (click the Warlord);
  //   nc3-road     The Drovers' Road placed, with creatures of both sides in it.
  const NC3_SCENES = {
    'nc3-push': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid, over = {}) => ({ ...onBoard(s, creatureAtLevel(cardDef(id), level, uid)), spent: true, ...over });
      me.row = me.row.map(() => null); them.row = them.row.map(() => null); s.locations = []; s.strats = [];
      me.row[3] = L('ironhide-brawler', 5, 'nc3-mine', { spent: false });
      them.row[3] = L('gloomfang-wolf', 4, 'nc3-wolf');
      them.row[5] = L('cairn-revenant', 5, 'nc3-cairn');
      them.hand = []; them.gold = 0;
      me.hand = [cardAtRound('shoulder-charge', s.round, 'nc3-charge'), ...me.hand.filter((c) => c.cardType !== 'Action').slice(0, 4)];
      me.baseEnergy = Math.max(me.baseEnergy, 6);
      s.turn = HUMAN;
      syncBonuses(s);
    },
    'nc3-honed': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN];
      const sarrow = creatureAtLevel(cardDef('brushfang-huntress'), 2, 'nc3-sarrow');
      const honed = honedCard(sarrow, 4);
      if (honed.honed) honed.honed.round = s.round;
      me.hand = [honed, ...me.hand.filter((c) => c.uid !== 'nc3-sarrow').slice(0, 5)];
    },
    'nc3-protect': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid, over = {}) => ({ ...onBoard(s, creatureAtLevel(cardDef(id), level, uid)), spent: true, ...over });
      me.row = me.row.map(() => null); them.row = them.row.map(() => null); s.locations = []; s.strats = [];
      them.row[4] = L('warbanner-champion', 6, 'nc3-ghazra');
      them.row[0] = L('gloomfang-wolf', 4, 'nc3-wolf');
      me.row[3] = L('cinderwick-prodigy', 5, 'nc3-arcane', { spent: false });
      me.row[0] = L('oathsworn-recruit', 4, 'nc3-far', { spent: false });
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
      s.turn = HUMAN;
      syncBonuses(s);
    },
    'nc3-road': () => {
      s = structuredClone(s);
      const me = s.players[HUMAN]; const them = s.players[AI];
      const L = (id, level, uid, over = {}) => ({ ...onBoard(s, creatureAtLevel(cardDef(id), level, uid)), spent: true, ...over });
      me.row = me.row.map(() => null); them.row = them.row.map(() => null); s.locations = [];
      const c = cardAtRound('the-drovers-road', s.round, 'nc3-road');
      s.locations.push({ uid: 'loc-nc3-road', owner: HUMAN, card: c, name: c.name, start: 2, width: c.width, roundsLeft: c.rounds, passive: c.passive });
      me.row[2] = L('brushfang-huntress', 4, 'nc3-sarrow');
      me.row[3] = L('moonreed-songweaver', 5, 'nc3-lioren');
      them.row[2] = L('warbanner-champion', 5, 'nc3-ghazra');
      them.row[6] = L('strangleroot', 7, 'nc3-root');
      me.row[6] = L('oathsworn-recruit', 5, 'nc3-recruit');
      syncBonuses(s);
    },
  };
  Object.assign(R_SCENES, NC3_SCENES);
  // Stage NC3-2 (docs/82): the new cards in hand; Saplings, Militia, Grimble and the Hushwing on the board; a sealed enemy
  // Strat with Dispel in hand; Close Ranks with your Warlord in reach; Raze with a Location to remove; Ketta and the
  // Heirloom Blade in the Last Battle; The Barrow Mounds on the board.
  const nc3b = (fn) => () => {
    s = structuredClone(s);
    const me = s.players[HUMAN]; const them = s.players[AI];
    const L = (id, level, uid, over = {}) => ({ ...onBoard(s, creatureAtLevel(cardDef(id), level, uid)), spent: true, ...over });
    const T = (id, uid, over = {}) => ({ ...onBoard(s, tokenCard(id, uid)), spent: true, ...over });
    const loc = (id, owner, start, uid) => { const c = cardAtRound(id, s.round, uid); s.locations.push({ uid: `loc-${uid}`, owner, card: c, name: c.name, start, width: c.width, roundsLeft: c.rounds, passive: c.passive }); };
    me.row = me.row.map(() => null); them.row = them.row.map(() => null); s.locations = []; s.strats = [];
    fn({ me, them, L, T, loc });
    s.turn = HUMAN;
    syncBonuses(s);
  };
  const handOf = (...ids) => ids.map((id, i) => cardAtRound(id, s.round, `nc3b-h${i}`));
  Object.assign(R_SCENES, {
    'nc3b-hand': nc3b(({ me, them, L }) => {
      me.hand = handOf('close-ranks', 'dispel', 'raze', 'call-the-militia', 'stand-fast', 'brewmasters-stout', 'heirloom-blade', 'the-barrow-mounds', 'emberforge-berserker', 'hushwing');
      me.row[2] = L('bramblewick-druid', 4, 'nc3b-bryony');
      them.row[4] = L('gloomfang-wolf', 4, 'nc3b-wolf');
    }),
    // Stage CL1 (docs/83): the creature card update on the board: tokens of each tab kind, held-Item sockets on 1-lane
    // and wide tokens, a buffed and a damaged creature, Monsters' Level wells (one at Prime), a Legendary and a Campaign
    // Creature with their stars.
    'cl1-board': nc3b(({ me, them, L }) => {
      const item = (id, uid) => cardAtRound(id, s.round, uid);
      me.row[0] = L('stonewatch-bulwark', 6, 'cl1-hilde', { held: item('tower-shield', 'cl1-i1') });
      me.row[1] = L('saltwhisper-tidecaller', 5, 'cl1-neris');
      me.row[2] = L('thornwood-scout', 4, 'cl1-ilyra', { spent: false });
      me.row[3] = L('mossback-ancient', 6, 'cl1-treant');
      me.row[5] = L('ironhide-brawler', 5, 'cl1-gorran', { held: item('venomglass-dagger', 'cl1-i2') });
      me.row[6] = L('hushwing', 5, 'cl1-hush', { primeSummon: true });
      them.row[0] = L('the-mere-queen', 8, 'cl1-queen', { held: item('wraithbone-charm', 'cl1-i3') });
      them.row[3] = { ...onBoard(s, campaignCreatureOf(cardDef('lady-corwens-commission'), 'cl1-aldric')), spent: true };
      them.row[5] = L('gloomfang-wolf', 4, 'cl1-wolf');
      them.row[7] = L('thornwood-scout', 3, 'cl1-ilyra2', { width: 1 });
      syncBonuses(s);
      me.row[2].attack += 1;                                       // (buffed: its Attack tab turns green)
      me.row[5].currentHealth = 1;                                 // (damaged: its Health tab turns red)
    }),
    'nc3b-saplings': nc3b(({ me, them, L, T, loc }) => {
      loc('the-drovers-road', HUMAN, 0, 'nc3b-road');
      me.row[2] = L('bramblewick-druid', 5, 'nc3b-bryony');
      me.row[1] = T('sapling', 'tok-a');
      me.row[3] = T('sapling', 'tok-b');
      me.row[5] = T('militia', 'tok-c', { duskRemove: true });
      me.row[6] = T('militia', 'tok-d', { duskRemove: true });
      me.row[7] = L('ashpot-alchemist', 4, 'nc3b-grimble');
      them.row[2] = L('hushwing', 4, 'nc3b-hush');
      them.row[1] = L('gloomfang-wolf', 3, 'nc3b-wolf', { width: 1 });
      them.row[6] = L('emberforge-berserker', 4, 'nc3b-ketta');
      them.row[0] = null;
    }),
    // (Then you Pass, so the enemy's turn begins and its sealed Strat resolves: Dispel's React window opens for you.)
    'nc3b-dispel': () => { R_SCENES['nc3b-dispel-setup'](); s.players[HUMAN].acted = true; const a = legalActions(s, HUMAN).find((x) => x.type === 'pass'); if (a) apply(a); },
    'nc3b-dispel-setup': nc3b(({ me, them, L }) => {
      me.row[3] = L('ironhide-brawler', 5, 'nc3b-mine');
      them.row[5] = L('cairn-revenant', 5, 'nc3b-cairn');
      me.hand = [...handOf('dispel', 'firebolt'), ...me.hand.filter((c) => c.cardType !== 'Action').slice(0, 3)];
      const fb = cardAtRound('firebolt', s.round, 'nc3b-their-fb');
      s.stratsSealed = (s.stratsSealed ?? 0) + 1;
      s.strats.push({ uid: `strat-${s.stratsSealed}`, owner: AI, card: fb, target: { who: HUMAN, space: 3, uid: 'nc3b-mine' }, playedRound: s.round });
      me.baseEnergy = Math.max(me.baseEnergy, 6);
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
    }),
    'nc3b-closeranks': nc3b(({ me, them, L, loc }) => {
      loc('the-barrow-mounds', AI, 2, 'nc3b-mounds');
      me.row[3] = L('ironhide-brawler', 5, 'nc3b-mine', { spent: false });
      them.row[2] = L('emberforge-berserker', 5, 'nc3b-ketta');
      them.row[6] = L('gloomfang-wolf', 4, 'nc3b-wolf');
      me.hand = [...handOf('close-ranks', 'raze', 'stand-fast'), ...me.hand.filter((c) => c.cardType !== 'Action').slice(0, 3)];
      me.baseEnergy = Math.max(me.baseEnergy, 6);
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
    }),
    'nc3b-lastbattle': nc3b(({ me, them, L }) => {
      s.lastBattle = { startedRound: s.round, reason: 'Round 9' };
      const blade = cardAtRound('heirloom-blade', s.round, 'nc3b-blade');
      me.row[3] = { ...L('emberforge-berserker', 7, 'nc3b-ketta', { spent: false }), held: blade };
      me.row[4] = L('bramblewick-druid', 5, 'nc3b-bryony');
      me.exhaust = [{ position: 1, spentRound: s.round, recoversRound: s.round + 2 }, { position: 2, spentRound: s.round, recoversRound: s.round + 3 }];
      me.exertMax = Math.max(me.exertMax ?? 0, 3);
      them.row[2] = L('hushwing', 6, 'nc3b-elder');
      them.row[5] = L('gloomfang-wolf', 4, 'nc3b-wolf');
    }),
    'nc3b-barrow': nc3b(({ me, them, L, loc }) => {
      loc('the-barrow-mounds', HUMAN, 3, 'nc3b-mounds');
      me.row[3] = L('ashpot-alchemist', 4, 'nc3b-grimble');
      me.row[4] = L('emberforge-berserker', 5, 'nc3b-ketta', { undyingUsed: true });
      them.row[3] = L('hushwing', 4, 'nc3b-hush');
      them.row[1] = L('gloomfang-wolf', 4, 'nc3b-wolf');
      const dispelled = them.row[3];
      dispelled.silenced = { until: 'dusk', backup: { keywords: dispelled.keywords, hushBeside: dispelled.hushBeside }, kwWas: dispelled.keywords };
      dispelled.keywords = {}; delete dispelled.hushBeside;
    }),
    // Stage NC3-3 (docs/86): the new cards in hand; Ysra, Tamber, Thalen and a Ravener on the board with The Watchtower, a
    // Cursed Crown in an enemy socket and the enemy's hand seen through the Intercepted Letter; Thalen with the Grappling
    // Hook and a target to pull; Frozen enemies in a Location with Shatter in hand.
    'nc3c-hand': nc3b(({ me, them, L }) => {
      me.hand = handOf('shatter', 'muster', 'veterans-counsel', 'light-fingers', 'intercepted-letter', 'cursed-crown', 'grappling-hook', 'the-watchtower', 'tidemark-seer', 'hillhold-captain');
      me.row[2] = L('rimeshot-ranger', 4, 'nc3c-thalen');
      them.row[4] = L('ravener', 4, 'nc3c-ravener');
    }),
    'nc3c-board': nc3b(({ me, them, L, loc }) => {
      loc('the-watchtower', HUMAN, 2, 'nc3c-tower');
      s.locations.at(-1).placedRound = s.round - 1;
      me.row[0] = L('tidemark-seer', 5, 'nc3c-ysra');
      me.row[2] = L('hillhold-captain', 5, 'nc3c-tamber');
      me.row[3] = L('rimeshot-ranger', 6, 'nc3c-thalen', { held: cardAtRound('grappling-hook', s.round, 'nc3c-hook') });
      me.row[6] = L('ravener', 6, 'nc3c-ravener');
      them.row[2] = L('ironhide-brawler', 5, 'nc3c-gorran', { held: { ...cardAtRound('cursed-crown', s.round, 'nc3c-crown'), givenBy: HUMAN } });
      them.row[3] = L('gloomfang-wolf', 3, 'nc3c-wolf', { width: 1, frozen: true });
      them.row[5] = L('stonewatch-bulwark', 5, 'nc3c-hilde');
      me.peek = { round: s.round, cards: structuredClone(them.hand), by: 'Intercepted Letter' };
    }),
    'nc3c-hook': nc3b(({ me, them, L }) => {
      me.row[2] = L('rimeshot-ranger', 4, 'nc3c-thalen', { spent: false, held: cardAtRound('grappling-hook', s.round, 'nc3c-hook') });
      them.row[5] = L('ironhide-brawler', 4, 'nc3c-gorran');
      them.row[0] = L('gloomfang-wolf', 3, 'nc3c-wolf', { width: 1 });
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
    }),
    'nc3c-shatter': nc3b(({ me, them, L, loc }) => {
      loc('the-hollow-hills', AI, 2, 'nc3c-hills');
      me.row[1] = L('rimeshot-ranger', 5, 'nc3c-thalen');
      them.row[2] = L('gloomfang-wolf', 3, 'nc3c-wolf', { width: 1, frozen: true });
      them.row[3] = L('ironhide-brawler', 5, 'nc3c-gorran', { frozen: true });
      them.row[5] = L('stonewatch-bulwark', 4, 'nc3c-hilde');
      them.row[7] = L('cairn-revenant', 4, 'nc3c-cairn', { frozen: true });
      me.hand = [...handOf('shatter', 'muster'), ...me.hand.filter((c) => c.cardType !== 'Action').slice(0, 3)];
      me.baseEnergy = Math.max(me.baseEnergy, 6);
      them.hand = them.hand.filter((c) => c.cardType !== 'Action' && !(c.cardType === 'Event'));
    }),
    // Stage NC3-4 (docs/87): the new cards in hand; the four creatures at a low Level and a high one; a Thrall rising
    // after a defeat beside the enemy's Vesna; Cinderwasps spreading from a wounded Hive; The Riven Spire with a Shield and
    // a Ward in it; Hex of Forgetting's Favour, choosing from their hand.
    'nc3d-hand': nc3b(({ me, them, L }) => {
      me.hand = handOf('grave-pact', 'updraft', 'hex-of-forgetting', 'last-rites', 'victors-feast', 'heartwood-seed', 'vipers-kiss', 'the-riven-spire', 'gravebind-necromancer', 'brinepact-warlock');
      me.row[2] = L('tor-giant', 4, 'nc3d-tor');
      them.row[4] = L('cinderwasp-brood', 4, 'nc3d-wasp');
    }),
    'nc3d-low': nc3b(({ me, them, L, loc }) => {
      loc('the-hollow-hills', HUMAN, 4, 'nc3d-hills');
      me.row[0] = L('gravebind-necromancer', 1, 'nc3d-vesna');
      me.row[1] = L('brinepact-warlock', 1, 'nc3d-skreel');
      me.row[2] = L('cinderwasp-brood', 2, 'nc3d-wasp');
      me.row[4] = L('tor-giant', 2, 'nc3d-tor');
      them.row[1] = L('gravebind-necromancer', 3, 'nc3d-vesna2');
      them.row[3] = L('brinepact-warlock', 3, 'nc3d-skreel2');
      them.row[5] = L('tor-giant', 4, 'nc3d-tor2');
    }),
    'nc3d-high': nc3b(({ me, them, L, loc }) => {
      loc('the-hollow-hills', HUMAN, 4, 'nc3d-hills');
      me.row[0] = L('gravebind-necromancer', 5, 'nc3d-vesna');
      me.row[1] = L('brinepact-warlock', 5, 'nc3d-skreel');
      me.row[2] = L('cinderwasp-brood', 6, 'nc3d-wasp');
      me.row[4] = L('tor-giant', 6, 'nc3d-tor');
      them.row[1] = L('gravebind-necromancer', 6, 'nc3d-vesna2');
      them.row[3] = L('brinepact-warlock', 6, 'nc3d-skreel2');
      them.row[5] = L('cinderwasp-brood', 7, 'nc3d-wasp2');
    }),
    // (Then your attack defeats the enemy's Ironhide: the enemy Deathcaller raises a Thrall where it fell.)
    'nc3d-thrall': () => { R_SCENES['nc3d-thrall-setup'](); const a = legalActions(s, HUMAN).find((x) => x.type === 'attack' && x.from === 3 && x.target?.space === 3); if (a) apply(a); },
    'nc3d-thrall-setup': nc3b(({ me, them, L, T }) => {
      me.row[3] = L('ironhide-brawler', 6, 'nc3d-gorran', { spent: false, summonedRound: s.round - 1 });
      me.row[6] = L('thornwood-scout', 4, 'nc3d-ilyra');
      them.row[0] = L('gravebind-necromancer', 5, 'nc3d-vesna');
      them.row[3] = L('thornwood-scout', 3, 'nc3d-ilyra2', { currentHealth: 1 });
      them.row[6] = T('thrall', 'nc3d-old-thrall', { attack: 2, health: 1, currentHealth: 1 });
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
    }),
    // (Then your attack wounds the enemy's Hive: a Cinderwasp flies out to each empty space beside it.)
    'nc3d-hive': () => { R_SCENES['nc3d-hive-setup'](); const a = legalActions(s, HUMAN).find((x) => x.type === 'attack' && x.from === 2 && x.target?.space === 2); if (a) apply(a); },
    'nc3d-hive-setup': nc3b(({ me, them, L }) => {
      me.row[2] = L('thornwood-scout', 4, 'nc3d-ilyra', { spent: false, summonedRound: s.round - 1 });
      me.row[6] = L('ironhide-brawler', 4, 'nc3d-gorran');
      them.row[2] = L('cinderwasp-brood', 6, 'nc3d-hive');
      them.row[6] = L('gravebind-necromancer', 3, 'nc3d-vesna');
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
    }),
    'nc3d-spire': nc3b(({ me, them, L, loc }) => {
      loc('the-riven-spire', HUMAN, 2, 'nc3d-spire');
      me.row[2] = L('stonewatch-bulwark', 5, 'nc3d-hilde');
      me.row[3] = L('ironhide-brawler', 5, 'nc3d-gorran', { spent: false, summonedRound: s.round - 1 });
      me.row[6] = L('tor-giant', 4, 'nc3d-tor');
      them.row[2] = L('stonewatch-bulwark', 4, 'nc3d-hilde2');
      them.row[3] = L('saltwhisper-tidecaller', 4, 'nc3d-neris');
      them.row[6] = L('brinepact-warlock', 4, 'nc3d-skreel');
    }),
    // (Then you play Hex of Forgetting, Releasing Skreel for its Favour: their hand, face up while you choose.)
    'nc3d-hex': () => {
      R_SCENES['nc3d-hex-setup']();
      const hex = s.players[HUMAN].hand.find((c) => c.id === 'hex-of-forgetting');
      const a = legalActions(s, HUMAN).find((x) => x.type === 'event' && x.uid === hex?.uid && x.release.some((r) => s.players[HUMAN].hand.find((c) => c.uid === r)?.id === 'brinepact-warlock'));
      if (a) apply(a);
    },
    'nc3d-hex-setup': nc3b(({ me, them, L }) => {
      me.hand = handOf('hex-of-forgetting', 'brinepact-warlock', 'tor-giant');
      me.row[3] = L('gravebind-necromancer', 4, 'nc3d-vesna');
      them.row[4] = L('cinderwasp-brood', 4, 'nc3d-wasp');
      them.hand = handOf('firebolt', 'grave-pact', 'stonewatch-bulwark', 'healers-salve').map((c, i) => ({ ...c, uid: `nc3d-their-${i}` }));
    }),
    // Stage NC4 (docs/90, docs/92): the 24 new cards in hand (hands of 10, 10 and 4: the hand is laid out for 10); the eight creatures at a low Level and a
    // high one; the Bastion Golem with neighbours; Torva after an Action; Rusk's Gold steal; Landslide; the two Locations.
    'nc4-hand': nc3b(({ me, them, L }) => {
      me.hand = handOf('copperkettle-merchant', 'cinderstone-druid', 'saltbrush-smuggler', 'runeforge-wizard', 'gloamsprite', 'vastwing', 'thunderhead', 'bastion-golem', 'steel-answer', 'living-stone');
      me.row[2] = L('bastion-golem', 4, 'nc4-golem');
      them.row[5] = L('gloamsprite', 4, 'nc4-sprite');
    }),
    'nc4-hand2': nc3b(({ me, them, L }) => {
      me.hand = handOf('runeburst', 'war-chant', 'hexfire', 'a-good-bargain', 'forced-march', 'marching-song', 'landslide', 'scrying-pool', 'the-silver-market', 'the-stormspire');
      me.row[2] = L('vastwing', 4, 'nc4-vast');
      them.row[5] = L('thunderhead', 4, 'nc4-thunder');
    }),
    'nc4-hand3': nc3b(({ me, them, L }) => {
      me.hand = handOf('merchants-ledger', 'granite-charm', 'duelists-rapier', 'smoke-pellet');
      me.row[2] = L('copperkettle-merchant', 4, 'nc4-pip');
      them.row[5] = L('saltbrush-smuggler', 4, 'nc4-rusk');
    }),
    'nc4-low': nc3b(({ me, them, L }) => {
      me.row[0] = L('copperkettle-merchant', 1, 'nc4-pip');
      me.row[1] = L('cinderstone-druid', 1, 'nc4-orra');
      me.row[2] = L('saltbrush-smuggler', 1, 'nc4-rusk');
      me.row[3] = L('runeforge-wizard', 1, 'nc4-torva');
      me.row[4] = L('gloamsprite', 2, 'nc4-sprite');
      me.row[6] = L('thunderhead', 2, 'nc4-thunder');
      them.row[0] = L('vastwing', 2, 'nc4-vast');
      them.row[2] = L('bastion-golem', 2, 'nc4-golem');
      them.row[4] = L('saltbrush-smuggler', 3, 'nc4-rusk2');
      them.row[5] = L('copperkettle-merchant', 3, 'nc4-pip2');
    }),
    'nc4-high': nc3b(({ me, them, L }) => {
      me.row[0] = L('copperkettle-merchant', 5, 'nc4-pip');
      me.row[1] = L('cinderstone-druid', 5, 'nc4-orra');
      me.row[2] = L('saltbrush-smuggler', 5, 'nc4-rusk');
      me.row[3] = L('runeforge-wizard', 5, 'nc4-torva');
      me.row[4] = L('gloamsprite', 6, 'nc4-sprite');
      me.row[6] = L('thunderhead', 6, 'nc4-thunder');
      them.row[0] = L('vastwing', 6, 'nc4-vast');
      them.row[2] = L('bastion-golem', 6, 'nc4-golem');
      them.row[4] = L('cinderstone-druid', 6, 'nc4-orra2');
      them.row[5] = L('runeforge-wizard', 6, 'nc4-torva2');
    }),
    'nc4-golem': nc3b(({ me, them, L }) => {
      me.row[1] = L('stonewatch-bulwark', 4, 'nc4-hilde', { spent: false, summonedRound: s.round - 1 });
      me.row[2] = L('bastion-golem', 5, 'nc4-golem', { spent: false, summonedRound: s.round - 1 });
      me.row[4] = L('ironhide-brawler', 4, 'nc4-gorran', { spent: false, summonedRound: s.round - 1 });
      me.row[6] = L('thornwood-scout', 4, 'nc4-ilyra');
      them.row[2] = L('gloomfang-wolf', 3, 'nc4-wolf', { width: 1 });
      them.row[5] = L('thunderhead', 4, 'nc4-thunder');
    }),
    // (Then you play War Chant's Adapt: Torva's runes, +1 Attack for good.)
    'nc4-torva': () => {
      R_SCENES['nc4-torva-setup']();
      const wc = s.players[HUMAN].hand.find((c) => c.id === 'war-chant');
      const a = legalActions(s, HUMAN).find((x) => x.type === 'action' && x.uid === wc?.uid && x.mode === 'adapt');
      if (a) { apply(a); if (s.reactWindow) apply({ type: 'decline', who: s.reactWindow.reactor }); }
      // (Torva's Foresee: the card stays on top.)
      if (s.choices?.[0]?.type === 'foresee' && s.choices[0].who === HUMAN) apply({ type: 'foresee', who: HUMAN, top: s.choices[0].uids, bottom: [] });
    },
    // Stage WY1 (docs/96): the attack forecast (Rusk, with a Venomglass Dagger, at The Riven Spire, against a Basilisk
    // with Armour and Riposte beside a Bastion Golemling), the effect labels (?go attacks) and This Round.
    'wy1-attack': () => {
      R_SCENES['wy1-attack-setup']();
      // (?go: the attack is made as you would, a moment after, so its beats and labels play.)
      if (params.get('go')) setTimeout(() => { const a = legalActions(s, HUMAN, 'attack').find((x) => x.from === 2 && x.target?.kind === 'creature' && x.target.space === 2); if (a) act(a); }, 1200);
    },
    'wy1-attack-setup': nc3b(({ me, them, L, loc }) => {
      loc('the-riven-spire', HUMAN, 2, 'wy1-spire');
      me.row[2] = L('saltbrush-smuggler', 5, 'wy1-rusk', { spent: false, summonedRound: s.round - 1, held: cardAtRound('venomglass-dagger', s.round, 'wy1-dagger') });
      me.row[5] = L('ironhide-brawler', 5, 'wy1-gorran', { spent: false, summonedRound: s.round - 1 });
      them.row[2] = L('stonehide-basilisk', 3, 'wy1-basilisk', { spent: false });
      them.row[4] = L('bastion-golem', 3, 'wy1-golem');
      them.row[6] = L('gloomfang-wolf', 4, 'wy1-wolf', { width: 1 });
      them.gold = 3;
      // (Their hand holds no Actions, so no React comes and the attack plays as forecast; the panel still says they may.)
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
    }),
    // (A busy beat: a Bastion Golem summoned between two of yours, at The Silver Market: each gets its label.)
    'wy1-busy': () => {
      R_SCENES['wy1-busy-setup']();
      setTimeout(() => { const g = s.players[HUMAN].hand.find((c) => c.id === 'bastion-golem'); const a = legalActions(s, HUMAN, 'summon').find((x) => x.uid === g?.uid && x.space === 3); if (a) act(a); }, 1200);
    },
    'wy1-busy-setup': nc3b(({ me, them, L }) => {
      me.hand = handOf('bastion-golem', 'runeburst');
      me.baseEnergy = Math.max(me.baseEnergy, 6); me.energy = Math.max(me.energy ?? 0, 6);
      me.row[2] = L('ironhide-brawler', 5, 'wy1-gorran');
      me.row[5] = L('thornwood-scout', 4, 'wy1-ilyra');
      me.row[1] = L('brinepact-warlock', 4, 'wy1-skreel');
      them.row[3] = L('stonewatch-bulwark', 4, 'wy1-hilde');
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
    }),
    // (Then War Chant's Adapt, +1 Attack until Dusk to each of yours, Torva among them, beside a Bastion Golemling: This Round on her tabs.)
    'wy1-round': () => {
      R_SCENES['wy1-round-setup']();
      const wc = s.players[HUMAN].hand.find((c) => c.id === 'war-chant');
      const a = legalActions(s, HUMAN).find((x) => x.type === 'action' && x.uid === wc?.uid && x.mode === 'adapt');
      if (a) { apply(a); if (s.reactWindow) apply({ type: 'decline', who: s.reactWindow.reactor }); }
      // (Torva's Foresee: the card stays on top.)
      if (s.choices?.[0]?.type === 'foresee' && s.choices[0].who === HUMAN) apply({ type: 'foresee', who: HUMAN, top: s.choices[0].uids, bottom: [] });
    },
    'wy1-round-setup': nc3b(({ me, them, L, loc }) => {
      loc('the-silver-market', HUMAN, 2, 'wy1-market');
      me.hand = handOf('war-chant', 'runeburst');
      me.baseEnergy = Math.max(me.baseEnergy, 4);
      me.row[3] = L('runeforge-wizard', 5, 'wy1-torva', { held: cardAtRound('duelists-rapier', s.round, 'wy1-rapier') });
      me.row[4] = L('bastion-golem', 3, 'wy1-golem');
      them.row[3] = L('stonewatch-bulwark', 4, 'wy1-hilde');
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
    }),
    'nc4-torva-setup': nc3b(({ me, them, L }) => {
      me.hand = handOf('war-chant', 'runeburst', 'steel-answer');
      me.baseEnergy = Math.max(me.baseEnergy, 4);
      me.row[3] = L('runeforge-wizard', 5, 'nc4-torva');
      me.row[5] = L('ironhide-brawler', 4, 'nc4-gorran');
      them.row[3] = L('stonewatch-bulwark', 4, 'nc4-hilde');
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
    }),
    // (Then Rusk attacks: the enemy loses 1 Gold and you gain 1.)
    'nc4-rusk': () => {
      R_SCENES['nc4-rusk-setup']();
      const a = legalActions(s, HUMAN).find((x) => x.type === 'attack' && x.from === 2 && x.target?.space === 2);
      if (a) { apply(a); if (s.reactWindow) apply({ type: 'decline', who: s.reactWindow.reactor }); }
    },
    'nc4-rusk-setup': nc3b(({ me, them, L }) => {
      me.row[2] = L('saltbrush-smuggler', 5, 'nc4-rusk', { spent: false, summonedRound: s.round - 1 });
      me.row[5] = L('copperkettle-merchant', 4, 'nc4-pip');
      them.row[2] = L('stonewatch-bulwark', 4, 'nc4-hilde');
      them.gold = 3;
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
    }),
    // (Then you play Landslide on the enemy's Location: both sides take their damage at once.)
    'nc4-landslide': () => {
      R_SCENES['nc4-landslide-setup']();
      const ls = s.players[HUMAN].hand.find((c) => c.id === 'landslide');
      const a = legalActions(s, HUMAN).find((x) => x.type === 'event' && x.uid === ls?.uid && x.target?.who === AI);
      if (a) { apply(a); if (s.reactWindow) apply({ type: 'decline', who: s.reactWindow.reactor }); }
    },
    'nc4-landslide-setup': nc3b(({ me, them, L, loc }) => {
      loc('the-stormspire', AI, 2, 'nc4-spire');
      me.hand = handOf('landslide', 'oathsworn-recruit');
      me.row[2] = L('ironhide-brawler', 4, 'nc4-gorran');
      them.row[2] = L('thornwood-scout', 3, 'nc4-ilyra', { currentHealth: 2 });
      them.row[3] = L('gloomfang-wolf', 3, 'nc4-wolf', { width: 1 });
      them.hand = them.hand.filter((c) => c.cardType !== 'Action');
    }),
    'nc4-locations': nc3b(({ me, them, L, loc }) => {
      loc('the-silver-market', HUMAN, 0, 'nc4-market');
      loc('the-stormspire', AI, 5, 'nc4-spire');
      me.row[1] = L('copperkettle-merchant', 4, 'nc4-pip', { held: cardAtRound('merchants-ledger', s.round, 'nc4-ledger') });
      me.row[2] = L('saltbrush-smuggler', 4, 'nc4-rusk', { held: cardAtRound('duelists-rapier', s.round, 'nc4-rapier') });
      me.row[3] = L('ironhide-brawler', 4, 'nc4-gorran');
      them.row[5] = L('thunderhead', 4, 'nc4-thunder');
      them.row[1] = L('cinderstone-druid', 4, 'nc4-orra', { held: cardAtRound('granite-charm', s.round, 'nc4-charm') });
    }),
  });

  function apply(a) {
    const before = s.log.length;
    const prev = s;
    s = applyAction(s, a);
    version += 1;
    const lines = s.log.slice(before).map(displayLine);
    ui.log.push(...lines, ...whyLines(s.events, prev, s));
    if (ui.log.length > 400) ui.log.splice(0, ui.log.length - 400);
    // (Stage WY1: This Round's log of changes, from the events with their sources.)
    ui.roundLog = roundLogAdd(ui.roundLog, s.events, prev, s);
    return { prev, next: s, events: s.events, lines, logged: true };
  }

  // Show an action: draw the new state, play its beats (a click skips the current one), then go on.
  // Against the AI: its minimum think time, so its moves never blur together (?pace=ms overrides it, for the checks).
  const thinkMs = () => (params.has('pace') ? pace : ({ slow: 1350, normal: 900, fast: 540 }[settings.speed] ?? 900)   /* (stage PT1: back to before FX1; slow and fast 1.5x and 0.6x) */);
  // (Stage X3: what the other player just did shows in the turn plaque, beside their side of the board, never over
  // it; it stays until you act or they act again.)
  function announce(r) {
    ui.announce = null;
    if (r.who !== AI || !r.prev) return;
    ui.announce = announcement(r.prev, r.next, r.events ?? [], AI) ?? null;
    if (ui.announce) ui.announce.seq = (ui.announceSeq = (ui.announceSeq ?? 0) + 1);
  }
  function clearAnnouncement() {
    if (!ui?.announce) return;
    ui.announce = null;
    if (!presenting) draw();
  }
  // Stage X3: the Chronicle's entries and the subtitle's line for one action.
  function chronicle(r) {
    if (!r.prev || r.replay) return;
    const ents = chronicleOf(r.prev, r.next, r.events ?? [], r.who ?? null);
    if (!ents.length) return;
    ui.chron = [...ents.slice().reverse(), ...(ui.chron ?? [])].slice(0, 40);
    goldWaiting = ents.filter((x) => x.gold || (x.lead && /at its Prime/.test(x.text)));
    for (const x of goldWaiting) x.gold = true;
    const lead = ents.find((x) => x.lead);
    if (lead && !goldWaiting.includes(lead)) subs.say({ text: lead.text, marks: lead.marks });
    // (Stage U: a Quest's progress is said too, after the action's own line.)
    for (const x of ents) if (x.say && x !== lead && !goldWaiting.includes(x)) subs.say({ text: x.text, marks: x.marks });
  }
  // Replay the last action (against the AI or online): the same beats again, the state unchanged.
  function replay() {
    if (!lastShown || presenting || lastShown.next !== s) return;
    present({ ...lastShown, replay: true });
  }

  async function present(r) {
    clearTimeout(timer);
    stopReact();
    if (r.who === undefined) r.who = HUMAN;
    lastShown = r;
    if (r.who === AI) announce(r); else if (ui.announce) ui.announce = null;
    if (r.prev && !r.replay && !r.logged) { ui.roundLog = roundLogAdd(ui.roundLog, r.events, r.prev, r.next); r.logged = true; }
    chronicle(r);
    presenting = true;
    ui.locked = true;
    ui.sel = null; ui.menu = null; ui.prompt = ''; ui.attacker = null; ui.previews = {}; ui.forecasts = null; hideForecast();
    document.body.dataset.presenting = '1';
    draw();
    const mine = version;
    await presenter.play(r.prev, r.next, r.events);
    if (mine !== version) return;   // a new match started meanwhile
    // (Gold lines whose beat didn't play, skipped or in a version without it, still say their line.)
    for (const x of goldWaiting.splice(0)) subs.say({ text: x.text, gold: true, marks: x.marks });
    presenting = false;
    document.body.dataset.presenting = '';
    if (updates.length) return presentNext();
    advance();
  }

  // --- Online (stage M): the host's updates, from either player's action, played one after another ----------------
  function startOnline(game, { resume = false } = {}) {
    clearTimeout(timer);
    stopReact();
    stopHostClock();
    updates.length = 0;
    waiting = false;
    const midMatch = screen === 'match' && resume;
    s = game;
    version += 1;
    placeSeat();
    if (!midMatch) { ui = freshUi(); vfx.clear(); }
    ui.log = s.log.slice(-400).map(displayLine);
    presenting = false;
    document.body.dataset.presenting = '';
    if (midMatch) { advance(); renderNet(); return; }
    const opening = !resume && s.phase === 'mulligan';
    go('match', () => {
      screen = 'match';
      advance();
      renderNet();
      if (opening) {
        stage.insertAdjacentHTML('beforeend', openingBanner(s.initiative));
        setTimeout(() => stage.querySelector('[data-region="opening"]')?.remove(), settings.lowMotion ? 900 : 1600);
      }
    });
  }
  function onlineUpdate(prev, next, who) {
    const lines = next.log.slice(prev.log.length).map(displayLine);
    updates.push({ prev, next, events: next.events, lines, who });
    if (!presenting && screen === 'match') presentNext();
  }
  function presentNext() {
    const r = updates.shift();
    if (!r) return advance();
    stopHostClock();
    s = r.next;
    version += 1;
    if (r.who === HUMAN) waiting = false;
    ui.log.push(...r.lines, ...(r.prev ? whyLines(r.events, r.prev, r.next) : []));
    if (ui.log.length > 400) ui.log.splice(0, ui.log.length - 400);
    ui.caption = r.who === HUMAN ? '' : r.events.some((e) => e.type === 'decline') ? `${foe()} lets it happen.` : r.lines.find((l) => !/^Round \d/.test(l)) ?? r.lines[0] ?? '';
    present(r);
  }
  // The host times the guest's React window (with the guest's own timer setting) and tells the guest how long is
  // left; when it runs out, the host lets it happen for the guest.
  function startHostClock() {
    stopHostClock();
    const secs = online.guestTimer() ?? settings.reactSeconds;
    if (!secs || params.get('timer') === 'off') return;
    const total = secs * 1000;
    const deadline = performance.now() + total;
    const mine = version;
    const tick = () => {
      if (mine !== version || !online.active()) return stopHostClock();
      const left = Math.max(0, deadline - performance.now());
      online.clock(Math.round(left), total);
      if (left <= 0) { stopHostClock(); online.declineForGuest(); }
    };
    tick();
    hostClock = setInterval(tick, 500);
  }
  function stopHostClock() { clearInterval(hostClock); hostClock = null; }
  // (Stage X3: the caption pill over the map is gone: the subtitle line and the Chronicle say what happened.)

  function advance() {
    clearTimeout(timer);
    stopReact();
    ui.sel = null;
    ui.menu = null;
    ui.prompt = '';
    ui.attacker = null;
    const who = actor(s);
    if (s.phase === 'gameOver' || !who) return draw();
    // (Stage X3: the turn passes: once drawn, a slim ribbon of light runs from the plaque to whose turn it is.)
    if (lastActor && who !== lastActor && s.phase === 'battle') setTimeout(() => {
      const pl = stage.querySelector('[data-region="turn-plaque"]'); const lord = stage.querySelector(`[data-region="warlord-${who}"]`);
      if (pl && lord) { const a = stageBox(stage, pl); const b = stageBox(stage, lord); presenter.flourish('turn', { anchors: { plaque: { ...a, cx: a.x + 20, cy: a.y + a.h / 2 }, lordTo: { ...b, cx: b.x + b.w / 2, cy: b.y + b.h / 2 } } }); }
    }, 0);
    lastActor = who;
    if (online.active()) {
      // Online: the friend's move comes from the host (as an update); this screen waits, and says so.
      if (who === AI) {
        ui.locked = true;
        ui.caption = `${foe()} is choosing…`;
        if (online.role === 'host' && s.reactWindow?.reactor === AI) startHostClock();
        return draw();
      }
      if (waiting) { ui.locked = true; return draw(); }
    } else if (who === AI || autoplay) {
      ui.locked = true;
      // (V5: paused after the AI's last action, until you press Next or Space.)
      if (who === AI && settings.pauseAfter && lastShown?.who === AI && pausedFor !== lastShown && !skipHeld && !params.has('pace')) { paceWaiting = true; return draw(); }
      paceWaiting = false;
      draw();
      timer = setTimeout(() => aiStep(who), skipHeld ? 0 : who === AI ? thinkMs() : pace);
      return;
    }
    ui.locked = false;
    if (s.reactWindow) startReact();
    draw();
  }

  // Dev aid for the review clips (?prefer=night-raid:strat,call-to-arms:favour): when such a play is legal, the
  // AI makes it. It only picks among legal actions; it never changes the match any other way.
  const prefer = (params.get('prefer') ?? '').split(',').filter(Boolean).map((x) => x.split(':'));
  function preferred(who) {
    if (!prefer.length) return null;
    const hand = s.players[who].hand;
    // (V5: an Item too: from the hand or the Market, used now: ?prefer=flask-of-wildfire:use.)
    const idOf = (uid) => [...hand, s.market.onSale].find((c) => c?.uid === uid)?.id;
    for (const a of legalActions(s, who)) {
      for (const [id, how] of prefer) {
        if (idOf(a.uid) !== id) continue;
        if (a.type === 'action' && a.mode === how) return a;
        if (a.type === 'react' && how === 'react') return a;
        // (Stage A: a Location placed, for the tile screenshots: ?prefer=mistveil-marshes:place.)
        if (a.type === 'placeLocation' && how === 'place') return a;
        if (a.type === 'buyItem' && how === 'use') return a;
        if (a.type === 'event' && how === 'favour') {
          const card = hand.find((c) => c.uid === a.uid);
          if (card?.favour && a.release.some((u) => meetsCondition(hand.find((c) => c.uid === u), card.favour.condition))) return a;
        }
      }
    }
    return null;
  }
  function aiStep(who = AI) {
    if (actor(s) !== who || presenting) return;
    const a = preferred(who) ?? chooseAction(s, who, rng);
    const r = apply(a);
    r.who = who;
    ui.caption = captionFor(a, r.lines);
    present(r);
  }
  function captionFor(a, lines) {
    if (a.type === 'decline') return `${foe()} lets it happen.`;
    return lines.find((l) => !/^Round \d/.test(l)) ?? lines[0] ?? '';
  }

  // --- Human actions ------------------------------------------------------------------------------------
  const mine = () => (actor(s) === HUMAN ? legalActions(s, HUMAN) : []);

  function act(a) {
    ui.caption = '';
    clearAnnouncement();
    if (online.active()) {
      if (waiting || presenting) return;
      let sent;
      try { sent = online.act(a); } catch (err) { return toast(err.message); }
      if (!sent) return toast('Not connected to your friend right now: wait for them to reconnect.');
      // (The host's action comes straight back as an update; the guest waits for the host's answer.)
      if (online.role === 'guest' && !presenting) { waiting = true; stopReact(); ui.sel = null; ui.menu = null; ui.prompt = ''; ui.locked = true; draw(); }
      return;
    }
    present(apply(a));
  }

  // Begin narrowing a set of legal actions (one card's, one attacker's, the Market's...).
  let placedByDrop = false;   // (stage U: a drop has already chosen where the card goes)
  function choose(cands, label) {
    ui.menu = null;
    ui.sel = { cands, label, release: [], placed: placedByDrop && cands.every((a) => (a.space ?? a.start) === (cands[0].space ?? cands[0].start)) };
    placedByDrop = false;
    step();
  }
  function step() {
    const sel = ui.sel;
    ui.picks = basePicks();
    ui.place = null;
    if (!sel) return draw();
    const keys = new Set(sel.cands.map(actionKey));
    if (!sel.cands.length) return cancel();
    // (Stage R: an attack whose other targets are protected still shows its targeting, with the protection labels, so
    // you see why the guard is the one to hit; with nothing protected, a single target is attacked at once.)
    const showGuarded = sel.cands[0].type === 'attack' && !sel.targetPicked && protections(s, HUMAN, sel.cands[0].from).length > 0;
    // (Stage U: a Location, or a creature wider than one lane, always shows the placement preview, even with one place
    // it fits: you see where it lands and confirm it.)
    const t0 = sel.cands[0];
    const placing = !sel.placed && (t0.type === 'placeLocation' || (t0.type === 'summon' && (s.players[HUMAN].hand.find((c) => c.uid === t0.uid)?.width ?? 1) > 1));
    if (keys.size === 1 && !showGuarded && !placing) return act(sel.cands[0]);
    const differs = (f) => new Set(sel.cands.map((a) => (f === 'release' ? [...(a.release ?? [])].sort().join() : f === 'target' ? tkey(a.target) : String(a[f])))).size > 1;
    const field = ['space', 'start', 'mode', 'release', 'target'].find(differs) ?? (showGuarded ? 'target' : placing ? (t0.type === 'placeLocation' ? 'start' : 'space') : undefined)
      ?? (new Set(sel.cands.map((a) => tkey(a.aux))).size > 1 ? 'aux' : undefined);
    if (!field) return act(sel.cands[0]);
    sel.field = field;
    const p = ui.picks;
    // Stage N: a choose-one On Summon: a small menu of its modes (then its target, if the mode has one).
    if (field === 'mode') return chooseMode(sel);
    // Stage B3: a card to bring back from your Released Pile (Mott, the Scroll of Recall): a menu of the cards there.
    if (field === 'target' && sel.cands.some((a) => a.target?.released)) return chooseReleased(sel);
    if (field === 'space') {
      // (Stage U: a creature wider than one lane, a Monster or a Legendary, is placed with the placement preview: a ghost
      // across its lanes follows the pointer, lit where it fits, refused with a reason where it doesn't.)
      const card = s.players[HUMAN].hand.find((c) => c.uid === sel.cands[0].uid);
      const wide = sel.cands[0].type === 'summon' && (card?.width ?? 1) > 1;
      // (Placing it, the preview's diamonds are the click targets, not the cells.)
      if (wide) ui.place = placementFor(s, HUMAN, sel.cands, card);
      else p.cell = Object.fromEntries([...new Set(sel.cands.map((a) => a.space))].map((sp) => [`${HUMAN}:${sp}`, `space:${sp}`]));
      ui.prompt = wide ? `${sel.label}: choose where it goes (${card.width} lanes side by side${card.ownLocation && !s.lastBattle ? ', in the Wilds, where its Location arrives' : ', both in one Location or both in the Wilds'}) · Esc to cancel`
        : `${sel.label}: choose an empty space on your side · Esc to cancel`;
    } else if (field === 'start') {
      // (Stage U: you choose where a Location goes, with the placement preview.)
      p.cell = {};
      ui.place = placementFor(s, HUMAN, sel.cands, s.players[HUMAN].hand.find((c) => c.uid === sel.cands[0].uid));
      ui.prompt = `${sel.label}: choose where it goes (${cardWidth(sel)} lanes) · Esc to cancel`;
    } else if (field === 'release') {
      const n = sel.cands[0].release.length;
      p.release = {};
      for (const a of sel.cands) for (const u of a.release) if (!sel.release.includes(u)) p.release[u] = `rel:${u}`;
      ui.chosenRelease = sel.release;
      ui.favourCards = favourCards(sel);
      ui.prompt = `${sel.label}: choose ${n - sel.release.length} more card${n - sel.release.length === 1 ? '' : 's'} to Release · Esc to cancel`;
    } else if (field === 'target') {
      p.cell = {}; p.creature = {};
      ui.previews = {}; ui.forecasts = {};
      const seen = new Set();
      for (const a of sel.cands) {
        const t = a.target;
        const k = `t:${tkey(t)}`;
        // The outcome of choosing this target (damage both ways, defeats, Renown).
        // (Stage WY1: an attack's preview comes from the forecast, which plays it in the attacker's view of the game: it reads
        // nothing hidden. Hovering the target, or a first tap on it on a touch screen, shows the forecast panel.)
        if (!seen.has(k) && a.type === 'attack') {
          seen.add(k);
          const f = (() => { try { return forecastAttack(s, HUMAN, a.from, t, a.aux); } catch { return null; } })();
          ui.forecasts = { ...(ui.forecasts ?? {}), [k]: f };
          const txt = forecastBadge(f);
          if (txt) ui.previews[k] = txt;
        }
        if (!seen.has(k)) { seen.add(k); const txt = badgeFor(s, a, diff(s, outcome(s, a))); if (txt) ui.previews[k] = txt; }
        if (t.kind === 'warlord' || t.warlord) p.warlord = k;
        else if (t.kind === 'creature') p.creature[`${AI}:${t.space}`] = k;
        else if (t.area) for (const lane of lanesHere(s, t.space)) p.cell[`${t.who}:${lane}`] = k;
        else if (!t.none) p.creature[`${t.who}:${t.space}`] = k;
      }
      // (Stage B2: an enemy Shroud creature can't be a spell's target: clicking it says why, rather than nothing.)
      p.refuse = {};
      if (['action', 'react', 'event', 'buyItem'].includes(sel.cands[0].type)) {
        for (const { card, space } of creaturesOf(s, AI)) if (hasKeyword(card, 'shroud') && !p.creature[`${AI}:${space}`]) p.refuse[`${AI}:${space}`] = SHROUD_WHY(card);
      }
      // (Stage PT1, part 2: an enemy a guard keeps out of an attack's reach is refused with its reason, and the prompt
      // says what guards: "Shield: guards against Martial attacks".)
      let why = '';
      if (sel.cands[0].type === 'attack') {
        const prot = protections(s, HUMAN, sel.cands[0].from);
        for (const pr of prot) if (pr.target.kind === 'creature' && !p.creature[`${AI}:${pr.target.space}`]) p.refuse[`${AI}:${pr.target.space}`] = guardWhy(pr.by);
        if (prot.length) why = ` · ${whyOf(prot[0].by[0])}`;
      }
      ui.prompt = `${sel.label}: choose a target${why} · Esc to cancel`;
    } else if (field === 'aux') {
      // Stage B1 (reading 70): an On Attack that hits "another enemy creature in its target's Location" (Cairnlight
      // Shade): that creature is chosen with the attack, after its target.
      p.cell = {}; p.creature = {};
      for (const a of sel.cands) if (a.aux && !a.aux.none) p.creature[`${a.aux.who}:${a.aux.space}`] = `x:${tkey(a.aux)}`;
      ui.prompt = `${sel.label}: its On Attack: choose another enemy creature in its target's Location · Esc to cancel`;
    }
    draw();
  }
  const cardWidth = (sel) => s.players[HUMAN].hand.find((c) => c.uid === sel.cands[0].uid)?.width ?? '';
  // Stage N: "On Summon, choose one": each mode as a menu item, with what it does.
  function chooseMode(sel) {
    const card = s.players[HUMAN].hand.find((c) => c.uid === sel.cands[0].uid);
    const trig = summonChoiceTrigger(card);
    const modes = [...new Set(sel.cands.map((a) => a.mode))];
    const i = s.players[HUMAN].hand.indexOf(card);
    const el = stage.querySelectorAll('.hand-card')[i];
    ui.menu = { title: `${card.name}: choose one`, x: el ? parseFloat(el.style.left) : 600, items: modes.map((m, k) => ({
      label: m === 'both' ? 'Both' : `Choice ${k + 1}`, sub: m === 'both' ? trig.choose.map((x) => effectText(x.ops, x.target)).join(' ') : effectText(trig.choose[m].ops, trig.choose[m].target),
      list: sel.cands.filter((a) => a.mode === m), name: sel.label,
    })) };
    ui.prompt = `${sel.label}: choose one · Esc to cancel`;
    draw();
  }
  // Stage B3: "return a creature card from your Released Pile to your hand": each card there that can come back, as a
  // menu item (two together for Mott's Prime), with its Level now.
  function chooseReleased(sel) {
    const pileCards = s.players[HUMAN].released;
    const nameOf = (uid) => { const c = pileCards.find((x) => x.uid === uid); return c ? c.name : 'a card'; };
    const groups = new Map();
    for (const a of sel.cands) { const k = tkey(a.target); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(a); }
    const hc = s.players[HUMAN].hand.find((c) => c.uid === sel.cands[0].uid);
    const i = hc ? s.players[HUMAN].hand.indexOf(hc) : -1;
    const el = i >= 0 ? stage.querySelectorAll('.hand-card')[i] : null;
    ui.menu = { title: 'Return from your Released Pile', x: el ? parseFloat(el.style.left) : 600, released: true, items: [...groups.values()].map((list) => {
      const t = list[0].target;
      return { label: t.released ? t.released.map(nameOf).join(' and ') : 'Nothing to return', sub: t.released ? 'back to your hand, at this Round\'s Level' : '', list, name: sel.label };
    }) };
    ui.prompt = `${sel.label}: choose what comes back · Esc to cancel`;
    draw();
  }
  function favourCards(sel) {
    const ev = s.players[HUMAN].hand.find((c) => c.uid === sel.cands[0].uid);
    if (!ev?.favour) return [];
    const cond = ev.favour.condition;
    return s.players[HUMAN].hand.filter((c) => c.uid !== ev.uid && (!cond.cardType || c.cardType === cond.cardType) && (!cond.class || c.traits?.class === cond.class)).map((c) => c.uid);
  }
  function pick(key) {
    // Stage NC3-1: a choice mid-effect: "pks:<uid>" picks the creature to move (when several could), "pk:<key>" the
    // option itself (a space, a creature, a Level).
    if (key.startsWith('pk:')) { ui.pickSubject = null; return act({ type: 'pick', who: HUMAN, key: key.slice(3) }); }
    if (key.startsWith('pks:')) { ui.pickSubject = key.slice(4); return draw(); }
    const sel = ui.sel;
    if (!sel) return;
    const [kind, ...rest] = key.split(':');
    const v = rest.join(':');
    if (kind === 'space') sel.cands = sel.cands.filter((a) => String(a.space) === v);
    else if (kind === 'start') sel.cands = sel.cands.filter((a) => String(a.start) === v);
    else if (kind === 'rel') { sel.release.push(v); sel.cands = sel.cands.filter((a) => sel.release.every((u) => a.release.includes(u))); }
    else if (kind === 't') { sel.cands = sel.cands.filter((a) => tkey(a.target) === v); sel.targetPicked = true; }
    else if (kind === 'x') sel.cands = sel.cands.filter((a) => tkey(a.aux) === v);
    step();
  }
  function cancel() {
    ui.place = null;
    ui.sel = null; ui.menu = null; ui.prompt = ''; ui.chosenRelease = null; ui.favourCards = null; ui.attacker = null; ui.previews = {}; ui.forecasts = null; hideForecast();
    if (ui.react) ui.react.chosen = null;
    ui.picks = basePicks();
    draw();
  }

  // What's clickable with nothing selected.
  function basePicks() {
    const p = {};
    const acts = ui.locked ? [] : mine();
    const ch = s.choices?.[0];
    if (ch?.type === 'pick' && ch.who === HUMAN && !ui.locked && actor(s) === HUMAN) return choicePicks(ch);
    if (s.reactWindow) return p;
    p.hand = {};
    for (const a of acts) if (a.uid && ['summon', 'action', 'event', 'placeLocation', 'campaignOrder', 'retain'].includes(a.type)) p.hand[a.uid] = true;
    for (const a of acts) if (a.type === 'buyItem' && a.from === 'hand') p.hand[a.uid] = true;
    p.attacker = {};
    for (const a of acts) if (a.type === 'attack') p.attacker[a.from] = true;
    p.pass = acts.some((a) => a.type === 'pass');
    p.marketBuy = acts.some((a) => a.type === 'buyItem' && a.from === 'market');
    ui.passNote = !p.pass && actor(s) === HUMAN && s.phase === 'battle' && !s.reactWindow
      ? (passBlockers(s, HUMAN).length ? 'You can\'t Pass yet: a Ready creature of yours is faster than anything the enemy has. Attack first.'
        // (5.2, stage PT1: no opening Pass while there's anything else to do.)
        : s.players[HUMAN].acted === false ? 'You can\'t Pass as your first action of a Round while you can do something else. Retaining alone doesn\'t count.' : null)
      : null;
    return p;
  }

  // Stage NC3-1: what's clickable during a choice of space or creature: the creatures that could move (when there are
  // several), then the spaces the chosen one can go to (a Monster's 2); the creature to pick; a Hone is a panel.
  function choicePicks(ch) {
    const p = { cell: {}, creature: {}, choice: true };
    if (ch.kind === 'hone') return p;
    if (ch.kind === 'pickOwn') { for (const o of ch.options) p.creature[`${o.who}:${o.space}`] = `pk:${o.key}`; return p; }
    // (Stage NC4, Forced March: each Spent creature it may make Active; Done stops.)
    if (ch.kind === 'readySpent') { for (const o of ch.options) p.creature[`${o.who}:${o.space}`] = `pk:${o.key}`; return p; }
    // (Stage NC3-2: a token's empty space; the Hushwing Elder's Strat to stop is a panel.)
    if (ch.kind === 'token') { for (const o of ch.options) for (const lane of o.lanes ?? [o.lane]) p.cell[`${ch.who}:${lane}`] = `pk:${o.key}`; return p; }
    if (ch.kind === 'cancelStrat') return p;
    if (ch.kind === 'enemyRelease' || ch.kind === 'hexChoose') return p;   // (Stage NC3-4: Hex, a panel)
    const uids = [...new Set(ch.options.map((o) => o.uid))];
    const subj = uids.length === 1 ? uids[0] : uids.includes(ui.pickSubject) ? ui.pickSubject : null;
    if (!subj) { for (const o of ch.options) p.creature[`${o.who}:${o.from}`] = `pks:${o.uid}`; return p; }
    for (const o of ch.options.filter((x) => x.uid === subj)) {
      const w = s.players[o.who].row[o.from]?.width ?? 1;
      for (let k = 0; k < w; k++) if (!s.players[o.who].row[o.to + k]) p.cell[`${o.who}:${o.to + k}`] ??= `pk:${o.key}`;
    }
    if (uids.length > 1) for (const o of ch.options) if (o.uid !== subj) p.creature[`${o.who}:${o.from}`] = `pks:${o.uid}`;
    p.moving = { who: ch.options.find((o) => o.uid === subj).who, space: ch.options.find((o) => o.uid === subj).from };
    return p;
  }

  // A hand card: a small menu of the ways to play it (or straight on, when there's only one).
  function openHand(uid, only = null) {
    const card = s.players[HUMAN].hand.find((c) => c.uid === uid);
    const acts = only ?? mine().filter((a) => a.uid === uid && !(a.type === 'buyItem' && a.from === 'market'));
    const groups = [];
    // (Stage U2: a row's text is built only when it has actions: a Campaign reward isn't a deck card, so looking its
    // text up for rows it doesn't need threw and the click died.)
    const add = (label, sub, filter, extra = {}) => { const list = acts.filter(filter); if (list.length) groups.push({ label, sub: sub(), list, ...extra }); };
    // (Stage B1, reading a: a card with an "Exerted:" line offers "Summon" and "Summon, Exerted", which pays with Exert.)
    const exertWords = (cost) => { const n = splitCost(s.players[HUMAN], cost, true).fromExert; return `${cost} Energy, ${n} of it from Exert`; };
    const exertedLine = () => { const tr = (card.triggers ?? []).find((x) => x.exerted); return tr ? triggerLine(tr).replace(/\*\*/g, '') : ''; };
    add('Summon', () => (card.reward ? 'Free · a Campaign reward' : `${card.cost} Energy`), (a) => a.type === 'summon' && !a.exert);
    add('Summon, Exerted', () => `${exertWords(card.cost)} · ${exertedLine()}`, (a) => a.type === 'summon' && a.exert, { exert: true });
    for (const m of ['adapt', 'strat']) {
      if (!card.modes?.[m]) continue;
      add(MODE[m], () => `${card.modes[m].cost} Energy · ${card.modes[m].text.replace(/\*\*/g, '')}`, (a) => a.type === 'action' && a.mode === m && !a.exert);
      add(`${MODE[m]}, Exerted`, () => `${exertWords(card.modes[m].cost)} · ${card.modes[m].text.replace(/\*\*/g, '')}`, (a) => a.type === 'action' && a.mode === m && a.exert, { exert: true });
    }
    add('Play', () => `Release ${card.release} · ${card.text ?? safeDef(card)?.text ?? ''}`, (a) => a.type === 'event');
    add('Buy and use', () => `${card.price} Gold`, (a) => a.type === 'buyItem');
    add('Place', () => `over ${card.width} lanes for ${card.rounds} Rounds`, (a) => a.type === 'placeLocation');
    add('Campaign Order', () => `${card.order?.cost} Energy · ${card.order?.text}`, (a) => a.type === 'campaignOrder');
    // Stage P: a creature whose Prime is next Round says so on its Retain choice.
    const primeNext = card.stage === 'rising' && card.primeRound === s.round + 1;
    add('Retain', () => `1 Energy · keep it through Dusk${primeNext ? ' · Prime next Round' : ''}`, (a) => a.type === 'retain');
    if (!groups.length) { refuseCard(uid); return toast(`${card.name} can't be played now.`); }
    ui.handSel = uid;
    if (groups.length === 1) { choose(groups[0].list, `${groups[0].label} ${card.name}`); return; }
    const i = s.players[HUMAN].hand.indexOf(card);
    const el = stage.querySelectorAll('.hand-card')[i];
    ui.menu = { title: card.name, x: el ? parseFloat(el.style.left) : 600, items: groups.map((g) => ({ label: g.label, sub: g.sub, list: g.list, name: `${g.label} ${card.name}`, exert: !!g.exert })) };
    ui.picks = basePicks();
    ui.prompt = `${card.name}: choose how to play it · Esc to cancel`;
    draw();
  }

  function startReact() {
    const w = s.reactWindow;
    const acts = legalActions(s, HUMAN, 'react');
    const byUid = {};
    for (const a of acts) (byUid[a.uid] ??= []).push(a);
    const options = Object.entries(byUid).map(([uid, list]) => {
      const c = s.players[HUMAN].hand.find((x) => x.uid === uid);
      // What the action will do with this React (its first target) and without it.
      const d = diff(s, outcome(s, list[0]));
      return { uid, card: c, name: c.name, cost: c.modes.react.cost, text: c.modes.react.text, list, diff: d, with: summary(d) };
    });
    const total = settings.reactSeconds * 1000;
    const withoutDiff = diff(s, outcome(s, { type: 'decline', who: HUMAN }));
    // (Stage F: each plate's line says what it does, against letting it happen.)
    for (const o of options) o.line = outcomeLine(s, o.diff, withoutDiff);
    const played = w.pending.type === 'strat' ? w.pending.strat.card : w.pending.type === 'action' ? w.pending.card : null;
    ui.react = { what: reactWhat(w.pending), options, without: summary(withoutDiff), withoutDiff, withoutLine: outcomeLine(s, withoutDiff), playedCard: played ? renderCard(played, { size: 'mini' }) : null,
      total, left: total, deadline: performance.now() + total, chosen: null, shown: false };
    // (?timer=off, a dev aid for screenshots and checks: the window waits for a choice.)
    if (params.get('timer') === 'off') return;
    // (Online, the guest's window runs on the host's clock: this countdown only follows it; the host lets it happen.)
    if (online.active() && online.role === 'guest') {
      reactTick = setInterval(() => { if (ui.react) { ui.react.left = Math.max(0, ui.react.deadline - performance.now()); tickMoment(stage, ui.react); } }, 100);
      return;
    }
    reactTick = setInterval(() => {
      if (!ui.react) return;
      ui.react.left = Math.max(0, ui.react.deadline - performance.now());
      tickMoment(stage, ui.react);
      if (ui.react.left <= 0) { stopReact(); act({ type: 'decline', who: HUMAN }); }
    }, 100);
  }
  function stopReact() { clearInterval(reactTick); reactTick = null; ui.react = null; }
  function reactWhat(p) {
    const them = s.players[AI];
    if (p.type === 'attack') {
      const a = them.row[p.from];
      const d = p.target.kind === 'creature' ? s.players[HUMAN].row[p.target.space] : null;
      return `${foes()} ${a?.name ?? 'creature'} is attacking ${d ? `your ${d.name}` : 'your Warlord'}.`;
    }
    if (p.type === 'action') return `${foe()} plays ${p.card.name} (Adapt): ${p.card.modes.adapt.text}`;
    if (p.type === 'strat') return `${foes()} sealed Strat is resolving: ${p.strat.card.name}: ${p.strat.card.modes.strat.text}`;
    return `${foe()} acted.`;
  }

  // Stage B2: why a Shroud creature can't be chosen (rulebook 12.1).
  const guardWhy = (by) => `${protectionText(by)}. ${whyOf(by[0])}.`;
  // (Stage NC3-1: Ghazra's protection: what it does, in place of a guard's tip.)
  const whyOf = (g) => (g.protect ? `Enemy creatures within ${g.protect} lane${g.protect === 1 ? '' : 's'} of ${g.name} can't attack the Warlord` : KIND_TIPS[g.guard]);
  // Stage NC3-1: the enemy Warlord clicked (or dropped on) as an attack's target while a protector shuts it out: refused,
  // "Protected by Ghazra", her guard icon pulses (PT1's guard-pulse) and the shield arc flares.
  const refuseWarlord = (from) => {
    const pr = protections(s, HUMAN, from).find((x) => x.target.kind === 'warlord');
    if (!pr) return false;
    pulseGuards(pr.by);
    for (const arc of stage.querySelectorAll('.protect-arc')) { arc.classList.remove('flare'); void arc.offsetWidth; arc.classList.add('flare'); }
    const why = `${protectionText(pr.by)}. ${whyOf(pr.by[0])}.`;
    document.body.dataset.refused = why;
    toast(why);
    return true;
  };
  // (Stage PT1: the guards on these creatures pulse, to show what is in the way; stage CL1: their Health tabs' numbers.)
  const pulseGuards = (by) => {
    for (const g of by) {
      const ic = stage.querySelector(`.slot-card[data-who="${g.who}"][data-space="${g.space}"] [data-guard]`);
      if (!ic) continue;
      ic.classList.remove('guard-pulse'); void ic.offsetWidth; ic.classList.add('guard-pulse');
    }
  };
  const SHROUD_WHY = (card) => `${card.name} has Shroud: enemy Actions, Events and Items can't target it.`;
  function toast(msg) {
    ui.toast = msg;
    draw();
    setTimeout(() => { if (ui.toast === msg) { ui.toast = ''; draw(); } }, 1800);
  }

  // --- Keyboard and controller-style focus on the screens: arrows move, Enter chooses, Escape goes back ----------
  const navs = () => [...stage.querySelectorAll('[data-nav]')].filter((el) => !el.disabled && el.offsetParent !== null);
  const focusKey = () => { const a = document.activeElement; return a && stage.contains(a) && a.dataset?.nav !== undefined ? `${a.dataset.act}|${a.dataset.k ?? ''}|${a.dataset.v ?? ''}` : null; };
  function refocus(key) {
    if (screen === 'match') return;
    const list = navs();
    const el = (key && list.find((x) => `${x.dataset.act}|${x.dataset.k ?? ''}|${x.dataset.v ?? ''}` === key)) ?? list.find((x) => x.classList.contains('primary')) ?? list[0];
    el?.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', (e) => {
    if (screen === 'match' || screen === 'library') return;
    const list = navs();
    if (!list.length) return;
    const i = list.indexOf(document.activeElement);
    if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
      list[(i < 0 ? 0 : i + d + list.length) % list.length].focus({ preventScroll: true });
    } else if (e.key === 'Escape') {
      if (ui?.deckMenu) { ui.deckMenu = null; draw(); } else if (ui?.settingsOpen) { ui.settingsOpen = false; draw(); } else if (online.active() && (screen === 'setup' || screen === 'lobby')) online.leave(); else if (screen === 'setup') go('title');
    }
  });

  // Stage L: the decks on match setup. Against the AI: yours and the AI's, each chosen from "The first deck" and your
  // saved legal decks. Online: yours, and your friend's name and card count only; and why Begin was refused, if it was.
  function setupDecks() {
    const options = decks.legalDecks().map((d) => ({ id: d.id, name: d.name, count: cardCount(d.cards), builtIn: !!d.builtIn }));
    const c = decks.choice();
    const deckSide = (id) => { const d = decks.get(id) ?? decks.get(FIRST_ID); return { name: d.name, count: cardCount(d.cards), cards: listToIds(d.cards), choosable: true, options, chosen: d.id }; };
    if (!online.active()) return { [HUMAN]: deckSide(c.you), [AI]: deckSide(c.ai), refused: null };
    const info = online.state.decks;
    const mine = online.role === 'host' ? 'host' : 'guest';
    const theirs = mine === 'host' ? 'guest' : 'host';
    const r = info?.refused;
    const refused = r ? (r.who === mine ? `Your deck “${r.name}” can't be played: ${r.problems.join('; ')}. Choose another deck.`
      : `Your friend's deck “${r.name}” can't be played: ${r.problems.join('; ')}. They need to choose another deck.`) : null;
    const friend = info?.[theirs];
    return { [HUMAN]: deckSide(c.you), [AI]: { name: friend?.name ?? 'Their deck', count: friend?.count ?? 0, cards: null, choosable: false, options: [] }, refused };
  }

  // --- Drawing ---------------------------------------------------------------------------------------------
  function draw() {
    document.body.dataset.screen = screen;
    document.body.dataset.online = online.active() ? online.role : '';
    placeSeat();
    renderNet();
    if (screen === 'library') { stage.style.translate = ''; return library.draw(); }
    if (library.isActive()) library.close();
    if (screen === 'setup') loader.decks(deckIdsNow());
    if (screen === 'setup') {
      ui.decks = setupDecks();
      if (online.active()) online.sendDeck();
    }
    if (screen === 'title' || screen === 'setup' || screen === 'lobby') {
      codex.close();
      const keep = focusKey();
      stage.style.translate = '';
      ui.resume = screen === 'title' && !online.active() ? previewResume ?? savedHostMatch() : null;
      ui.notice = notice;
      ui.online = online.active() ? { role: online.role } : null;
      stage.innerHTML = screen === 'title' ? titleScreen(ui) : screen === 'setup' ? setupScreen(ui) : lobbyScreen(online.state);
      document.body.dataset.step = ui.settingsOpen ? 'settings' : ui.deckMenu && screen === 'setup' ? `deck-menu:${ui.deckMenu}` : 'idle';
      return refocus(keep);
    }
    ui.online = online.active() ? { role: online.role, rematch: online.state.rematch } : null;
    // V5: the pace controls and the cost preview. (Stage H: the red must-attack tag is gone, Elliott, 17 November
    // 2026; the hint under Pass says it.)
    ui.pace = { speed: settings.speed, pause: settings.pauseAfter, waiting: paceWaiting, canReplay: !!lastShown && lastShown.next === s && !presenting };
    ui.energyPreview = energyPreviewNow();
    if (!ui.sel) ui.place = null;
    if (!ui.sel && !ui.menu) { ui.picks = basePicks(); ui.handSel = null; ui.chosenRelease = null; ui.favourCards = null; ui.attacker = ui.attacker ?? null; }
    const keep = focusKey();
    // The end screen shows once the match is over and its last beats have played.
    ui.showEnd = s.phase === 'gameOver' && !presenting;
    if (ui.showEnd) screen = 'end';
    document.body.dataset.screen = screen;
    hover.el = null;   // (the redraw brings a fresh, hidden preview; a still pointer opens none until it moves)
    tip.key = null; tip.pending = null; clearTimeout(tip.timer);
    // (Stage WY1: effect labels outlast a redraw: they fade on their own.)
    const labels = stage.querySelector('#fx-labels');
    stage.innerHTML = render(s, ui);
    if (labels) stage.appendChild(labels);
    if (ui.showEnd) codex.close(); else codex.refresh();
    if (ui.showEnd) { refocus(keep); document.body.dataset.version = String(version); document.body.dataset.phase = s.phase; document.body.dataset.actor = ''; document.body.dataset.step = 'idle'; return; }
    vfx.attach(s);
    fitLabels(stage);
    fitMarket(stage);
    fitLog();
    document.fonts.ready.then(fitLog);
    document.body.dataset.version = String(version);
    document.body.dataset.phase = s.phase;
    document.body.dataset.actor = actor(s) ?? '';
    document.body.dataset.react = s.reactWindow ? s.reactWindow.reactor : '';
    document.body.dataset.round = String(s.round);
    document.body.dataset.step = ui.sel ? `sel:${ui.sel.field ?? ''}:${ui.sel.cands.length}:${ui.sel.release.length}` : ui.menu ? 'menu' : ui.settingsOpen ? 'settings' : 'idle';
    document.body.dataset.skips = String(skips);
    drawMoment();
    drawAim(true);
    afterDraw();
    fitHandTabs();
    fitQuestLines();
    glintNewSockets();
    mountPlace();
    // (Stage U: a redraw while a card is being dragged, a toast's timer for one, keeps the dragged card and its
    // placement preview.)
    if (drag?.active) {
      if (drag.ghost && !drag.ghost.isConnected) stage.appendChild(drag.ghost);
      if (drag.place) { mountPlace(drag.place, { dragging: true }); if (lastPlaceX != null) placeHover(drag.place, lastPlaceX); }
    }
    // (Stage R: while you choose an attack's target, what protects each enemy it can't reach.)
    if (ui.sel?.cands?.[0]?.type === 'attack' && ui.sel.field === 'target') showProtect(ui.sel.cands[0].from);
  }

  // Stage R: protection labels while targeting an attack (by clicking or by dragging): on each enemy a guard keeps out
  // of this attacker's reach, what protects it; the guard to hit instead glows. Gone when targeting ends.
  function showProtect(from) {
    clearProtect();
    // (Stage NC3-1: Ghazra's shield arc over the lanes she covers.)
    stage.querySelector('[data-region="map"]')?.insertAdjacentHTML('beforeend', protectArcHtml(s, AI));
    for (const p of protections(s, HUMAN, from)) {
      const text = protectionText(p.by);
      if (p.target.kind === 'creature') {
        const el = stage.querySelector(`.slot-card[data-who="${AI}"][data-space="${p.target.space}"]`);
        if (!el) continue;
        const lab = document.createElement('div');
        lab.className = 'protect-label';
        lab.dataset.region = 'protect';
        lab.innerHTML = `${esc(text)}<span class="protect-why">${esc(whyOf(p.by[0]))}</span>`;
        el.appendChild(lab);
      } else {
        const w = stage.querySelector(`[data-region="warlord-${AI}"]`);
        if (!w) continue;
        const r = stageBox(stage, w);
        const lab = document.createElement('div');
        lab.className = 'warlord-protect';
        lab.dataset.region = 'protect';
        lab.textContent = text;
        // (Stage U: inside the Warlord's panel, over its "Damage taken" line, so it never hangs over the board's top
        // row, where a 2-lane token now reaches.)
        lab.style.left = `${Math.round(r.x + 112)}px`;
        lab.style.top = `${Math.round(r.y + r.h - 40)}px`;
        stage.appendChild(lab);
      }
      for (const g of p.by) stage.querySelector(`.slot-card[data-who="${g.who}"][data-space="${g.space}"]`)?.classList.add('guard-hint');
      pulseGuards(p.by);
    }
  }
  function clearProtect() {
    stage.querySelectorAll('[data-region="protect"]').forEach((x) => x.remove());
    stage.querySelectorAll('.guard-hint').forEach((x) => x.classList.remove('guard-hint'));
  }

  // --- V5: the Energy display and the turn plaque, after each draw ------------------------------------------------
  // What a card or action costs in Energy (0 for none).
  const costOfCard = (c) => {
    if (!c) return 0;
    if (c.cardType === 'Character' || c.cardType === 'Monster') return c.cost ?? 0;
    if (c.cardType === 'Action') return Math.min(...['adapt', 'strat'].filter((m) => c.modes?.[m]).map((m) => c.modes[m].cost), Infinity) || 0;
    if (c.cardType === 'Campaign') return c.order?.cost ?? 0;
    return 0;
  };
  const costOfAction = (a) => {
    const c = s.players[HUMAN].hand.find((x) => x.uid === a.uid);
    if (a.type === 'summon') return c?.cost ?? 0;
    if (a.type === 'action' || a.type === 'react') return c?.modes?.[a.type === 'react' ? 'react' : a.mode]?.cost ?? 0;
    if (a.type === 'campaignOrder') return c?.order?.cost ?? 0;
    if (a.type === 'retain') return 1;
    return 0;
  };
  // While you hover or pick up something that costs Energy: what it would leave ("4 → 1").
  function energyPreviewNow() {
    if (!s || screen !== 'match' || presenting) return null;
    if (ui?.sel?.cands?.length) return costPreview(s, costOfAction(ui.sel.cands[0]));
    const uid = drag?.uid ?? (hover.el?.dataset.hover === 'hand' ? hover.el.dataset.uid : null);
    const c = uid ? s.players[HUMAN].hand.find((x) => x.uid === uid) : null;
    return c && actor(s) === HUMAN ? costPreview(s, costOfCard(c)) : null;
  }
  let shownPreview = '';
  function refreshEnergy() {
    const el = stage.querySelector('.my-energy');
    if (!el || !s || screen !== 'match') return;
    const p = energyPreviewNow();
    const key = JSON.stringify(p);
    if (key === shownPreview) return;
    shownPreview = key;
    el.innerHTML = energyDisplay(s, HUMAN, 'full', p);
  }
  function placeInBand(el) {
    const k = stage.getBoundingClientRect().width / STAGE_W;
    const sr = stage.getBoundingClientRect();
    const rect = (x) => { const r = x.getBoundingClientRect(); return { l: (r.left - sr.left) / k, r: (r.right - sr.left) / k, t: (r.top - sr.top) / k, b: (r.bottom - sr.top) / k }; };
    const map = stage.querySelector('[data-region="map"]');
    if (!map) return;
    const m = rect(map);
    const e0 = rect(el);
    const w = e0.r - e0.l; const h = e0.b - e0.t;
    const top = m.t + ROW_Y[AI] + TOKEN_H + (ROW_Y[HUMAN] - ROW_Y[AI] - TOKEN_H - h) / 2;
    const blocks = [...stage.querySelectorAll('.loc-label, [data-region="map"] .slot-card, .dom-line, .preview-badge')].map(rect).filter((b) => b.r > b.l);
    const free = (cx) => blocks.every((b) => cx + w / 2 + 6 <= b.l || cx - w / 2 - 6 >= b.r || top + h <= b.t || top >= b.b);
    const lo = m.l + w / 2 + 6; const hi = m.r - w / 2 - 6;
    const mid = (m.l + m.r) / 2;
    let x = null;
    for (let d = 0; d <= m.r - m.l && x === null; d += 16) for (const cx of [mid - d, mid + d]) if (x === null && cx >= lo && cx <= hi && free(cx)) x = cx;
    el.style.left = `${Math.round(x ?? mid)}px`;
    el.style.top = `${Math.round(x === null ? m.t + ROW_Y[HUMAN] + TOKEN_H + 6 : top)}px`;
  }

  function afterDraw() {
    if (screen !== 'match' || !s) return;
    subs.attach(stage);
    applyMarks();
    // (V5: the Location labels are taller now; where one would be under the prompt line, the prompt moves up to the
    // top of the band, under the upper row of cards.)
    // (Stage R: with 8 lanes the cards are taller, and the band between the rows holds the Location labels; the prompt
    // and the caption go in that band at the free place nearest the centre, clear of every label and card, or just
    // under your row if the band is full.)
    for (const el of stage.querySelectorAll('.prompt, .caption')) placeInBand(el);
    // (Stage R: the cards are taller, so the play menu slides sideways off any Ready creature of yours it would cover.)
    const menu = stage.querySelector('.menu');
    if (menu) {
      const k = stage.getBoundingClientRect().width / STAGE_W;
      const sr = stage.getBoundingClientRect();
      const r0 = menu.getBoundingClientRect();
      const ready = [...stage.querySelectorAll('[data-region="map"] .slot-card.ready')].map((el) => el.getBoundingClientRect());
      const hits = (dx) => ready.some((b) => r0.left + dx * k < b.right && b.left < r0.right + dx * k && r0.top < b.bottom && b.top < r0.bottom);
      const x0 = (r0.left - sr.left) / k;
      const w = r0.width / k;
      for (let d = 0; d <= STAGE_W; d += 20) {
        const opts = [d, -d].filter((dx) => x0 + dx >= 8 && x0 + dx + w <= 1556);
        const ok = opts.find((dx) => !hits(dx));
        if (ok !== undefined) { menu.style.left = `${Math.round(x0 + ok)}px`; break; }
      }
    }
    const p = s.players[HUMAN];
    const disp = stage.querySelector('.my-energy .en-disp');
    // Energy changed: the number counts to its new value and the crystal pulses; a spent Exert point flares into it.
    if (disp && lastEnergy !== null && (p.baseEnergy !== lastEnergy || p.exhaust.length !== lastExhaust)) {
      const num = disp.querySelector('.en-num');
      const from = lastEnergy;
      const to = p.baseEnergy;
      disp.classList.add('pulse');
      if (!settings.lowMotion && from !== to && num) {
        const t0 = performance.now();
        const tick = (t) => { const k = Math.min(1, (t - t0) / 450); if (!num.isConnected) return; num.textContent = String(Math.round(from + (to - from) * k)); if (k < 1) requestAnimationFrame(tick); };
        num.textContent = String(from);
        requestAnimationFrame(tick);
      }
      if (p.exhaust.length > lastExhaust && !settings.lowMotion) flareRunes(disp, p.exhaust.length - lastExhaust);
      // (Stage X2: Energy spent shatters from its crystal in painted light; Exert spent flares from its runes into it.)
      if (to < from || p.exhaust.length > lastExhaust) {
        const sr = stage.getBoundingClientRect(); const k = sr.width / STAGE_W;
        const bx = (el) => { const r = el.getBoundingClientRect(); return { cx: (r.left + r.width / 2 - sr.left) / k, cy: (r.top + r.height / 2 - sr.top) / k, x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k }; };
        const crys = disp.querySelector('.en-crys') ?? num;
        if (crys && to < from) presenter.flourish('energy.spend', { anchors: { dst: bx(crys) } });
        if (crys && p.exhaust.length > lastExhaust) presenter.flourish('energy.exert', { anchors: { dst: bx(crys) }, lists: { runes: [...disp.querySelectorAll('.ex-rune.tired')].slice(-(p.exhaust.length - lastExhaust)).map(bx) } });
      }
    }
    lastEnergy = p.baseEnergy;
    lastExhaust = p.exhaust.length;
    shownPreview = JSON.stringify(ui.energyPreview);
    // Might changed: a dominance line's numbers count and its bar slides to the new shares.
    const now = {};
    for (const el of stage.querySelectorAll('.dom-line[data-dom]')) {
      const k = el.dataset.dom;
      const v = [Number(el.dataset.them), Number(el.dataset.you)];
      now[k] = v;
      const was = lastDom[k];
      if (!was || (was[0] === v[0] && was[1] === v[1]) || settings.lowMotion) continue;
      const nums = el.querySelectorAll('.dom-n');
      const t0 = performance.now();
      const tick = (t) => { const q = Math.min(1, (t - t0) / 500); if (!el.isConnected) return; nums[0].textContent = String(Math.round(was[0] + (v[0] - was[0]) * q)); nums[1].textContent = String(Math.round(was[1] + (v[1] - was[1]) * q)); if (q < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      const share = (a) => (a[0] + a[1] ? (100 * a[0]) / (a[0] + a[1]) : 50);
      const [bt, by] = el.querySelectorAll('.dom-bar i');
      bt?.animate([{ width: `${share(was)}%` }, { width: `${share(v)}%` }], { duration: 500, easing: 'ease-out' });
      by?.animate([{ width: `${100 - share(was)}%` }, { width: `${100 - share(v)}%` }], { duration: 500, easing: 'ease-out' });
    }
    lastDom = now;
    syncMight(true);
    // The turn passed: the plaque's banner sweep.
    const plaque = stage.querySelector('[data-region="turn-plaque"]');
    const whose = plaque?.dataset.whose ?? null;
    if (plaque && lastWhose !== null && whose !== lastWhose) plaque.classList.add('sweep');
    lastWhose = whose;
  }
  // A spent Exert point: its rune flares and flies into the Energy number.
  function flareRunes(disp, n) {
    const tired = [...disp.querySelectorAll('.ex-rune.tired')].slice(-n);
    const num = disp.querySelector('.en-num');
    if (!num) return;
    const sr = stage.getBoundingClientRect(); const k = sr.width / STAGE_W;
    const at = (el) => { const r = el.getBoundingClientRect(); return { x: (r.left + r.width / 2 - sr.left) / k, y: (r.top + r.height / 2 - sr.top) / k }; };
    const to = at(num);
    for (const rune of tired) {
      const from = at(rune);
      const f = document.createElement('div');
      f.className = 'rune-flare';
      f.style.left = `${from.x}px`; f.style.top = `${from.y}px`;
      stage.appendChild(f);
      const a = f.animate([{ transform: 'translate(0,0) scale(1.3)', opacity: 1 }, { transform: `translate(${to.x - from.x}px, ${to.y - from.y}px) scale(.5)`, opacity: 0.2 }], { duration: 520, easing: 'cubic-bezier(.3,.0,.4,1)' });
      a.finished.then(() => f.remove(), () => f.remove());
    }
  }

  // Stage F: the targeting arrow while you choose a target. It draws out from the source (the attacker, the card,
  // or the React plate) in about 0.15 s and follows the pointer; over a legal target its reticle
  // tightens on it. Once a target is chosen, it's gone.
  let pointer = null;
  let aimEl = null;
  function aimSource() {
    if (!ui.sel || ui.sel.field !== 'target' || presenting) return null;
    if (ui.react && ui.react.chosen !== null) return stage.querySelector('.rx-plate.selected');
    if (ui.attacker !== null && ui.attacker !== undefined) return stage.querySelector(`[data-cell="${HUMAN}:${ui.attacker}"] .slot-card`);
    if (ui.handSel) return stage.querySelector(`.hand-card[data-uid="${ui.handSel}"]`);
    if (ui.sel.cands[0]?.type === 'buyItem' && ui.sel.cands[0].from === 'market') return stage.querySelector('.market-card');
    return null;
  }
  function drawAim(fresh = false, hit = null) {
    const src = aimSource();
    if (!src) { aimEl?.remove(); aimEl = null; return; }
    const b = stageBox(stage, src);
    const from = { x: b.x + b.w / 2, y: b.y + (src.classList.contains('hand-card') ? 4 : src.classList.contains('rx-plate') ? b.h / 2 : b.h / 2) };
    if (src.classList.contains('rx-plate')) from.x = b.x - 4;
    let to = pointer ?? { x: from.x, y: from.y - 180 };
    let locked = false;
    if (hit) { const hb = stageBox(stage, hit); to = { x: hb.x + hb.w / 2, y: hb.y + hb.h / 2 }; locked = true; }
    const first = fresh || !aimEl;
    const html = arrowSvg(from, to, { reticle: true, locked, draw: first && !aimEl, still: !!settings.lowMotion });
    if (!aimEl) {
      aimEl = document.createElement('div');
      aimEl.className = 'aim';
      aimEl.dataset.aim = '1';
    }
    aimEl.innerHTML = html;
    if (!aimEl.isConnected) stage.appendChild(aimEl);
  }
  // The legal target under the pointer, if any (its pick element).
  const pickAt = (x, y) => {
    for (const el of document.elementsFromPoint(x, y)) {
      const p = el.closest?.('[data-pick]');
      if (p && stage.contains(p) && !p.closest('.hand')) return p.closest('.rx-lift.pick') ?? p;
    }
    return null;
  };
  stage.addEventListener('pointermove', (e) => {
    pointer = toStage(e.clientX, e.clientY);
    const at = pickAt(e.clientX, e.clientY);
    if (aimEl || aimSource()) drawAim(false, at);
    // (Stage WY1: the attack forecast by the target under the pointer; it stays while the pointer is on the panel.)
    if (e.pointerType === 'mouse' && ui?.forecasts) {
      clearTimeout(fcHideTimer);
      // (On a glossary link, the panel stays. On the panel itself, a target under it still counts, after a longer
      // pause, so a panel lying over another target never keeps the player from choosing it.)
      const onLink = e.target.closest?.('.gl-panel, .fc-panel .gl-t');
      const onPanel = !!e.target.closest?.('.fc-panel');
      const k = onLink ? null : at?.dataset.pick;
      // (Passing over another target on the way to the panel doesn't swap it at once: it swaps once the pointer stays.)
      if (k && ui.forecasts[k] && fc.key && fc.key !== k) { clearTimeout(fcSwapTimer); fcSwapTimer = setTimeout(() => { const now = pickAt(hover.x, hover.y); if (now?.dataset.pick === k && !document.elementFromPoint(hover.x, hover.y)?.closest?.('.gl-panel, .fc-panel .gl-t')) showForecast(now, k); }, onPanel ? 450 : 160); }
      else if (k && ui.forecasts[k]) { clearTimeout(fcSwapTimer); showForecast(at, k); }
      // (A short grace, so the pointer can cross the gap onto the panel and its glossary links.)
      else { clearTimeout(fcSwapTimer); if (!onLink && !onPanel) fcHideTimer = setTimeout(hideForecast, 220); }
    }
  });

  // Stage WY1 (docs/96 part 1): the attack forecast panel, by its target, never over the target's stats.
  document.addEventListener('pointerdown', (e) => { lastPointerType = e.pointerType || 'mouse'; }, true);
  function showForecast(el, key) {
    if (fc.key === key && fc.el?.isConnected) return;
    hideForecast();
    const html = forecastPanelHtml(ui.forecasts?.[key]);
    if (!html) return;
    stage.insertAdjacentHTML('beforeend', html);
    const panel = stage.lastElementChild;
    fc = { key, el: panel };
    const tgt = el.querySelector?.('.slot-card') ?? el;
    const r = stageBox(stage, tgt);
    const W = panel.offsetWidth; const H = panel.offsetHeight; const G = 12; const M = 8;
    const clampY = (y) => Math.max(M, Math.min(STAGE_H - H - M, y));
    const clampX = (x) => Math.max(M, Math.min(STAGE_W - W - M, x));
    const spots = [[r.x + r.w + G, clampY(r.y)], [r.x - W - G, clampY(r.y)], [clampX(r.x + r.w / 2 - W / 2), r.y + r.h + G], [clampX(r.x + r.w / 2 - W / 2), r.y - H - G]];
    const ok = ([x, y]) => x >= M && y >= M && x + W <= STAGE_W - M && y + H <= STAGE_H - M && !(x < r.x + r.w && r.x < x + W && y < r.y + r.h && r.y < y + H);
    const [x, y] = spots.find(ok) ?? spots[0];
    panel.style.left = `${Math.round(x)}px`;
    panel.style.top = `${Math.round(y)}px`;
    document.body.dataset.forecast = key;
  }
  function hideForecast() {
    clearTimeout(fcHideTimer); clearTimeout(fcSwapTimer);
    fc = { key: null, el: null };
    stage?.querySelectorAll('.fc-panel').forEach((x) => x.remove());
    delete document.body.dataset.forecast;
  }

  // Stage F: a React moment on the battlefield, over the board while you may React; it lifts smoothly afterwards.
  let momentEl = null;
  function drawMoment() {
    const lm = !!settings.lowMotion;
    stage.classList.toggle('rx-on', !!ui.react);
    if (ui.react && s.reactWindow?.reactor === HUMAN) {
      momentEl = buildMoment(stage, s, ui.react, { lowMotion: lm, choosing: !!ui.sel });
      document.body.dataset.moment = s.reactWindow.pending.type;
      if (!ui.react.shown) {
        ui.react.shown = true;
        if (!lm) momentEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
      }
      return;
    }
    document.body.dataset.moment = '';
    if (momentEl) {
      const old = momentEl;
      momentEl = null;
      if (lm) return;
      old.style.pointerEvents = 'none';
      for (const el of old.querySelectorAll('.rx-panel, .rx-marks, .tarrow')) el.remove();
      stage.appendChild(old);
      old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => old.remove(), () => old.remove());
    }
  }

  // Dev aid for the checks: does the board on screen match the state? (A list of problems; empty when it does.)
  function boardProblems() {
    const out = [];
    // Once the match is over, the end screen takes the board's place (stage V3): there is no board to compare.
    if (screen === 'end') return out;
    for (const who of [HUMAN, AI]) {
      s.players[who].row.forEach((c, lane) => {
        const el = stage.querySelector(`[data-cell="${who}:${lane}"] .slot-card`);
        if ((el?.dataset.uid ?? null) !== (c?.uid ?? null)) out.push(`${who} lane ${lane + 1}: shows ${el?.dataset.uid ?? 'nothing'}, the state has ${c?.uid ?? 'nothing'}`);
        if (el && c && el.querySelector('.tab-h span')?.textContent.replace(/[▲▼]/g, '') !== String(c.currentHealth)) out.push(`${who} lane ${lane + 1}: Health on screen differs`);
        if (el && getComputedStyle(el).opacity === '0') out.push(`${who} lane ${lane + 1}: hidden`);
      });
      const dial = stage.querySelector(`[data-region="warlord-${who}"] .dial-n`);
      if (dial && dial.textContent !== String(s.players[who].renown)) out.push(`${who}: Renown shows ${dial.textContent}, the state has ${s.players[who].renown}`);
      const gold = stage.querySelector(who === HUMAN ? '[data-region="your-gold"] .gold-n' : `[data-region="gold-${who}"] .gold-n`);
      if (gold && gold.lastChild.textContent !== String(s.players[who].gold)) out.push(`${who}: Gold shows ${gold.lastChild.textContent}`);
    }
    if (stage.querySelectorAll('.hand-card').length !== s.players[HUMAN].hand.length) out.push('the hand on screen differs');
    if (stage.querySelector('#fx')?.children.length) out.push('effects left on the board');
    return out;
  }

  // The last actions keep only the lines that fit (newest first): no line is ever cut off; the newest always stays,
  // clamped to its lines. (Again once the fonts load.)
  function fitLog() {
    const logPanel = stage.querySelector('.log-panel');
    while (logPanel && logPanel.scrollHeight > logPanel.clientHeight + 1 && logPanel.querySelectorAll('.log-line').length > 1) logPanel.querySelector('.log-line:last-child').remove();
  }

  // --- Input -------------------------------------------------------------------------------------------------
  // A click during a presentation skips to the end of the current beat.
  stage.addEventListener('click', (e) => {
    if (presenting) { e.stopPropagation(); skips += 1; document.body.dataset.skips = String(skips); presenter.skip(); }
  }, true);
  stage.addEventListener('click', (e) => {
    if (presenting || screen === 'library') return;
    if (suppressClick) { suppressClick = false; return; }
    const pv = stage.querySelector('#preview');
    if (pv) pv.hidden = true;
    // (Stage CL1: tapping a held Item's socket shows the Item card, unless a target is being chosen.)
    const sock = e.target.closest('.cv-socket[data-hover="held"]');
    if (sock && !ui.sel && !hoverBlocked()) { hover.x = e.clientX; hover.y = e.clientY; showPreviewFor(sock); return; }
    // (Stage H: a click outside the full log closes it.)
    if (ui.logOpen && !e.target.closest('.full-log, [data-act="log"]')) { ui.logOpen = false; draw(); return; }
    // (Stage WY1: a click on the forecast or This Round panel, to read it, neither picks nor cancels.)
    if (e.target.closest('.fc-panel')) return;
    const el = e.target.closest('[data-pick],[data-act]');
    if (!el && ui.sel?.cands?.[0]?.type === 'attack' && e.target.closest(`[data-region="warlord-${AI}"]`) && refuseWarlord(ui.sel.cands[0].from)) return;
    if (!el) { if (ui.sel || ui.menu) cancel(); return; }
    if (el.dataset.pick) {
      const k = el.dataset.pick;
      // (Stage WY1: on a touch screen, the first tap on an attack's target shows its forecast; a second tap confirms.)
      if (lastPointerType !== 'mouse' && ui.forecasts?.[k] && fc.key !== k) return showForecast(el, k);
      return pick(k);
    }
    switch (el.dataset.act) {
      case 'hand': if (ui.sel || ui.menu) cancel(); return openHand(el.dataset.uid);
      case 'menu': { const it = ui.menu.items[Number(el.dataset.i)]; return choose(it.list, it.name); }
      case 'cancel': return cancel();
      case 'attacker': {
        const from = Number(el.dataset.lane);
        if (ui.sel) cancel();
        ui.attacker = from;
        return choose(mine().filter((a) => a.type === 'attack' && a.from === from), `Attack with ${s.players[HUMAN].row[from].name}`);
      }
      case 'pass': return act({ type: 'pass', who: HUMAN });
      case 'buy-market': {
        const list = mine().filter((a) => a.type === 'buyItem' && a.from === 'market');
        const item = s.market.onSale;
        return choose(list, `Buy and use: ${item.name}`);
      }
      case 'decline': return act({ type: 'decline', who: HUMAN });
      // Stage NC3-1: "Skip" / "Stay" / "Done" on a choice that may stop.
      case 'pick-skip': ui.pickSubject = null; return act({ type: 'pick', who: HUMAN, key: 'skip' });
      // Stage B3 (Foresee): send a card to the bottom (or back), move it along, then Done.
      case 'fs-bottom': { const f = ui.foresee; const u = el.dataset.uid; if (f.bottom.has(u)) f.bottom.delete(u); else f.bottom.add(u); return draw(); }
      case 'fs-left': case 'fs-right': {
        const f = ui.foresee; const i = f.order.indexOf(el.dataset.uid); const j = el.dataset.act === 'fs-left' ? i - 1 : i + 1;
        if (i >= 0 && j >= 0 && j < f.order.length) [f.order[i], f.order[j]] = [f.order[j], f.order[i]];
        return draw();
      }
      case 'fs-done': {
        const f = ui.foresee;
        const top = f.order.filter((u) => !f.bottom.has(u));
        const bottom = f.order.filter((u) => f.bottom.has(u));
        ui.foresee = null;
        return act({ type: 'foresee', who: HUMAN, top, bottom });
      }
      // Stage B2: a Shroud creature clicked as a spell's target: refused, with its reason; the choice stays open.
      case 'refused': {
        const tok = el.querySelector('.slot-card');
        tok?.animate(HAND_MOTION.refuse(), { duration: 380, easing: 'ease-out' });
        document.body.dataset.refused = el.dataset.why;
        ui.refusedAt = el.dataset.cell;
        if (ui.sel?.cands?.[0]?.type === 'attack') { const [, sp] = (el.dataset.cell ?? '').split(':'); const pr = protections(s, HUMAN, ui.sel.cands[0].from).find((x) => x.target.kind === 'creature' && x.target.space === Number(sp)); if (pr) pulseGuards(pr.by); }
        return toast(el.dataset.why);
      }
      case 'react': {
        const o = ui.react.options[Number(el.dataset.i)];
        ui.react.chosen = Number(el.dataset.i);
        ui.sel = { cands: o.list, label: `React with ${o.name}`, release: [] };
        return step();
      }
      case 'mull-toggle': { const u = el.dataset.uid; if (ui.mulligan.has(u)) ui.mulligan.delete(u); else ui.mulligan.add(u); return draw(); }
      case 'mull-keep': return act({ type: 'mulligan', who: HUMAN, cards: [] });
      case 'mull-go': { const cards = [...ui.mulligan]; ui.mulligan = new Set(); return act({ type: 'mulligan', who: HUMAN, cards }); }
      case 'again': seed += 1; return go(nextScreen('end', 'again'));
      case 'to-title': if (online.active()) return online.leave(); notice = ''; return go('title');
      case 'play': notice = ''; return go(nextScreen('title', 'play'));
      case 'begin': {
        if (online.active()) return online.beginMatch();
        // (Stage X3: the VS moment, then the match.)
        const vp = document.getElementById('viewport');
        return vsMoment(vp, { lowMotion: !!settings.lowMotion || params.has('dev') && !params.has('vs') }).then(() => go(nextScreen('setup', 'begin'), () => newMatch({ opening: true })));
      }
      // Stage M: playing a friend.
      case 'friend': case 'net-host': notice = ''; return online.hostNew(params.has('seed') ? seed : (Date.now() >>> 0));
      case 'net-resume': notice = ''; return online.hostResume();
      case 'net-forget': forgetHostMatch(); return draw();
      case 'net-copy': return online.copy();
      case 'net-retry': return online.retry();
      case 'net-leave': return online.leave();
      case 'net-rematch': return online.rematch();
      case 'library': return openLibrary();
      case 'deck-menu': ui.deckMenu = ui.deckMenu === el.dataset.side ? null : el.dataset.side; return draw();
      case 'pick-deck': {
        decks.setChoice(el.dataset.side === HUMAN ? { you: el.dataset.id } : { ai: el.dataset.id });
        ui.deckMenu = null;
        return draw();
      }
      case 'settings': ui.settingsOpen = !ui.settingsOpen; return draw();
      case 'log': ui.logOpen = !ui.logOpen; return draw();
      // V5: the pace controls (against the AI; Replay online too).
      case 'pace': settings = { ...settings, speed: el.dataset.v }; ui.settings = settings; saveSettings(settings); return draw();
      case 'pace-pause':
        if (paceWaiting) return goOn();
        settings = { ...settings, pauseAfter: !settings.pauseAfter }; ui.settings = settings; saveSettings(settings); return draw();
      case 'replay': return replay();
      case 'set': {
        const k = el.dataset.k;
        const v = el.dataset.v;
        settings = { ...settings, [k]: k === 'lowMotion' || k === 'effectLabels' ? v === '1' : k === 'reactSeconds' ? Number(v) : v };
        ui.settings = settings;
        saveSettings(settings);
        if (k === 'eventText' && v !== 'both') subs.clear();
        applyMotionClass();
        return draw();
      }
      default: return undefined;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (screen !== 'match') return;
    // Stage F: in a React moment, number keys pick a plate, and Escape lets it happen (or, while you're choosing the
    // React's target, goes back to the plates). Enter presses the focused plate, "Let it happen" included.
    if (ui.react && !presenting) {
      const k = Number(e.key);
      if (k >= 1 && k <= ui.react.options.length && !ui.sel) { e.preventDefault(); stage.querySelector(`.rx-plate[data-i="${k - 1}"]`)?.click(); return; }
      if (e.key === 'Escape') { e.preventDefault(); if (ui.sel) cancel(); else act({ type: 'decline', who: HUMAN }); return; }
      return;
    }
    if (e.key === 'Escape') { if (ui.logOpen) { ui.logOpen = false; draw(); return; } cancel(); }
  });

  // Stage G: the Codex. Right-click any card (or a pile, a sealed Strat, the log's chips) to open it, or hover and
  // press C. It never cancels a choice in progress: a right-click only opens the panel, and the browser menu stays shut.
  function codexRef(target) {
    if (!target || !stage.contains(target) || screen !== 'match' || !s) return null;
    const plate = target.closest('.rx-plate[data-i]');
    if (plate && ui.react) { const o = ui.react.options[Number(plate.dataset.i)]; return o?.card ? { zone: 'hand', who: HUMAN, uid: o.card.uid } : null; }
    const el = target.closest('[data-codex], [data-hover]');
    if (!el) return null;
    const d = el.dataset;
    if (d.codex === 'card') return d.lc ? { zone: 'lc', id: d.lc } : d.series ? { zone: 'series', id: d.id, level: Number(d.level) } : { zone: 'card', id: d.id };
    if (d.codex === 'pile') return { zone: 'pile', who: d.who, pile: d.pile };
    if (d.codex === 'strat') return { zone: 'strat', uid: d.uid };
    if (d.codex === 'enemy-hand') return { zone: 'enemyHand' };
    if (d.codex === 'term') return { term: d.term };
    if (d.hover === 'hand' || d.hover === 'react') return { zone: 'hand', who: HUMAN, uid: d.uid };
    if (d.hover === 'board') return { zone: 'board', who: d.who, space: Number(d.space) };
    if (d.hover === 'market') return { zone: 'market' };
    if (d.hover === 'location') return { zone: 'location', loc: d.loc, id: d.id };
    if (d.hover === 'quest') return { zone: 'quest', who: d.who, id: d.id };
    return null;
  }
  function openCodexAt(target) {
    const ref = codexRef(target);
    if (!ref) return false;
    hidePreview();
    if (ref.term) codex.openTerm(ref.term); else codex.open(ref);
    return true;
  }
  stage.addEventListener('contextmenu', (e) => {
    if (screen !== 'match') return;
    e.preventDefault();
    if (drag) return;
    openCodexAt(e.target);
  });
  document.addEventListener('keydown', (e) => {
    if ((e.key !== 'c' && e.key !== 'C') || e.ctrlKey || e.metaKey || e.altKey || screen !== 'match') return;
    if (e.target.closest?.('input, textarea, select')) return;
    if (hover.x < 0) return;
    if (openCodexAt(document.elementFromPoint(hover.x, hover.y))) e.preventDefault();
  });

  // Hover: any card at Full size (340 px), placed beside it inside the stage.
  //
  // Stage G (the hover fix): the preview shows only while the pointer is over its card. It used to follow 'mouseover'
  // alone, which also fires when a card moves under a still pointer (a drawn card flying in, the hand closing up after a
  // card is played) and fires nothing when that card moves on; so its preview stayed up with the pointer over the map.
  // Now the card under the pointer is found with elementFromPoint on every pointer move; while a preview shows, each
  // frame checks its card is still under the pointer and still in the page; and anything that ends a hover (leaving
  // the stage or the window, a scroll, a press, a drag, a React moment, a change of screen, a redraw) hides it.
  const hover = { el: null, x: -1, y: -1, raf: 0 };
  const cardUnderPointer = () => {
    if (hover.x < 0) return null;
    // (Stage RC1: a hand card's preview, the Full card above it, can be read with the glossary: while the pointer is
    // on it, or crossing the gap up to it, the preview stays.)
    if (hover.el?.dataset.hover === 'hand' && !hover.el.closest('.mull-card')) {
      const pv = stage.querySelector('#preview:not([hidden])');
      const r = pv?.getBoundingClientRect();
      const gap = 34 * (stage.getBoundingClientRect().width / STAGE_W);
      if (r && hover.x >= r.left && hover.x <= r.right && hover.y >= r.top && hover.y <= r.bottom + gap) return hover.el;
    }
    // (Stage WY1: a board creature's preview stays while the pointer crosses to it, or is on its stat panel, so the
    // full card's stat tabs can be read too.)
    if (hover.el?.dataset.hover === 'board' && !hover.el.isConnected) hover.el = stage.querySelector(`[data-hover="board"][data-uid="${hover.el.dataset.uid}"]`) ?? hover.el;
    if (hover.el?.dataset.hover === 'board' && hover.el.isConnected) {
      const k = stage.getBoundingClientRect().width / STAGE_W;
      const inside = (el, pad = 0) => { const r = el?.getBoundingClientRect(); return r && hover.x >= r.left - pad && hover.x <= r.right + pad && hover.y >= r.top - pad && hover.y <= r.bottom + pad; };
      if (inside(stage.querySelector('#preview:not([hidden])'), 24 * k) || inside(stage.querySelector('.tr-panel'))) return hover.el;
    }
    const t = document.elementFromPoint(hover.x, hover.y);
    // (V5: the dominance line shows the creatures' Might instead; it opens no preview of its own.)
    return t && stage.contains(t) && !t.closest('.dom-line') ? t.closest('[data-hover]') : null;
  };
  const hoverBlocked = () => !!(ui?.menu || drag || aimEl || screen !== 'match' || ui?.react);
  function showPreviewFor(el) {
    const pv = stage.querySelector('#preview');
    if (!pv) return;
    const h = hoverCard(el);
    if (!h) { hidePreview(); return; }
    hover.el = el;
    // Stage F: a creature in hand shows its series line under the card (Levels, this Round's, the Prime).
    const strip = h.strip ? seriesLine(h.card, s.round) : '';
    // (Stage R: a hand card whose Prime is next Round says so on its preview too.)
    pv.innerHTML = `${h.strip && primeNextRound(s, h.card) ? primeNextTab() : ''}${renderCard(h.card, { size: 'full', ...h.opts })}${strip}`;
    pv.classList.toggle('with-series', !!strip);
    pv.hidden = false;
    const scale = stage.getBoundingClientRect().width / STAGE_W;
    const r = el.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    const box = { x: (r.left - sr.left) / scale, y: (r.top - sr.top) / scale, w: r.width / scale, h: r.height / scale };
    const W = strip ? Math.max(340, pv.querySelector('.series-line')?.offsetWidth ?? 340) : 340; const H = strip ? 476 + 12 + (pv.querySelector('.series-line')?.offsetHeight ?? 55) : 476; const M = 10;
    let x; let y;
    if (el.dataset.hover === 'hand' && !el.closest('.mull-card')) { x = box.x + box.w / 2 - W / 2; y = box.y - H - 26; }   // (clear of the card's "★ PRIME" tab)
    else { x = box.x + box.w + M; if (x + W > STAGE_W - M) x = box.x - W - M; y = box.y + box.h / 2 - H / 2; }
    x = Math.max(M, Math.min(STAGE_W - W - M, x));
    y = Math.max(M, Math.min(STAGE_H - H - M, y));
    pv.style.left = `${Math.round(x)}px`;
    pv.style.top = `${Math.round(y)}px`;
    // Stage RC1: a board creature shows its keywords and statuses as chips, each one a glossary term to hover.
    for (const ch of stage.querySelectorAll('.gl-chips')) ch.remove();
    if (el.dataset.hover === 'board') {
      el.insertAdjacentHTML('beforeend', boardChipsHtml(h.card));
      el.lastElementChild?.classList?.toggle('below', el.dataset.who !== HUMAN);
    }
    watchHover();
    refreshEnergy();
  }
  // While a preview shows: each frame, is its card still under the pointer, and still in the page?
  function watchHover() {
    if (hover.raf) return;
    const tick = () => {
      hover.raf = 0;
      const pv = stage.querySelector('#preview');
      if (!pv || pv.hidden || !hover.el) return;
      if (hoverBlocked() || !hover.el.isConnected || cardUnderPointer() !== hover.el) { hidePreview(); return; }
      hover.raf = requestAnimationFrame(tick);
    };
    hover.raf = requestAnimationFrame(tick);
  }
  function syncHover() {
    if (hoverBlocked()) { hidePreview(); return; }
    const el = cardUnderPointer();
    if (!el) { hidePreview(); return; }
    const pv = stage.querySelector('#preview');
    if (el === hover.el && pv && !pv.hidden) return;
    showPreviewFor(el);
  }
  document.addEventListener('pointermove', (e) => { hover.x = e.clientX; hover.y = e.clientY; syncHover(); syncTip(); syncMight(); if (e.pointerType === 'mouse') syncStat(); }, { capture: true, passive: true });

  // Stage WY1 (docs/96 part 3): a changed stat (its tab green ▲ or red ▼), hovered or tapped, on a board token, a wide
  // Monster token or the full card in the preview: its breakdown (src/engine/explain.js) and what changed it This Round.
  let statOpen = null;
  function statTabAt(x, y) {
    // (The preview lets the pointer through, so its full card's tabs are found by where they are.)
    const inPv = x < 0 || hover.el?.dataset.hover !== 'board' ? null : [...stage.querySelectorAll('#preview:not([hidden]) .tab-a, #preview:not([hidden]) .tab-h')]
      .find((el) => { const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
    const t = x < 0 ? null : inPv ?? document.elementFromPoint(x, y);
    const tab = t?.closest?.('.tab-a, .tab-h');
    if (!tab || !stage.contains(tab) || !tab.querySelector('span.up, span.down')) return null;
    const host = tab.closest('[data-hover="board"]') ?? (tab.closest('#preview') && hover.el?.dataset.hover === 'board' ? hover.el : null);
    if (!host?.dataset.uid) return null;
    return { tab, uid: host.dataset.uid, stat: tab.classList.contains('tab-a') ? 'attack' : 'health', host };
  }
  function syncStat() {
    if (screen !== 'match' || drag?.active) return hideStat();
    const at = statTabAt(hover.x, hover.y);
    if (at) return showStat(at);
    const over = hover.x >= 0 ? document.elementFromPoint(hover.x, hover.y)?.closest?.('.tr-panel') : null;
    if (!over) hideStat();
  }
  function hideStat() {
    statOpen = null;
    stage?.querySelectorAll('.tr-panel').forEach((x) => x.remove());
  }
  function showStat({ tab, uid, stat }) {
    if (statOpen?.uid === uid && statOpen?.stat === stat && statOpen.el?.isConnected) return;
    hideStat();
    let found = null;
    for (const who of [HUMAN, AI]) s.players[who].row.forEach((c, space) => { if (c?.uid === uid && !found) found = { who, space, card: c }; });
    if (!found) return;
    // (What changed it since Dawn, then the standing bonuses it has now: an aura, a Location, an Item, Inspire.)
    const entries = roundLogFor(ui.roundLog, uid);
    for (const p of bonusParts(s, found.who, found.space, found.card)) {
      const v = stat === 'attack' ? p.attack : p.health;
      const text = `${p.src.name}: ${v > 0 ? '+' : ''}${v} ${stat === 'attack' ? 'Attack' : 'Health'}`;
      if (v && !entries.some((x) => x.text === text)) entries.push({ uid, text, until: p.until });
    }
    const html = statPanelHtml(statBreakdown(s, found).find((x) => x.stat === stat), entries, found.card.name);
    stage.insertAdjacentHTML('beforeend', html);
    const panel = stage.lastElementChild;
    statOpen = { uid, stat, el: panel };
    // Beside the tab, clear of the token and the preview.
    const sb = (el) => (el ? stageBox(stage, el) : null);
    const tb = sb(tab); const tok = sb(tab.closest('[data-hover], .card')); const pv = sb(stage.querySelector('#preview:not([hidden])'));
    const W = panel.offsetWidth; const H = panel.offsetHeight; const G = 10; const M = 8;
    const cy = Math.max(M, Math.min(STAGE_H - H - M, tb.y + tb.h / 2 - H / 2));
    const cx = Math.max(M, Math.min(STAGE_W - W - M, tb.x + tb.w / 2 - W / 2));
    const hits = (x, y, r) => r && x < r.x + r.w && r.x < x + W && y < r.y + r.h && r.y < y + H;
    const spots = [];
    for (const r of [tok, pv].filter(Boolean)) spots.push([r.x + r.w + G, cy], [r.x - W - G, cy], [cx, r.y - H - G], [cx, r.y + r.h + G]);
    const ok = ([x, y]) => x >= M && y >= M && x + W <= STAGE_W - M && y + H <= STAGE_H - M && !hits(x, y, tb) && !hits(x, y, tok) && !hits(x, y, pv);
    const [x, y] = spots.find(ok) ?? spots.find(([x, y]) => x >= M && y >= M && x + W <= STAGE_W - M && y + H <= STAGE_H - M && !hits(x, y, tb)) ?? [cx, cy];
    panel.style.left = `${Math.round(x)}px`;
    panel.style.top = `${Math.round(y)}px`;
  }

  // V5: each creature's Might shows (its hexagon) only while the pointer is over that Location's dominance line.
  let mightKey = null;
  function syncMight(force = false) {
    const t = hover.x < 0 || hoverBlocked() ? null : document.elementFromPoint(hover.x, hover.y);
    const key = t && stage.contains(t) ? t.closest('.dom-line')?.dataset.dom ?? null : null;
    if (key === mightKey && !force) return;
    mightKey = key;
    for (const el of stage.querySelectorAll('.might-hex.on')) el.classList.remove('on');
    if (key) for (const el of stage.querySelectorAll(`.might-hex[data-mloc="${CSS.escape(key)}"]`)) el.classList.add('on');
  }

  // Stage RC1 (docs/94 part 4): the glossary panel. Card text marks its terms (src/ui/glossary-ui.js); hovering one, in
  // the match, the Library or the Codex, shows its entry after a short delay, in the V5 keyword tip's look; a board
  // creature's keyword and status chips do the same. On a touch screen a tap shows it at once and a tap elsewhere
  // closes it. The panel goes in the layer the term is in (the stage or the Codex's), never over the term, the card
  // being read or the hover preview, always on screen. (It replaces V5's tips, which read the term under the caret.)
  const tip = { key: null, pending: null, timer: 0, el: null, touch: false, until: 0 };
  function hideTip(force = false) {
    if (tip.touch && !force) return;
    clearTimeout(tip.timer);
    tip.timer = 0; tip.key = null; tip.pending = null; tip.touch = false;
    tip.el?.classList.remove('on');
    tip.el = null;
    for (const el of document.querySelectorAll('.gl-panel')) el.remove();
  }
  const glBlocked = () => !!(drag?.active || aimEl || ui?.menu);
  function termUnderPointer() {
    if (hover.x < 0) return null;
    const el = document.elementFromPoint(hover.x, hover.y)?.closest?.('[data-gl]');
    // (Stage WY1: the forecast and This Round panels' links work while a target is being chosen.)
    if (glBlocked() && !el?.closest('.fc-panel, .tr-block')) return null;
    if (!el) return null;
    const box = el.getBoundingClientRect();
    // (Readable: the term at least 6.5 px tall on screen.)
    return box.height >= 6.5 ? el : null;
  }
  function syncTip() {
    if (tip.touch) return;
    const el = termUnderPointer();
    if (!el) { if (tip.key || tip.pending) hideTip(); return; }
    if (el === tip.el || el === tip.pending) return;
    hideTip();
    tip.pending = el;
    tip.timer = setTimeout(() => { if (termUnderPointer() === el) showTip(el); else hideTip(); }, 300);
  }
  function showTip(el, touch = false) {
    hideTip(true);
    const key = el.dataset.gl;
    const html = glossaryTipHtml(key, { touch });
    if (!html) return;
    const layer = el.closest('#codex-layer') ?? stage;
    layer.insertAdjacentHTML('beforeend', html);
    const panel = layer.lastElementChild;
    tip.key = key; tip.el = el; tip.pending = null; tip.touch = touch;
    el.classList.add('on');
    // Everything in client pixels, then into the layer's own (unscaled) pixels.
    const lr = layer.getBoundingClientRect();
    const k = lr.width / STAGE_W;
    const rect = (r) => (r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null);
    const term = rect(el.getBoundingClientRect());
    const cardEl = el.closest('.gl-chips') ? el.closest('[data-hover]') : el.closest('.card, .cx-card, [data-hover]');
    const card = rect(cardEl?.getBoundingClientRect());
    const pvEl = stage.querySelector('#preview:not([hidden])');
    const pv = rect(pvEl?.getBoundingClientRect());
    const W = panel.offsetWidth * k; const H = panel.offsetHeight * k; const M = 8 * k; const G = 10 * k;
    const clampX = (x) => Math.max(lr.left + M, Math.min(lr.right - W - M, x));
    const clampY = (y) => Math.max(lr.top + M, Math.min(lr.bottom - H - M, y));
    const cx = term.x + term.w / 2 - W / 2; const cy = term.y + term.h / 2 - H / 2;
    const c = card ?? term;
    const spots = [
      [clampX(cx), c.y - H - G], [c.x + c.w + G, clampY(cy)], [c.x - W - G, clampY(cy)], [clampX(cx), c.y + c.h + G],
      [clampX(cx), term.y - H - G], [clampX(cx), term.y + term.h + G],
    ];
    if (pv) spots.push([pv.x + pv.w + G, clampY(cy)], [pv.x - W - G, clampY(cy)]);
    const hits = (x, y, r) => r && x < r.x + r.w && r.x < x + W && y < r.y + r.h && r.y < y + H;
    const onScreen = (x, y) => x >= lr.left + M - 0.5 && y >= lr.top + M - 0.5 && x + W <= lr.right - M + 0.5 && y + H <= lr.bottom - M + 0.5;
    const [x, y] = spots.find(([sx, sy]) => onScreen(sx, sy) && !hits(sx, sy, term) && !hits(sx, sy, card) && !hits(sx, sy, pv))
      ?? spots.find(([sx, sy]) => onScreen(sx, sy) && !hits(sx, sy, term) && !hits(sx, sy, card))
      ?? spots.find(([sx, sy]) => onScreen(sx, sy) && !hits(sx, sy, term)) ?? [clampX(cx), clampY(term.y - H - G)];
    panel.style.left = `${Math.round((x - lr.left) / k)}px`;
    panel.style.top = `${Math.round((y - lr.top) / k)}px`;
  }
  // (Stage WY1: on a touch screen, a tap on a changed stat tab shows its panel; a tap elsewhere closes it.)
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const at = statTabAt(e.clientX, e.clientY);
    if (at) { e.stopPropagation(); e.preventDefault(); showStat(at); return; }
    if (!e.target.closest?.('.tr-panel')) hideStat();
  }, true);
  // Touch: a tap on a term shows its entry at once (and does nothing else); a tap anywhere else closes it.
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const el = e.target.closest?.('[data-gl]');
    if (!el) { if (tip.touch) hideTip(true); return; }
    tip.until = performance.now() + 700;
    setTimeout(() => showTip(el, true), 0);
  }, { capture: true });
  document.addEventListener('click', (e) => {
    if (performance.now() > tip.until || !e.target.closest?.('[data-gl]')) return;
    e.preventDefault(); e.stopPropagation();
  }, { capture: true });
  stage.addEventListener('pointerleave', () => { hover.x = -1; hidePreview(); });
  document.addEventListener('pointerleave', () => { hover.x = -1; hidePreview(); });
  window.addEventListener('blur', () => hidePreview());
  window.addEventListener('wheel', () => hidePreview(), { passive: true });
  window.addEventListener('scroll', () => hidePreview(), { capture: true, passive: true });
  document.addEventListener('pointerdown', () => hidePreview(), true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hidePreview(); }, true);
  // (Stage X3: hovering a Chronicle entry outlines its cards on the board; it never moves the board.)
  stage.addEventListener('pointerover', (e) => {
    const row = e.target.closest?.('.chr-row');
    const m = row ? (ui?.chron?.[Number(row.dataset.chr)]?.marks ?? []) : [];
    if (m === chrMarks || (!m.length && !chrMarks.length)) return;
    chrMarks = m;
    applyMarks();
  });
  // Full cards tilt slightly under the pointer: the preview follows the pointer over the card it shows.
  stage.addEventListener('mousemove', (e) => {
    const pv = stage.querySelector('#preview');
    const full = pv && !pv.hidden ? pv.querySelector('.card-full') : null;
    const el = e.target.closest('[data-hover]');
    if (!full || !el || settings.lowMotion) return;
    const r = el.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width - 0.5;
    const fy = (e.clientY - r.top) / r.height - 0.5;
    full.style.setProperty('--ry', `${(fx * 10).toFixed(2)}deg`);
    full.style.setProperty('--rx', `${(-fy * 8).toFixed(2)}deg`);
  });
  // The card a hovered element shows, with its state: a creature on the board (live stats), a placed
  // Location (its lanes and Rounds left), a Campaign (its Quest's progress).
  function hoverCard(el) {
    const k = el.dataset.hover;
    const uid = el.dataset.uid;
    const one = (card, opts = {}) => (card ? { card, opts } : null);
    if (k === 'board') return one(s.players[el.dataset.who].row[Number(el.dataset.space)], { live: true });
    // (Stage CL1: a held Item's socket on a board creature shows the Item card in full.)
    if (k === 'held') { const sc = el.closest('.slot-card'); const c = sc ? s.players[sc.dataset.who].row[Number(sc.dataset.space)] : null; return one(c?.held); }
    if (k === 'hand' || k === 'react') { const c = s.players[HUMAN].hand.find((x) => x.uid === uid); return c ? { card: c, opts: {}, strip: k === 'hand' } : null; }
    if (k === 'foe-peek') { const c = s.players[HUMAN].peek?.cards.find((x) => x.uid === uid); return c ? { card: c, opts: {} } : null; }
    if (k === 'foe-reward') { const c = s.players[AI].hand.find((x) => x.uid === uid && x.reward); return c ? { card: c, opts: {} } : null; }
    if (k === 'market') return s.market.onSale ? { card: s.market.onSale, opts: { priceNow: priceOf(s, s.market.onSale, 'market', HUMAN) }, strip: true } : null;
    if (k === 'location') {
      const l = s.locations.find((x) => x.uid === el.dataset.loc);
      return l ? one(l.card, { lanes: lanesOf(l), roundsLeft: l.roundsLeft }) : null;
    }
    if (k === 'quest') {
      const q = s.players[el.dataset.who].quests.find((x) => x.uid === el.dataset.quid) ?? s.players[el.dataset.who].quests[0];
      return one(cardAtRound(el.dataset.id, s.round, 'preview'), { quest: q });
    }
    return null;
  }

  // --- Stage U: the placement preview (src/ui/placement.js) --------------------------------------------------------
  // Stage U2 (docs/44 B1): no Prime tab in the hand covers another. Going left to right, a tab that would meet the next
  // card's tab steps down to its shorter form ("NEXT ROUND"), then to the star alone (the full words stay in its tip).
  function fitHandTabs() {
    const tabs = [...stage.querySelectorAll('.hand-card .prime-tab')];
    if (tabs.length < 2) return;
    const meet = (a, b) => { const x = a.getBoundingClientRect(); const y = b.getBoundingClientRect(); return x.right + 2 > y.left && y.right + 2 > x.left && x.bottom > y.top && y.bottom > x.top; };
    const level = new Map(tabs.map((t) => [t, 0]));
    const shorten = (t) => {
      const forms = (t.dataset.forms ?? '').split('|');
      const f = level.get(t) + 1;
      if (f >= forms.length) return false;
      level.set(t, f);
      t.querySelector('.pt-text').textContent = forms[f];
      t.classList.toggle('star-only', !forms[f]);
      return true;
    };
    // (Of two tabs that meet, the left one, the one the next card overlaps, shortens first.)
    for (let i = 0; i < tabs.length - 1; i++) {
      for (let guard = 0; guard < 6 && meet(tabs[i], tabs[i + 1]); guard++) if (!shorten(tabs[i]) && !shorten(tabs[i + 1])) break;
    }
    // (Stage BP1b: nor does a tab cover the Level well of the card to its left: "PRIME NEXT ROUND" is wider than the
    // part of its own card that shows, so it steps down the same way.)
    for (const t of tabs) {
      const prev = t.closest('.hand-card')?.previousElementSibling;
      const well = prev?.classList.contains('hand-card') ? prev.querySelector('.cv-level') : null;
      const near = (a, b) => { const x = a.getBoundingClientRect(); const y = b.getBoundingClientRect(); return x.right + 2 > y.left && y.right + 2 > x.left && x.bottom + 8 > y.top && y.bottom + 8 > x.top; };   // (8 px: a hovered card lifts 4 px)
      for (let guard = 0; well && guard < 6 && near(t, well); guard++) if (!shorten(t)) break;
    }
  }

  // Stage CL1: a short gold glint on a held Item's socket the first time it shows on its creature.
  let socketsSeen = null;
  function glintNewSockets() {
    const now = new Set();
    for (const el of stage.querySelectorAll('.slot-card .cv-socket')) {
      const key = `${el.closest('.slot-card').dataset.uid}|${el.dataset.held}`;
      now.add(key);
      if (socketsSeen && !socketsSeen.has(key)) el.classList.add('glint');
    }
    socketsSeen = now;
  }

  // Stage U2: a completed Campaign's line in the Quest Log ("Complete · Aldric the Unbroken joined your hand") takes
  // the longest of its forms that fits the row.
  function fitQuestLines() {
    for (const el of stage.querySelectorAll('.ql-line[data-forms]')) {
      const forms = el.dataset.forms.split('|');
      for (let f = 0; f < forms.length && el.scrollWidth > el.clientWidth + 1; f++) el.textContent = forms[f + 1] ?? forms[f];
    }
  }

  function mountPlace(place = ui?.place, opts = {}) {
    stage.querySelector('[data-region="place"]')?.remove();
    if (!place || screen !== 'match') { lastPlaceX = null; if (document.body.dataset.place) document.body.dataset.place = ''; return null; }
    const map = stage.querySelector('[data-region="map"]');
    if (!map) return null;
    map.insertAdjacentHTML('beforeend', placeLayerHtml(s, place, opts));
    document.body.dataset.place = place.kind;
    const layer = map.querySelector('[data-region="place"]');
    if (lastPlaceX != null && !opts.dragging) showGhost(layer, s, place, startAt(toStage(lastPlaceX, 0).x, place.width));
    return layer;
  }
  const placeLayer = () => stage.querySelector('[data-region="place"]');
  let lastPlaceX = null;   // (the pointer's last place over the layer: a redraw puts the ghost back there)
  // Where the pointer puts the card: { start, ok, reason }, and the ghost moved there.
  function placeHover(place, clientX) {
    lastPlaceX = clientX;
    const p = toStage(clientX, 0);
    return showGhost(placeLayer(), s, place, startAt(p.x, place.width));
  }
  // A click on the board while placing: there if it fits; refused with its reason if not.
  function placeCommit(at) {
    const place = ui.place;
    if (!place || !ui.sel) return;
    if (!at.ok) return refusePlace(at.reason);
    ui.sel.cands = place.legal.get(at.start);
    ui.sel.placed = true;
    ui.place = null;
    step();
  }
  function refusePlace(reason) {
    const g = placeLayer()?.querySelector('.place-ghost');
    if (g && !settings.lowMotion) g.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(0)' }], { duration: 320 });
    document.body.dataset.refused = reason;
    // (Stage U2, docs/44 B3: the reason is said once, in the ghost's pill, which stays: no toast as well. A refused
    // drop, where the preview goes with the card, says it in a toast instead.)
    const say = g?.querySelector('.pg-say');
    if (say && !settings.lowMotion) say.animate([{ filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }], { duration: 420 });
  }
  stage.addEventListener('pointermove', (e) => {
    if (drag || !ui?.place) return;
    if (!e.target.closest?.('[data-region="place"]')) { hideGhost(placeLayer()); return; }
    placeHover(ui.place, e.clientX);
  });
  // (Judged by where the pointer is over the map, not by the click's target: a redraw between press and release, a
  // toast or a tip, can leave the click on the stage itself.)
  const overMap = (e) => { const m = stage.querySelector('[data-region="map"]')?.getBoundingClientRect(); return !!m && e.clientX >= m.left && e.clientX <= m.right && e.clientY >= m.top && e.clientY <= m.bottom; };
  stage.addEventListener('click', (e) => {
    if (!ui?.place || !overMap(e)) return;
    e.stopPropagation();
    placeCommit(placeHover(ui.place, e.clientX));
  }, true);

  // --- Drag to play: a hand card onto a space, lane, creature or Warlord; a Ready creature onto a target ---------
  let drag = null;
  const toStage = (x, y) => { const sr = stage.getBoundingClientRect(); const k = sr.width / STAGE_W; return { x: (x - sr.left) / k, y: (y - sr.top) / k }; };
  // Where an action can be dropped: the keys of the board elements that stand for its space, lane or target.
  function dropKeys(a) {
    // (Stage R: a Legendary is dropped on the middle of its 3 spaces.)
    if (a.type === 'summon') return [`cell:${HUMAN}:${a.space}`];
    if (a.type === 'placeLocation') return [`cell:${HUMAN}:${a.start}`, `cell:${AI}:${a.start}`];
    const t = a.target;
    if (!t || t.none) return ['map'];
    if (t.kind === 'warlord' || t.warlord) return ['warlord'];
    if (t.kind === 'creature') return [`cell:${AI}:${t.space}`];
    if (t.area) return lanesHere(s, t.space).map((l) => `cell:${t.who}:${l}`);
    return [`cell:${t.who}:${t.space}`];
  }
  function keyAt(x, y) {
    const hit = document.elementFromPoint(x, y);
    if (!hit) return null;
    const c = hit.closest('[data-cell]');
    if (c) return `cell:${c.dataset.cell}`;
    if (hit.closest(`[data-region="warlord-${AI}"]`)) return 'warlord';
    if (hit.closest('[data-region="map"]')) return 'map';
    return null;
  }
  const elFor = (k) => (k === 'warlord' ? stage.querySelector(`[data-region="warlord-${AI}"]`) : k === 'map' ? null : stage.querySelector(`[data-cell="${k.slice(5)}"]`));
  stage.addEventListener('pointerdown', (e) => {
    if (presenting || ui.locked || e.button !== 0) return;
    const el = e.target.closest('[data-act="hand"],[data-act="attacker"]');
    if (!el) return;
    drag = { kind: el.dataset.act, uid: el.dataset.uid, lane: Number(el.dataset.lane), x0: e.clientX, y0: e.clientY, active: false };
    hidePreview();
  });
  // Stage F: picking a card up hides its hover preview and series line at once.
  function hidePreview() {
    const pv = stage.querySelector('#preview');
    if (pv) { pv.hidden = true; pv.innerHTML = ''; }
    hover.el = null;
    if (hover.raf) { cancelAnimationFrame(hover.raf); hover.raf = 0; }
    hideTip();
    for (const ch of stage.querySelectorAll('.gl-chips')) ch.remove();
    refreshEnergy();
  }
  // Stage X1: a card that can't be played refuses: a firm shake that dies away, and a red edge for a moment.
  function refuseCard(uid) {
    const el = stage.querySelector(`.hand-card[data-uid="${uid}"]`);
    if (!el || settings.lowMotion) return;
    el.classList.add('refused');
    el.querySelector('.card')?.animate(HAND_MOTION.refuse(), { duration: 380, easing: 'ease-out' });
    setTimeout(() => el.classList.remove('refused'), 520);
  }
  // Stage X1: a dragged card that isn't played flies home to its place in the hand (the card-motion system), then goes.
  function ghostHome(d) {
    const g = d?.ghost;
    if (!g) return;
    const home = d.kind === 'hand' ? stage.querySelector(`.hand-card[data-uid="${d.uid}"]`) : stage.querySelector(`[data-cell="${HUMAN}:${d.lane}"]`);
    if (!home || settings.lowMotion) { g.remove(); return; }
    const k = stage.getBoundingClientRect().width / STAGE_W || 1;
    const gb = g.getBoundingClientRect(); const hb = home.getBoundingClientRect();
    const from = { cx: (gb.left + gb.width / 2) / k, cy: (gb.top + gb.height / 2) / k };
    const to = { cx: (hb.left + hb.width / 2) / k, cy: (hb.top + hb.height / 2) / k };
    g.style.transition = 'none';
    g.classList.add('going-home');
    fly(null, g, from, to, { weight: 'light', scale0: 1, scale1: 0.92, shadow: true, fill: 'forwards' }).then(() => g.remove());
  }
  // A drag is cancelled by Escape or a cancelled pointer: the card goes back, nothing is played.
  function cancelDrag() {
    if (drag?.place) { placeLayer()?.remove(); document.body.dataset.place = ''; }
    if (!drag) return;
    ghostHome(drag);
    stage.querySelectorAll('.drop-ok, .drop-hover').forEach((x) => x.classList.remove('drop-ok', 'drop-hover'));
    clearProtect();
    if (drag.active) { suppressClick = true; setTimeout(() => { suppressClick = false; }, 0); }
    drag = null;
  }
  window.addEventListener('pointercancel', cancelDrag);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drag) { e.stopImmediatePropagation(); cancelDrag(); } }, true);
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return;
      drag.active = true; refreshEnergy();
      if (ui.sel || ui.menu) cancel();
      drag.cands = drag.kind === 'hand' ? mine().filter((a) => a.uid === drag.uid && a.type !== 'retain' && !(a.type === 'buyItem' && a.from === 'market')) : mine().filter((a) => a.type === 'attack' && a.from === drag.lane);
      drag.keys = new Set(drag.cands.flatMap(dropKeys));
      // (Stage U: a card wider than one lane, or a Location, shows the placement preview while it's dragged.)
      const hc = drag.kind === 'hand' ? s.players[HUMAN].hand.find((c) => c.uid === drag.uid) : null;
      const placeable = drag.cands.length && (drag.cands.every((a) => a.type === 'placeLocation') || (drag.cands.every((a) => a.type === 'summon') && (hc?.width ?? 1) > 1));
      if (placeable) { drag.place = placementFor(s, HUMAN, drag.cands, hc); mountPlace(drag.place, { dragging: true }); }
      else for (const k of drag.keys) elFor(k)?.classList.add('drop-ok');
      if (drag.kind === 'attacker') showProtect(drag.lane);
      const card = drag.kind === 'hand' ? s.players[HUMAN].hand.find((c) => c.uid === drag.uid) : s.players[HUMAN].row[drag.lane];
      const g = document.createElement('div');
      g.className = 'drag-ghost';
      g.innerHTML = renderCard(card, { size: drag.kind === 'hand' ? 'mini' : 'token', live: drag.kind !== 'hand' });
      stage.appendChild(g);
      drag.ghost = g;
      hidePreview();
    }
    const p = toStage(e.clientX, e.clientY);
    // (Stage X1: the card leans into its movement and rights itself as it slows: weight in the hand.)
    const vx = drag.px == null ? 0 : p.x - drag.px;
    drag.lean = (drag.lean ?? 0) * 0.8 + Math.max(-14, Math.min(14, vx * 0.6)) * 0.2;
    drag.px = p.x;
    drag.ghost.style.left = `${p.x}px`;
    drag.ghost.style.top = `${p.y}px`;
    drag.ghost.style.setProperty('--lean', `${drag.lean.toFixed(2)}deg`);
    if (drag.place) {
      if (overMap(e)) placeHover(drag.place, e.clientX); else hideGhost(placeLayer());
      return;
    }
    const k = keyAt(e.clientX, e.clientY);
    stage.querySelectorAll('.drop-hover').forEach((x) => x.classList.remove('drop-hover'));
    if (k && (drag.keys.has(k) || (drag.keys.has('map') && k.startsWith('cell:')))) elFor(k)?.classList.add('drop-hover');
  });
  window.addEventListener('pointerup', (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.active) return;
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 0);
    stage.querySelectorAll('.drop-ok, .drop-hover').forEach((x) => x.classList.remove('drop-ok', 'drop-hover'));
    clearProtect();
    if (d.place) {
      // (Stage U: dropped where the preview showed: there if it fits; refused with its reason if not.)
      const at = overMap(e) ? placeHover(d.place, e.clientX) : null;
      placeLayer()?.remove();
      document.body.dataset.place = '';
      if (!at) { ghostHome(d); return; }
      if (!at.ok) { ghostHome(d); refuseCard(d.uid); document.body.dataset.refused = at.reason; return toast(at.reason); }
      d.ghost?.remove();
      ui.handSel = d.uid;
      placedByDrop = true;
      openHand(d.uid, d.place.legal.get(at.start));
      placedByDrop = false;
      return;
    }
    const k = keyAt(e.clientX, e.clientY);
    const list = d.cands.filter((a) => { const ks = dropKeys(a); return ks.includes(k) || (ks.includes('map') && (k === 'map' || k?.startsWith('cell:'))); });
    // (Stage X1: refused, the card flies home; dropped where it can go, it lands there and the play's own moment follows.)
    if (!list.length && d.kind === 'attacker' && k === 'warlord' && refuseWarlord(d.lane)) return;
    if (!list.length) { ghostHome(d); if (d.kind === 'hand') refuseCard(d.uid); return toast('It can\'t be played there.'); }
    d.ghost?.remove();
    if (d.kind === 'attacker') { ui.attacker = d.lane; return choose(list, `Attack with ${s.players[HUMAN].row[d.lane].name}`); }
    ui.handSel = d.uid;
    return openHand(d.uid, list);
  });

  // The fixed 1920×1080 stage, scaled to fit the window.
  const fit = () => {
    const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
    codex.layer.style.transform = stage.style.transform;
    netLayer.style.transform = stage.style.transform;
    vfx.resize();
  };
  window.addEventListener('resize', fit);
  fit();
  // The first screen: the title (once its art is decoded), or straight to a match for the test hooks.
  ui = freshUi();
  // The join form on the lobby screens (a typed room code).
  stage.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-region="join-form"]');
    if (!form) return;
    e.preventDefault();
    online.join(form.querySelector('input[name="code"]').value);
  });
  // Stage M: an invite link (?join=CODE) opens straight onto joining that match.
  if (params.has('join')) { screen = 'lobby'; online.join(params.get('join')); } else if (params.has('lobby')) {
    // (Dev aid: ?lobby=waiting|join|connecting|error|mismatch|full|setup-host|setup-guest draws that screen with sample
    // words, and ?lobby=title the title screen with a match to resume and a line of news; nothing connects.)
    const k = params.get('lobby');
    if (k === 'title') { screen = 'title'; notice = 'Your friend left the match.'; previewResume = { code: 'HMQXT', round: 4, started: true }; } else screen = online.preview(k);
    draw();
  } else if (screen === 'match') newMatch();
  else if (screen === 'library') {
    // (Dev aid for the checks: ?screen=library opens the Card Library; &libcode=<deck code> imports that deck and opens
    // it in the builder; &libdeck=first opens a saved deck; &libfilter=group:value,... sets filters; &libpage=<card key>
    // opens a card's page; &libfrom=setup|lobby sets where Back goes.)
    library.open({ from: params.get('libfrom') ?? 'title', code: params.get('libcode'), deckId: params.get('libdeck'), filters: params.get('libfilter'), page: params.get('libpage') });
  } else Promise.race([loader.title(), new Promise((r) => setTimeout(r, 2500))]).then(() => draw());
  // (Stage X1: everything else loads in the background once the first screen is up.)
  setTimeout(() => loader.start(deckIdsNow()), 250);
  // Dev hooks for the checks (they read; they never change the match).
  // (Stage E dev aid: stage one of the three test moments and play it through the presenter, for tools/eclips.mjs.
  // Resolves once it has played; returns what it played, or an error.)
  async function fxDemo(name) {
    const { stageDemo } = await import('./fxdemo.js');
    while (presenting) await new Promise((r) => setTimeout(r, 50));
    clearTimeout(timer);
    const st = stageDemo(s, name, HUMAN, AI);
    s = st.s;
    version += 1;
    ui.sel = null; ui.menu = null;
    draw();
    await new Promise((r) => setTimeout(r, 400));
    const played = [];
    for (const pick of st.steps) {
      const a = pick(s);
      if (!a) return { error: `no legal action for step ${played.length + 1} of ${name}`, played };
      played.push(a.type);
      await present(apply(a));
      clearTimeout(timer);
      while (presenting) await new Promise((r) => setTimeout(r, 30));
    }
    return { played };
  }
  // (The checks' hook, fxdemo included: only with ?dev.)
  // (Stage X3, a dev aid for the clips and checks: the first legal action of yours whose fields match, played as if
  // you had clicked it.)
  const actWhere = (m) => { const a = mine().find((x) => Object.entries(m).every(([k, v]) => x[k] === v)); if (a) act(a); return a ?? null; };
  if (params.has('dev')) window.__match = { actWhere, legal: () => mine(), act: (a) => act(a), ui: () => ui, subs: () => subs.state(), loader: () => loader.stats(), get seed() { return seed; }, get screen() { return screen; }, state: () => s, fxDemo, presenting: () => presenting, beats: () => presenter.counts, beatLog: () => presenter.beatLog(), labelLog: () => presenter.labelLog(), boardProblems, vfx: () => vfx.stats(), vfxApi: vfx, resetVfxStats: () => vfx.resetStats(), layering: () => presenter.layering(), tip: () => ({ key: tip.key, pending: tip.pending, now: termUnderPointer()?.id ?? null }) };
}

export { esc };
