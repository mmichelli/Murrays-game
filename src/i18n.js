/* ================================================================== *
 * MURRAY'S GAME - internationalisation (English + Norwegian).
 *
 * Pure, framework-agnostic: language detection + persistence + the
 * string tables. The React side (App.jsx) wraps this in a context and
 * a flag picker. Round text lives here keyed by round number so each
 * device renders the rounds in ITS OWN language - the engine only ever
 * sends the round number over the wire, never localized prose.
 * ================================================================== */

// The languages we ship, in the order the flag picker shows them.
export const LANGS = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "no", label: "Norsk", flag: "🇳🇴" },
];
export const DEFAULT_LANG = "en";
const LS_KEY = "mrysg.lang";

// Map a BCP-47 tag (e.g. "nb-NO", "en-GB") to one of our codes, or null.
function tagToCode(tag) {
  const t = String(tag || "").toLowerCase();
  if (t.startsWith("nb") || t.startsWith("nn") || t.startsWith("no")) return "no";
  if (t.startsWith("en")) return "en";
  return null;
}
// Follow the browser's preference order; first language we ship wins.
export function browserLang() {
  try {
    const prefs = (typeof navigator !== "undefined" && (navigator.languages?.length ? navigator.languages : [navigator.language])) || [];
    for (const p of prefs) { const c = tagToCode(p); if (c) return c; }
  } catch {}
  return DEFAULT_LANG;
}
// Pick the starting language: a remembered choice wins, else the browser
// preference, else English.
export function detectLang() {
  try {
    const saved = localStorage.getItem(LS_KEY);
    if (saved && LANGS.some((l) => l.code === saved)) return saved;
  } catch {}
  return browserLang();
}
export function saveLang(code) { try { localStorage.setItem(LS_KEY, code); } catch {} }

/* ----------------------------- strings ---------------------------- *
 * Leaves are either plain strings or functions of an interpolation
 * object. `makeT(lang)` returns a `t(key, params)` that resolves a
 * dotted path and falls back to English for any missing key.
 * ------------------------------------------------------------------ */
const STRINGS = {
  en: {
    common: {
      home: "Back to start", yourName: "Your name", add: "Add", you: "you",
      leaveHost: "Leave this game? You're the host - it ends for everyone.",
      leaveClient: "Leave this game?",
      soundOn: "Sound is on - tap to mute", soundOff: "Sound is off - tap to unmute",
      themeLight: "Light mode - tap for dark", themeDark: "Dark mode - tap for light",
    },
    landing: {
      free: "Free · no accounts · nothing to install",
      howTitle: "How it works",
      how: [
        { h: "Get everyone in", p: "One phone creates the game. The rest scan a QR code - or just pass one phone around." },
        { h: "Fill the bowl", p: "Everybody drops in a few words: people, places, in-jokes. Stuck? Deal from a deck - South African, Norwegian or classic." },
        { h: "Race through the rounds", p: "Teams take turns against the clock. Same words every round, fewer ways to give clues." },
      ],
      roundsTitle: "The rounds",
      source: "Source on GitHub",
      lead: "The legendary game you might know as", or: "or", hatGame: "the Hat Game",
      tail: "Everyone adds their words to one shared wordlist, then teams race to make each other guess them.",
      harder: "Same words, all five rounds, each one harder:",
      openRoom: "Create a game", joinRoom: "Join a game",
      slips: ["talk", "mime", "peek"],
      heroTag: "The party word game", heroSub: "One wordlist · five rounds · pure chaos",
      named: "Named after Murray, one of the guys at UKZN who taught our group the game.",
    },
    host: {
      hosting: "You're hosting", createRoom: "Create the game", host: "Host",
      keepOpen: "Heads up - your phone runs the game. Keep this page open the whole time you play; if it closes, the game ends for everyone.",
      forceNext: "Skip this turn", endGame: "End game", playAgain: "Play again, same wordlist",
      sure: "Sure? Tap again", pause: "Pause", unpause: "Resume clock",
      controls: "Host controls", close: "Close", room: "Room", away: "offline",
      awayN: ({ n }) => `${n} offline`,
      pauseClock: "Pause the clock", pauseHint: "Freezes the turn for everyone. Nothing is lost.",
      unpauseHint: ({ n }) => `${n}s left on the turn.`,
      forceNextHint: ({ name }) => `Ends ${name}'s turn now. The card in hand goes to the next clue-giver.`,
      endGameHint: "Jumps straight to the final scores.",
      keepOpenShort: "Your phone runs the game. Keep this page open.",
    },
    steps: { invite: "Players", groups: "Groups", bowl: "Wordlist" },
    options: {
      title: "House rules",
      turn: "Turn", rounds: "Rounds", skips: "Skipping", phones: "Phones",
      secs: ({ n }) => `${n}s`,
      rounds3: "3 · classic", rounds5: "5 · full Murray",
      skipsOff: "No skips", skipsOn: "Allowed",
      ownPhones: "One each", onePhone: "Pass one around",
      onePhoneHint: "Pass-and-play: this phone goes to whoever gives clues, for every group. Other phones can still join to add words and follow the score.",
      summary: ({ secs, rounds }) => `${secs}s turns · ${rounds} rounds`,
      withSkips: "skips allowed", onePhoneShort: "one phone passed around",
    },
    lobby: {
      shuffle: "Shuffle groups",
      bowlCount: ({ n }) => `${n} in the wordlist`,
      needTwoGroups: "Need at least 2 groups",
      nextGroups: "Next · groups", nextBowl: "Next · the wordlist",
      total: "in the wordlist",
      meterNeed: ({ n }) => `${n} more to start`, meterOk: "enough to start", meterFull: "nicely full",
      start: "Start game", waitPlayers: "Waiting for players to join",
      addMore: ({ n }) => `Add ${n} more words`,
      needGroup: "Everyone needs a group", needTwo: "Need 2 groups with players",
    },
    arrivals: { title: ({ n }) => `Who's here · ${n}` },
    client: {
      joinRoom: "Join a game", inRoom: "You're in ·",
      joiningRoom: ({ code }) => ["Joining room ", { b: code }, ". Just pop your name in."],
      roomCode: "Room code", join: "Join room",
      needCode: "Enter the room code", needName: "Add your name", changeCode: "Wrong code? Go back",
      joining: ({ name }) => `Getting you in, ${name}`,
      stepStart: "Starting up", stepReach: "Reaching the host", stepJoin: "Joining the room",
      hostNotFound: "Can't reach the room yet - make sure the host's page is open. Retrying…",
      badBrowser: "This browser can't connect. Try Chrome, Safari or Edge.",
      waitHost: "Waiting for the host to start…", joinGroupReady: "Join a group to be ready.",
    },
    reconnect: {
      online: "Connection dropped, getting you back in…",
      offline: "You're offline. You'll rejoin automatically the moment you're back.",
    },
    ready: {
      timesUp: "Time's up!", yourTurn: "Your team's turn", nowUp: "Now up to give clues",
      inherit: "You'll start with last turn's leftover card.",
      illGive: ({ n }) => `Start · ${n}s`,
      someone: 'Someone tap "Start" on their phone.',
      watch: "Watch the room.", referee: "You're the referees - keep them honest.",
      passTo: "Pass the phone to", next: "Next up",
      suggested: ({ name }) => `${name} hasn't given clues in a while`,
      suggestedYou: "You're up - you've given the fewest clues",
      recap: ({ name, n }) => `${name} got ${n}`,
      recapNone: ({ name }) => `${name} got none`,
      tookLead: ({ team }) => `${team} take the lead!`,
      left: ({ n }) => `${n} left in the bowl`,
    },
    timer: { sec: "sec", secsLeft: ({ n }) => `${n} seconds left` },
    rules: { allowed: "Allowed", never: "Never" },
    play: {
      correct: "CORRECT", spacebar: "(Spacebar)",
      noSkip: "No skipping.", tapCard: "Tap the card or the button when they get it.",
      undo: "Undo", skip: "Skip", thisTurn: "this turn", timeUp: "Time!", paused: "Paused", pausedHint: "The host stopped the clock.",
      givingFor: "is giving clues for",
      guessOut: "Guess out loud. The word stays on their phone.",
      role: { guess: "Your team: guess out loud!", ref: "You're the referees", watch: "Watch the room" },
      hint: { guess: "Shout your guesses. The word stays on their phone.", ref: "Listen for slips and call them out.", watch: "Every word they get lands here." },
    },
    trans: {
      roundOver: "Bowl emptied mid-turn", pausedLead: "Paused ·", pausedLeft: "left",
      round: ({ n, of }) => `Round ${n} of ${of}`,
      roundIs: ({ n, name }) => ["ROUND ", n, " IS ", { b: name }],
      done: ({ n, name }) => `Round ${n} done · ${name}`,
      bowl: ({ n }) => `Same words, new rules: all ${n} are back in the bowl.`,
      resume: "Resume turn", waitResume: ({ name }) => `Waiting for ${name} to resume…`,
    },
    end: {
      tie: "It's a tie!", wins: ({ team }) => `${team} wins!`,
      wonBy: ({ n }) => `Won by ${n}`, wonByOne: "Won by a single word!", tieLine: ({ names }) => `${names} share the win`,
      roundByRound: "Round-by-round", team: "Team", total: "Total", gameOver: "Game over",
      toughest: "Toughest words", secs: ({ n }) => `${n}s`,
      mvp: "Best clue-giver", mvpLine: ({ name, n }) => `${name} · ${n} words`,
      bestTurn: "Best turn", bestTurnLine: ({ name, n }) => `${name} · ${n} in one go`,
      again: "Play again, same words", newWords: "New game, new words",
      share: "Share the result", shared: "Copied",
      shareText: ({ lines }) => `Murray's Game - final score\n${lines}`,
      waitHost: "The host can start another game.",
    },
    group: {
      empty: "empty", you: " (you)", host: " · host", offline: " · offline",
      youreIn: "You're in this group", joinThis: "Join this group",
      moveHint: "Tap a name to move them to the next group.", moveAria: ({ name }) => `Move ${name} to the next group`,
      wordsAria: ({ n, target }) => `${n} of ${target} words added`,
      noGroup: " · no group yet", addGroup: "Add a group", nameLabel: "Group name", remove: "Remove group",
    },
    share: {
      connecting: "Connecting…", errorTitle: "Code taken - re-open", roomLabel: "Room", codeLabel: "Room code", scanHint: "Scan to join - or send the link.",
      copied: "Copied", copyLink: "Copy link", shareDots: "Share…",
      joinMyRoom: "Join my room", qrAlt: "QR code to join the room", roomLink: "Room link",
    },
    words: {
      progressLead: "Your words", plenty: "that's plenty", typeWord: "Type a word…",
      deleteAria: ({ w }) => `Delete "${w}"`,
      fillMine: ({ n }) => `Deal me ${n} from the deck`,
    },
    deck: {
      label: "Deck", pick: "Which deck to deal from",
      names: { murray: "Murray's", norsk: "Norsk", classic: "Classic" },
      allIn: "The whole deck is already in the wordlist.",
      fillBowl: ({ n }) => `Fill the wordlist from the deck (+${n})`,
      addMore: ({ n }) => `Add ${n} more from the deck`,
    },
    lang: { label: "Language" },
    teamNames: [
      "Braai Bosses", "Load-Shedders", "Biltong Bandits", "Bunny Chow Crew",
      "Durban Diehards", "Lekker Legends", "Vuvuzela Vandals", "Rooibos Rebels",
      "Boerie Rollers", "The Tjommies", "Naartjie Ninjas", "Mzansi Maestros",
      "Robot Runners", "Padkos Pirates", "Springbok Squad", "Eish Crew",
    ],
    round: {
      1: { name: "Describe", setup: "", allowed: "Sentences, descriptions, sounds, gestures.", restrict: "Saying the word, part of it, or a rhyme.", gloss: "say anything but the word" },
      2: { name: "Charades", setup: "", allowed: "Full-body acting and miming.", restrict: "Talking, whispering or mouthing.", gloss: "act it out, no talking" },
      3: { name: "One Word", setup: "", allowed: "One word, total - repeat it freely.", restrict: "Changing the word, or any gesture.", gloss: "just one word, out loud" },
      4: { name: "Hands Only", setup: "Behind the couch - only hands show.", allowed: "Fingers, hands and forearms.", restrict: "Talking, or showing anything but your hands.", gloss: "clues with your hands only" },
      5: { name: "Face Only", setup: "Peek over the couch - only your face.", allowed: "Eyes, brows, nose, mouth, head tilts.", restrict: "Talking, or showing below the neck.", gloss: "clues with your face only" },
    },
  },
  no: {
    common: {
      home: "Tilbake til start", yourName: "Ditt navn", add: "Legg til", you: "deg",
      leaveHost: "Forlate spillet? Du er vert - det avsluttes for alle.",
      leaveClient: "Forlate spillet?",
      soundOn: "Lyden er på - trykk for å dempe", soundOff: "Lyden er av - trykk for å slå på",
      themeLight: "Lys modus - trykk for mørk", themeDark: "Mørk modus - trykk for lys",
    },
    landing: {
      free: "Gratis · ingen konto · ingenting å installere",
      howTitle: "Slik fungerer det",
      how: [
        { h: "Få med alle", p: "Én telefon lager spillet. Resten skanner en QR-kode - eller så sender dere bare én telefon rundt." },
        { h: "Fyll bollen", p: "Alle legger inn noen ord: folk, steder, interne vitser. Tom for ideer? Del ut fra en kortstokk - norsk, sørafrikansk eller klassisk." },
        { h: "Kappløp gjennom rundene", p: "Lagene bytter på å spille mot klokka. Samme ord hver runde, færre måter å gi hint på." },
      ],
      roundsTitle: "Rundene",
      source: "Kildekode på GitHub",
      lead: "Det legendariske spillet du kanskje kjenner som", or: "eller", hatGame: "Hatteleken",
      tail: "Alle legger til ordene sine i én felles ordliste, så kappes lagene om å få hverandre til å gjette dem.",
      harder: "Samme ord, alle fem runder, hver vanskeligere enn den forrige:",
      openRoom: "Lag et spill", joinRoom: "Bli med i et spill",
      slips: ["snakk", "mim", "kikk"],
      heroTag: "Festens ordspill", heroSub: "Én ordliste · fem runder · rent kaos",
      named: "Oppkalt etter Murray, en av gutta på UKZN som lærte gjengen vår spillet.",
    },
    host: {
      hosting: "Du er vert", createRoom: "Lag spillet", host: "Vert",
      keepOpen: "Obs - telefonen din kjører spillet. Hold denne siden åpen hele tiden mens dere spiller; lukkes den, avsluttes spillet for alle.",
      forceNext: "Hopp over turen", endGame: "Avslutt spillet", playAgain: "Spill igjen, samme ordliste",
      sure: "Sikker? Trykk igjen", pause: "Pause", unpause: "Start klokka igjen",
      controls: "Vertskontroller", close: "Lukk", room: "Rom", away: "frakoblet",
      awayN: ({ n }) => `${n} frakoblet`,
      pauseClock: "Stopp klokka", pauseHint: "Fryser turen for alle. Ingenting går tapt.",
      unpauseHint: ({ n }) => `${n}s igjen av turen.`,
      forceNextHint: ({ name }) => `Avslutter turen til ${name} nå. Kortet på hånda går til neste hintgiver.`,
      endGameHint: "Hopper rett til sluttresultatet.",
      keepOpenShort: "Telefonen din kjører spillet. Hold denne siden åpen.",
    },
    steps: { invite: "Spillere", groups: "Grupper", bowl: "Ordliste" },
    options: {
      title: "Husregler",
      turn: "Tur", rounds: "Runder", skips: "Hopp over", phones: "Telefoner",
      secs: ({ n }) => `${n}s`,
      rounds3: "3 · klassisk", rounds5: "5 · full Murray",
      skipsOff: "Ikke lov", skipsOn: "Lov",
      ownPhones: "Én hver", onePhone: "Send én rundt",
      onePhoneHint: "Send-rundt-modus: denne telefonen går til den som gir hint, for alle grupper. Andre telefoner kan fortsatt bli med for å legge til ord og følge stillingen.",
      summary: ({ secs, rounds }) => `${secs}s per tur · ${rounds} runder`,
      withSkips: "lov å hoppe over", onePhoneShort: "én telefon sendes rundt",
    },
    lobby: {
      shuffle: "Stokk gruppene",
      bowlCount: ({ n }) => `${n} i ordlisten`,
      needTwoGroups: "Trenger minst 2 grupper",
      nextGroups: "Neste · grupper", nextBowl: "Neste · ordlisten",
      total: "i ordlisten",
      meterNeed: ({ n }) => `${n} til for å starte`, meterOk: "nok til å starte", meterFull: "godt fylt",
      start: "Start spillet", waitPlayers: "Venter på at spillere blir med",
      addMore: ({ n }) => `Legg til ${n} ord til`,
      needGroup: "Alle trenger en gruppe", needTwo: "Trenger 2 grupper med spillere",
    },
    arrivals: { title: ({ n }) => `Hvem er her · ${n}` },
    client: {
      joinRoom: "Bli med i et spill", inRoom: "Du er med ·",
      joiningRoom: ({ code }) => ["Blir med i rom ", { b: code }, ". Bare skriv inn navnet ditt."],
      roomCode: "Romkode", join: "Bli med",
      needCode: "Skriv inn romkoden", needName: "Skriv inn navnet ditt", changeCode: "Feil kode? Gå tilbake",
      joining: ({ name }) => `Vi får deg inn, ${name}`,
      stepStart: "Starter opp", stepReach: "Når verten", stepJoin: "Blir med i rommet",
      hostNotFound: "Får ikke kontakt med rommet ennå - sørg for at vertens side er åpen. Prøver igjen…",
      badBrowser: "Denne nettleseren kan ikke koble til. Prøv Chrome, Safari eller Edge.",
      waitHost: "Venter på at verten starter…", joinGroupReady: "Bli med i en gruppe for å være klar.",
    },
    reconnect: {
      online: "Tilkoblingen falt, kobler deg til igjen…",
      offline: "Du er frakoblet. Du kobles til igjen automatisk så snart du er tilbake.",
    },
    ready: {
      timesUp: "Tiden er ute!", yourTurn: "Lagets tur", nowUp: "Nå er det tur til å gi hint",
      inherit: "Du starter med kortet som ble til overs forrige tur.",
      illGive: ({ n }) => `Start · ${n}s`,
      someone: 'Noen må trykke "Start" på telefonen sin.',
      watch: "Følg med i rommet.", referee: "Dere er dommere - pass på at de følger reglene.",
      passTo: "Send telefonen til", next: "Neste",
      suggested: ({ name }) => `${name} har ikke gitt hint på en stund`,
      suggestedYou: "Din tur - du har gitt færrest hint",
      recap: ({ name, n }) => `${name} fikk ${n}`,
      recapNone: ({ name }) => `${name} fikk ingen`,
      tookLead: ({ team }) => `${team} tar ledelsen!`,
      left: ({ n }) => `${n} igjen i bollen`,
    },
    timer: { sec: "sek", secsLeft: ({ n }) => `${n} sekunder igjen` },
    rules: { allowed: "Tillatt", never: "Aldri" },
    play: {
      correct: "RIKTIG", spacebar: "(Mellomrom)",
      noSkip: "Ingen hopping.", tapCard: "Trykk på kortet eller knappen når de gjetter riktig.",
      undo: "Angre", skip: "Hopp over", thisTurn: "denne turen", timeUp: "Tiden er ute!", paused: "Pause", pausedHint: "Verten har stoppet klokka.",
      givingFor: "gir hint for",
      guessOut: "Gjett høyt. Ordet blir på telefonen deres.",
      role: { guess: "Laget ditt: gjett høyt!", ref: "Dere er dommere", watch: "Følg med i rommet" },
      hint: { guess: "Rop ut gjetningene. Ordet blir på telefonen deres.", ref: "Lytt etter feil og si fra.", watch: "Hvert ord de klarer havner her." },
    },
    trans: {
      roundOver: "Bollen ble tom midt i turen", pausedLead: "Pauset ·", pausedLeft: "igjen",
      round: ({ n, of }) => `Runde ${n} av ${of}`,
      roundIs: ({ n, name }) => ["RUNDE ", n, " ER ", { b: name }],
      done: ({ n, name }) => `Runde ${n} ferdig · ${name}`,
      bowl: ({ n }) => `Samme ord, nye regler: alle ${n} er tilbake i bollen.`,
      resume: "Fortsett turen", waitResume: ({ name }) => `Venter på at ${name} fortsetter…`,
    },
    end: {
      tie: "Uavgjort!", wins: ({ team }) => `${team} vinner!`,
      wonBy: ({ n }) => `Vant med ${n}`, wonByOne: "Vant med ett eneste ord!", tieLine: ({ names }) => `${names} deler seieren`,
      roundByRound: "Runde for runde", team: "Lag", total: "Totalt", gameOver: "Spillet er over",
      toughest: "De vanskeligste ordene", secs: ({ n }) => `${n}s`,
      mvp: "Beste hintgiver", mvpLine: ({ name, n }) => `${name} · ${n} ord`,
      bestTurn: "Beste tur", bestTurnLine: ({ name, n }) => `${name} · ${n} på én tur`,
      again: "Spill igjen, samme ord", newWords: "Nytt spill, nye ord",
      share: "Del resultatet", shared: "Kopiert",
      shareText: ({ lines }) => `Murray's Game - sluttresultat\n${lines}`,
      waitHost: "Verten kan starte et nytt spill.",
    },
    group: {
      empty: "tom", you: " (deg)", host: " · vert", offline: " · frakoblet",
      youreIn: "Du er i denne gruppen", joinThis: "Bli med i denne gruppen",
      moveHint: "Trykk på et navn for å flytte dem til neste gruppe.", moveAria: ({ name }) => `Flytt ${name} til neste gruppe`,
      wordsAria: ({ n, target }) => `${n} av ${target} ord lagt til`,
      noGroup: " · ingen gruppe ennå", addGroup: "Legg til en gruppe", nameLabel: "Gruppenavn", remove: "Fjern gruppe",
    },
    share: {
      connecting: "Kobler til…", errorTitle: "Koden er opptatt - åpne på nytt", roomLabel: "Rom", codeLabel: "Romkode", scanHint: "Skann for å bli med - eller send lenken.",
      copied: "Kopiert", copyLink: "Kopier lenke", shareDots: "Del…",
      joinMyRoom: "Bli med i rommet mitt", qrAlt: "QR-kode for å bli med i rommet", roomLink: "Romlenke",
    },
    words: {
      progressLead: "Dine ord", plenty: "det holder", typeWord: "Skriv et ord…",
      deleteAria: ({ w }) => `Slett "${w}"`,
      fillMine: ({ n }) => `Gi meg ${n} fra kortstokken`,
    },
    deck: {
      label: "Kortstokk", pick: "Hvilken kortstokk det deles fra",
      names: { murray: "Murrays", norsk: "Norsk", classic: "Klassisk" },
      allIn: "Hele kortstokken er allerede i ordlisten.",
      fillBowl: ({ n }) => `Fyll ordlisten fra kortstokken (+${n})`,
      addMore: ({ n }) => `Legg til ${n} til fra kortstokken`,
    },
    lang: { label: "Språk" },
    teamNames: [
      "Brunostbandittene", "Vaffelvikingene", "Fjordfantomene", "Elgjegerne",
      "Pølsepatruljen", "Kos-kommandoen", "Nordlysninjaene", "Fjellrevene",
      "Skitne Troll", "Måkemafiaen", "Bobler & Brak", "Russebussen",
      "Kvikk Lunsj-laget", "Tåkelurene", "Bunadsbrigaden", "Akevitt-armeen",
    ],
    round: {
      1: { name: "Forklar", setup: "", allowed: "Setninger, beskrivelser, lyder, fakter.", restrict: "Å si ordet, deler av det, eller rim.", gloss: "si hva som helst utenom ordet" },
      2: { name: "Charade", setup: "", allowed: "Helkroppsspill og miming.", restrict: "Å snakke, hviske eller forme ord med munnen.", gloss: "spill det ut, ingen prat" },
      3: { name: "Ett ord", setup: "", allowed: "Ett ord, totalt - gjenta det fritt.", restrict: "Å bytte ord, eller bruke fakter.", gloss: "bare ett ord, høyt" },
      4: { name: "Kun hender", setup: "Bak sofaen - bare hendene vises.", allowed: "Fingre, hender og underarmer.", restrict: "Å snakke, eller vise annet enn hendene.", gloss: "hint kun med hendene" },
      5: { name: "Kun ansikt", setup: "Kikk over sofaen - bare ansiktet.", allowed: "Øyne, bryn, nese, munn, hodebevegelser.", restrict: "Å snakke, eller vise noe under halsen.", gloss: "hint kun med ansiktet" },
    },
  },
};

function resolve(obj, key) {
  return key.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
}
// Build a translator bound to a language. `t(key, params)` returns a string
// (or, for a few rich strings, an array of segments where a `{ b: text }`
// segment is meant to render bold - the UI maps those to <b>). Unknown keys
// fall back to English, then to the key itself, so nothing ever renders blank.
export function makeT(lang) {
  return (key, params) => {
    let v = resolve(STRINGS[lang], key);
    if (v === undefined) v = resolve(STRINGS.en, key);
    if (typeof v === "function") return v(params || {});
    return v === undefined ? key : v;
  };
}
// The deck a device starts on: the Norwegian one for Norwegian speakers,
// Murray's South African one otherwise. (The player can switch.)
export const defaultDeck = (lang) => (lang === "no" ? "norsk" : "murray");
// Pick a fun, themed team name in `lang`, avoiding any already in `taken`.
// Falls back to a plain "Team N" once the pool is exhausted (or unknown lang).
export function randomTeamName(lang, taken = []) {
  const pool = (STRINGS[lang]?.teamNames || STRINGS.en.teamNames || []).filter((n) => !taken.includes(n));
  if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
  return `Team ${taken.length + 1}`;
}
// Convenience: the four pieces of round text for round `n`, localized.
export function roundText(t, n) {
  return { name: t(`round.${n}.name`), setup: t(`round.${n}.setup`), allowed: t(`round.${n}.allowed`), restrict: t(`round.${n}.restrict`), gloss: t(`round.${n}.gloss`) };
}
