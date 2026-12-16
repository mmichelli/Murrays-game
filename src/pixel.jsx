import React from "react";
// Round glyphs from Pixelarticons (MIT) - https://pixelarticons.com - imported
// as raw SVG so each round wears a crisp pixel-art icon that inherits the
// surrounding text colour. Describe=speak, Charades=act, One Word=bubble,
// Hands Only=hand, Face Only=face.
import describeSvg from "pixelarticons/svg/mic.svg?raw";
import charadesSvg from "pixelarticons/svg/human-arms-up.svg?raw";
import oneWordSvg from "pixelarticons/svg/comment.svg?raw";
import handsSvg from "pixelarticons/svg/hand.svg?raw";
import faceSvg from "pixelarticons/svg/smile.svg?raw";
import alarmSvg from "pixelarticons/svg/alarm-clock.svg?raw";
import loaderSvg from "pixelarticons/svg/loader.svg?raw";
import chevronSvg from "pixelarticons/svg/chevron-right.svg?raw";
import checkSvg from "pixelarticons/svg/check.svg?raw";
import closeSvg from "pixelarticons/svg/close.svg?raw";
import plusSvg from "pixelarticons/svg/plus.svg?raw";
import playSvg from "pixelarticons/svg/play.svg?raw";
import alertSvg from "pixelarticons/svg/square-alert.svg?raw";
import undoSvg from "pixelarticons/svg/undo.svg?raw";
import forwardSvg from "pixelarticons/svg/forward.svg?raw";
import trophySvg from "pixelarticons/svg/trophy.svg?raw";
import shuffleSvg from "pixelarticons/svg/shuffle.svg?raw";
import shareSvg from "pixelarticons/svg/share.svg?raw";
import soundOnSvg from "pixelarticons/svg/volume-3.svg?raw";
import soundOffSvg from "pixelarticons/svg/volume.svg?raw";
import zapSvg from "pixelarticons/svg/zap.svg?raw";
import fireSvg from "pixelarticons/svg/fire.svg?raw";
import starSvg from "pixelarticons/svg/star.svg?raw";
import crownSvg from "pixelarticons/svg/crown.svg?raw";
import moonSvg from "pixelarticons/svg/moon.svg?raw";
import phoneSvg from "pixelarticons/svg/smartphone.svg?raw";
import repeatSvg from "pixelarticons/svg/repeat.svg?raw";

// Render a raw Pixelarticons SVG inline so it inherits the surrounding text
// colour and scales with the font size via CSS.
const RawIcon = ({ svg, className = "" }) => svg
  ? <span className={`fb-pixicon ${className}`} role="img" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
  : null;

/* ---------------------- pixel-art round icons --------------------- *
 * Each round wears a Pixelarticons glyph. The raw SVG uses
 * fill="currentColor", so the icon inherits the surrounding text colour -
 * ink on the landing list, accent-tinted in-game - and scales with the
 * font size via CSS.
 * ------------------------------------------------------------------ */
const ROUND_SVG = { 1: describeSvg, 2: charadesSvg, 3: oneWordSvg, 4: handsSvg, 5: faceSvg };
export const RoundIcon = ({ n, className = "" }) => <RawIcon svg={ROUND_SVG[n]} className={className} />;

/* ---------------------- small UI glyph icons ---------------------- *
 * Pixel-art stand-ins for the bits of UI furniture that used to be text
 * glyphs (arrows, ticks, crosses). Each is a stateless wrapper over one raw
 * SVG, so it inherits the surrounding text colour and font size.
 * ------------------------------------------------------------------ */
const pixIcon = (svg) => ({ className = "" }) => <RawIcon svg={svg} className={className} />;
export const AlarmIcon = pixIcon(alarmSvg);
export const LoaderIcon = pixIcon(loaderSvg);
export const ChevronIcon = pixIcon(chevronSvg);
export const CheckIcon = pixIcon(checkSvg);
export const CloseIcon = pixIcon(closeSvg);
export const PlusIcon = pixIcon(plusSvg);
export const PlayIcon = pixIcon(playSvg);
export const AlertIcon = pixIcon(alertSvg);
export const UndoIcon = pixIcon(undoSvg);
export const SkipIcon = pixIcon(forwardSvg);
export const TrophyIcon = pixIcon(trophySvg);
export const ShuffleIcon = pixIcon(shuffleSvg);
export const ShareIcon = pixIcon(shareSvg);
export const SoundOnIcon = pixIcon(soundOnSvg);
export const SoundOffIcon = pixIcon(soundOffSvg);
export const MoonIcon = pixIcon(moonSvg);
export const CrownIcon = pixIcon(crownSvg);
export const ZapIcon = pixIcon(zapSvg);
export const FireIcon = pixIcon(fireSvg);
export const StarIcon = pixIcon(starSvg);
export const PhoneIcon = pixIcon(phoneSvg);
export const RepeatIcon = pixIcon(repeatSvg);

/* ------------------------- Murray, the mate ----------------------- *
 * The namesake, as a pixel minifigure: yellow head, dot eyes and a
 * smile, claw arms, an accent-coloured torso (it follows the theme).
 * Drawn on a 16-wide grid; each letter maps to a colour.
 * ------------------------------------------------------------------ */
const MURRAY_PIX = [
  "......KKKKKKKK.KKKKK", ".....KHHHHHHHHKKWWWK", "....KHHHHHHHHHHKWWWK",
  ".KK.KHHHHHHHHHHKKKKK", "KSSKKHHSSSSSSHHKKSSK", "KSSKKHSSSSSSSSHKKSSK",
  "KSSKKSSWESSSWESKKSSK", "KSSKKSSWESSSWESKKSSK", ".KSSKSRSSSSSSRSKSSK.",
  ".KSSKSKKKKKKKKSKSSK.", ".KSSKSKWWWWWWKSKSSK.", "..KSKSKMMMMMMKSKSK..",
  "..KSSKSKKKKKKSKSSK..", "..KSSSKKSSSSKKSSSK..", "..KBBBBBKSSKBBBBBK..",
  "...KKBBBBKKBBBBKK...", "....KBBBBBBBBBBK....", "....KBBWWWWWWBBK....",
  "....KBBBBBBBBBBK....", "....KCCCCCCCCCCK....", "....KKKKKKKKKKKK....",
];
// K ink, H hair, S skin, W paper/teeth/eyes, E pupil, M mouth, B shirt;
// R (blush) and C (shirt shade) are a base colour with a tint laid over it.
const MURRAY_COL = { K: "#14181D", H: "#6B4A2B", S: "#EDB58C", W: "#FFFFFF", E: "#14181D", M: "#8E1F2B", B: "var(--accent)" };
const MURRAY_TINT = { R: ["S", "rgba(224,50,43,.38)"], C: ["B", "rgba(0,0,0,.26)"] };
// Hair, skin and shirt palettes; a player's stable id picks one of each so
// everyone in the room gets a distinct-but-consistent figure.
const MURRAY_HAIR = ["#6B4A2B", "#2C2A29", "#E6B84F", "#C2552E", "#8A8F98", "#3A2418"];
const MURRAY_SKIN = ["#F6D3B3", "#EDB58C", "#D39A6A", "#A8703F", "#7A4C2C"];
const MURRAY_SHIRT = ["#3B6EA5", "#B15E86", "#3E8E72", "#6B5B9A", "#1F51FF", "#2E8B8B", "#E8920A", "#E0322B"];
const hashSeed = (s) => { let h = 2166136261; const str = String(s); for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
// Murray: arms up, mid-cheer, a word slip in one hand. With a `seed` the
// figure is varied (hair, skin, shirt) from that seed; with no seed it is the
// canonical Murray (brown hair, shirt in the accent colour).
export function MurrayPix({ size = 60, className = "", seed }) {
  const rows = MURRAY_PIX, w = rows[0].length, h = rows.length, px = [];
  let col = MURRAY_COL;
  if (seed != null) {
    const x = hashSeed(seed);
    col = { ...MURRAY_COL, H: MURRAY_HAIR[x % MURRAY_HAIR.length], S: MURRAY_SKIN[(x >>> 9) % MURRAY_SKIN.length], B: MURRAY_SHIRT[(x >>> 5) % MURRAY_SHIRT.length] };
  }
  const dot = (key, i, y, fill) => px.push(<rect key={key} x={i} y={y} width="1.02" height="1.02" style={{ fill }} />);
  rows.forEach((row, y) => {
    for (let i = 0; i < row.length; i++) {
      const ch = row[i], tint = MURRAY_TINT[ch];
      if (tint) { dot(`${i},${y}`, i, y, col[tint[0]]); dot(`${i},${y}t`, i, y, tint[1]); }
      else if (col[ch]) dot(`${i},${y}`, i, y, col[ch]);
    }
  });
  return <svg className={className} width={size} height={Math.round(size * h / w)} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" role="img" aria-label="Murray">{px}</svg>;
}
