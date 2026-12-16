/* ================================================================== *
 * MURRAY'S GAME - pure game engine + P2P hub (no React, no DOM).
 *
 * Everything here is framework-agnostic so it can be unit-tested in
 * Node and reused by the React UI. The host runs `createHostHub`,
 * which is the single source of truth: it owns the reducer state,
 * broadcasts a privacy-filtered view to every connected device, and
 * processes the messages players send over their WebRTC data channel.
 * ================================================================== */

import { NORSK_DECK, CLASSIC_DECK } from "./decks.js";

// Each round's number, a short developer-facing label, and its ink accent
// colour. All player-facing copy (name, setup, allowed/never) lives in the
// i18n tables, and the clue-style icons are pixel art keyed by round number.
export const ROUNDS = [
  { n: 1, name: "Describe",   accent: "#2B5FD9" },
  { n: 2, name: "Charades",   accent: "#C4520F" },
  { n: 3, name: "One Word",   accent: "#C2337A" },
  { n: 4, name: "Hands Only", accent: "#17805A" },
  { n: 5, name: "Face Only",  accent: "#7C4DDB" },
];
// Team colours: six clearly different hues, each dark enough to carry white
// text (>= 4.5:1), so a team is never told apart by a shade of blue alone.
export const PALETTE = ["#2B5FD9", "#C2337A", "#17805A", "#C4520F", "#7C4DDB", "#0E7C86"];
export const MIN_WORDS = 4, MAX_TEAMS = 6, TURN_SECONDS = 60;
// House rules the host can set in the lobby. `rounds: 3` is the classic
// Describe / Charades / One Word game; 5 adds Hands Only and Face Only.
// `skips` lets the giver push a card to the bottom of the bowl. `onePhone`
// is pass-and-play: the host's phone can give clues for every team, so the
// game works with a single device (other phones may still join).
export const TURN_CHOICES = [30, 45, 60, 90], ROUND_CHOICES = [3, 5];
export const DEFAULT_OPTIONS = { turnSeconds: TURN_SECONDS, rounds: 5, skips: false, onePhone: false };
export const optionsOf = (s) => ({ ...DEFAULT_OPTIONS, ...(s?.options || {}) });
// How many upcoming cards the active clue-giver's device may hold, so a tap
// flips instantly and a brief connection blip doesn't stall the turn. The
// buffer lives ONLY in the active giver's view - never any other device.
export const LOOKAHEAD = 2;
// Soft per-player target: everyone aims to drop this many words in the bowl.
// It's a goal with progress, not a hard gate - the host can start whenever
// there are enough words to actually play.
export const WORDS_PER_PLAYER = 4;

// Murray's deck - South African student / varsity culture. Lekker, actable
// across all five rounds, and recognizable to anyone who's survived res,
// load shedding and a Friday jol. Kept broadly kid-safe. Big on purpose so
// the bowl stays fresh game after game; players still add their own on top.
export const MURRAY_DECK = [
  // braai & kos
  "Braai", "Boerewors", "Biltong", "Pap en wors", "Chakalaka", "Koeksister", "Bunny chow", "Vetkoek",
  "Melktert", "Gatsby", "Droëwors", "Bobotie", "Potjiekos", "Sosatie", "Snoek", "Samp",
  "Morogo", "Walkie talkies", "Smiley", "Kota", "Magwinya", "Peppermint crisp tart", "Rusks",
  "Niknaks", "Simba chips", "Mrs Ball's chutney", "Boerewors roll", "Shisanyama",
  // drinks
  "Rooibos", "Mageu", "Amarula", "Oros", "Stoney", "Creme soda", "Appletiser", "Castle Lager",
  "Klipdrift", "Savanna", "Rock shandy", "Springbokkie", "Milo",
  // varsity life
  "Res", "NSFAS", "Digs", "All-nighter", "Cramming", "Past papers", "Group project",
  "Supp exam", "Graduation", "Stipend", "Bursary", "Lecture hall", "Tutorial", "Campus",
  "Babbelas", "Jol", "Dop", "Pre-drinks", "Padkos", "Hangover",
  // slang & expressions
  "Howzit", "Lekker", "Eish", "Shame", "Sharp sharp", "Just now", "Now now", "Boet",
  "China", "Skinner", "Voetsek", "Aweh", "Kiff", "Yoh", "Sho't left", "Hayibo",
  "Yebo", "Sawubona", "Mzansi", "Tannie", "Oom", "Bru", "Hectic", "Sjoe",
  // people & icons
  "Madiba", "Desmond Tutu", "Trevor Noah", "Charlize Theron", "Elon Musk", "Siya Kolisi",
  "Caster Semenya", "Black Coffee", "Nasty C", "Tyla", "Master KG", "Miriam Makeba",
  "Brenda Fassie", "Hugh Masekela", "Johnny Clegg", "Lucky Dube", "AB de Villiers",
  "Gary Player", "John Kani", "Bafana Bafana", "The Bokke",
  // music & dance
  "Amapiano", "Kwaito", "Gqom", "Vuvuzela", "Gumboot dance", "Toyi-toyi", "Jerusalema",
  "Pantsula", "Maskandi", "Cassper Nyovest", "Mafikizolo",
  // places & landmarks
  "Table Mountain", "Kruger Park", "Robben Island", "Long Street", "Soweto", "Drakensberg",
  "Cape Town", "Joburg", "Durban", "Pretoria", "V&A Waterfront", "Garden Route", "Karoo",
  "Kirstenbosch", "Boulders Beach", "God's Window", "Sun City", "Wild Coast", "Sandton",
  "Stellenbosch", "Knysna", "Soccer City", "Vilakazi Street",
  // critters
  "Hadeda", "Dassie", "Meerkat", "Warthog", "Honey badger", "Rhino", "Vervet monkey",
  "Springbok", "Lion", "Elephant", "Leopard", "Buffalo", "Cheetah", "Giraffe", "Zebra",
  "Hippo", "Crocodile", "Penguin", "Ostrich", "Kudu", "Impala", "Baboon", "Black mamba",
  "Guinea fowl", "Tortoise", "Big Five",
  // sport & doen
  "Rugby", "Cricket", "Jukskei", "Sevens", "Soccer", "Netball", "Comrades Marathon",
  "Two Oceans", "Cape Town Cycle Tour", "Proteas", "Currie Cup", "Scrum", "Surfing", "Fishing",
  // load shedding & everyday
  "Load shedding", "Eskom", "Gautrain", "Minibus taxi", "Bakkie", "Robot", "Geyser",
  "Stage 6", "Inverter", "Generator", "Prepaid electricity", "Pothole", "Toll gate",
  "Spaza shop", "Car guard", "Petrol attendant", "Burglar bars", "Boom gate",
  "Takkies", "Slip slops", "Cooldrink", "Sarmie",
  // culture & society
  "Stokvel", "Rand", "Lobola", "Ubuntu", "Heritage Day", "Braai Day", "Freedom Day",
  "Youth Day", "Rainbow Nation", "Gogo", "Sangoma",
  // brands & shops
  "Nando's", "Spur", "Steers", "Wimpy", "Checkers", "Pick n Pay", "Woolworths", "Shoprite",
  "Takealot", "Capitec", "Vodacom", "MTN",
];

// ICE servers handed to WebRTC. STUN alone only works when at least one peer
// is directly reachable - between two phones on mobile data or behind
// symmetric NATs it silently fails. The TURN relays let the data channel fall
// back to relaying, which is what makes real phone-to-phone games connect.
export const ICE = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "turn:openrelay.metered.ca:80", username: "openrelayproject", credential: "openrelayproject" },
  { urls: "turn:openrelay.metered.ca:443", username: "openrelayproject", credential: "openrelayproject" },
  { urls: "turn:openrelay.metered.ca:443?transport=tcp", username: "openrelayproject", credential: "openrelayproject" },
];
// Resolve the ICE servers to use. A page can set `globalThis.MRYSG_ICE` to a
// list of RTCIceServers (e.g. a dedicated TURN credential) to override the
// free defaults at runtime - no rebuild or redeploy needed.
export function resolveIce() {
  const o = typeof globalThis !== "undefined" ? globalThis.MRYSG_ICE : null;
  return Array.isArray(o) && o.length ? o : ICE;
}
// Single source of truth for how we open a PeerJS peer - every `new Peer`
// MUST go through this so the ICE servers above actually get used.
// A page can also point the handshake at its own PeerJS broker by setting
// `globalThis.MRYSG_PEER` (e.g. { host, port, path, secure }).
export const peerOptions = (extra = {}) => {
  const own = typeof globalThis !== "undefined" && globalThis.MRYSG_PEER && typeof globalThis.MRYSG_PEER === "object" ? globalThis.MRYSG_PEER : {};
  return { debug: 1, config: { iceServers: resolveIce() }, ...own, ...extra };
};

export const uid = () => Math.random().toString(36).slice(2, 8);
export const shuffle = (a0) => { const a = [...a0]; for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
// Deal a fresh, random handful from Murray's deck - used to top a player up
// to their target rather than dumping all ~225 words into the bowl at once.
// The decks a phone can deal from. The choice is per device - the host only
// ever receives plain words - so a mixed room can each pull from their own.
export const DECKS = { murray: MURRAY_DECK, norsk: NORSK_DECK, classic: CLASSIC_DECK };
export const DECK_IDS = Object.keys(DECKS);
const deckOf = (id) => DECKS[id] || MURRAY_DECK;
export const sampleDeck = (n = WORDS_PER_PLAYER, deck) => shuffle(deckOf(deck)).slice(0, Math.max(0, n));
// Host-only bowl padding: up to n words from Murray's deck that aren't already
// in `bowl` (case-insensitive), shuffled. Lets the host fill a thin bowl
// straight from the library instead of waiting on players to add their share.
export const deckTopUp = (bowl = [], n = WORDS_PER_PLAYER, deck) => {
  const have = new Set(bowl.map((w) => String(w).toLowerCase()));
  return shuffle(deckOf(deck).filter((w) => !have.has(w.toLowerCase()))).slice(0, Math.max(0, n));
};
const zeros = (teams) => Object.fromEntries(teams.map((t) => [t.id, [0, 0, 0, 0, 0]]));

// Signaling helpers. We pass plain RTCSessionDescriptionInit objects
// ({type, sdp}) - every modern browser accepts these directly in
// setLocal/RemoteDescription, and it keeps encode/decode testable in Node.
export const encode = (d) => btoa(JSON.stringify({ type: d.type, sdp: d.sdp }));
export const decode = (c) => JSON.parse(atob(c.trim()));
export const waitIce = (pc) => pc.iceGatheringState === "complete" ? Promise.resolve()
  : new Promise((res) => { const d = () => { pc.removeEventListener("icegatheringstatechange", c); res(); }; const c = () => pc.iceGatheringState === "complete" && d(); pc.addEventListener("icegatheringstatechange", c); setTimeout(d, 3000); });

/* ----------------------- authoritative engine --------------------- */
const teamPlayers = (s, idx) => s.players.filter((p) => p.teamId === s.teams[idx]?.id);
// A team can take a turn if it has players - or, in one-phone mode, always
// (the host's phone gives for everyone, so rosters don't matter).
const canPlay = (s, idx) => optionsOf(s).onePhone || teamPlayers(s, idx).length > 0;
// What just happened, for the recap everyone sees between turns. Only words
// that were already guessed out loud go in here - never the card in hand.
const recapOf = (s) => s.activePlayerId ? {
  teamId: s.teams[s.activeTeamIdx]?.id,
  giverName: s.players.find((p) => p.id === s.activePlayerId)?.name || "",
  words: s.turnWords || [],
} : null;
// The single best turn of the game (most words in one go), for the awards.
const withBest = (s) => {
  const n = (s.turnWords || []).length;
  if (!s.activePlayerId || n <= (s.bestTurn?.n || 0)) return s.bestTurn || null;
  return { pid: s.activePlayerId, teamId: s.teams[s.activeTeamIdx]?.id, n };
};
function advanceTurn(s, keepCard) {
  let idx = s.activeTeamIdx, tries = 0;
  do { idx = (idx + 1) % s.teams.length; tries++; } while (!canPlay(s, idx) && tries <= s.teams.length);
  if (!canPlay(s, idx)) return { ...s, phase: "endgame", running: false, paused: false };
  return { ...s, activeTeamIdx: idx, activePlayerId: null, phase: "ready", running: false, timeLeft: 0,
    activeCard: keepCard ? s.activeCard : null, turnNumber: s.turnNumber + 1,
    lastTurn: recapOf(s), bestTurn: withBest(s), turnWords: [], undoable: 0, paused: false };
}
function resolveDeckEmpty(s) {
  if (s.currentRound >= optionsOf(s).rounds) return { ...s, phase: "endgame", running: false, activeCard: null, lastTurn: recapOf(s), bestTurn: withBest(s), undoable: 0 };
  // The discard is reshuffled into a fresh deck, so earlier cards can no
  // longer be taken back.
  return { ...s, deck: shuffle(s.discard), discard: [], activeCard: null, currentRound: s.currentRound + 1,
    phase: "transition", running: false, undoable: 0 };
}
const firstTeam = (s) => { const i = s.teams.findIndex((_, idx) => canPlay(s, idx)); return i < 0 ? 0 : i; };
const bumpStat = (s, pid, key, by) => {
  const cur = (s.stats || {})[pid] || { turns: 0, words: 0 };
  return { ...(s.stats || {}), [pid]: { ...cur, [key]: Math.max(0, cur[key] + by) } };
};
const fresh = (s) => ({ deck: shuffle(s.bowl), discard: [], activeCard: null, currentRound: 1,
  activeTeamIdx: firstTeam(s), activePlayerId: null, scores: zeros(s.teams),
  timeLeft: optionsOf(s).turnSeconds, running: false, turnNumber: 1,
  turnWords: [], undoable: 0, lastTurn: null, stats: {}, paused: false, cardTime: {}, bestTurn: null });

export const initial = {
  phase: "lobby", teams: [], players: [], bowl: [], wordCounts: {}, wordBy: {},
  deck: [], discard: [], activeCard: null,
  currentRound: 1, activeTeamIdx: 0, activePlayerId: null,
  timeLeft: TURN_SECONDS, running: false, scores: {}, turnNumber: 1,
  options: DEFAULT_OPTIONS,
  turnWords: [],   // cards scored in the turn in progress
  undoable: 0,     // how many of those can still be taken back
  lastTurn: null,  // recap of the turn that just ended
  stats: {},       // per player: turns given, words their team got from them
  paused: false,   // the host stopped the clock mid-turn
  cardTime: {},    // seconds each word has spent in a giver's hand, all rounds
};

export function reducer(state, a) {
  switch (a.type) {
    case "ADD_TEAM": return state.teams.length >= MAX_TEAMS ? state
      : { ...state, teams: [...state.teams, { id: uid(), name: a.name || `Team ${state.teams.length + 1}` }] };
    case "REMOVE_TEAM": return state.teams.length <= 2 ? state
      : { ...state, teams: state.teams.filter((t) => t.id !== a.id),
          players: state.players.map((p) => p.teamId === a.id ? { ...p, teamId: null } : p) };
    case "RENAME_TEAM": return { ...state, teams: state.teams.map((t) => t.id === a.id ? { ...t, name: a.name } : t) };
    case "ADD_PLAYER": {
      if (state.players.some((p) => p.id === a.player.id)) return state;
      let player = { connected: true, ...a.player };
      // Auto-balance: a player who joins without a group lands in the smallest
      // one (ties go to the first). They can still switch in the lobby.
      if (player.teamId == null && state.teams.length) {
        const counts = state.teams.map((t) => state.players.filter((p) => p.teamId === t.id).length);
        player = { ...player, teamId: state.teams[counts.indexOf(Math.min(...counts))].id };
      }
      return { ...state, players: [...state.players, player] };
    }
    case "REMOVE_PLAYER": {
      const { [a.id]: _gone, ...wordCounts } = state.wordCounts;
      return { ...state, players: state.players.filter((p) => p.id !== a.id), wordCounts };
    }
    // A dropped phone keeps its seat (team, score, words) so a quick
    // backgrounding or signal blip never unravels the game. We only flip a
    // flag; the React host prunes long-gone lobby ghosts on a grace timer.
    case "SET_CONNECTED": return { ...state, players: state.players.map((p) => p.id === a.id ? { ...p, connected: a.connected } : p) };
    // Deal everyone out evenly at random - for when nobody wants to pick.
    case "SHUFFLE_TEAMS": {
      if (state.phase !== "lobby" || !state.teams.length) return state;
      const order = shuffle(state.players.map((p) => p.id));
      const seat = Object.fromEntries(order.map((id, i) => [id, state.teams[i % state.teams.length].id]));
      return { ...state, players: state.players.map((p) => ({ ...p, teamId: seat[p.id] })) };
    }
    case "SET_OPTIONS": {
      if (state.phase !== "lobby") return state;
      const cur = optionsOf(state), o = a.options || {};
      const next = {
        turnSeconds: TURN_CHOICES.includes(o.turnSeconds) ? o.turnSeconds : cur.turnSeconds,
        rounds: ROUND_CHOICES.includes(o.rounds) ? o.rounds : cur.rounds,
        skips: typeof o.skips === "boolean" ? o.skips : cur.skips,
        onePhone: typeof o.onePhone === "boolean" ? o.onePhone : cur.onePhone,
      };
      return { ...state, options: next, timeLeft: next.turnSeconds };
    }
    case "SET_TEAM": return { ...state, players: state.players.map((p) => p.id === a.id ? { ...p, teamId: a.teamId } : p) };
    case "ADD_WORDS": {
      const have = new Set(state.bowl.map((w) => w.toLowerCase()));
      const add = [];
      for (const w0 of a.words) { const w = w0.trim(); if (w && !have.has(w.toLowerCase())) { have.add(w.toLowerCase()); add.push(w); } }
      if (!add.length) return state;
      const wordCounts = a.by
        ? { ...state.wordCounts, [a.by]: (state.wordCounts[a.by] || 0) + add.length }
        : state.wordCounts;
      // Remember who added each word so they can list and remove their own.
      let wordBy = state.wordBy || {};
      if (a.by) { wordBy = { ...wordBy }; for (const w of add) wordBy[w.toLowerCase()] = a.by; }
      return { ...state, bowl: [...state.bowl, ...add], wordCounts, wordBy };
    }
    // Pull a word back out of the wordlist - only its own author, only in the
    // lobby (before the deck is shuffled into play).
    case "REMOVE_WORD": {
      if (state.phase !== "lobby") return state;
      const w = (a.word || "").trim().toLowerCase();
      if (!w || (state.wordBy || {})[w] !== a.by) return state;
      if (!state.bowl.some((x) => x.toLowerCase() === w)) return state;
      const { [w]: _gone, ...wordBy } = state.wordBy || {};
      const wordCounts = { ...state.wordCounts, [a.by]: Math.max(0, (state.wordCounts[a.by] || 0) - 1) };
      return { ...state, bowl: state.bowl.filter((x) => x.toLowerCase() !== w), wordBy, wordCounts };
    }

    case "START_GAME": {
      const teams = state.teams.map((t, i) => ({ ...t, color: PALETTE[i % PALETTE.length] }));
      const s = { ...state, teams, options: optionsOf(state) };
      return { ...s, phase: "ready", ...fresh(s) };
    }

    case "CLAIM_AND_BEGIN": {
      if (state.phase !== "ready" || state.activePlayerId) return state;
      const me = state.players.find((p) => p.id === a.fromId);
      if (!me) return state;
      // Normally only the team that's up may claim; in one-phone mode the
      // host's phone is handed around, so it can claim for any team.
      const passed = optionsOf(state).onePhone && me.isHost;
      if (!passed && me.teamId !== state.teams[state.activeTeamIdx].id) return state;
      let { deck, activeCard } = state;
      if (!activeCard && deck.length) { activeCard = deck[0]; deck = deck.slice(1); }
      return { ...state, activePlayerId: a.fromId, phase: "play", running: true, timeLeft: optionsOf(state).turnSeconds,
        deck, activeCard, turnWords: [], undoable: 0, stats: bumpStat(state, a.fromId, "turns", 1) };
    }

    case "CORRECT": {
      if (state.phase !== "play" || !state.running || !state.activeCard || a.fromId !== state.activePlayerId) return state;
      const id = state.teams[state.activeTeamIdx].id;
      const scores = { ...state.scores, [id]: state.scores[id].map((v, i) => i === state.currentRound - 1 ? v + 1 : v) };
      const discard = [...state.discard, state.activeCard];
      const scored = { ...state, scores, discard, turnWords: [...(state.turnWords || []), state.activeCard],
        undoable: (state.undoable || 0) + 1, stats: bumpStat(state, a.fromId, "words", 1) };
      if (state.deck.length === 0) return resolveDeckEmpty({ ...scored, activeCard: null });
      return { ...scored, activeCard: state.deck[0], deck: state.deck.slice(1) };
    }
    // Take back the last CORRECT of this turn (a fat-fingered tap): the card
    // in hand goes back on top of the deck and the previous one returns.
    case "UNDO": {
      if (state.phase !== "play" || !state.running || a.fromId !== state.activePlayerId) return state;
      if (!(state.undoable > 0) || !state.discard.length) return state;
      const id = state.teams[state.activeTeamIdx].id;
      const back = state.discard[state.discard.length - 1];
      const scores = { ...state.scores, [id]: state.scores[id].map((v, i) => i === state.currentRound - 1 ? Math.max(0, v - 1) : v) };
      return { ...state, scores, discard: state.discard.slice(0, -1), turnWords: (state.turnWords || []).slice(0, -1),
        undoable: state.undoable - 1, stats: bumpStat(state, a.fromId, "words", -1),
        deck: state.activeCard ? [state.activeCard, ...state.deck] : state.deck, activeCard: back };
    }
    // House rule (off by default): push the card to the bottom of the bowl.
    case "SKIP": {
      if (!optionsOf(state).skips) return state;
      if (state.phase !== "play" || !state.running || !state.activeCard || a.fromId !== state.activePlayerId) return state;
      if (state.deck.length === 0) return state; // last card - nothing to swap it for
      return { ...state, activeCard: state.deck[0], deck: [...state.deck.slice(1), state.activeCard], undoable: 0 };
    }

    case "TICK": {
      if (!state.running) return state;
      // `seconds` lets the host reconcile against the wall clock - if its
      // phone throttled or paused timers (screen lock, backgrounding), one
      // catch-up TICK drains the real elapsed time instead of a single second.
      const secs = Math.max(1, Math.floor(a.seconds || 1));
      const t = state.timeLeft - secs;
      // Charge the time to the card in hand, for the "toughest words" at the end.
      const w = state.activeCard, spent = Math.min(secs, state.timeLeft);
      const cardTime = w ? { ...(state.cardTime || {}), [w]: ((state.cardTime || {})[w] || 0) + spent } : state.cardTime;
      if (t > 0) return { ...state, timeLeft: t, cardTime };
      return advanceTurn({ ...state, timeLeft: 0, cardTime }, true);
    }
    case "RESUME": {
      if (state.phase !== "transition" || a.fromId !== state.activePlayerId) return state;
      let { deck } = state, activeCard = null;
      if (deck.length) { activeCard = deck[0]; deck = deck.slice(1); }
      return { ...state, phase: "play", running: true, deck, activeCard };
    }
    // Host override. The card in hand stays in play (the next giver inherits
    // it) - dropping it would lose that word for the rest of the game, and a
    // bowl emptied that way could never finish the round. (Found by TLC, see
    // specs/MurraysGame.tla: CardConservation.)
    case "FORCE_NEXT": return ["ready", "play", "transition"].includes(state.phase) ? advanceTurn({ ...state, running: false }, true) : state;
    // Host stops the clock mid-turn (doorbell, rules dispute, spilled drink).
    // Nothing can be scored, undone or skipped until it's running again.
    case "PAUSE": return state.phase === "play" && state.running ? { ...state, running: false, paused: true } : state;
    case "UNPAUSE": return state.phase === "play" && state.paused ? { ...state, running: true, paused: false } : state;
    // Host moves a player to another group (lobby only).
    case "MOVE_PLAYER": return state.phase === "lobby" && state.teams.some((t) => t.id === a.teamId) && state.players.some((p) => p.id === a.id)
      ? { ...state, players: state.players.map((p) => p.id === a.id ? { ...p, teamId: a.teamId } : p) } : state;
    case "END_GAME": return state.phase === "lobby" || state.phase === "endgame" ? state : { ...state, phase: "endgame", running: false, paused: false, bestTurn: withBest(state) };
    case "PLAY_AGAIN": return state.phase !== "endgame" ? state : { ...state, phase: "ready", ...fresh(state) };
    // Back to the lobby with the same crew and groups but an empty wordlist,
    // so everyone writes new words (and the host can change the house rules).
    case "NEW_GAME": return state.phase !== "endgame" ? state
      : { ...state, phase: "lobby", ...fresh({ ...state, bowl: [] }), bowl: [], wordCounts: {}, wordBy: {}, scores: {} };
    default: return state;
  }
}

/* privacy filter - exactly what one device may see */
export function viewFor(s, pid) {
  const r = ROUNDS[s.currentRound - 1];
  const me = s.players.find((p) => p.id === pid);
  const up = s.teams[s.activeTeamIdx];
  const isActive = s.activePlayerId === pid;
  const myTeamUp = !!(me && up && me.teamId === up.id);
  const o = optionsOf(s);
  const passed = !!(o.onePhone && me?.isHost); // this phone is being handed around
  const stats = s.stats || {};
  // Nudge the team towards whoever has given the fewest turns so far.
  const upNext = up ? s.players.filter((p) => p.teamId === up.id && p.connected !== false)
    .sort((a, b) => (stats[a.id]?.turns || 0) - (stats[b.id]?.turns || 0))[0] : null;
  // Best clue-giver of the game - only meaningful when people use their own phones.
  const best = s.phase === "endgame" && !o.onePhone
    ? s.players.filter((p) => stats[p.id]?.words > 0).sort((a, b) => stats[b.id].words - stats[a.id].words)[0] : null;
  // Did the turn that just ended put its team in front? (A fun thing to shout.)
  const sum = (id) => (s.scores[id] || []).reduce((a, b) => a + b, 0);
  const lt = (s.phase === "ready" || s.phase === "endgame") ? (s.lastTurn || null) : null;
  let tookLead = false;
  if (lt && lt.words.length && s.phase === "ready" && s.teams.length > 1) {
    const mine = sum(lt.teamId), rest = Math.max(...s.teams.filter((t) => t.id !== lt.teamId).map((t) => sum(t.id)));
    tookLead = mine > rest && mine - lt.words.length <= rest;
  }
  const bt = s.phase === "endgame" && s.bestTurn?.n >= 2 ? s.bestTurn : null;
  const btName = bt && (o.onePhone ? s.teams.find((t) => t.id === bt.teamId)?.name : s.players.find((p) => p.id === bt.pid)?.name);
  return {
    turnSeconds: o.turnSeconds, rounds: o.rounds, skips: o.skips, onePhone: o.onePhone, passed,
    myId: pid, isHost: !!me?.isHost,
    turnCount: (s.turnWords || []).length,
    cardsLeft: s.deck.length + (s.activeCard ? 1 : 0),
    canUndo: s.phase === "play" && s.running && isActive && (s.undoable || 0) > 0,
    canSkip: o.skips && s.phase === "play" && s.running && isActive && !!s.activeCard && s.deck.length > 0,
    // Recap of the finished turn: words already guessed out loud, shown to
    // everyone only once that turn is over.
    lastTurn: lt && { ...lt, tookLead },
    bestTurn: bt && btName ? { name: btName, n: bt.n, teamId: bt.teamId } : null,
    suggested: s.phase === "ready" && !passed && upNext && teamPlayers(s, s.activeTeamIdx).length > 1 ? { id: upNext.id, name: upNext.name } : null,
    // The team that is up, so every phone can show who might give clues next.
    lineup: s.phase === "ready" && !o.onePhone && up
      ? s.players.filter((p) => p.teamId === up.id && p.connected !== false).map((p) => ({ id: p.id, name: p.name })) : [],
    mvp: best ? { name: best.name, words: stats[best.id].words, teamId: best.teamId } : null,
    paused: !!s.paused,
    // Who played for whom - for the cast on the final scoreboard.
    cast: s.phase === "endgame" ? s.players.filter((p) => p.teamId).map((p) => ({ id: p.id, name: p.name, teamId: p.teamId })) : [],
    // The words that ate the most clock - revealed only on the final scoreboard.
    toughest: s.phase === "endgame"
      ? Object.entries(s.cardTime || {}).filter(([, t]) => t >= 5).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([word, secs]) => ({ word, secs }))
      : [],
    phase: s.phase, round: r && { ...r }, teams: s.teams,
    teamUpId: up?.id, teamUpName: up?.name, teamUpColor: up?.color,
    activeName: s.players.find((p) => p.id === s.activePlayerId)?.name || "",
    activeId: s.activePlayerId || null,
    timeLeft: s.timeLeft, running: s.running, scores: s.scores, turnNumber: s.turnNumber,
    myTeamId: me?.teamId, isActive,
    canClaim: s.phase === "ready" && !s.activePlayerId && (myTeamUp || passed),
    canCorrect: s.phase === "play" && s.running && isActive && !!s.activeCard,
    canResume: s.phase === "transition" && isActive,
    word: isActive && s.phase === "play" ? s.activeCard : null,
    // Lookahead buffer - active giver only. Lets their phone flip instantly on
    // CORRECT and ride out a short drop. Empty near a round boundary (deck low),
    // so the client falls back to the host's authoritative transition there.
    nextWords: isActive && s.phase === "play" ? s.deck.slice(0, LOOKAHEAD) : [],
    inherited: (myTeamUp || passed) && s.phase === "ready" && !s.activePlayerId && !!s.activeCard && s.turnNumber > 1,
  };
}
export const lobbyFor = (s, pid) => ({
  teams: s.teams.map((t, i) => ({
    id: t.id, name: t.name, color: PALETTE[i % PALETTE.length],
    count: s.players.filter((p) => p.teamId === t.id).length,
  })),
  bowlCount: s.bowl.length, started: s.phase !== "lobby", youId: pid,
  maxTeams: MAX_TEAMS, minWords: MIN_WORDS, wordsPerPlayer: WORDS_PER_PLAYER,
  options: optionsOf(s),
  roster: s.players.map((p) => ({
    id: p.id, name: p.name, teamId: p.teamId, isHost: !!p.isHost,
    connected: p.connected !== false, words: s.wordCounts[p.id] || 0,
  })),
  // This device's own words, so it can list and delete them.
  yourWords: s.bowl.filter((w) => (s.wordBy || {})[w.toLowerCase()] === pid),
});

/* ------------------------ P2P host hub ---------------------------- *
 * Owns the authoritative state, the connected channels, and the
 * message protocol. The React host wraps this; tests drive it with
 * in-memory channels. A "channel" is anything WebRTC-shaped:
 *   { readyState, send(str), onmessage(ev), onclose() }  plus a
 *   private `_pid` we stamp on once the player says hello.
 * ------------------------------------------------------------------ */
const INTENTS = ["CLAIM_AND_BEGIN", "CORRECT", "UNDO", "SKIP", "RESUME"];
export function createHostHub({ onState, initialState, nextTeamName } = {}) {
  // Rehydrate from a persisted snapshot when the host reloads, so an
  // in-progress game (players, teams, bowl, scores, round, timer) is recovered
  // and reconnecting phones rejoin the same game rather than an empty lobby.
  // A reload kills every channel without a close callback, so the saved
  // `connected` flags are stale: every remote seat is offline until its phone
  // says hello again. Without this a phone that never came back would sit in
  // the room as "connected" forever - never pruned, and counted as present.
  // (Found by TLC, see specs/Seats.tla: FlagMatchesChannel.)
  let state = initialState
    ? { ...initialState, players: (initialState.players || []).map((p) => p.isHost ? p : { ...p, connected: false }) }
    : initial;
  const channels = new Map(); // pid -> channel

  const send = (ch, obj) => { if (ch && ch.readyState === "open") { try { ch.send(JSON.stringify(obj)); } catch {} } };
  const snapshotFor = (pid) => state.phase === "lobby"
    ? { t: "lobby", lobby: lobbyFor(state, pid) }
    : { t: "view", view: viewFor(state, pid) };

  function broadcast() { channels.forEach((ch, pid) => send(ch, snapshotFor(pid))); }

  function dispatch(action) {
    const next = reducer(state, action);
    if (next === state) return state;
    state = next;
    broadcast();
    onState?.(state);
    return state;
  }

  function handle(ch, m) {
    if (m.t === "hello") {
      // The client owns a stable id (cid) that survives reconnects, so a
      // phone that drops and comes back reclaims its exact seat instead of
      // joining as a fresh stranger. Fall back to a minted id for old clients.
      const pid = (typeof m.cid === "string" && m.cid) ? m.cid : uid();
      const existing = state.players.find((p) => p.id === pid);
      channels.set(pid, ch); ch._pid = pid;
      send(ch, { t: "welcome", youId: pid });
      if (existing) dispatch({ type: "SET_CONNECTED", id: pid, connected: true });
      else dispatch({ type: "ADD_PLAYER", player: { id: pid, name: m.name || "Player", teamId: null } });
      send(ch, snapshotFor(pid)); // resume them even if the dispatch was a no-op
    } else if (m.t === "setTeam" && ch._pid) {
      dispatch({ type: "SET_TEAM", id: ch._pid, teamId: m.teamId });
    } else if (m.t === "addTeam" && ch._pid) {
      dispatch({ type: "ADD_TEAM", name: nextTeamName?.(state.teams.map((t) => t.name)) });
    } else if (m.t === "renameTeam" && ch._pid) {
      dispatch({ type: "RENAME_TEAM", id: m.id, name: (m.name || "").slice(0, 16) });
    } else if (m.t === "words" && ch._pid) {
      dispatch({ type: "ADD_WORDS", words: m.words || [], by: ch._pid });
    } else if (m.t === "removeWord" && ch._pid) {
      dispatch({ type: "REMOVE_WORD", word: m.word, by: ch._pid });
    } else if (m.t === "intent" && ch._pid && INTENTS.includes(m.action)) {
      // Players may only send turn intents - never host actions like ending
      // the game or changing the rules.
      dispatch({ type: m.action, fromId: ch._pid });
    }
  }

  // Attach a freshly opened data channel (or any channel-shaped object).
  function attach(ch) {
    ch.onmessage = (e) => { try { handle(ch, JSON.parse(e.data)); } catch {} };
    ch.onclose = () => {
      // Only react if this is still the live channel for the seat - a
      // reconnect swaps in a new channel, and we don't want the old one's
      // late close to knock the player back offline.
      if (ch._pid && channels.get(ch._pid) === ch) {
        channels.delete(ch._pid);
        dispatch({ type: "SET_CONNECTED", id: ch._pid, connected: false });
      }
    };
    return ch;
  }

  return {
    attach,
    dispatch,
    getState: () => state,
    channelCount: () => channels.size,
  };
}
