// Light / dark theme. Follows the device until the player picks one, then
// remembers the choice. index.html applies the same rule before first paint.
const KEY = "mrysg.theme";
const PAPER = { light: "#E7EAED", dark: "#0F1215" };

function stored() {
  try { const v = localStorage.getItem(KEY); return v === "dark" || v === "light" ? v : null; } catch { return null; }
}
function system() {
  try { return globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light"; } catch { return "light"; }
}
export function currentTheme() { return stored() || system(); }

export function applyTheme(theme) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", PAPER[theme]);
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", theme);
}
export function setTheme(theme) {
  try { localStorage.setItem(KEY, theme); } catch { /* private mode: lasts for this visit */ }
  applyTheme(theme);
}
// Calls back when the device switches scheme, unless the player chose one.
export function watchSystemTheme(onChange) {
  const mq = globalThis.matchMedia?.("(prefers-color-scheme: dark)");
  if (!mq?.addEventListener) return () => {};
  const h = () => { if (!stored()) { const th = system(); applyTheme(th); onChange(th); } };
  mq.addEventListener("change", h);
  return () => mq.removeEventListener("change", h);
}
