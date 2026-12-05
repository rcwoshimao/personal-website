/* infinity-blocks: the infinity ribbon (see infinity-flow.js) painted in shade blocks for more
   detail. Written for this site (not part of ASCII Magic), fan art inspired by Amphoreus from
   Honkai: Star Rail.
   On a fine grid, a band follows a figure eight about three times as wide as tall. Across the band
   run painted stripes (dusty blue, cyan, light pink and pink on the left loop, lavender, pink, yellow and gold on
   the right) with thin darker grooves between them, and its edges darken and fade out. A twist travels along the band, so it
   narrows and widens as if turning over, and a bright pulse runs along it. Where the band crosses
   itself, one side passes over the other. At the crossing a four-pointed star glows, its rays
   pulsing, with faint streaks of light radiating around it and sparkles drifting along the band.
   The shade blocks are drawn as see-through color, so the edges melt into the page. All colors come
   from theme.css. */
import { palette, rng, KEYS, TAU, clamp } from './magic/kit.js';

// Saturated colors, with darker ones for the band's edges; white only at the star's heart
const COLORS = [
  '#ffffff', // --text-bright (the star's core only)
  '#00FFFF', // --logo-1, cyan
  '#FFCCFF', // --logo-14, light pink
  '#FF66CC', // --logo-10, pink
  '#FFFF66', // --logo-15, yellow
  '#FFCC66', // --logo-12, gold
  '#3794ff', // --ok, blue (edges)
  '#cb84a7', // --path, rose (edges)
  '#9999CC', // --logo-6, slate violet (edges, streaks)
  '#CCCCFF', // --logo-8, lavender
  '#9db8d9', // --muted, dusty blue
];
const C = Object.fromEntries(
  ['white', 'cyan', 'lightPink', 'pink', 'yellow', 'gold', 'blue', 'rose', 'slate', 'lavender', 'dusty'].map((name, i) => [name, KEYS[i]]),
);

// Stripes across the band, from one edge to the other, on each loop: dark at the edges, bright
// within (yellow and gold stay off the faint edges: thinned over the page's teal they turn olive)
const LEFT = [C.blue, C.dusty, C.cyan, C.lightPink, C.pink, C.rose];
const RIGHT = [C.slate, C.lavender, C.pink, C.yellow, C.gold, C.rose];

const SHADES = ' ░▒▓█';

// A thin line character for a direction (y down)
const lineChar = (dx, dy) => {
  let a = Math.atan2(-dy, dx);
  if (a < 0) a += Math.PI;
  if (a < Math.PI / 8 || a >= (7 * Math.PI) / 8) return '-';
  if (a < (3 * Math.PI) / 8) return '/';
  if (a < (5 * Math.PI) / 8) return '|';
  return '\\';
};

export const meta = {
  slug: 'infinity-blocks',
  name: 'Infinity Flow (blocks)',
  cols: 156, rows: 28, fps: 15,
  palette: palette(COLORS),
};

const SAMPLES = 2000; // points along the band
const HALF_WIDTH = 4.5; // the band's half-width at its widest, in character widths
const TWIST_SPEED = 0.35;
const PULSE_SPEED = 0.9;
const SPARKLES = 90;
const STREAKS = 10;

export default function create() {
  const { cols, rows } = meta;
  const cx = cols / 2, cy = rows / 2;
  // In character widths (a row is two tall): the figure eight's half-width and half-height
  const A = cols / 2 - 8, B = 31;
  const r = rng(9);

  // A point on the figure eight at s, in character widths from the center (y down), and the
  // unit normal there
  const at8 = (s) => {
    const x = Math.cos(s) * A, y = -Math.sin(2 * s) * 0.6 * B;
    const dx = -Math.sin(s) * A, dy = -Math.cos(2 * s) * 1.2 * B;
    const len = Math.hypot(dx, dy) || 1;
    return [x, y, -dy / len, dx / len];
  };

  const sparkles = Array.from({ length: SPARKLES }, () => ({
    s: r() * TAU, off: (r() * 2 - 1) * (HALF_WIDTH + 2.5), speed: 0.04 + r() * 0.06, ph: r() * TAU, tw: 1 + r() * 2,
  }));
  const streaks = Array.from({ length: STREAKS }, () => ({
    a: r() * TAU, from: 8 + r() * 10, len: 6 + r() * 12, ph: r() * TAU,
  }));

  const size = cols * rows;
  const val = new Float32Array(size); // brightness 0..1
  const pri = new Float32Array(size); // which mark wins a cell
  const col = new Array(size);
  const chr = new Array(size);
  const paint = (x, y, v, color, p = v, ch = null) => {
    const gx = Math.floor(cx + x), gy = Math.floor(cy + y / 2);
    if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) return;
    const i = gx + gy * cols;
    if (p < pri[i]) return;
    pri[i] = p; val[i] = v; col[i] = color; chr[i] = ch;
  };

  return (t) => {
    val.fill(0); pri.fill(-Infinity); col.fill(' '); chr.fill(null);

    // Streaks of light radiating around the star, fading in and out
    for (const k of streaks) {
      const fade = 0.5 + 0.5 * Math.sin(t * 0.7 + k.ph);
      const a = k.a + t * 0.03;
      if (fade < 0.3) continue;
      const ch = lineChar(Math.cos(a), Math.sin(a));
      for (let d = 0; d < k.len; d += 0.5) {
        if (Math.sin((d / k.len) * Math.PI) * fade < 0.35) continue;
        paint(Math.cos(a) * (k.from + d), Math.sin(a) * (k.from + d), 1, C.slate, -1, ch);
      }
    }

    // The band
    for (let j = 0; j < SAMPLES; j++) {
      const s = (j / SAMPLES) * TAU;
      const [x, y, nx, ny] = at8(s);
      const twist = Math.cos(s * 1.5 - t * TWIST_SPEED);
      const half = HALF_WIDTH * (0.3 + 0.7 * Math.abs(twist));
      const pulse = 0.5 + 0.5 * Math.sin(s * 3 - t * PULSE_SPEED);
      const facing = 0.65 + 0.35 * Math.abs(twist); // the side turned away is dimmer
      const across = Math.cos(s); // -1 at the left tip, 1 at the right
      const stripes = across < 0 ? LEFT : RIGHT;
      // At the crossing, the half of the band with sin(s) > 0 passes over the other
      const over = Math.abs(across) < 0.25 ? Math.sin(s) * 10 : 0;
      for (let o = -half; o <= half; o += 0.45) {
        const f = o / half; // -1 to 1 across the band
        const edge = 1 - 0.7 * f * f; // fading, darker edges
        const groove = 0.7 + 0.3 * Math.abs(Math.sin((f + 1) * Math.PI * 2.5)); // dark lines between stripes
        const v = clamp(edge * groove * (0.5 + 0.5 * pulse) * facing * 1.4);
        const stripe = stripes[Math.min(stripes.length - 1, Math.floor(((f + 1) / 2) * stripes.length))];
        // Dim yellow and gold would turn olive over the page's teal: yellow's shadows are rose
        // instead, gold's slate violet. Cyan's are dusty blue, to soften it.
        const shadow = stripe === C.yellow ? C.rose : stripe === C.gold ? C.slate : stripe === C.cyan ? C.dusty : null;
        const color = Math.abs(across) < 0.1 ? C.lightPink : shadow && v < 0.8 ? shadow : stripe;
        paint(x + nx * o, y + ny * o, v, color, over + v);
      }
    }

    // Sparkles drifting along the band
    for (const sp of sparkles) {
      const tw = Math.sin(t * sp.tw + sp.ph);
      if (tw < 0.2) continue;
      const [x, y, nx, ny] = at8(sp.s + t * sp.speed);
      paint(x + nx * sp.off, y + ny * sp.off, 1, tw > 0.8 ? C.yellow : C.cyan, 50, tw > 0.8 ? '+' : '·');
    }

    // The star: a glowing core and four rays, long sideways, pulsing; faint diagonal glints
    const beat = 0.5 + 0.5 * Math.sin(t * 1.2);
    const reachX = 16 + beat * 10, reachY = 7 + beat * 4;
    for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
      // Measured from the center cell (the band's crossing), so the rays run along its row and column
      const x = gx - cx, y = (gy - cy) * 2;
      const d = Math.hypot(x, y);
      if (d > reachX + 2) continue;
      const core = Math.exp(-(d * d) / 14);
      const across = 1.4 * Math.exp(-Math.abs(y) / 0.9) * Math.pow(Math.max(0, 1 - Math.abs(x) / reachX), 0.7);
      const up = 1.4 * Math.exp(-Math.abs(x) / 0.7) * Math.pow(Math.max(0, 1 - Math.abs(y) / reachY), 0.7);
      const diag = 0.4 * Math.exp(-Math.abs(Math.abs(x) - Math.abs(y)) / 0.8) * Math.max(0, 1 - d / 7) * beat;
      const v = clamp(core * 1.2 + across + up + diag);
      if (v < 0.15) continue;
      const color = core > 0.5 ? C.white : v > 0.6 ? C.pink : C.lightPink;
      paint(x + 0.5, y, v, color, 100 + v);
    }

    let text = '', color = '';
    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        const i = gx + gy * cols;
        const ch = chr[i] ?? SHADES[Math.min(4, Math.floor(val[i] * 5))];
        text += ch;
        color += ch === ' ' ? ' ' : col[i];
      }
      if (gy < rows - 1) { text += '\n'; color += '\n'; }
    }
    return { text, color };
  };
}
