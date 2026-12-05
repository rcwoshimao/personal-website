/* winged-crest-blocks: Firefly's weapon from Honkai: Star Rail, a winged crest, in shade blocks.
   Fan art traced from an image the site's owner supplied (not part of ASCII Magic); written for this
   site. This site is not affiliated with HoYoverse.
   Each cell of MAP is a key, '.' where it's empty, upper case where the crest only partly covers the
   cell (its edge):
     metal  l light, d mid, v dark   the white center and the wing roots: solid, shaded by the trace
                                     and lit from the top left, so it reads as polished
     gold   g, p (lit)               the trim: always solid (faint gold over the page's teal turns olive)
     wing   t inside, m vein or edge the wings: see-through inside, with solid glowing veins and edges
   The wings' veins are drawn rather than traced (the trace only keeps where the wings are and their
   edges): each big wing has a big X of two veins across it, reaching out to meet the wing's edges,
   with a bright node where they cross, like the real wings.
   Sharp streaks of light shoot straight out from the big wings' tips, bright at the tip and fading
   to nothing, stretching and shrinking with the glow; very faint, shorter strips run beside them.
   MAP is padded with empty space so they have room.
   The wings glow: their insides breathe slowly between more and less see-through, in a ripple that
   runs out from the center, the veins brighten with it, and a faint glow spreads into the cells
   around them. Every few seconds a glint of light slides across the metal. Everything moves slowly,
   so it stays calm to look at. All colors come from theme.css. */
import { palette, KEYS, TAU } from './magic/kit.js';

const COLORS = {
  white: '#ffffff',    // --text-bright, the brightest highlights on the metal
  lavender: '#CCCCFF', // --logo-8, lit metal
  dusty: '#9db8d9',    // --muted, metal
  slate: '#9999CC',    // --logo-6, metal in shadow
  gold: '#FFCC66',     // --logo-12
  peach: '#FFCC99',    // --logo-13, gold in the light
  teal: '#66CCCC',     // --logo-3, the wings
  mint: '#66FFCC',     // --logo-5, the wings' veins and edges
  aqua: '#aeffeb',     // --terminal-text, the wings at their brightest
};
const K = Object.fromEntries(Object.keys(COLORS).map((name, i) => [name, KEYS[i]]));

// prettier-ignore
const MAP = [
  '........................................................................Ld..ld........................................................................',
  '......................................................................LdvddddvdL......................................................................',
  '.....................................................................Ddvvddddvvvd.....................................................................',
  '....................................................................gdvvgddddgvvdgP...................................................................',
  '..................................................................Pgggddgddddggddggg..................................................................',
  '..................................................................ggggvggdvvdggdggggp.................................................................',
  '........................MMMmmmmmttttttttttttttttmmM..............gggggvggggggggggggggP.............MmmtttttttttttttttttmmmmmMMM.......................',
  '..............MMMmmmtttttttttttttttttttttttttdddddvdddddddDD....ddggggvggggggggvgggggdD...DDddddddddddddddtttttttttttttttttttttttttmmmMMM.............',
  '......MMMmmmmmmtttttttttttttttttttttttddddddddddddddddddddddL.ddddggggvddgggggddgggggdddL.dddddddddddddddddddddddttttttttttttttttttttttttmmmmmmMM.....',
  '.MmmmmddttttdttdtttttttttttttttttttvdddddddddddddddvvvvvvdD..Dddddggggddddgggdddvggggdddd...ddvvvvvddddddddddddddddvtttttttttttttttttttttttdtmmmmmmmmM',
  '..Mmmmddddddttdttttttmtttttttttttttttddddddddddddddvvvvvvv...Lddddgggvdddddgddddvggggdddd...DvvvvvvvdddddddddddddtttttttttttttttmmttttttdttddddmmmmM..',
  '......MMdddmmmmmmmtmttttttttttttttttttttdddddddddddddddD.....Lddddggggdddddddddddgggdlddd......dddddddddddddddtttttttttttttttttttttttmmmmmmdmmMM......',
  '............MmmddmtttttttttttttttttttttttttttttdddddL.........dddddgggtddddlddddvggdddddL........LddddddtttttttttttttttttttttttttdtttddmmM............',
  '..................DmmmmtttttttttttttttttttttttmM...............Lddddggtddddldddddgddddd...............MmmtttttttttttttttttttttmmmtmDL.................',
  '.........................MTMmttttttttttttmmM....................ddddddtdddlldddtddddddL...................MmmtttttttttttttmTM.........................',
  '..........................MmtttttttttmmM.......................LLddddggtddddddttgddddd........................MMmmtttttttttmM.........................',
  '........................dmmmmmmmmMM.....................ddvvvddD.dddddgtddddddtggddddL.ddvvvvdD.....................MMmmmmmmmmL.......................',
  '....................................................Mmdddvvddd...Lddddgtddddddtggdgvd...LdddvvddmTM...................................................',
  '..................................................mtttddddddm.....dvgggttdddddtdgggvd....MtddddddttmM.................................................',
  '................................................MttttddddttM......dvggggttddtttgvggvd......mttddddtttm................................................',
  '...............................................mttmmmmtttm.........vggvggtttttggvgvd........MmtttmmmmttM..............................................',
  '.............................................mttmmmmttmM............dvvvggtttggvvvD............MmttmMmttmM............................................',
  '...........................................MmttttttmM................vvvvgggggvvvd...............Mmtttttttm...........................................',
  '..........................................mtttttmm...................Dvvvvggvvvvv...................MmtttttmM.........................................',
  '........................................Mmttmmm........................vvvvvvvvD.......................Mmmttmm........................................',
  '.......................................mmdmM............................Dvvvvd.............................mddmM......................................',
  '......................................ddM..................................D..................................Ddl.....................................',
];

// Empty space on each side of the traced crest, for the streaks
const PAD_SIDE = 22;
const GRID = MAP.map((row) => '.'.repeat(PAD_SIDE) + row + '.'.repeat(PAD_SIDE));

export const meta = {
  slug: 'winged-crest-blocks',
  name: 'Winged Crest (blocks)',
  cols: GRID[0].length, rows: GRID.length, fps: 15,
  palette: palette(Object.values(COLORS)),
};

const BODY = 12;        // columns either side of the center that are the crest's body, not its wings
const GLOW_PERIOD = 5;  // seconds per breath of the wings' glow
const RIPPLE = 0.07;    // how far behind the glow runs per column out from the center
const GLINT_EVERY = 7;  // seconds between glints on the metal
const GLINT_TIME = 1.4; // seconds a glint takes to cross

// Metal, darkest to lightest; white only where the light is strongest, so there's just a little
const METAL_SHADES = ['slate', 'dusty', 'lavender', 'white'];
const WHITE_AT = 1.9; // how lit a cell must be to turn white (0 to about 3)
const METAL = METAL_SHADES.map((name) => K[name]);
const ROOTS_TOP = 7, ROOTS_BOTTOM = 12; // the rows the wing roots span
const BIG_WING_TOP = 6, BIG_WING_BOTTOM = 12; // the rows the two big wings span
const ROOTS_REACH = 42; // past this many columns from the center, the big wings have no metal
// How long the streaks off the big wings' tips are, in columns, when the glow is low, plus how much they
// stretch at its peak
const STREAK_BIG = [12, 10];
const STRIP_ROWS = [-2, 2]; // the faint strips beside each big wing's streak, in rows from it
const STRIP_LENGTH = 0.8;  // and how long they are, compared with the streak
const CROSS_HALF = 9; // how many columns the X's arms take
const CROSS_RISE = 3; // to rise or fall this many rows (the X on each big wing)

export default function create() {
  const { cols, rows } = meta;
  const center = (cols - 1) / 2;
  // The trace, with the grey specks it found out on the big wings (past their metal roots) turned
  // into plain wing
  const at = (x, y) => {
    if (x < 0 || y < 0 || x >= cols || y >= rows) return '.';
    const cell = GRID[y][x];
    const outerWing = y >= BIG_WING_TOP && y <= BIG_WING_BOTTOM && Math.abs(x - center) > ROOTS_REACH;
    if (outerWing && 'ldv'.includes(cell.toLowerCase())) return cell === cell.toLowerCase() ? 't' : 'T';
    return cell;
  };
  // How light a metal cell is (an index into METAL): the trace's own shade, plus light from the top
  // left. On the body it falls off to the right and downward; on the wing roots, which are wide
  // and flat, it falls off from their top edge to their underside.
  const metalShade = (key, x, y) => {
    const base = { v: 0, d: 1, l: 2 }[key];
    const light = Math.abs(x - center) < BODY
      ? ((center - x) / BODY) * 0.9 - (y / rows - 0.4) * 0.8
      : 0.9 - ((y - ROOTS_TOP) / (ROOTS_BOTTOM - ROOTS_TOP)) * 1.8;
    const lit = base + light;
    return lit >= WHITE_AT ? 3 : Math.max(0, Math.min(2, Math.round(lit)));
  };
  const isWing = (x, y) => 'tm'.includes(at(x, y).toLowerCase()) && Math.abs(x - center) >= BODY;
  // A wing cell beside an empty one: the wing's edge. Other cells the trace marked as veins are
  // specks from the source image, drawn as plain wing so the drawn veins read clearly.
  const onRim = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) === '.');

  // The veins on each big wing: a big X of two veins centered on the thickest part of the wing, running out until
  // they meet its edges, plus the node where they cross. Worked out for the left wing and mirrored
  // for the right.
  const veins = new Set(), node = new Set();
  const midY = Math.round((BIG_WING_TOP + BIG_WING_BOTTOM) / 2);
  // Centered on the longest unbroken stretch of the wing's inside along its middle row
  let best = [0, 0];
  for (let x = 0, start = -1; x <= center - BODY; x++) {
    if (at(x, midY) === 't' && x < center - BODY) { if (start < 0) start = x; continue; }
    if (start >= 0 && x - start > best[1] - best[0]) best = [start, x];
    start = -1;
  }
  const midX = Math.round((best[0] + best[1] - 1) / 2);
  const mark = (set, x, y) => {
    x = Math.round(x); y = Math.round(y);
    for (const mx of [x, cols - 1 - x]) if (isWing(mx, y)) set.add(mx + y * cols);
  };
  // Each arm runs out from the center until it leaves the wing, so it joins the edge
  const arm = (dirX, dirY) => {
    for (let step = 0; ; step++) {
      const x = midX + dirX * step, y = Math.round(midY + dirY * (step / CROSS_HALF) * CROSS_RISE);
      if (!isWing(x, y)) break;
      mark(veins, x, y);
    }
  };
  arm(1, 1); arm(1, -1); arm(-1, 1); arm(-1, -1);
  for (const dx of [-1, 0, 1]) mark(node, midX + dx, midY);

  // Where the streaks start: the outermost cell of the left big wing (the right one mirrors it)
  let bigTip = null;
  for (let x = 0; x < center && !bigTip; x++) {
    for (let y = BIG_WING_TOP; y <= BIG_WING_BOTTOM; y++) if (isWing(x, y)) { bigTip = [x, y]; break; }
  }

  // The cells just outside the wings, where their glow spreads
  const halo = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (at(x, y) !== '.') continue;
    let near = false;
    for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -2; dx <= 2 && !near; dx++) near = isWing(x + dx, y + dy);
    if (near) halo.push(x + y * cols);
  }
  const haloSet = new Set(halo);

  // The streaks for this moment, as cell index -> [char, color key]. Each runs out from a tip,
  // solid and bright at first, fading through the see-through blocks; at the peak of the glow it
  // reaches furthest and its first cell flashes white.
  const streaks = new Map();
  const streak = ([tx, ty], stepX, stepY, length, glow) => {
    for (let k = 1; k <= length; k++) {
      const x = Math.round(tx + stepX * k), y = Math.round(ty + stepY * k);
      if (x < 0 || y < 0 || x >= cols || y >= rows || at(x, y) !== '.') continue;
      const f = k / length;
      const look = k === 1 && glow > 0.8 ? ['█', K.white]
        : f < 0.25 ? ['█', K.aqua] : f < 0.5 ? ['▓', K.mint] : f < 0.75 ? ['▒', K.teal] : ['░', K.teal];
      streaks.set(x + y * cols, look);
    }
  };
  // A faint strip: straight out from the outer end of the wing on row y, the faintest blocks only
  // (a little stronger for the first half)
  const strip = (y, side, length) => {
    let x = side === 1 ? 0 : cols - 1;
    while (x >= 0 && x < cols && !isWing(x, y)) x += side;
    if (x < 0 || x >= cols) return;
    for (let k = 1; k <= length; k++) {
      const sx = x - side * k;
      if (sx < 0 || sx >= cols || at(sx, y) !== '.') continue;
      streaks.set(sx + y * cols, [k <= length * 0.5 ? '▒' : '░', K.teal]);
    }
  };
  const drawStreaks = (t) => {
    streaks.clear();
    // The glow out at the wing tips (the same ripple as on the wings)
    const glow = 0.5 + 0.5 * Math.sin((t / GLOW_PERIOD) * TAU - center * RIPPLE);
    const big = STREAK_BIG[0] + STREAK_BIG[1] * glow;
    for (const side of [1, -1]) {
      const mirror = ([x, y]) => [side === 1 ? x : cols - 1 - x, y];
      if (bigTip) {
        for (const dy of STRIP_ROWS) strip(bigTip[1] + dy, side, big * STRIP_LENGTH);
        streak(mirror(bigTip), -side, 0, big, glow);
      }
    }
  };

  return (t) => {
    drawStreaks(t);
    // Where the glint is on its way across the metal, in columns (off the crest between glints)
    const since = t % GLINT_EVERY;
    const glint = since < GLINT_TIME ? center - BODY - 4 + (since / GLINT_TIME) * (2 * BODY + 8) : -Infinity;

    let text = '', color = '';
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const cell = at(x, y);
        // The wings' glow here, 0 to 1, rippling out from the center
        const glow = 0.5 + 0.5 * Math.sin((t / GLOW_PERIOD) * TAU - Math.abs(x - center) * RIPPLE);
        let ch = ' ', co = ' ';
        if (cell === '.') {
          const lit = streaks.get(x + y * cols);
          if (lit) [ch, co] = lit;
          else if (haloSet.has(x + y * cols) && glow > 0.35) { ch = '░'; co = K.teal; }
        } else {
          const key = cell.toLowerCase(), edge = cell !== key;
          const body = Math.abs(x - center) < BODY;
          // The glint: a narrow slanted band of light across the metal and gold
          const lit = Math.abs(x - glint - (y - rows / 2) * 0.5) < 2.5;
          if (key === 'g' || key === 'p') {
            ch = '█'; co = lit || key === 'p' ? K.peach : K.gold;
          } else if ('ldv'.includes(key)) {
            ch = edge ? '▓' : '█';
            co = lit ? K.lavender : METAL[metalShade(key, x, y)];
          } else if (body) {
            ch = '█'; co = K.teal; // a teal inlay in the metal
          } else if (node.has(x + y * cols)) {
            ch = '█'; co = glow > 0.5 ? K.white : K.aqua; // where the veins meet
          } else if (veins.has(x + y * cols)) {
            ch = '█'; co = K.mint; // the X stays mint, so it stands out even when the wing glows
          } else if (edge || (key === 'm' && onRim(x, y))) {
            ch = edge ? '▓' : '█'; co = glow > 0.8 ? K.aqua : K.mint; // the edges glow
          } else {
            ch = glow > 0.55 ? '▓' : '▒'; co = glow > 0.85 ? K.aqua : K.teal; // see-through inside
          }
        }
        text += ch; color += co;
      }
      if (y < rows - 1) { text += '\n'; color += '\n'; }
    }
    return { text, color };
  };
}
