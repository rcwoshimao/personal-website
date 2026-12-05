/* swirl-galaxy: a round spiral galaxy of ASCII stars, turning beside the clock.
   Written for this site (not part of ASCII Magic), using its kit. Seen face-on: two thin arms
   wind about two turns out from a dense core, drawn with sparse stars. Each star keeps its own
   character (heavy ones like # 0 @ near the core, light ones like : ' ^ at the rim) and is colored
   by how far out it sits, a rainbow from a warm core through green, cyan and blue to violet and
   pink at the edge. Stars twinkle by brightening or briefly going out.
   The default export is the galaxy; `mirrored` is the same galaxy flipped left to right, so its
   arms wind and turn the other way. */
import { palette, rng, KEYS, TAU } from './magic/kit.js';

// Core to rim, all from theme.css (the pieces need hex values, so they're copied here)
const COLORS = [
  '#FFCC99', // --logo-13, peach
  '#FFCC66', // --logo-12, gold
  '#FFFF66', // --logo-15, yellow
  '#66FFCC', // --logo-5, sea green
  '#aeffeb', // --terminal-text, mint
  '#33FFFF', // --logo-2, cyan
  '#66CCFF', // --logo-4, sky
  '#9999CC', // --logo-6, slate violet
  '#e4b0ff', // --prompt, lilac
  '#FF66CC', // --logo-10, pink
];
const colorFor = (rad) => KEYS[Math.min(COLORS.length - 1, Math.floor(Math.pow(rad, 0.85) * COLORS.length))];

// Characters by how far out a star sits: heavy at the core, light at the rim
const CHARS = [
  [0.22, '#0@O%o'],
  [0.5, 'oc*+#0!'],
  [0.75, '*+!c;:o'],
  [Infinity, ":;,`'^!."],
];
const charsFor = (rad) => CHARS.find(([edge]) => rad < edge)[1];

export const meta = {
  slug: 'swirl-galaxy',
  name: 'Swirl Galaxy',
  cols: 30, rows: 15, fps: 20, // cells are twice as tall as wide, so this is square: a round galaxy
  palette: palette(COLORS),
};

const ARMS = 2;
const ARM_STARS = 220; // along the arms, shared between them
const CORE_STARS = 40;
const TURNS = 1.8; // how many times each arm winds around from the core to the rim
const SPEED = 0.3; // radians per second

function create(mirror = false) {
  const { cols, rows } = meta;
  const cx = cols / 2, cy = rows / 2;
  const RX = cols / 2 - 0.5, RY = rows / 2 - 0.5;
  const r = rng(11);
  const gauss = () => (r() + r() + r() - 1.5) / 1.5;
  const pick = (s) => s[Math.floor(r() * s.length)];

  // Each star: radius (0..1), starting angle, character, color, twinkle speed and phase
  const star = (rad, angle) => ({ rad, angle, ch: pick(charsFor(rad)), co: colorFor(rad), tw: 0.5 + r() * 2, ph: r() * TAU });
  const stars = [
    // Arms: a spiral from the core outward, each star nudged a little off the line
    ...Array.from({ length: ARM_STARS }, () => {
      const rad = 0.12 + Math.pow(r(), 0.9) * 0.88;
      const arm = Math.floor(r() * ARMS) * (TAU / ARMS);
      return star(clampRad(rad + gauss() * 0.025), arm + rad * TURNS * TAU + gauss() * 0.12);
    }),
    // Core: a tight cluster
    ...Array.from({ length: CORE_STARS }, () => star(Math.abs(gauss()) * 0.2, r() * TAU)),
  ];

  return (t) => {
    const ch = Array.from({ length: rows }, () => Array(cols).fill(' '));
    const co = Array.from({ length: rows }, () => Array(cols).fill(' '));
    const spin = t * SPEED;
    for (const s of stars) {
      const tw = Math.sin(t * s.tw + s.ph);
      if (tw < -0.85) continue; // briefly out
      const a = s.angle + spin;
      const ox = Math.cos(a) * s.rad * RX;
      const x = Math.floor(cx + (mirror ? -ox : ox));
      const y = Math.floor(cy + Math.sin(a) * s.rad * RY);
      if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
      ch[y][x] = tw > 0.93 ? '*' : s.ch; // a flash
      co[y][x] = s.co;
    }
    return { text: ch.map((row) => row.join('')).join('\n'), color: co.map((row) => row.join('')).join('\n') };
  };
}

const clampRad = (v) => Math.max(0, Math.min(1, v));

export default () => create();

// The same galaxy flipped left to right, as a piece of its own ({ meta, default })
export const mirrored = {
  meta: { ...meta, slug: 'swirl-galaxy-mirrored', name: 'Swirl Galaxy (mirrored)' },
  default: () => create(true),
};
