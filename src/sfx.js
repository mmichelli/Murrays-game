/* ================================================================== *
 * MURRAY'S GAME - sound, haptics and screen wake lock.
 *
 * Every sound is synthesised with WebAudio (no audio files to load, so
 * it works offline and adds nothing to the bundle). Browsers only allow
 * audio after a user gesture, so `unlockAudio` is wired to the first tap.
 * The mute choice is a per-device preference, remembered like the
 * language.
 * ================================================================== */
const LS_KEY = "mrysg.muted";
let ctx = null;
let muted = (() => { try { return localStorage.getItem(LS_KEY) === "1"; } catch { return false; } })();

export const isMuted = () => muted;
export function setMuted(m) { muted = !!m; try { localStorage.setItem(LS_KEY, muted ? "1" : "0"); } catch {} }

// Create / resume the audio context. Safe to call on every tap.
export function unlockAudio() {
  try {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume();
  } catch {}
}

// One note: frequency (Hz), start offset + length (s), waveform and volume.
function note(freq, at, len, type = "square", vol = 0.12, slideTo = null) {
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + len);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + len + 0.03);
}

// name -> [notes, vibration pattern]
const SOUNDS = {
  correct: [[[660, 0, 0.09], [990, 0.08, 0.16]], 30],
  undo: [[[520, 0, 0.1, "triangle", 0.12, 300]], 20],
  skip: [[[420, 0, 0.07, "triangle"], [360, 0.07, 0.09, "triangle"]], 15],
  start: [[[440, 0, 0.08], [660, 0.09, 0.08], [880, 0.18, 0.18]], 40],
  tick: [[[1200, 0, 0.045, "square", 0.07]], 0],
  buzzer: [[[150, 0, 0.75, "sawtooth", 0.2, 95], [155, 0, 0.75, "square", 0.08, 98]], [220, 90, 320]],
  round: [[[523, 0, 0.11], [659, 0.11, 0.11], [784, 0.22, 0.11], [1047, 0.33, 0.28]], [60, 60, 60]],
  win: [[[523, 0, 0.13], [659, 0.13, 0.13], [784, 0.26, 0.13], [1047, 0.39, 0.2], [784, 0.6, 0.1], [1047, 0.7, 0.45]], [80, 60, 80, 60, 240]],
};
export const SOUND_NAMES = Object.keys(SOUNDS);

export function play(name) {
  const s = SOUNDS[name];
  if (!s || muted) return;
  try { if (s[1] && globalThis.navigator?.vibrate) globalThis.navigator.vibrate(s[1]); } catch {}
  try {
    if (!ctx || ctx.state !== "running") return;
    for (const n of s[0]) note(...n);
  } catch {}
}

// Keep the screen awake while a game is on: the host's phone IS the game,
// and a clue-giver's screen dimming mid-turn is no fun either. The lock is
// dropped by the browser whenever the tab is hidden, so re-take it on return.
export function keepAwake() {
  let lock = null, live = true;
  const take = async () => {
    try {
      if (!live || document.visibilityState !== "visible" || !navigator.wakeLock) return;
      lock = await navigator.wakeLock.request("screen");
      if (!live) { lock.release().catch(() => {}); lock = null; }
    } catch {}
  };
  take();
  document.addEventListener("visibilitychange", take);
  return () => {
    live = false;
    document.removeEventListener("visibilitychange", take);
    try { lock?.release().catch(() => {}); } catch {}
  };
}
