/* infinity-flow: a ribbon in the shape of an infinity sign, flowing slowly around a bright
   four-pointed star. Written for this site (not part of ASCII Magic), fan art inspired by
   Amphoreus from Honkai: Star Rail.
   The ribbon is a few parallel strands along a figure eight. A twist travels along it, so the
   strands spread and pinch as if the band were turning over, and bright pulses run along each
   strand. Each strand is drawn with characters that follow its direction (- / | \), striped in its
   own color: cyan, pink and white on the left loop, white and yellow on the right. Dust drifts along
   just outside the band, and the star's rays pulse. All colors come from theme.css. */
import { palette, rng, KEYS, TAU } from './magic/kit.js';

const COLORS = [
  '#ffffff', // --text-bright
  '#33FFFF', // --logo-2, cyan
  '#aeffeb', // --terminal-text, mint
  '#FF66CC', // --logo-10, pink
  '#FFCCFF', // --logo-14, light pink
  '#e4b0ff', // --prompt, lilac
  '#FFFF66', // --logo-15, yellow
  '#FFCC66', // --logo-12, gold
  '#9999CC', // --logo-6, slate violet (dim strands and dust)
  '#9db8d9', // --muted, dusty blue
];
const C = Object.fromEntries(
  ['white', 'cyan', 'mint', 'pink', 'lightPink', 'lilac', 'yellow', 'gold', 'slate', 'dusty']
    .map((name, i) => [name, KEYS[i]]),
);

// Stripes across the band, one color per strand, on each loop
const LEFT = [C.cyan, C.mint, C.white, C.pink, C.lilac];
const RIGHT = [C.lilac, C.white, C.lightPink, C.yellow, C.gold];

export const meta = {
  slug: 'infinity-flow',
  name: 'Infinity Flow',
  cols: 64, rows: 10, fps: 15,
  palette: palette(COLORS),
};

const STRANDS = 5;
const SAMPLES = 900; // points along each strand
const SPACING = 1; // widest gap between neighboring strands, in character widths
const TWIST_SPEED = 0.35; // how fast the twist travels along the ribbon
const PULSE_SPEED = 0.9; // how fast the bright pulses run along the strands
const DUST = 70;

// A character for a direction (dx, dy in screen proportions)
const lineChar = (dx, dy) => {
  let a = Math.atan2(-dy, dx);
  if (a < 0) a += Math.PI;
  if (a < Math.PI / 8 || a >= (7 * Math.PI) / 8) return '-';
  if (a < (3 * Math.PI) / 8) return '/';
  if (a < (5 * Math.PI) / 8) return '|';
  return '\\';
};

export default function create() {
  const { cols, rows } = meta;
  const cx = cols / 2, cy = rows / 2;
  // x in -1..1 spans most of the grid, leaving room for the band's width; y is scaled so the
  // ribbon is about three times as wide as tall, like the reference (rows are two widths tall)
  const SX = cols / 2 - 6, SY = (SX / 2) * 0.385;
  const r = rng(5);

  // A point on the figure eight (a lemniscate of Gerono) at s, moved `off` character widths
  // sideways from the line, in grid cells; and the line's direction there in character widths
  // (y pointing down), for picking a character
  const at8 = (s, off) => {
    const x = cx + Math.cos(s) * SX, y = cy - Math.sin(2 * s) * 0.6 * SY;
    const dx = -Math.sin(s) * SX, dy = -Math.cos(2 * s) * 1.2 * SY * 2;
    const len = Math.hypot(dx, dy) || 1;
    return [x - (dy / len) * off, y + ((dx / len) * off) / 2, dx, dy];
  };

  const dust = Array.from({ length: DUST }, () => ({
    s: r() * TAU, side: r() < 0.5 ? -1 : 1, off: 3.5 + r() * 2.5,
    speed: 0.05 + r() * 0.08, ph: r() * TAU, ch: ".·'`"[Math.floor(r() * 4)],
  }));

  const ch = new Array(cols * rows);
  const co = new Array(cols * rows);
  const lit = new Float32Array(cols * rows);
  const put = (x, y, c, color, v) => {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    const i = x + y * cols;
    if (v < lit[i]) return; // the brighter mark wins a cell
    lit[i] = v; ch[i] = c; co[i] = color;
  };

  return (t) => {
    ch.fill(' '); co.fill(' '); lit.fill(0);

    // Dust drifting along the ribbon, just outside it
    for (const d of dust) {
      const s = d.s + t * d.speed;
      if (Math.sin(t * 1.5 + d.ph) < -0.3) continue; // twinkling out
      const [x, y] = at8(s, d.off * d.side);
      put(x, y, d.ch, x < cx ? C.slate : C.dusty, 0.1);
    }

    // The ribbon: each strand offset from the center line, the offset swelling and pinching
    // with the travelling twist
    for (let k = 0; k < STRANDS; k++) {
      const lane = k - (STRANDS - 1) / 2;
      for (let j = 0; j < SAMPLES; j++) {
        const s = (j / SAMPLES) * TAU;
        const twist = Math.cos(s * 1.5 - t * TWIST_SPEED);
        const [x, y, dx, dy] = at8(s, lane * SPACING * (0.25 + 0.75 * Math.abs(twist)));
        const across = Math.cos(s); // -1 at the left tip, 1 at the right
        const pulse = 0.5 + 0.5 * Math.sin(s * 3 - t * PULSE_SPEED + k * 0.7);
        // Outer strands a little dimmer; the side of the band turned away from us dimmer still
        const v = (0.45 + 0.55 * pulse) * (1 - Math.abs(lane) * 0.12) * (0.7 + 0.3 * Math.abs(twist));
        const stripe = (across < 0 ? LEFT : RIGHT)[k];
        const color = Math.abs(across) < 0.12 ? C.white : v < 0.32 ? C.slate : stripe;
        const c = v < 0.32 ? '·' : lineChar(dx, dy);
        put(x, y, c, color, 0.2 + v);
      }
    }

    // The star: a bright center with pulsing rays, long sideways, shorter up and down
    const beat = 0.5 + 0.5 * Math.sin(t * 1.2);
    const across = 5 + Math.round(beat * 3), up = 1 + Math.round(beat * 1.5);
    for (let i = 1; i <= across; i++) {
      const c = i <= 2 ? '=' : i < across ? '-' : '·';
      const color = i <= 2 ? C.white : C.lightPink;
      put(cx - i, cy, c, color, 3); put(cx + i, cy, c, color, 3);
    }
    for (let i = 1; i <= up; i++) {
      const c = i < up ? '|' : ':';
      put(cx, cy - i, c, C.white, 3); put(cx, cy + i, c, C.white, 3);
    }
    if (beat > 0.4) {
      put(cx - 1, cy - 1, '\\', C.yellow, 3); put(cx + 1, cy - 1, '/', C.yellow, 3);
      put(cx - 1, cy + 1, '/', C.yellow, 3); put(cx + 1, cy + 1, '\\', C.yellow, 3);
    }
    put(cx, cy, '@', C.white, 4);

    let text = '', color = '';
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) { text += ch[x + y * cols]; color += co[x + y * cols]; }
      if (y < rows - 1) { text += '\n'; color += '\n'; }
    }
    return { text, color };
  };
}
