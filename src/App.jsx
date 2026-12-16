import React, { createContext, useContext, useEffect, useLayoutEffect, useState, useRef, useMemo, useCallback } from "react";
import {
  ROUNDS, PALETTE, MIN_WORDS, MAX_TEAMS, WORDS_PER_PLAYER, TURN_CHOICES, ROUND_CHOICES, optionsOf, sampleDeck, deckTopUp, DECKS, DECK_IDS,
  uid, initial, viewFor, createHostHub, peerOptions,
} from "./engine.js";
import { play, unlockAudio, isMuted, setMuted, keepAwake } from "./sfx.js";
import { LANGS, detectLang, saveLang, makeT, randomTeamName, defaultDeck } from "./i18n.js";
import {
  RoundIcon, MurrayPix, AlarmIcon, LoaderIcon, ChevronIcon, CheckIcon, CloseIcon, PlusIcon, PlayIcon, AlertIcon,
  UndoIcon, SkipIcon, TrophyIcon, ShuffleIcon, ShareIcon, SoundOnIcon, MoonIcon, ZapIcon, FireIcon, StarIcon, CrownIcon, SoundOffIcon, PhoneIcon, RepeatIcon,
} from "./pixel.jsx";
import { CSS } from "./styles.js";
import { currentTheme, setTheme, applyTheme, watchSystemTheme } from "./theme.js";

/* ---------------------------- language ---------------------------- *
 * One context carries the chosen language + a translator down to every
 * component. The choice follows the browser on first load and is then
 * remembered (localStorage), so a returning player keeps their flag.
 * Language is a per-device display preference - it never touches the
 * shared game state, so two phones in one room can read it each in their
 * own tongue.
 * ------------------------------------------------------------------ */
const LangCtx = createContext(null);
function LangProvider({ children }) {
  const [lang, setLangState] = useState(detectLang);
  const setLang = useCallback((code) => { saveLang(code); setLangState(code); }, []);
  const t = useMemo(() => makeT(lang), [lang]);
  useEffect(() => { try { document.documentElement.lang = lang; } catch {} }, [lang]);
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}
const useLang = () => useContext(LangCtx);
const useT = () => useContext(LangCtx).t;
// Render a translated value that may be a plain string or an array of
// segments (a `{ b }` segment becomes <b>), used for the few strings that
// need inline bold (e.g. "Joining room CODE.").
function Tr({ value, boldClass }) {
  if (Array.isArray(value)) return <>{value.map((seg, i) => seg && typeof seg === "object" ? <b key={i} className={boldClass}>{seg.b}</b> : <React.Fragment key={i}>{seg}</React.Fragment>)}</>;
  return <>{value}</>;
}
// Compact language toggle: two-letter codes (EN / NO) in a brutalist
// segmented pill; the live one is highlighted. Tapping switches language
// everywhere instantly and remembers the choice.
function LangSwitcher() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="fb-langs" role="group" aria-label={t("lang.label")}>
      {LANGS.map((l) => (
        <button key={l.code} type="button" className={`fb-lang ${l.code === lang ? "on" : ""}`}
          aria-pressed={l.code === lang} title={l.label} aria-label={l.label} onClick={() => setLang(l.code)}>
          {l.code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------ deck ------------------------------ *
 * Which deck this device deals from. A per-device preference like the
 * language (and defaulting from it): the host only ever receives plain
 * words, so everyone in a mixed room can pull from their own deck.
 * ------------------------------------------------------------------ */
const DECK_KEY = "mrysg.deck";
const deckListeners = new Set();
const readDeck = () => { try { const v = localStorage.getItem(DECK_KEY); return DECK_IDS.includes(v) ? v : null; } catch { return null; } };
function useDeck() {
  const { lang } = useLang();
  const [saved, setSaved] = useState(readDeck);
  useEffect(() => { const on = () => setSaved(readDeck()); deckListeners.add(on); return () => deckListeners.delete(on); }, []);
  const setDeck = useCallback((id) => { try { localStorage.setItem(DECK_KEY, id); } catch {} setSaved(id); deckListeners.forEach((f) => f()); }, []);
  return [saved || defaultDeck(lang), setDeck];
}
function DeckPicker() {
  const t = useT();
  const [deck, setDeck] = useDeck();
  return <Segmented label={t("deck.label")} value={deck} onChange={setDeck} choices={DECK_IDS.map((id) => [id, t(`deck.names.${id}`)])} />;
}

/* ----------------------------- accent ----------------------------- *
 * The app's highlight colour. It defaults to the brand neon blue, but
 * once you join a group it follows THAT group's colour - so your buttons,
 * the brand shadow and the live flag all wear your team's colour. It's a
 * per-device cue (set by the host/client subtree from the player's own
 * team) and resets to the brand when you're not in a group.
 * ------------------------------------------------------------------ */
const BRAND_ACCENT = PALETTE[0];
const AccentCtx = createContext(null);
function AccentProvider({ children }) {
  const [accent, setAccentState] = useState(BRAND_ACCENT);
  // Guard against redundant renders when the same colour is reasserted.
  const setAccent = useCallback((c) => setAccentState(c || BRAND_ACCENT), []);
  const value = useMemo(() => ({ accent, setAccent }), [accent, setAccent]);
  return <AccentCtx.Provider value={value}>{children}</AccentCtx.Provider>;
}
const useAccent = () => useContext(AccentCtx);
// Drive the app accent from the player's team colour for as long as the
// component is mounted, restoring the brand colour when they leave.
function useFollowTeamAccent(color) {
  const { setAccent } = useAccent();
  useEffect(() => { setAccent(color || BRAND_ACCENT); return () => setAccent(BRAND_ACCENT); }, [color, setAccent]);
}

/* ================================================================== *
 * MURRAY'S GAME - a 5-round Fishbowl party game (English / Norwegian).
 * P2P rooms, no backend.
 *
 * One HOST phone is the room (authoritative engine + timer + hub).
 * Every other phone joins via a shareable link (PeerJS handshake), then:
 *   - all phones add words to the shared wordlist in PARALLEL
 *   - N teams
 *   - on each turn, ONE phone per team claims the word + CORRECT button
 * The word is only ever sent to the active clue-giver's device.
 *
 * Visual identity: chunky neo-brutalism with pixel-art icons. The secret
 * word arrives as a torn paper slip with a colored misregistration
 * ghost in the round's ink.
 *
 * Pure game logic + the P2P host hub live in ./engine.js (unit-tested);
 * the language layer is ./i18n.js.
 *
 * Test P2P with two browser tabs, or phones on one WiFi served over
 * https / localhost (WebRTC needs a secure context).
 * ================================================================== */

/* ----------------------- link-join plumbing ----------------------- *
 * The room is reached by a shareable link (?room=CODE) instead of
 * copy-pasting SDP blobs. PeerJS brokers ONLY the WebRTC handshake;
 * once connected, game data - words included - flows directly phone
 * to phone, so the word-privacy guarantee is unchanged.
 * ------------------------------------------------------------------ */
const PEER_PREFIX = "mrysg-"; // namespaces our room ids on the shared broker
const peerIdFor = (code) => PEER_PREFIX + String(code).trim().toLowerCase();
// Human-friendly code, ambiguous characters (0/o/1/l/i) left out.
function makeRoomCode() {
  const a = "abcdefghjkmnpqrstuvwxyz23456789";
  let s = ""; for (let i = 0; i < 6; i++) s += a[(Math.random() * a.length) | 0];
  return s;
}
function roomLinkFor(code) {
  const u = new URL(window.location.href);
  u.search = ""; u.hash = "";
  u.searchParams.set("room", code);
  return u.toString();
}
function readRoomParam() {
  try { return new URL(window.location.href).searchParams.get("room") || ""; } catch { return ""; }
}
// A stable per-room identity for this device, persisted so a reload or a
// dropped-and-restored connection rejoins as the SAME player - keeping the
// team, score and turn the host already has for us. Keyed by room so joining
// a different room is a clean slate.
function stableClientId(code) {
  const key = "mrysg-cid-" + String(code).trim().toLowerCase();
  try {
    let v = localStorage.getItem(key);
    if (!v) { v = uid() + uid() + uid(); localStorage.setItem(key, v); }
    return v;
  } catch { return uid() + uid() + uid(); }
}
// Reload persistence. The WebRTC link itself dies on reload, but PeerJS can
// re-establish it through the broker - so if we remember the room (host code /
// client name+code) and the in-progress game, a refresh silently re-dials and
// drops everyone back exactly where they were. sessionStorage survives a
// reload, is per-tab (so host + client tabs in one browser stay independent),
// and clears when the tab closes. Leaving the room wipes it.
// The name you last played under, so you only type it once per device.
const lastName = () => { try { return localStorage.getItem("mrysg.name") || ""; } catch { return ""; } };
const rememberName = (n) => { try { localStorage.setItem("mrysg.name", n); } catch {} };
const PK = { role: "mrysg.role", host: "mrysg.host", client: "mrysg.client" };
const ssGet = (k) => { try { const v = sessionStorage.getItem(k); return v == null ? null : JSON.parse(v); } catch { return null; } };
const ssSet = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} };
const ssDel = (...ks) => { try { ks.forEach((k) => sessionStorage.removeItem(k)); } catch {} };

// Adapt a PeerJS DataConnection to the channel shape the host hub speaks:
// { readyState, send(str), onmessage(ev), onclose() }.
function peerChannel(conn) {
  const ch = {
    get readyState() { return conn.open ? "open" : "connecting"; },
    send: (s) => { try { conn.send(s); } catch {} },
  };
  conn.on("data", (d) => ch.onmessage && ch.onmessage({ data: d }));
  conn.on("close", () => ch.onclose && ch.onclose());
  conn.on("error", () => ch.onclose && ch.onclose());
  // Phones often drop the WebRTC link without a clean close (backgrounding,
  // signal loss). Catch the ICE failure so the host marks them offline and
  // frees the seat for their reconnect instead of holding a dead channel.
  conn.on("iceStateChanged", (st) => { if (st === "failed" || st === "closed") ch.onclose && ch.onclose(); });
  return ch;
}

/* ============================== APP ============================== */
export default function App() {
  return (
    <LangProvider>
      <AccentProvider>
        <AppInner />
      </AccentProvider>
    </LangProvider>
  );
}
// Sound on/off - a per-device preference, remembered like the language.
function SoundToggle() {
  const t = useT();
  const [off, setOff] = useState(isMuted);
  const flip = () => { const next = !off; setMuted(next); setOff(next); if (!next) { unlockAudio(); play("correct"); } };
  const label = off ? t("common.soundOff") : t("common.soundOn");
  return (
    <button type="button" className={`fb-lang fb-sound ${off ? "" : "on"}`} aria-pressed={!off} title={label} aria-label={label} onClick={flip}>
      {off ? <SoundOffIcon /> : <SoundOnIcon />}
    </button>
  );
}
// Light/dark - follows the device until tapped, then remembered per device.
function ThemeToggle() {
  const t = useT();
  const [theme, setThemeState] = useState(currentTheme);
  useEffect(() => { applyTheme(theme); return watchSystemTheme(setThemeState); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const dark = theme === "dark";
  const flip = () => { const next = dark ? "light" : "dark"; setTheme(next); setThemeState(next); };
  const label = dark ? t("common.themeDark") : t("common.themeLight");
  return (
    <button type="button" className={`fb-lang fb-sound ${dark ? "on" : ""}`} aria-pressed={dark} title={label} aria-label={label} onClick={flip}>
      <MoonIcon />
    </button>
  );
}
function AppInner() {
  const t = useT();
  const { accent } = useAccent();
  const initialRoom = useRef(readRoomParam()).current;
  // Restore the role across a reload (per-tab), so a refresh resumes hosting /
  // playing instead of dropping back to the landing page.
  const [role, setRoleState] = useState(() => ssGet(PK.role) || (initialRoom ? "client" : null));
  const setRole = useCallback((r) => {
    if (r) ssSet(PK.role, r); else ssDel(PK.role, PK.host, PK.client); // leaving wipes the saved game
    setRoleState(r);
  }, []);
  // The brand doubles as "home" - but leaving a room throws the game away
  // (for everyone, if you're the host), so never do it on a stray tap.
  const goHome = () => {
    const inRoom = role === "host" ? !!ssGet(PK.host)?.open : !!ssGet(PK.client);
    if (inRoom && !window.confirm(t(role === "host" ? "common.leaveHost" : "common.leaveClient"))) return;
    setRole(null);
  };
  // Browsers only start audio after a gesture: unlock on the first tap.
  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock); window.addEventListener("keydown", unlock);
    return () => { window.removeEventListener("pointerdown", unlock); window.removeEventListener("keydown", unlock); };
  }, []);
  // Keep the screen on for as long as we're in a room.
  useEffect(() => (role ? keepAwake() : undefined), [role]);
  return (
    <div className="fb-root" style={{ "--accent": accent }}>
      <style>{CSS}</style>
      <div className="fb-shell">
        <div className={`fb-topbar ${role ? "inroom" : ""}`}>
          {role && <button type="button" className="fb-brand" onClick={goHome} title={t("common.home")} aria-label={t("common.home")}>MURRAY'S GAME</button>}
          <div className="fb-tools"><LangSwitcher /><SoundToggle /><ThemeToggle /></div>
        </div>
        {!role && <Landing onPick={setRole} />}
        {role === "host" && <HostApp onExit={() => setRole(null)} />}
        {role === "client" && <ClientApp onExit={() => setRole(null)} initialRoom={initialRoom} />}
      </div>
    </div>
  );
}
function Landing({ onPick }) {
  const { lang, t } = useLang();
  const how = t("landing.how") || [];
  // A live taste of the game: one word slip, replayed through all five rounds
  // while the poster changes to each round's colour.
  const words = useMemo(() => sampleDeck(40, defaultDeck(lang)).filter((w) => w.length <= 11).slice(0, 10), [lang]);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setTick((x) => x + 1), 2800);
    return () => clearInterval(id);
  }, []);
  const r = ROUNDS[tick % ROUNDS.length];
  // The word changes once per lap of the rounds: same word, five ways.
  const word = words.length ? words[Math.floor(tick / ROUNDS.length) % words.length] : "";
  return (
    <div className="fb-landing" style={{ "--accent": r.accent }}>
      <div className="fb-stagebg" aria-hidden="true" />
      <header className="fb-lhero">
        <div className="fb-lhead">
          <h1 className="fb-herobrand">Murray's<br />Game</h1>
          <div className="fb-herotag">{t("landing.heroTag")}</div>
        </div>
        <div className="fb-demo" aria-hidden="true">
          {word && <div className="fb-slip fb-demoslip" key={word}><div className="fb-word" data-word={word}>{word}</div></div>}
          <div className="fb-demoround" key={r.n}>
            <span className="fb-demoico"><RoundIcon n={r.n} /></span>
            <span><b>{t(`round.${r.n}.name`)}</b><i>{t(`round.${r.n}.gloss`)}</i></span>
          </div>
          <div className="fb-demodots">{ROUNDS.map((x) => <i key={x.n} className={x.n === r.n ? "on" : ""} />)}</div>
        </div>
        <div className="fb-cta">
          <button className="fb-btn fb-big fb-ctamain" onClick={() => onPick("host")}><PlayIcon className="fb-ico-l" />{t("landing.openRoom")}</button>
          <button className="fb-btn fb-big fb-ghost" onClick={() => onPick("client")}>{t("landing.joinRoom")}</button>
          <p className="fb-free">{t("landing.free")}</p>
        </div>
      </header>
      <section className="fb-card fb-stack fb-lhow">
        <h2 className="fb-h2">{t("landing.howTitle")}</h2>
        <ol className="fb-how">
          {how.map((st, i) => (
            <li key={i}><span className="fb-hown">{i + 1}</span><div><b>{st.h}</b><p>{st.p}</p></div></li>
          ))}
        </ol>
      </section>
      <section className="fb-lrounds">
        <h2 className="fb-lsect">{t("landing.roundsTitle")}</h2>
        <p className="fb-lsectsub">{t("landing.harder")}</p>
        <ol className="fb-rtiles">
          {ROUNDS.map((x) => (
            <li key={x.n} className={x.n === r.n ? "now" : ""} style={{ "--tc": x.accent }}>
              <span className="fb-rtnum">{x.n}</span>
              <span className="fb-rtico"><RoundIcon n={x.n} /></span>
              <span className="fb-rttext"><b>{t(`round.${x.n}.name`)}</b><i>{t(`round.${x.n}.gloss`)}</i></span>
            </li>
          ))}
        </ol>
      </section>
      <section className="fb-card fb-stack fb-labout">
        <p className="fb-muted">{t("landing.lead")} <b>Fishbowl</b>, <b>Celebrity</b>, <b>Salad Bowl</b>, <b>Monikers</b> {t("landing.or")} <b>{t("landing.hatGame")}</b>. {t("landing.tail")}</p>
        <div className="fb-murray">
          <span className="fb-murraypic"><MurrayPix size={84} /></span>
          <p className="fb-tiny">{t("landing.named")}</p>
        </div>
      </section>
      <a className="fb-foot" href="https://github.com/mmichelli/Murrays-game" target="_blank" rel="noreferrer">{t("landing.source")}</a>
    </div>
  );
}
// The host's way into the controls. HostApp provides the button; each game
// screen places it where a thumb can reach it without covering the action.
const HostSlotCtx = createContext(null);
const HostSlot = () => useContext(HostSlotCtx);
// Host controls as a bottom sheet: the clock, the turn, the game, the room.
function HostPanel({ state, view, dispatch, roomCode, onClose }) {
  const t = useT();
  const ref = useRef(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const act = (type) => { dispatch({ type }); onClose(); };
  const copy = async () => { try { await navigator.clipboard.writeText(roomLinkFor(roomCode)); setCopied(true); setTimeout(() => setCopied(false), 1400); } catch {} };
  const one = optionsOf(state).onePhone;
  const who = view.activeName || view.teamUpName;
  return (
    <div className="fb-sheetwrap" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="fb-sheet" role="dialog" aria-modal="true" aria-label={t("host.controls")} tabIndex={-1} ref={ref}>
        <div className="fb-sheethead">
          <h2><CrownIcon /> {t("host.controls")}</h2>
          <button className="fb-sheetx" onClick={onClose} aria-label={t("host.close")}><CloseIcon /></button>
        </div>
        {state.phase === "play" && (
          <button className={`fb-hostact main ${state.paused ? "on" : ""}`} onClick={() => act(state.paused ? "UNPAUSE" : "PAUSE")}>
            <b>{state.paused ? <PlayIcon /> : <AlarmIcon />} {state.paused ? t("host.unpause") : t("host.pauseClock")}</b>
            <span>{state.paused ? t("host.unpauseHint", { n: state.timeLeft }) : t("host.pauseHint")}</span>
          </button>
        )}
        <ConfirmButton className="fb-hostact" onConfirm={() => act("FORCE_NEXT")} armedHint={t("host.sure")}>
          <b><SkipIcon /> {t("host.forceNext")}</b>
          <span>{t("host.forceNextHint", { name: who })}</span>
        </ConfirmButton>
        <ConfirmButton className="fb-hostact danger" onConfirm={() => act("END_GAME")} armedHint={t("host.sure")}>
          <b><TrophyIcon /> {t("host.endGame")}</b>
          <span>{t("host.endGameHint")}</span>
        </ConfirmButton>
        <div className="fb-sheetroom">
          <div><span>{t("host.room")}</span><b>{roomCode}</b></div>
          <button className="fb-btn fb-small" onClick={copy}>{copied ? <>{t("share.copied")}<CheckIcon className="fb-ico-r" /></> : t("share.copyLink")}</button>
        </div>
        {!one && (
          <ul className="fb-sheetteams">
            {state.teams.map((team) => (
              <li key={team.id} style={{ "--tc": team.color }}>
                <span className="fb-sheetteam">{team.name}</span>
                <span className="fb-sheetplayers">
                  {state.players.filter((p) => p.teamId === team.id).map((p) => (
                    <span key={p.id} className={p.connected === false && !p.isHost ? "away" : ""}>
                      <MurrayPix size={22} seed={p.id} />{p.name}{p.connected === false && !p.isHost && <em>{t("host.away")}</em>}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="fb-sheetnote"><AlertIcon /> {t("host.keepOpenShort")}</p>
      </div>
    </div>
  );
}
// A button for things you can't take back: the first tap arms it ("Sure?"),
// a second tap within a few seconds does it.
function ConfirmButton({ onConfirm, children, className, armedHint }) {
  const t = useT();
  const [armed, setArmed] = useState(false);
  useEffect(() => { if (!armed) return; const id = setTimeout(() => setArmed(false), 3000); return () => clearTimeout(id); }, [armed]);
  return (
    <button className={`${className || ""} ${armed ? "armed" : ""}`} onClick={() => { if (armed) { setArmed(false); onConfirm(); } else setArmed(true); }}>
      {armed && armedHint ? <b>{armedHint}</b> : armed ? t("host.sure") : children}
    </button>
  );
}

/* ============================== HOST ============================== */
function HostApp({ onExit }) {
  const { lang, t } = useLang();
  // Rehydrate the room across a reload: same code (so phones reconnect to the
  // same broker id), same host identity, same in-progress game.
  const saved = useRef(ssGet(PK.host)).current;
  const hostId = useRef(saved?.hostId || uid()).current;
  const roomCode = useRef(saved?.roomCode || makeRoomCode()).current;
  // Latest language, read by the hub when a phone asks for a new group so the
  // name it coins matches the host's chosen language.
  const langRef = useRef(lang); langRef.current = lang;
  const hubRef = useRef(null);
  if (!hubRef.current) hubRef.current = createHostHub({
    onState: (st) => setState(st), initialState: saved?.state || initial,
    nextTeamName: (taken) => randomTeamName(langRef.current, taken),
  });
  const hub = hubRef.current;
  // Start from the hub's own state: on a reload it has already marked every
  // remote seat offline until its phone dials back in.
  const [state, setState] = useState(() => hub.getState());
  const dispatch = useCallback((a) => hub.dispatch(a), [hub]);
  // Add a group under a fun, themed name, avoiding the ones already in play.
  const addTeam = useCallback(() => dispatch({ type: "ADD_TEAM", name: randomTeamName(langRef.current, hub.getState().teams.map((tm) => tm.name)) }), [dispatch, hub]);

  const [name, setName] = useState(saved?.name || lastName());
  const [open, setOpen] = useState(!!saved?.open);
  const [peerStatus, setPeerStatus] = useState("connecting"); // connecting | online | error
  const peerRef = useRef(null);

  const view = useMemo(() => viewFor(state, hostId), [state, hostId]);

  // Once the host picks a group, the whole UI's highlight follows that
  // group's colour. Derived from the team's palette slot so it holds in the
  // lobby (before START_GAME stamps colours on the teams) too.
  const myTeamColor = useMemo(() => {
    const tid = state.players.find((p) => p.id === hostId)?.teamId;
    const i = state.teams.findIndex((tm) => tm.id === tid);
    return i >= 0 ? PALETTE[i % PALETTE.length] : null;
  }, [state.players, state.teams, hostId]);
  useFollowTeamAccent(myTeamColor);

  // Persist enough to recover the room on reload (per-tab).
  useEffect(() => { ssSet(PK.host, { hostId, roomCode, name, open, state }); }, [hostId, roomCode, name, open, state]);

  // Host is the authoritative timer, driven by the wall clock so a screen
  // lock or backgrounded tab (which throttles/pauses setInterval) doesn't
  // freeze the countdown - each tick drains the real seconds elapsed, and we
  // reconcile the instant the tab is shown again.
  const lastTickRef = useRef(0);
  useEffect(() => {
    if (!state.running) return;
    lastTickRef.current = Date.now();
    const tick = () => {
      const now = Date.now();
      const seconds = Math.max(1, Math.round((now - lastTickRef.current) / 1000));
      lastTickRef.current = now;
      dispatch({ type: "TICK", seconds });
    };
    const id = setInterval(tick, 1000);
    const onVis = () => { if (document.visibilityState === "visible") tick(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVis); };
  }, [state.running, dispatch]);
  useEffect(() => {
    const onKey = (e) => { if (e.code === "Space" && view.canCorrect) { e.preventDefault(); dispatch({ type: "CORRECT", fromId: hostId }); } };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [view.canCorrect, hostId, dispatch]);

  // Once the room is open, claim our room id on the broker and accept
  // every phone that connects to the shared link. A broker blip (network,
  // server or socket trouble) rebuilds the peer with backoff instead of
  // hanging the host on "connecting" forever; only a genuinely fatal problem
  // (the code is taken, or the browser can't do WebRTC) shows a dead end.
  useEffect(() => {
    if (!open) return;
    let peer, cancelled = false, retry = 0, idRetry = 0, timer = null;
    const FATAL = ["invalid-id", "invalid-key", "browser-incompatible", "ssl-unavailable"];
    const backoff = () => { clearTimeout(timer); timer = setTimeout(() => { if (!cancelled) spinUp(); }, Math.min(1000 * 2 ** Math.min(retry++, 4), 16000)); };
    const spinUp = async () => {
      const { default: Peer } = await import("peerjs");
      if (cancelled) return;
      peer = new Peer(peerIdFor(roomCode), peerOptions());
      peerRef.current = peer;
      peer.on("open", () => { retry = 0; idRetry = 0; setPeerStatus("online"); });
      peer.on("connection", (conn) => hub.attach(peerChannel(conn)));
      // If the host phone backgrounds, the broker link can drop. Reclaim it
      // (same room id) so players' reconnect attempts find the room again.
      peer.on("disconnected", () => { if (!cancelled) { setPeerStatus("connecting"); try { peer.reconnect(); } catch {} } });
      peer.on("error", (err) => {
        if (FATAL.includes(err?.type)) { setPeerStatus("error"); return; }
        if (cancelled) return;
        // After a reload the broker may still hold our previous registration of
        // this exact id for a few seconds. Retry through it rather than calling
        // the room dead; only give up if it stays taken (a real code clash).
        if (err?.type === "unavailable-id") {
          if (idRetry++ >= 6) { setPeerStatus("error"); return; }
        }
        setPeerStatus("connecting");
        try { peer.destroy(); } catch {}
        backoff();
      });
    };
    spinUp();
    // Free the broker id promptly on reload/close so the reloaded host can
    // re-claim it without waiting out the broker's stale-registration timeout.
    const bye = () => { try { peer && peer.destroy(); } catch {} };
    window.addEventListener("beforeunload", bye);
    window.addEventListener("pagehide", bye);
    return () => {
      cancelled = true; clearTimeout(timer);
      window.removeEventListener("beforeunload", bye);
      window.removeEventListener("pagehide", bye);
      try { peer && peer.destroy(); } catch {}
    };
  }, [open, roomCode, hub]);

  // Prune phones that have stayed gone for a while - but only in the lobby.
  // Mid-game a disconnected player keeps their seat (team, score, turn) so a
  // blip or screen change never corrupts the round; they reclaim it on return.
  const pruneTimers = useRef(new Map());
  useEffect(() => {
    const timers = pruneTimers.current;
    if (state.phase !== "lobby") { timers.forEach(clearTimeout); timers.clear(); return; }
    const live = new Set(state.players.map((p) => p.id));
    state.players.forEach((p) => {
      const ghost = !p.isHost && p.connected === false;
      if (ghost && !timers.has(p.id)) {
        timers.set(p.id, setTimeout(() => { timers.delete(p.id); dispatch({ type: "REMOVE_PLAYER", id: p.id }); }, 30000));
      } else if (!ghost && timers.has(p.id)) {
        clearTimeout(timers.get(p.id)); timers.delete(p.id);
      }
    });
    timers.forEach((t, id) => { if (!live.has(id)) { clearTimeout(t); timers.delete(id); } });
  }, [state.players, state.phase, dispatch]);

  const [panel, setPanel] = useState(false);
  const openRoom = () => {
    if (!name.trim()) return;
    rememberName(name.trim());
    addTeam();
    addTeam();
    const first = hub.getState().teams[0]?.id;
    dispatch({ type: "ADD_PLAYER", player: { id: hostId, name: name.trim(), teamId: first, isHost: true } });
    setOpen(true);
  };

  if (state.phase === "lobby") {
    return open
      ? <HostLobby state={state} dispatch={dispatch} hostId={hostId} roomCode={roomCode} peerStatus={peerStatus} onExit={onExit} />
      : (
        <div className="fb-stack fb-join">
          <div className="fb-stagebg" aria-hidden="true" />
          <div className="fb-card fb-stack">
            <h1 className="fb-h1 fb-joinh">{t("host.hosting")}</h1>
            <NameRow seed={hostId} name={name} setName={setName} onEnter={openRoom} autoFocus />
            <button className="fb-btn fb-big fb-start" disabled={!name.trim()} onClick={openRoom}>{name.trim() ? t("host.createRoom") : t("client.needName")}</button>
            <p className="fb-hostnote"><AlertIcon className="fb-ico-l" />{t("host.keepOpen")}</p>
          </div>
        </div>
      );
  }
  const away = state.players.filter((p) => !p.isHost && p.connected === false).length;
  const pill = state.phase === "endgame" ? null : (
    <button className={`fb-hostpill ${state.paused ? "paused" : ""}`} onClick={() => setPanel(true)} aria-haspopup="dialog">
      <CrownIcon /> {state.paused ? t("play.paused") : t("host.host")}
      {away > 0 && <i aria-label={t("host.awayN", { n: away })}>{away}</i>}
    </button>
  );
  return (
    <HostSlotCtx.Provider value={pill}>
      <GameView view={view} onIntent={(action) => dispatch({ type: action, fromId: hostId })} onHost={(type) => dispatch({ type })} />
      {panel && state.phase !== "endgame" && <HostPanel state={state} view={view} dispatch={dispatch} roomCode={roomCode} onClose={() => setPanel(false)} />}
    </HostSlotCtx.Provider>
  );
}

function HostLobby({ state, dispatch, hostId, roomCode, peerStatus, onExit }) {
  const { lang, t } = useLang();
  const [tab, setTab] = useState(0);
  // Add a group under a fun, themed name, skipping ones already in play.
  const addTeam = () => dispatch({ type: "ADD_TEAM", name: randomTeamName(lang, state.teams.map((tm) => tm.name)) });
  const color = (i) => PALETTE[i % PALETTE.length];
  // Gate on connected players only, so a phone that's briefly offline (kept in
  // the room for continuity) doesn't block the start or count as "joined".
  const here = state.players.filter((p) => p.connected !== false);
  const options = optionsOf(state);
  // Pass-and-play needs no other phones and no rosters - just two groups.
  const solo = options.onePhone;
  const teamsReady = solo ? state.teams.length >= 2 : state.teams.filter((t) => here.some((p) => p.teamId === t.id)).length >= 2;
  const placed = solo || here.every((p) => p.teamId);
  const bowlReady = state.bowl.length >= MIN_WORDS;
  const clients = here.filter((p) => !p.isHost).length;
  const connected = solo || clients >= 1;
  const canStart = teamsReady && placed && bowlReady && connected;
  const setOpt = (o) => dispatch({ type: "SET_OPTIONS", options: o });
  const steps = [
    { label: t("steps.invite"), done: connected, n: here.length },
    { label: t("steps.groups"), done: teamsReady && placed, n: state.teams.length },
    { label: t("steps.bowl"), done: bowlReady, n: state.bowl.length },
  ];

  const teams = state.teams.map((t, i) => ({
    id: t.id, name: t.name, color: color(i),
    count: state.players.filter((p) => p.teamId === t.id).length,
  }));
  const roster = state.players.map((p) => ({
    id: p.id, name: p.name, teamId: p.teamId, isHost: p.isHost,
    connected: p.connected !== false, words: state.wordCounts[p.id] || 0,
  }));

  return (
    <div className="fb-stack">
      <div className="fb-stagebg" aria-hidden="true" />
      {/* Three live counters that double as tabs: people, groups, words. */}
      <div className="fb-steps" role="tablist">
        {steps.map((s, i) => (
          <button key={s.label} role="tab" aria-selected={tab === i} className={`fb-step ${tab === i ? "on" : ""} ${s.done ? "done" : ""}`} onClick={() => setTab(i)}>
            <span className="fb-stepnum" key={s.n}>{s.n}</span>
            <span className="fb-steplabel">{s.label}</span>
            {s.done && <span className="fb-stepcheck"><CheckIcon /></span>}
          </button>
        ))}
      </div>

      {tab === 0 && (<>
        <RoomShare code={roomCode} status={peerStatus} />
        <Arrivals players={state.players} myId={hostId} />
        <button className="fb-btn fb-ghost" onClick={() => setTab(1)}>{t("lobby.nextGroups")}<ChevronIcon className="fb-ico-r" /></button>
      </>)}

      {tab === 1 && (
        <div className="fb-card fb-stack">
          <GroupBoard
            teams={teams} roster={roster} myId={hostId}
            myTeamId={state.players.find((p) => p.id === hostId)?.teamId}
            onPick={(teamId) => dispatch({ type: "SET_TEAM", id: hostId, teamId })}
            onRename={(id, name) => dispatch({ type: "RENAME_TEAM", id, name })}
            onAddTeam={addTeam}
            canAddTeam={teams.length < MAX_TEAMS}
            onRemoveTeam={(id) => dispatch({ type: "REMOVE_TEAM", id })}
            onShuffle={state.players.length >= 3 ? () => dispatch({ type: "SHUFFLE_TEAMS" }) : null}
            onMove={(id, teamId) => dispatch({ type: "MOVE_PLAYER", id, teamId })}
            target={WORDS_PER_PLAYER}
          />
          <button className="fb-btn fb-ghost" onClick={() => setTab(2)}>{t("lobby.nextBowl")}<ChevronIcon className="fb-ico-r" /></button>
        </div>
      )}

      {tab === 2 && (
        <div className="fb-card fb-stack">
          <BowlMeter count={state.bowl.length} players={state.players.length} min={MIN_WORDS} />
          <WordAdder onAdd={(ws) => dispatch({ type: "ADD_WORDS", words: ws, by: hostId })}
            onRemove={(w) => dispatch({ type: "REMOVE_WORD", word: w, by: hostId })}
            words={state.bowl.filter((w) => (state.wordBy || {})[w.toLowerCase()] === hostId)}
            count={state.wordCounts[hostId] || 0} target={WORDS_PER_PLAYER} />
          <DeckFill bowl={state.bowl} players={state.players.length}
            onAdd={(ws) => dispatch({ type: "ADD_WORDS", words: ws })} />
        </div>
      )}

      <details className="fb-card fb-options">
        <summary><span className="fb-h2">{t("options.title")}</span><RulesLine options={options} /><ChevronIcon className="fb-optchev" /></summary>
        <div className="fb-stack fb-optbody">
        <Segmented label={t("options.turn")} value={options.turnSeconds} onChange={(v) => setOpt({ turnSeconds: v })}
          choices={TURN_CHOICES.map((n) => [n, t("options.secs", { n })])} />
        <Segmented label={t("options.rounds")} value={options.rounds} onChange={(v) => setOpt({ rounds: v })}
          choices={ROUND_CHOICES.map((n) => [n, t(`options.rounds${n}`)])} />
        <Segmented label={t("options.skips")} value={options.skips} onChange={(v) => setOpt({ skips: v })}
          choices={[[false, t("options.skipsOff")], [true, t("options.skipsOn")]]} />
        <Segmented label={t("options.phones")} value={options.onePhone} onChange={(v) => setOpt({ onePhone: v })}
          choices={[[false, t("options.ownPhones")], [true, t("options.onePhone")]]} />
        {solo && <p className="fb-hostnote"><PhoneIcon className="fb-ico-l" />{t("options.onePhoneHint")}</p>}
        </div>
      </details>

      {/* Always in reach: the button says what's still missing until it can start. */}
      <div className="fb-startbar">
      <button className="fb-btn fb-big fb-start" disabled={!canStart} onClick={() => { play("start"); dispatch({ type: "START_GAME" }); }}>
        {canStart ? t("lobby.start")
          : !connected ? t("lobby.waitPlayers")
          : !bowlReady ? t("lobby.addMore", { n: MIN_WORDS - state.bowl.length })
          : !placed ? t("lobby.needGroup")
          : solo ? t("lobby.needTwoGroups") : t("lobby.needTwo")}
      </button>
      </div>
    </div>
  );
}

// A labelled row of mutually exclusive choices (the house-rule switches).
function Segmented({ label, value, choices, onChange }) {
  return (
    <div className="fb-seg" role="group" aria-label={label}>
      <span className="fb-seglabel">{label}</span>
      <div className="fb-segopts">
        {choices.map(([v, text]) => (
          <button key={String(v)} type="button" className={`fb-segbtn ${v === value ? "on" : ""}`} aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>
        ))}
      </div>
    </div>
  );
}
// The house rules in one line, for phones that can't change them.
function RulesLine({ options }) {
  const t = useT();
  if (!options) return null;
  const bits = [t("options.summary", { secs: options.turnSeconds, rounds: options.rounds })];
  if (options.skips) bits.push(t("options.withSkips"));
  if (options.onePhone) bits.push(t("options.onePhoneShort"));
  return <p className="fb-rulesline">{bits.join(" · ")}</p>;
}

/* ============================= CLIENT ============================= *
 * Resilient join: a phone that backgrounds, loses signal or reloads keeps
 * trying to get back in (exponential backoff, plus an instant automatic retry
 * the moment the browser says the tab is shown or the network is back), and
 * reclaims its exact seat via a stable id. The UI shows an offline/reconnecting
 * banner - no button to press - instead of a dead "reload to rejoin".
 * ------------------------------------------------------------------ */
function ClientApp({ onExit, initialRoom }) {
  const t = useT();
  // Restore what we need to silently re-dial after a reload.
  const saved = useRef(ssGet(PK.client)).current;
  const resuming = !!(saved?.name && saved?.code);
  const [name, setName] = useState(saved?.name || lastName());
  const [code, setCode] = useState(saved?.code || initialRoom || "");
  const [step, setStep] = useState(resuming ? "connecting" : "form"); // form | connecting | lobby
  const [status, setStatus] = useState("");
  const [connStage, setConnStage] = useState(0); // 0 starting up, 1 reaching host, 2 joined
  const [reconnecting, setReconnecting] = useState(false);
  const [online, setOnline] = useState(typeof navigator === "undefined" ? true : navigator.onLine);
  const [lobby, setLobby] = useState(null), [view, setView] = useState(null);
  const [pendingTeam, setPendingTeam] = useState(undefined); // group picked locally, maybe before the host has heard

  // Imperative connection state lives in refs so the reconnect machinery
  // isn't torn down or stale-closed by re-renders.
  const aliveRef = useRef(false);          // are we meant to be in the room?
  const peerRef = useRef(null), connRef = useRef(null);
  const retryRef = useRef(0), timerRef = useRef(null);
  const cidRef = useRef(null), nameRef = useRef(""), codeRef = useRef("");
  const pendingTeamRef = useRef(undefined); // mirror of pendingTeam, read on reconnect

  const send = (o) => { const c = connRef.current; if (c && c.open) { try { c.send(JSON.stringify(o)); } catch {} } };
  // Pick a group. Remember it so a tap made while offline still lands: it's
  // re-sent the moment we reconnect, and shown optimistically until then.
  const pickTeam = (teamId) => { pendingTeamRef.current = teamId; setPendingTeam(teamId); send({ t: "setTeam", teamId }); };

  // We know our own id (it's the stable cid we hand the host), so identity
  // holds even when reconnecting mid-game before a fresh lobby snapshot.
  const myId = cidRef.current;
  const me = lobby?.roster.find((p) => p.id === myId);
  // Optimistic: show the group we picked even before the host confirms it.
  const myTeam = pendingTeam ?? (me?.teamId ?? null);
  const myWords = me?.words ?? 0;
  const target = lobby?.wordsPerPlayer ?? WORDS_PER_PLAYER;
  // Highlight follows the group you join (brand colour until then).
  useFollowTeamAccent(lobby?.teams.find((tm) => tm.id === myTeam)?.color ?? null);

  // Hoisted function declarations so the mutually-recursive reconnect helpers
  // can reference each other freely; they read live values from refs, so no
  // stale closures even though they're recreated each render.
  function dialHost() {
    if (!aliveRef.current || !peerRef.current) return;
    let conn, opened = false;
    try { conn = peerRef.current.connect(peerIdFor(codeRef.current), { reliable: true }); }
    catch { return scheduleRetry(); }
    connRef.current = conn;
    // A stalled dial sometimes fires neither open nor error; retry if it hasn't
    // connected in time so the join never just sits there.
    const dialTimeout = setTimeout(() => { if (!opened && aliveRef.current && connRef.current === conn) scheduleRetry(); }, 10000);
    conn.on("open", () => {
      opened = true; clearTimeout(dialTimeout);
      retryRef.current = 0; setReconnecting(false); setStatus(""); setConnStage(2); setStep("lobby");
      conn.send(JSON.stringify({ t: "hello", name: nameRef.current, cid: cidRef.current }));
      // Re-send a group choice made while we were offline so the host catches up.
      if (pendingTeamRef.current !== undefined) conn.send(JSON.stringify({ t: "setTeam", teamId: pendingTeamRef.current }));
    });
    // A lobby snapshot means we're (back) in the lobby - e.g. the host chose
    // "new game, new words" - so drop any in-game view we were showing.
    conn.on("data", (d) => { try { const m = JSON.parse(d); if (m.t === "lobby") { setLobby(m.lobby); setView(null); } else if (m.t === "view") setView(m.view); } catch {} });
    // These only matter while `conn` is still our live connection - once we've
    // moved on (connRef nulled / replaced), a late event must not retry again.
    conn.on("close", () => { clearTimeout(dialTimeout); if (aliveRef.current && connRef.current === conn) scheduleRetry(); });
    conn.on("error", () => { clearTimeout(dialTimeout); if (aliveRef.current && connRef.current === conn) scheduleRetry(); });
    // A clean "close" doesn't always fire when WebRTC dies - watch the ICE
    // state so a silent failure still kicks off a reconnect.
    conn.on("iceStateChanged", (st) => {
      if (!aliveRef.current || connRef.current !== conn) return;
      if (st === "failed") scheduleRetry();
      else if (st === "disconnected") setReconnecting(true); // may recover on its own
    });
  }
  async function spinUp() {
    setConnStage(0); // starting up: loading peerjs + registering with the broker
    const { default: Peer } = await import("peerjs");
    if (!aliveRef.current) return;
    const peer = new Peer(peerOptions());
    peerRef.current = peer;
    peer.on("open", () => { setConnStage(1); dialHost(); }); // registered -> reach the host
    peer.on("disconnected", () => { if (aliveRef.current) { try { peer.reconnect(); } catch {} } });
    peer.on("error", (err) => {
      const type = err?.type;
      // A browser that can't do WebRTC won't get better by retrying.
      if (type === "browser-incompatible" || type === "ssl-unavailable") { setStatus(t("client.badBrowser")); return; }
      if (type === "peer-unavailable") setStatus(t("client.hostNotFound")); // host id not found yet
      if (aliveRef.current) scheduleRetry();
    });
  }
  // Tear down the live connection and re-establish a clean one after a backoff.
  // A retry is already pending? Leave it - re-entrancy here is what used to wedge
  // the join: closing the conn fires its own 'close' handler synchronously, which
  // calls back in, racing a second peer into life. One timer at a time.
  function scheduleRetry() {
    if (!aliveRef.current || timerRef.current) return;
    setReconnecting(true);
    // Genuinely offline (airplane mode, wifi off)? Don't burn retries - the
    // browser's 'online' event fires the moment the network is back and
    // reconnects us straight away. (onLine can be true with no real internet,
    // so when it's true we still retry on a backoff to cover that case.)
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    const n = retryRef.current++;
    const delay = Math.min(1000 * 2 ** Math.min(n, 3), 8000); // 1s,2s,4s,8s…
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      if (!aliveRef.current) return;
      // Null the refs *before* tearing down, so any late close/error from the
      // dying conn or peer sees connRef.current !== conn and stays quiet.
      const deadConn = connRef.current, deadPeer = peerRef.current;
      connRef.current = null; peerRef.current = null;
      try { deadConn?.close(); } catch {}
      try { deadPeer?.destroy(); } catch {}
      spinUp();
    }, delay);
  }
  // Skip the backoff and reconnect now - triggered automatically when the tab
  // is shown again, the window refocuses, or the network comes back.
  function reconnectNow() {
    if (!aliveRef.current) return;
    if (connRef.current && connRef.current.open) return;
    if (typeof document !== "undefined" && document.visibilityState && document.visibilityState !== "visible") return;
    retryRef.current = 0;
    clearTimeout(timerRef.current); timerRef.current = null;
    const deadConn = connRef.current, deadPeer = peerRef.current;
    connRef.current = null; peerRef.current = null;
    try { deadConn?.close(); } catch {}
    try { deadPeer?.destroy(); } catch {}
    spinUp();
  }
  // Begin (or resume) a connection to the room with a known name + code.
  function start(n, c) {
    nameRef.current = n; codeRef.current = c;
    cidRef.current = stableClientId(c);
    ssSet(PK.client, { name: n, code: c }); // remember so a reload re-dials itself
    aliveRef.current = true; retryRef.current = 0;
    setStep("connecting"); setStatus(""); setConnStage(0);
    spinUp();
  }
  const join = () => {
    if (!name.trim() || code.trim().length < CODE_LEN) return;
    rememberName(name.trim());
    start(name.trim(), code.trim());
  };
  // Wrong code, or the host is not there: stop dialling and fix it.
  const backToForm = () => {
    aliveRef.current = false; clearTimeout(timerRef.current); timerRef.current = null;
    const deadConn = connRef.current, deadPeer = peerRef.current;
    connRef.current = null; peerRef.current = null;
    try { deadConn?.close(); } catch {}
    try { deadPeer?.destroy(); } catch {}
    ssDel(PK.client); setReconnecting(false); setStatus(""); setStep("form");
  };
  // Auto-rejoin after a reload: we were in a room, so re-dial immediately
  // instead of showing the form. The stable cid means the host hands us back
  // our exact seat - same team, score and turn.
  const startedRef = useRef(false);
  useEffect(() => {
    if (resuming && !startedRef.current) { startedRef.current = true; start(saved.name, saved.code); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Bridge the latest reconnectNow into a stable listener so the effect
  // subscribes once, not on every render. The browser tells us when the phone
  // comes back - net returning, tab shown, window refocused - and we rejoin
  // automatically; no button to press.
  const reconnectNowRef = useRef(reconnectNow);
  reconnectNowRef.current = reconnectNow;
  useEffect(() => {
    const kick = () => reconnectNowRef.current();
    const goOnline = () => { setOnline(true); reconnectNowRef.current(); };
    const goOffline = () => setOnline(false);
    document.addEventListener("visibilitychange", kick);
    window.addEventListener("focus", kick);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    // Leaving the page? Hang up properly, so the host sees this phone go
    // offline at once instead of waiting for the link to time out. If the
    // page is brought back, the usual reconnect takes the seat again.
    const hangUp = () => { try { connRef.current?.close(); } catch {} };
    window.addEventListener("pagehide", hangUp);
    window.addEventListener("pageshow", kick);
    return () => {
      window.removeEventListener("pagehide", hangUp);
      window.removeEventListener("pageshow", kick);
      document.removeEventListener("visibilitychange", kick);
      window.removeEventListener("focus", kick);
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  useEffect(() => () => {
    aliveRef.current = false; clearTimeout(timerRef.current);
    try { connRef.current?.close(); } catch {}
    try { peerRef.current?.destroy(); } catch {}
  }, []);

  if (view && view.phase !== "lobby") return (<>
    <ReconnectBanner show={reconnecting} online={online} />
    <GameView view={view} onIntent={(action) => send({ t: "intent", action })} optimistic />
  </>);

  if (step === "lobby" && lobby) return (
    <div className="fb-stack">
      <div className="fb-stagebg" aria-hidden="true" />
      <ReconnectBanner show={reconnecting} online={online} />
      <div className="fb-card fb-stack">
        <h1 className="fb-h1 fb-inroom">{t("client.inRoom")} <span className="fb-code">{code}</span></h1>
        <GroupBoard
          teams={lobby.teams} roster={lobby.roster} myId={myId} myTeamId={myTeam}
          onPick={pickTeam}
          onRename={(id, nm) => send({ t: "renameTeam", id, name: nm })}
          onAddTeam={() => send({ t: "addTeam" })}
          canAddTeam={lobby.teams.length < lobby.maxTeams}
          target={target}
        />
      </div>
      <div className="fb-card fb-stack">
        <WordAdder onAdd={(ws) => send({ t: "words", words: ws })}
          onRemove={(w) => send({ t: "removeWord", word: w })}
          words={lobby.yourWords || []} count={myWords} target={target} />
      </div>
      {/* Always in view: how full the bowl is and what we are waiting for. */}
      <div className="fb-startbar">
        <div className={`fb-waitcard ${myTeam ? "" : "todo"}`} role="status">
          <BowlMeter count={lobby.bowlCount} players={lobby.roster.length} min={lobby.minWords ?? MIN_WORDS} />
          <p className="fb-waitline">{myTeam ? <><span className="fb-waitdots" aria-hidden="true"><i /><i /><i /></span>{t("client.waitHost")}</> : t("client.joinGroupReady")}</p>
          <RulesLine options={lobby.options} />
        </div>
      </div>
    </div>
  );

  const codeReady = code.trim().length >= CODE_LEN;
  const seed = codeReady ? stableClientId(code) : "guest";
  return (
    <div className="fb-stack fb-join">
      <div className="fb-stagebg" aria-hidden="true" />
      {step === "form" && (
        <div className="fb-card fb-stack">
          <h1 className="fb-h1 fb-joinh">{t("client.joinRoom")}</h1>
          <div className="fb-label">{t("client.roomCode")}
            <CodeTiles value={code} onChange={setCode} autoFocus={!initialRoom && !code} label={t("client.roomCode")}
              onFull={() => document.getElementById("fb-name")?.focus()} />
          </div>
          <NameRow seed={seed} name={name} setName={setName} onEnter={join} autoFocus={!!initialRoom || !!code} />
          <button className="fb-btn fb-big fb-start" disabled={!name.trim() || !codeReady} onClick={join}>
            {!codeReady ? t("client.needCode") : !name.trim() ? t("client.needName") : t("client.join")}
          </button>
          {status && <p className="fb-err">{status}</p>}
        </div>
      )}
      {step !== "form" && (
        <div className="fb-card fb-stack fb-center fb-connecting">
          <span className="fb-avatar bounce"><MurrayPix size={72} seed={seed} /></span>
          <h1 className="fb-h1 fb-joinh">{t("client.joining", { name: nameRef.current || name })}</h1>
          <div className="fb-bigcode small" aria-label={code}>{String(code).split("").map((ch, i) => <span key={i}>{ch}</span>)}</div>
          <ConnSteps stage={connStage} />
          {status && <p className="fb-connhint">{status}</p>}
          <button className="fb-btn fb-ghost fb-small" onClick={backToForm}>{t("client.changeCode")}</button>
        </div>
      )}
    </div>
  );
}
// Room codes are six characters; the join form shows them as the same ticket
// tiles the host sees. One real input sits invisibly on top, so typing,
// pasting (a code or a whole invite link) and autofill all just work.
const CODE_LEN = 6;
const cleanCode = (raw) => {
  const m = /[?&]room=([a-z0-9]+)/i.exec(raw);
  return (m ? m[1] : raw).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, CODE_LEN);
};
function CodeTiles({ value, onChange, onFull, autoFocus, label }) {
  const [focus, setFocus] = useState(false);
  const chars = cleanCode(value || "");
  const change = (e) => { const v = cleanCode(e.target.value); onChange(v); if (v.length === CODE_LEN && v !== chars) onFull?.(); };
  return (
    <div className={`fb-codetiles ${focus ? "focus" : ""}`}>
      {Array.from({ length: CODE_LEN }, (_, i) => (
        <span key={i} className={`${chars[i] ? "filled" : ""} ${focus && i === Math.min(chars.length, CODE_LEN - 1) ? "cur" : ""}`}>{chars[i] || ""}</span>
      ))}
      <input value={chars} onChange={change} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} autoFocus={autoFocus}
        maxLength={200} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="next" aria-label={label} />
    </div>
  );
}
// Your figure (the one everyone will see in the lobby) next to your name.
function NameRow({ seed, name, setName, onEnter, autoFocus }) {
  const t = useT();
  return (
    <div className="fb-namerow">
      <span className="fb-avatar" key={seed}><MurrayPix size={60} seed={seed} /></span>
      <label className="fb-label">{t("common.yourName")}<input id="fb-name" className="fb-input" value={name} onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onEnter()} maxLength={20} autoFocus={autoFocus} autoComplete="given-name" enterKeyHint="go" /></label>
    </div>
  );
}
function ReconnectBanner({ show, online }) {
  const t = useT();
  if (!show) return null;
  const label = online ? t("reconnect.online") : t("reconnect.offline");
  return (
    <div className={`fb-reconnect ${online ? "" : "offline"}`} role="status" title={label} aria-label={label}>
      <LoaderIcon className="fb-reconnect-ico" />
    </div>
  );
}
// Live progress for the join handshake: a checklist where the current step
// spins, earlier ones tick, so a slow connect shows movement instead of a
// frozen screen.
function ConnSteps({ stage }) {
  const t = useT();
  const labels = [t("client.stepStart"), t("client.stepReach"), t("client.stepJoin")];
  return (
    <ol className="fb-connsteps">
      {labels.map((label, i) => (
        <li key={i} className={`fb-connstep ${i < stage ? "done" : i === stage ? "now" : ""}`}>
          <span className="fb-connmark" aria-hidden="true">{i < stage ? <CheckIcon /> : i === stage ? <LoaderIcon /> : ""}</span>{label}
        </li>
      ))}
    </ol>
  );
}

/* ===================== shared in-game view ======================= */
// `optimistic` is true on a remote (client) device: the host's word arrives
// over the wire, so when the giver taps CORRECT we flip to the next buffered
// word immediately and reconcile when the host's authoritative view lands.
// The host itself dispatches synchronously, so it shows the real word as-is.
function GameView({ view, onIntent, onHost, optimistic = false }) {
  const tr = useT();
  // The whole screen takes the colour of whoever the moment belongs to: the
  // team that is up, the round being announced, or the winners.
  const inTurn = view.phase === "ready" || view.phase === "play";
  const sum = (id) => (view.scores[id] || []).reduce((a, b) => a + b, 0);
  const winner = view.phase === "endgame" ? [...view.teams].sort((a, b) => sum(b.id) - sum(a.id))[0] : null;
  const accent = (inTurn ? view.teamUpColor : winner ? winner.color : view.round?.accent) || BRAND_ACCENT;
  const low = view.phase === "play" && !view.paused && view.timeLeft <= 10 && view.timeLeft > 0;
  useGameSfx(view);
  const timeUp = useTimeUp(view);
  return (
    <div className="fb-game" style={{ "--accent": accent }}>
      <div className={`fb-stagebg ${low ? "low" : ""}`} aria-hidden="true" />
      {timeUp && <div className="fb-timeup" role="status"><span>{tr("play.timeUp")}</span></div>}
      {view.phase === "ready" && <Ready v={view} onIntent={onIntent} />}
      {view.phase === "play" && <Play v={view} onIntent={onIntent} optimistic={optimistic} />}
      {view.phase === "transition" && <Transition v={view} onIntent={onIntent} />}
      {view.phase === "endgame" && <Endgame v={view} onHost={onHost} />}
      {(view.phase === "ready" || view.phase === "play") && view.round && <RoundProgress n={view.round.n} of={view.rounds} />}
    </div>
  );
}
// A big "TIME!" stamp on every phone when the clock (not the host) ends a turn.
function useTimeUp(view) {
  const prev = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const was = prev.current; prev.current = view;
    if (was && was.phase === "play" && view.phase === "ready" && was.timeLeft <= 2) setOn(true);
  }, [view]);
  useEffect(() => { if (!on) return; const id = setTimeout(() => setOn(false), 1300); return () => clearTimeout(id); }, [on]);
  return on;
}
// Sound + haptics, driven purely by how the view changes. The clock sounds
// (ticks, buzzer) and the tap feedback only play on the phone that is giving
// clues - one buzzer in the room, not eight slightly out of sync - while the
// round and win fanfares play for everyone.
function useGameSfx(view) {
  const prev = useRef(null);
  useEffect(() => {
    const was = prev.current; prev.current = view;
    if (!was) return;
    const mine = was.isActive || view.isActive;
    if (view.phase === "play" && was.phase === "play" && view.turnNumber === was.turnNumber && mine) {
      if (view.turnCount > was.turnCount) play("correct");
      else if (view.turnCount < was.turnCount) play("undo");
      else if (view.word && was.word && view.word !== was.word) play("skip");
      if (view.timeLeft !== was.timeLeft && view.timeLeft <= 5 && view.timeLeft > 0) play("tick");
    }
    if (was.phase === "ready" && view.phase === "play" && view.isActive) play("start");
    if (was.phase === "play" && view.phase === "ready" && was.isActive && was.timeLeft <= 2) play("buzzer");
    if (was.phase === "play" && view.phase === "transition") play("round");
    if (was.phase !== "endgame" && view.phase === "endgame") play("win");
  }, [view]);
}

// Optimistic word buffer for the active clue-giver. The host streams the
// current word plus a short `nextWords` lookahead (giver-only). We display a
// word `pending` steps ahead of the host's current card; each authoritative
// advance consumes one pending step. Purely cosmetic - the host stays the sole
// authority for scoring and round progression, so the worst case is a brief
// snap-back, never a wrong score or a leaked word.
function useGiverWord(view, optimistic) {
  const [pending, setPending] = useState(0);
  const lastWord = useRef(view.word);
  const lastTurn = useRef(view.turnNumber);
  useEffect(() => {
    if (!optimistic) return;
    if (view.phase !== "play" || view.turnNumber !== lastTurn.current) {
      lastTurn.current = view.turnNumber; lastWord.current = view.word; setPending(0); return;
    }
    if (view.word && view.word !== lastWord.current) { // host advanced a card
      lastWord.current = view.word; setPending((p) => Math.max(0, p - 1));
    }
  }, [optimistic, view.word, view.phase, view.turnNumber]);

  if (!optimistic) return { shown: view.word, canBuffer: false, bump: () => {} };
  const list = [view.word, ...(view.nextWords || [])].filter(Boolean);
  const idx = Math.min(pending, Math.max(0, list.length - 1));
  return {
    shown: list.length ? list[idx] : view.word,
    canBuffer: pending < list.length - 1, // a buffered word is ready to show
    bump: () => setPending((p) => p + 1),
  };
}
// A bold, themed round-progress strip shown under the card: one dot per
// round in that round's own colour - filled for done + current, hollow for
// the rounds still ahead, with the current round enlarged.
const RoundProgress = ({ n, of = ROUNDS.length }) => (
  <div className="fb-progress" role="img" aria-label={`${n} / ${of}`}>
    {ROUNDS.slice(0, of).map((r) => (
      <span key={r.n} className={`fb-progdot ${r.n < n ? "done" : r.n === n ? "now" : ""}`} style={{ "--dc": r.accent }} />
    ))}
  </div>
);
const RoundLine = ({ r }) => {
  const t = useT();
  return <div className="fb-roundline"><span className="fb-roundtag"><RoundIcon n={r.n} /> {t(`round.${r.n}.name`)}</span></div>;
};
const Rules = ({ r, tight }) => {
  const t = useT();
  return (
    <div className={`fb-rules ${tight ? "tight" : ""}`}>
      <span><b>{t("rules.allowed")}</b> {t(`round.${r.n}.allowed`)}</span><span><b>{t("rules.never")}</b> {t(`round.${r.n}.restrict`)}</span>
    </div>
  );
};
// What the last turn scored - shown to everyone between turns. Only words
// that were already guessed out loud are in here.
function Recap({ v }) {
  const tr = useT();
  const lt = v.lastTurn;
  if (!lt) return null;
  const team = v.teams.find((t) => t.id === lt.teamId);
  const name = lt.giverName && !v.onePhone ? lt.giverName : team?.name || "";
  return (
    <div className="fb-recap" style={{ "--tc": team?.color }}>
      <div className="fb-recaphead"><AlarmIcon /> {lt.words.length ? tr("ready.recap", { name, n: lt.words.length }) : tr("ready.recapNone", { name })}</div>
      {lt.words.length > 0 && <div className="fb-recapwords">{lt.words.map((w, i) => <span key={i}>{w}</span>)}</div>}
      {lt.tookLead && team && <div className="fb-lead"><ZapIcon /> {tr("ready.tookLead", { team: team.name })}</div>}
    </div>
  );
}
function Ready({ v, onIntent }) {
  const tr = useT();
  const r = v.round;
  const myTeam = v.teams.find((t) => t.id === v.myTeamId);
  const mineUp = !!v.myTeamId && v.myTeamId === v.teamUpId;
  const setup = tr(`round.${r.n}.setup`);
  const line = (v.lineup || []).slice(0, 8);
  const nextId = v.suggested?.id;
  return (
    <div className="fb-readystage" style={{ "--tc": v.teamUpColor }}>
      <div className="fb-cocktop">
        <span className="fb-cockround"><RoundIcon n={r.n} /> {tr(`round.${r.n}.name`)}</span>
        <HostSlot />
        <span className="fb-rdleft">{tr("ready.left", { n: v.cardsLeft })}</span>
      </div>
      <Recap v={v} />
      <header className="fb-rdhero" key={v.turnNumber}>
        <span className="fb-posterkick">{v.passed ? tr("ready.passTo") : mineUp ? tr("ready.yourTurn") : tr("ready.nowUp")}</span>
        <FitText className="fb-rdname" text={v.teamUpName} max={84} min={30} />
        {line.length > 0 && (
          <ul className="fb-rdline">
            {line.map((p) => (
              <li key={p.id} className={p.id === nextId ? "next" : ""}>
                <MurrayPix size={30} seed={p.id} /><span>{p.name}{p.id === v.myId && <em> ({tr("common.you")})</em>}</span>
                {p.id === nextId && <b>{tr("ready.next")}</b>}
              </li>
            ))}
          </ul>
        )}
        {v.canClaim
          ? v.suggested && <p className="fb-rdnote">{v.suggested.id === v.myId ? tr("ready.suggestedYou") : tr("ready.suggested", { name: v.suggested.name })}</p>
          : <p className="fb-rdnote">{mineUp ? tr("ready.someone") : myTeam ? tr("ready.referee") : tr("ready.watch")}</p>}
      </header>
      <div className="fb-rtrules">
        {setup && <p className="fb-rtsetup"><AlertIcon /> {setup}</p>}
        <div className="fb-rtrule do"><span className="fb-rttag"><CheckIcon /> {tr("rules.allowed")}</span><p>{tr(`round.${r.n}.allowed`)}</p></div>
        <div className="fb-rtrule dont"><span className="fb-rttag"><CloseIcon /> {tr("rules.never")}</span><p>{tr(`round.${r.n}.restrict`)}</p></div>
      </div>
      <div className="fb-card fb-rdcard"><Standings v={v} /></div>
      {v.canClaim && (
        <div className="fb-rddock">
          {v.inherited && <p className="fb-rdinherit">{tr("ready.inherit")}</p>}
          <button className="fb-btn fb-rtgo fb-go" onClick={() => onIntent("CLAIM_AND_BEGIN")}><PlayIcon className="fb-ico-l" />{tr("ready.illGive", { n: v.turnSeconds })}</button>
        </div>
      )}
    </div>
  );
}
// A Time Timer-style disc: a colored wedge that depletes smoothly around a
// clock face, seconds called out big in the middle. Zones shift green →
// amber → red as the clock winds down; the last 10s give it a heartbeat.
function VisualTimer({ timeLeft, total, compact, paused }) {
  const t = useT();
  const frac = Math.max(0, Math.min(1, timeLeft / total));
  const zone = timeLeft <= 10 ? "red" : timeLeft <= 20 ? "yellow" : "green";
  const low = timeLeft <= 10 && timeLeft > 0 && !paused;
  return (
    <div
      className={`fb-vtimer ${zone} ${low ? "pulse" : ""} ${compact ? "compact" : ""} ${paused ? "paused" : ""}`}
      role="timer"
      aria-label={t("timer.secsLeft", { n: timeLeft })}
    >
      <div className="fb-vt-disc" style={{ "--fbdeg": `${frac * 360}deg` }}>
        <div className="fb-vt-ticks" aria-hidden="true" />
        <div className="fb-vt-hub">
          <span className="fb-vt-secs">{timeLeft}</span>
          <span className="fb-vt-unit">{t("timer.sec")}</span>
        </div>
      </div>
    </div>
  );
}
// Shrink an element's font-size until its text fits `avail` px on one line
// (down to `min`); below that, let it wrap rather than bleed off the page.
// Shared by the word slip and the big team-name heading.
const padX = (e) => { const s = getComputedStyle(e); return parseFloat(s.paddingLeft) + parseFloat(s.paddingRight); };
function fitOneLine(el, avail, max, min) {
  if (!el || avail <= 0) return;
  el.style.whiteSpace = "nowrap";
  el.style.wordBreak = "normal";
  el.style.fontSize = max + "px";
  const natural = el.scrollWidth;
  const next = natural > avail ? Math.max(min, Math.floor((max * avail) / natural)) : max;
  el.style.fontSize = next + "px";
  if (next <= min && el.scrollWidth > avail) { el.style.whiteSpace = "normal"; el.style.wordBreak = "break-word"; }
}
// Run a fit now, then again once the Anton display font is actually applied
// (fonts.ready can resolve before a CSS @import-ed face loads) and after a
// short beat as a fallback. Returns a cleanup to cancel the pending timer.
function fitWithFont(fit) {
  fit();
  try { document.fonts.load("400 1em 'Anton'").then(fit, () => {}); } catch {}
  try { document.fonts.ready.then(fit, () => {}); } catch {}
  const t = setTimeout(fit, 350);
  return () => clearTimeout(t);
}
// A big heading that auto-sizes to fit its card on one line, so long team
// names ("SPRINGBOKKE") shrink to stay whole instead of overflowing.
function FitText({ text, className, style, max = 58, min = 24 }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current, parent = el?.parentElement;
    if (!el || !parent) return;
    const fit = () => fitOneLine(el, parent.clientWidth - padX(parent) - 2, max, min);
    const ro = new ResizeObserver(fit);
    ro.observe(parent);
    const cancel = fitWithFont(fit);
    return () => { ro.disconnect(); cancel(); };
  }, [text, max, min]);
  return <h1 ref={ref} className={className} style={style}>{text}</h1>;
}
// The torn-paper word slip. The word is auto-sized to be as big as will
// fit on one line, so long entries ("loadshedding") shrink to stay whole
// instead of breaking ugly mid-word; only past the minimum size do we let
// it wrap. The misregistration ghost (::before) inherits the same size.
const WORD_MAX = 78, WORD_MIN = 30;
function WordSlip({ word, onClick }) {
  const slipRef = useRef(null);
  const wordRef = useRef(null);
  useLayoutEffect(() => {
    const slip = slipRef.current, el = wordRef.current, card = slip?.parentElement;
    if (!slip || !el || !card) return;
    // headroom for the slip's slight rotation and the ink ghost's 3px offset.
    const fit = () => fitOneLine(el, card.clientWidth - padX(card) - padX(slip) - 18, WORD_MAX, WORD_MIN);
    const ro = new ResizeObserver(fit);
    ro.observe(card);
    const cancel = fitWithFont(fit);
    return () => { ro.disconnect(); cancel(); };
  }, [word]);
  // The whole card doubles as a CORRECT button (tap or Enter), alongside the
  // CORRECT button below it.
  const tap = onClick ? { role: "button", tabIndex: 0, "aria-label": "Mark correct",
    onClick, onKeyDown: (e) => { if (e.key === "Enter") { e.preventDefault(); onClick(); } } } : {};
  return (
    <div className={`fb-slip ${onClick ? "tap" : ""}`} ref={slipRef} key={word} {...tap}>
      <div className="fb-word" data-word={word} ref={wordRef}>{word}</div>
    </div>
  );
}
// A fat time bar for the clue-giver: readable from the corner of your eye
// while you are busy acting, and it leaves the middle of the screen to the word.
function TimeBar({ timeLeft, total, paused }) {
  const t = useT();
  const zone = timeLeft <= 10 ? "red" : timeLeft <= 20 ? "yellow" : "green";
  const low = timeLeft <= 10 && timeLeft > 0 && !paused;
  return (
    <div className={`fb-tbar ${zone} ${low ? "pulse" : ""} ${paused ? "paused" : ""}`} role="timer" aria-label={t("timer.secsLeft", { n: timeLeft })}>
      <span className="fb-tbarsecs" key={low ? timeLeft : "s"}>{timeLeft}</span>
      <div className="fb-tbartrack"><i style={{ width: `${Math.max(0, Math.min(1, timeLeft / total)) * 100}%` }} /></div>
    </div>
  );
}
function Play({ v, onIntent, optimistic }) {
  const tr = useT();
  const r = v.round;
  const { shown, canBuffer, bump } = useGiverWord(v, optimistic);
  const onCorrect = () => { onIntent("CORRECT"); if (optimistic && canBuffer) bump(); };
  const head = (
    <div className="fb-cocktop">
      <span className="fb-cockround"><RoundIcon n={r.n} /> {tr(`round.${r.n}.name`)}</span>
      <HostSlot />
      <span className={`fb-turncount ${v.turnCount >= 3 ? "hot" : ""}`} key={v.turnCount}>{v.turnCount >= 3 && <FireIcon />}<b>{v.turnCount}</b> {tr("play.thisTurn")}</span>
    </div>
  );
  const pausedBar = v.paused && <div className="fb-pausedbar" role="status"><b>{tr("play.paused")}</b> {tr("play.pausedHint")}</div>;
  // The clue-giver gets a cockpit: clock on top, the word in the middle, and
  // the buttons docked under the thumb. No scoreboard, no chrome.
  if (v.isActive) return (
    <div className="fb-cockpit">
      {v.turnCount > 0 && <div className="fb-hit" key={v.turnCount} aria-hidden="true" />}
      {head}
      <TimeBar timeLeft={v.timeLeft} total={v.turnSeconds} paused={v.paused} />
      {pausedBar}
      <div className="fb-cockmid">
        <WordSlip word={shown} onClick={v.paused ? undefined : onCorrect} />
        <p className="fb-cockrule"><b>{tr("rules.never")}</b> {tr(`round.${r.n}.restrict`)}</p>
      </div>
      <div className="fb-dock">
        <div className="fb-row fb-turnbtns">
          <button className="fb-btn fb-small" disabled={!v.canUndo} onClick={() => onIntent("UNDO")}><UndoIcon className="fb-ico-l" />{tr("play.undo")}</button>
          {v.skips && <button className="fb-btn fb-small" disabled={!v.canSkip} onClick={() => onIntent("SKIP")}>{tr("play.skip")}<SkipIcon className="fb-ico-r" /></button>}
        </div>
        <button className="fb-btn fb-correct" disabled={v.paused} onClick={onCorrect}><CheckIcon className="fb-ico-l" />{tr("play.correct")}</button>
        <p className="fb-cockleft">{tr("ready.left", { n: v.cardsLeft })}{!v.skips && <> · {tr("play.noSkip")}</>}</p>
      </div>
    </div>
  );
  // Everyone else gets a job: guess out loud, or referee. The clock is the
  // hero, the tally grows a slip at a time, and the word never shows.
  const mineUp = !!v.myTeamId && v.myTeamId === v.teamUpId && !v.passed;
  const role = mineUp ? "guess" : v.myTeamId && !v.passed ? "ref" : "watch";
  return (
    <div className={`fb-watchstage ${role}`}>
      {mineUp && v.turnCount > 0 && <div className="fb-hit" key={v.turnCount} aria-hidden="true" />}
      {head}
      <div className="fb-wrole"><span className="fb-posterkick">{tr(`play.role.${role}`)}</span></div>
      <VisualTimer timeLeft={v.timeLeft} total={v.turnSeconds} paused={v.paused} />
      {pausedBar}
      <div className="fb-wgiver">
        {!v.onePhone && v.activeId && <span className="fb-avatar"><MurrayPix size={44} seed={v.activeId} /></span>}
        <p>{v.onePhone ? <b>{v.teamUpName}</b> : <><b>{v.activeName}</b><span>{tr("play.givingFor")} {v.teamUpName}</span></>}</p>
      </div>
      <div className="fb-wtally" role="status" aria-label={`${v.turnCount} ${tr("play.thisTurn")}`}>
        {v.turnCount === 0 ? <span className="fb-wnone">{tr(`play.hint.${role}`)}</span>
          : Array.from({ length: v.turnCount }, (_, i) => <i key={i} style={{ "--r": `${((i * 37) % 9) - 4}deg` }}><CheckIcon /></i>)}
      </div>
      <p className="fb-cockrule"><b>{tr("rules.never")}</b> {tr(`round.${r.n}.restrict`)}</p>
      <div className="fb-card fb-stack"><Standings v={v} /></div>
    </div>
  );
}
function Transition({ v, onIntent }) {
  const tr = useT();
  const r = v.round, prev = ROUNDS[r.n - 2];
  const took = (t) => (v.scores[t.id] || [])[r.n - 2] ?? 0;
  const top = Math.max(0, ...v.teams.map(took));
  const soleTop = v.teams.filter((t) => took(t) === top).length === 1 && top > 0;
  const setup = tr(`round.${r.n}.setup`);
  return (
    <div className="fb-modal fb-poster fb-rt" style={{ "--accent": r.accent }} role="dialog" aria-modal="true" aria-label={`${tr("trans.round", { n: r.n, of: v.rounds })}: ${tr(`round.${r.n}.name`)}`}>
      {prev && (
        <div className="fb-rtprev">
          <span className="fb-rtprevhead"><CheckIcon /> {tr("trans.done", { n: prev.n, name: tr(`round.${prev.n}.name`) })}</span>
          <div className="fb-rtchips">
            {v.teams.map((t) => (
              <span key={t.id} className={`fb-rtchip ${soleTop && took(t) === top ? "win" : ""}`} style={{ "--tc": t.color }}>
                {soleTop && took(t) === top && <CrownIcon />}<i>{t.name}</i><b>+{took(t)}</b>
              </span>
            ))}
          </div>
        </div>
      )}
      <div className="fb-posterhead fb-rthead">
        <span className="fb-rtnum" aria-hidden="true">{r.n}</span>
        <span className="fb-posterkick">{tr("trans.round", { n: r.n, of: v.rounds })}</span>
        <span className="fb-posterico"><RoundIcon n={r.n} /></span>
        <h1 className="fb-postername">{tr(`round.${r.n}.name`)}</h1>
        <p className="fb-postersub fb-rtgloss">{tr(`round.${r.n}.gloss`)}</p>
      </div>
      <div className="fb-rtrules">
        {setup && <p className="fb-rtsetup"><AlertIcon /> {setup}</p>}
        <div className="fb-rtrule do"><span className="fb-rttag"><CheckIcon /> {tr("rules.allowed")}</span><p>{tr(`round.${r.n}.allowed`)}</p></div>
        <div className="fb-rtrule dont"><span className="fb-rttag"><CloseIcon /> {tr("rules.never")}</span><p>{tr(`round.${r.n}.restrict`)}</p></div>
        <p className="fb-rtbowl"><RepeatIcon /> {tr("trans.bowl", { n: v.cardsLeft })}</p>
      </div>
      <div className="fb-card fb-stack fb-rtcard">
        <RoundTrack n={r.n} of={v.rounds} />
        <Standings v={v} />
      </div>
      <div className="fb-rtdock">
        <p className="fb-rtleft">{tr("trans.roundOver")} · <b>{v.timeLeft}s</b> {tr("trans.pausedLeft")}</p>
        {v.canResume
          ? <button className="fb-btn fb-rtgo" autoFocus onClick={() => onIntent("RESUME")}>{tr("trans.resume")}<PlayIcon className="fb-ico-r" /></button>
          : <p className="fb-rtwait">{v.activeId && <MurrayPix size={34} seed={v.activeId} />}<span>{tr("trans.waitResume", { name: v.activeName })}</span></p>}
        <HostSlot />
      </div>
    </div>
  );
}
// Every round as an icon tile: done ones ticked, the new one lit up.
function RoundTrack({ n, of }) {
  const tr = useT();
  return (
    <ol className="fb-rttrack" aria-label={tr("trans.round", { n, of })}>
      {ROUNDS.slice(0, of).map((x) => (
        <li key={x.n} className={x.n < n ? "done" : x.n === n ? "now" : ""} style={{ "--dc": x.accent }}>
          <span className="fb-rttile">{x.n < n ? <CheckIcon /> : <RoundIcon n={x.n} />}</span>
          <span className="fb-rtname">{tr(`round.${x.n}.name`)}</span>
        </li>
      ))}
    </ol>
  );
}
// Paper confetti in the team colours. Pure CSS, laid out once per mount.
function Confetti() {
  const bits = useMemo(() => Array.from({ length: 44 }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 1.6, dur: 2.6 + Math.random() * 2.2,
    color: PALETTE[i % PALETTE.length], rot: Math.random() * 360, w: 7 + Math.random() * 7,
  })), []);
  return (
    <div className="fb-confetti" aria-hidden="true">
      {bits.map((b, i) => <i key={i} style={{ left: `${b.left}%`, width: b.w, height: b.w * 1.6, background: b.color, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, "--rot": `${b.rot}deg` }} />)}
    </div>
  );
}
function Endgame({ v, onHost }) {
  const tr = useT();
  const total = (id) => (v.scores[id] || []).reduce((a, b) => a + b, 0);
  const ranked = [...v.teams].sort((a, b) => total(b.id) - total(a.id));
  const top = total(ranked[0].id), winners = ranked.filter((t) => total(t.id) === top);
  const rounds = ROUNDS.slice(0, v.rounds);
  const [shared, setShared] = useState(false);
  const share = async () => {
    const text = tr("end.shareText", { lines: ranked.map((t, i) => `${i + 1}. ${t.name} - ${total(t.id)}`).join("\n") });
    try {
      if (navigator.share) await navigator.share({ title: "Murray's Game", text });
      else { await navigator.clipboard.writeText(text); setShared(true); setTimeout(() => setShared(false), 1600); }
    } catch {}
  };
  const tie = winners.length > 1;
  const margin = !tie && ranked[1] ? top - total(ranked[1].id) : 0;
  const cast = v.onePhone ? [] : (v.cast || []).filter((p) => winners.some((w) => w.id === p.teamId)).slice(0, 8);
  const cell = (t, r) => (v.scores[t.id] || [])[r.n - 1] ?? 0;
  const roundBest = rounds.map((r) => Math.max(...ranked.map((t) => cell(t, r))));
  return (
    <div className="fb-stack fb-endwrap">
      <Confetti />
      <header className="fb-winposter">
        <span className="fb-posterkick">{tr("end.gameOver")}</span>
        <span className="fb-trophy"><TrophyIcon /></span>
        <FitText className="fb-winname" text={tie ? tr("end.tie") : tr("end.wins", { team: winners[0].name })} max={84} min={30} />
        <p className="fb-winsub">{tie ? tr("end.tieLine", { names: winners.map((w) => w.name).join(" + ") }) : margin === 1 ? tr("end.wonByOne") : tr("end.wonBy", { n: margin })}</p>
        {cast.length > 0 && (
          <div className="fb-cast">{cast.map((p) => <span key={p.id}><MurrayPix size={44} seed={p.id} /><i>{p.name}</i></span>)}</div>
        )}
      </header>
      <div className="fb-card fb-stack fb-end">
        {ranked.map((t, i) => {
          const first = total(t.id) === top;
          return (
            <div className={`fb-rankrow ${first ? "top" : ""}`} key={t.id}
              style={{ "--tc": t.color, "--w": `${top ? Math.round((total(t.id) / top) * 100) : 0}%`, animationDelay: `${(ranked.length - 1 - i) * 0.3}s` }}>
              <span className="fb-rank">{first ? <CrownIcon /> : i + 1}</span>
              <span className="fb-rankname">{t.name}{t.id === v.myTeamId && <span className="fb-youtag" style={{ background: t.color }}>{tr("common.you")}</span>}</span>
              <span className="fb-ranktotal">{total(t.id)}</span>
            </div>
          );
        })}
        {(v.mvp || v.bestTurn || v.toughest?.length > 0) && (
          <div className="fb-awards">
            {v.mvp && (
              <div className="fb-award" style={{ "--tc": v.teams.find((t) => t.id === v.mvp.teamId)?.color }}>
                <span className="fb-awardico"><StarIcon /></span>
                <span className="fb-awardtext"><span className="fb-h2">{tr("end.mvp")}</span><b>{tr("end.mvpLine", { name: v.mvp.name, n: v.mvp.words })}</b></span>
              </div>
            )}
            {v.bestTurn && (
              <div className="fb-award" style={{ "--tc": v.teams.find((t) => t.id === v.bestTurn.teamId)?.color }}>
                <span className="fb-awardico"><FireIcon /></span>
                <span className="fb-awardtext"><span className="fb-h2">{tr("end.bestTurn")}</span><b>{tr("end.bestTurnLine", { name: v.bestTurn.name, n: v.bestTurn.n })}</b></span>
              </div>
            )}
            {v.toughest?.length > 0 && (
              <div className="fb-award wide" style={{ "--tc": "var(--ink)" }}>
                <span className="fb-awardico"><AlarmIcon /></span>
                <span className="fb-awardtext"><span className="fb-h2">{tr("end.toughest")}</span>
                  <span className="fb-recapwords">{v.toughest.map((w) => <span key={w.word}>{w.word} <i>{tr("end.secs", { n: w.secs })}</i></span>)}</span></span>
              </div>
            )}
          </div>
        )}
        <div className="fb-scroll"><table className="fb-table">
          <thead><tr><th aria-label={tr("end.team")} />{rounds.map((r) => <th key={r.n} title={tr(`round.${r.n}.name`)}><span className="fb-thico" style={{ background: r.accent }}><RoundIcon n={r.n} /></span></th>)}<th>{tr("end.total")}</th></tr></thead>
          <tbody>{ranked.map((t) => <tr key={t.id}><td className="fb-tct" style={{ "--tc": t.color }}>{t.name}</td>{rounds.map((r, k) => <td key={r.n} className={cell(t, r) > 0 && cell(t, r) === roundBest[k] ? "best" : ""}>{cell(t, r)}</td>)}<td><b>{total(t.id)}</b></td></tr>)}</tbody>
        </table></div>
      </div>
      {onHost ? (<>
        <button className="fb-btn fb-big fb-start" onClick={() => onHost("PLAY_AGAIN")}><RepeatIcon className="fb-ico-l" />{tr("end.again")}</button>
        <button className="fb-btn fb-ghost" onClick={() => onHost("NEW_GAME")}>{tr("end.newWords")}</button>
      </>) : <p className="fb-endwait">{tr("end.waitHost")}</p>}
      <button className="fb-btn fb-ghost" onClick={share}>{shared ? <>{tr("end.shared")}<CheckIcon className="fb-ico-r" /></> : <><ShareIcon className="fb-ico-l" />{tr("end.share")}</>}</button>
    </div>
  );
}
// The scoreboard: one row per team with a bar that grows with its score. The
// team that's up is flagged, yours carries a "you" chip, and the bowl count
// shows how close the round is to turning over.
function Standings({ v }) {
  const tr = useT();
  const total = (id) => (v.scores[id] || []).reduce((a, b) => a + b, 0);
  const max = Math.max(1, ...v.teams.map((t) => total(t.id)));
  return (
    <div className="fb-standings">
      {v.teams.map((t) => {
        const mine = t.id === v.myTeamId && !v.passed, up = t.id === v.teamUpId && v.phase !== "endgame";
        return (
          <div key={t.id} className={`fb-stand ${up ? "up" : ""}`} style={{ "--tc": t.color, "--w": `${Math.round((total(t.id) / max) * 100)}%` }}>
            <span className="fb-standname">{t.name}{mine && <span className="fb-youtag" style={{ background: t.color }}>{tr("common.you")}</span>}</span>
            <b key={total(t.id)}>{total(t.id)}</b>
          </div>
        );
      })}
      {v.phase !== "transition" && <p className="fb-bowlleft">{tr("ready.left", { n: v.cardsLeft })}</p>}
    </div>
  );
}

/* --------------------------- small parts -------------------------- */
// Shared by host + clients: every group with a live count, who's in it,
// an editable name, and a tap-to-join button. Host also gets a remove (×).
function GroupBoard({ teams, roster, myId, myTeamId, onPick, onRename, onAddTeam, canAddTeam, onRemoveTeam, onShuffle, onMove, target = 0 }) {
  const tr = useT();
  const members = (tid) => roster.filter((p) => p.teamId === tid);
  const unplaced = roster.filter((p) => !p.teamId);
  return (
    <div className="fb-stack">
      {teams.map((t) => {
        const mine = myTeamId === t.id;
        return (
          <div className={`fb-group ${mine ? "mine" : ""}`} key={t.id} style={{ "--tc": t.color }}>
            <div className="fb-grouphead">
              <span className="fb-dot" />
              <input className="fb-input bare" value={t.name} maxLength={16}
                onChange={(e) => onRename(t.id, e.target.value)} aria-label={tr("group.nameLabel")} />
              <span className="fb-tcount">{t.count}</span>
              {onRemoveTeam && teams.length > 2 && <button className="fb-x" title={tr("group.remove")} onClick={() => onRemoveTeam(t.id)}><CloseIcon /></button>}
            </div>
            <div className="fb-rosterwrap">
              {members(t.id).length === 0
                ? <span className="fb-empty">{tr("group.empty")}</span>
                : members(t.id).map((p) => {
                  const body = <><span className="fb-dot" /> {p.name}{p.id === myId ? tr("group.you") : ""}{p.isHost ? tr("group.host") : ""}{p.connected === false ? tr("group.offline") : ""}<WordPips n={p.words} target={target} /></>;
                  const cls = `fb-chip ${p.connected === false ? "off" : ""}`;
                  // The host can tap anyone else's name to send them to the next group.
                  return onMove && p.id !== myId && teams.length > 1
                    ? <button key={p.id} type="button" className={`${cls} move`} style={{ "--tc": t.color }} aria-label={tr("group.moveAria", { name: p.name })}
                        onClick={() => onMove(p.id, teams[(teams.findIndex((x) => x.id === t.id) + 1) % teams.length].id)}>{body}<ChevronIcon /></button>
                    : <span key={p.id} className={cls} style={{ "--tc": t.color }}>{body}</span>;
                })}
            </div>
            <button className={`fb-joinbtn ${mine ? "on" : ""}`} onClick={() => onPick(t.id)}>
              {mine ? <><CheckIcon className="fb-ico-l" />{tr("group.youreIn")}</> : tr("group.joinThis")}
            </button>
          </div>
        );
      })}
      {unplaced.length > 0 && (
        <div className="fb-rosterwrap">
          {unplaced.map((p) => (
            <span key={p.id} className="fb-chip" style={{ "--tc": "#9b927f" }}>
              <span className="fb-dot" /> {p.name}{p.id === myId ? tr("group.you") : ""}{tr("group.noGroup")}<WordPips n={p.words} target={target} />
            </span>
          ))}
        </div>
      )}
      {onMove && roster.length > 1 && <p className="fb-tiny">{tr("group.moveHint")}</p>}
      <div className="fb-row fb-groupbtns">
        {canAddTeam && <button className="fb-btn fb-ghost" onClick={onAddTeam}><PlusIcon className="fb-ico-l" />{tr("group.addGroup")}</button>}
        {onShuffle && <button className="fb-btn fb-ghost" onClick={onShuffle}><ShuffleIcon className="fb-ico-l" />{tr("lobby.shuffle")}</button>}
      </div>
    </div>
  );
}
// How many words someone has put in, next to their name: a tick once they
// have done their share, so the host can see who to nudge.
function WordPips({ n = 0, target }) {
  const tr = useT();
  if (!target) return null;
  const done = n >= target;
  return <span className={`fb-pips ${done ? "done" : ""}`} title={tr("group.wordsAria", { n, target })} aria-label={tr("group.wordsAria", { n, target })}>{done ? <CheckIcon /> : `${n}/${target}`}</span>;
}
// The bowl filling up: a bar towards "everyone did their share".
function BowlMeter({ count, players, min }) {
  const t = useT();
  const goal = Math.max(min, players * WORDS_PER_PLAYER);
  const state = count < min ? "low" : count < goal ? "ok" : "full";
  return (
    <div className={`fb-meter ${state}`}>
      <div className="fb-meterhead">
        <span className="fb-wordtotal"><b key={count}>{count}</b> {t("lobby.total")}</span>
        <span className="fb-meternote">{state === "low" ? t("lobby.meterNeed", { n: min - count }) : state === "ok" ? t("lobby.meterOk") : t("lobby.meterFull")}</span>
      </div>
      <div className="fb-meterbar" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(count, goal)}><i style={{ width: `${Math.min(100, Math.round((count / goal) * 100))}%` }} /></div>
    </div>
  );
}
// Host's share panel: a QR to scan and a link to send. The PeerJS broker
// handles only the handshake; game data stays peer-to-peer.
function RoomShare({ code, status }) {
  const t = useT();
  const link = useMemo(() => roomLinkFor(code), [code]);
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const QR = (await import("qrcode")).default;
        const url = await QR.toDataURL(link, { margin: 1, width: 240, color: { dark: "#221C18", light: "#FBF7EC" } });
        if (live) setQr(url);
      } catch {}
    })();
    return () => { live = false; };
  }, [link]);
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1400); } catch {} };
  const share = async () => {
    try { if (navigator.share) await navigator.share({ title: "Murray's Game", text: t("share.joinMyRoom"), url: link }); else copy(); } catch {}
  };
  const canShare = typeof navigator !== "undefined" && !!navigator.share;
  const dot = status === "online" ? "var(--green)" : status === "error" ? "var(--red)" : "var(--amber)";
  const title = status === "online" ? t("share.codeLabel") : status === "error" ? t("share.errorTitle") : t("share.connecting");
  return (
    <div className="fb-card fb-stack fb-center fb-ticket">
      <h2 className="fb-h2 fb-sharetitle"><span className="fb-statusdot" style={{ background: dot }} /> {title}</h2>
      <div className="fb-bigcode" aria-label={code}>{String(code).split("").map((ch, i) => <span key={i}>{ch}</span>)}</div>
      <div className="fb-tear" aria-hidden="true" />
      {qr && <img className="fb-qr" src={qr} alt={t("share.qrAlt")} width={200} height={200} />}
      <p className="fb-tiny fb-centertext">{t("share.scanHint")}</p>
      <div className="fb-row fb-sharebtns">
        {canShare && <button className="fb-btn" onClick={share}><ShareIcon className="fb-ico-l" />{t("share.shareDots")}</button>}
        <button className={`fb-btn ${canShare ? "fb-ghost" : ""}`} onClick={copy}>{copied ? <>{t("share.copied")}<CheckIcon className="fb-ico-r" /></> : t("share.copyLink")}</button>
      </div>
      <input className="fb-input mono fb-linkfield" readOnly value={link} onFocus={(e) => e.target.select()} aria-label={t("share.roomLink")} />
    </div>
  );
}
// The live "who's here" roster on the Invite tab: every connected player
// pops in as a little minifigure (shirt in their own colour) with their name,
// so the host watches their crew arrive instead of a bare count.
function Arrivals({ players, myId }) {
  const t = useT();
  const here = players.filter((p) => p.connected !== false);
  if (here.length <= 1) return null; // nothing to show until someone else joins
  return (
    <div className="fb-card fb-stack">
      <h2 className="fb-h2">{t("arrivals.title", { n: here.length })}</h2>
      <div className="fb-arrlist">
        {here.map((p) => (
          <span key={p.id} className="fb-arrchip">
            <MurrayPix size={26} seed={p.id} />
            <b>{p.name}</b>
            {p.isHost && <span className="fb-arrtag">{t("host.host")}</span>}
            {p.id === myId && !p.isHost && <span className="fb-arrtag">{t("common.you")}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
// `count` is how many words this person has already dropped in; `target` is
// the soft per-player goal. `words` are this person's own entries, each
// removable via `onRemove`. The deck button tops you up to the goal.
function WordAdder({ onAdd, onRemove, words = [], count = 0, target = 0 }) {
  const t = useT();
  const [deck] = useDeck();
  const [draft, setDraft] = useState("");
  // Several at once is fine: "braai, hadeda, robot".
  const add = () => { const ws = draft.split(/[,;\n]+/).map((w) => w.trim().slice(0, 40)).filter(Boolean); if (!ws.length) return; onAdd(ws); setDraft(""); };
  const remaining = target ? Math.max(0, target - count) : 0;
  const done = target > 0 && remaining === 0;
  return (
    <div className="fb-stack">
      <h2 className="fb-h1 fb-yourwords">{t("words.progressLead")}{target > 0 && <span className="fb-yourwordsnum">{count}/{target}</span>}</h2>
      {done && <p className="fb-wordhint done"><CheckIcon className="fb-ico-l" />{t("words.plenty")}</p>}
      <div className="fb-row">
        <input className="fb-input" value={draft} placeholder={t("words.typeWord")} maxLength={120} enterKeyHint="done"
          onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
        <button className="fb-btn fb-add" onClick={add}>{t("common.add")}</button>
      </div>
      {onRemove && words.length > 0 && (
        <div className="fb-mywords">
          {words.map((w) => (
            <span key={w} className="fb-myword">{w}
              <button className="fb-wordx" aria-label={t("words.deleteAria", { w })} onClick={() => onRemove(w)}><CloseIcon /></button>
            </span>
          ))}
        </div>
      )}
      <DeckPicker />
      {remaining > 0 && (
        <button className="fb-btn fb-ghost" onClick={() => onAdd(sampleDeck(remaining, deck))}>
          {t("words.fillMine", { n: remaining })}
        </button>
      )}
    </div>
  );
}
// Host-only: pad a thin bowl straight from Murray's deck. Tops up toward a
// "everyone did their share" target (players × WORDS_PER_PLAYER); once there,
// it keeps offering a chunk so the host can build as big a bowl as they like.
function DeckFill({ bowl, players, onAdd }) {
  const t = useT();
  const target = Math.max(MIN_WORDS, players * WORDS_PER_PLAYER);
  const need = Math.max(0, target - bowl.length);
  const amount = need > 0 ? need : 10;
  const [deck] = useDeck();
  const words = useMemo(() => deckTopUp(bowl, amount, deck), [bowl, amount, deck]);
  if (words.length === 0) return <p className="fb-tiny">{t("deck.allIn")}</p>;
  return (
    <button className="fb-btn fb-ghost" onClick={() => onAdd(words)}>
      {need > 0 ? t("deck.fillBowl", { n: words.length }) : t("deck.addMore", { n: words.length })}
    </button>
  );
}
