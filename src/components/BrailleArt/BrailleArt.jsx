import { useEffect, useId, useMemo, useRef } from 'react';
import { usePrinter } from '../../services/usePrinter';
import './BrailleArt.css';

// Each braille character is a 2x4 grid of dots; bit -> [column, row]
const BRAILLE_DOTS = [
  [0x01, 0, 0], [0x02, 0, 1], [0x04, 0, 2], [0x40, 0, 3],
  [0x08, 1, 0], [0x10, 1, 1], [0x20, 1, 2], [0x80, 1, 3],
];

const CELL = 10;

// Normalizes art into lines of [char, colorIndex] pairs.
// Accepts plain braille text, or colored runs (a plain string is uncolored, [text, colorIndex] is colored).
const toCells = (art) =>
  typeof art === 'string'
    ? art.split('\n').filter((l) => l.length).map((l) => [...l].map((ch) => [ch, null]))
    : art.map((runs) =>
        runs.flatMap((run) =>
          typeof run === 'string' ? [...run].map((ch) => [ch, null]) : [...run[0]].map((ch) => [ch, run[1]])
        )
      );

const FULL = 0xff; // ⣿, all 8 dots

// Splits art into single dots, plus "blocks": runs of full ⣿ cells in one color on one line.
// Photo-like art is mostly full cells, so blocks keep it to a few thousand SVG elements, not tens of thousands.
const parse = (art) => {
  const lines = toCells(art);
  const dots = [];
  const blocks = [];
  lines.forEach((line, row) =>
    line.forEach(([ch, color], col) => {
      const bits = ch.codePointAt(0) - 0x2800;
      if (bits <= 0 || bits > 0xff) return;
      if (bits === FULL) {
        const last = blocks[blocks.length - 1];
        if (last && last.row === row && last.col + last.len === col && last.color === color) last.len++;
        else blocks.push({ row, col, len: 1, color });
        return;
      }
      BRAILLE_DOTS.forEach(([bit, dx, dy]) => {
        if (bits & bit) dots.push({ x: col * 2 + dx, y: row * 4 + dy, row, color });
      });
    })
  );
  const blockColors = [...new Set(blocks.map((b) => b.color))];
  const cols = Math.max(...lines.map((l) => l.length)) * 2;
  return { dots, blocks, blockColors, cols, lines: lines.length };
};

// Width over height of the drawn art, for sizing its box
export const brailleAspect = (art, squash = 1) => {
  const lines = toCells(art);
  return (Math.max(...lines.map((l) => l.length)) * 2) / (lines.length * 4 * squash);
};

// Braille text art drawn as SVG dots (fonts render braille at uneven widths), printed one line
// at a time like terminal output. `colors` maps color indexes to CSS colors; `squash` scales the
// vertical dot spacing (fonts usually space braille dots wider than tall).
// `onProgress(shown, done)` fires after each line so the parent can scroll or chain the next part.
// `backdrop`: a color to fill behind the dots, so the terminal doesn't show through the gaps.
// `dot`: dot radius as a share of the dot spacing. Bigger dots cover more of the picture, so it
// looks brighter and fuller; at 0.5 neighboring dots touch.
// `canvas`: draw on a canvas instead, for detailed art with tens of thousands of loose dots, which
// would be too many SVG elements to stay smooth.
const BrailleArt = ({ canvas, ...props }) => (canvas ? <BrailleCanvas {...props} /> : <BrailleSvg {...props} />);

const BrailleSvg = ({ art, colors, label, squash = 1, interval = 8, animate = true, onProgress, className = '', backdrop, dot = 0.4 }) => {
  const { dots, blocks, blockColors, cols, lines } = useMemo(() => parse(art), [art]);
  // Several rows per step: browsers can't run timers fast enough to print one row at a time quickly
  const shown = usePrinter(lines, { interval, step: 5, animate, onProgress });
  const cellY = CELL * squash;
  const r = Math.min(CELL, cellY) * dot;
  const colorStyle = (color) => (color != null ? { fill: colors[color] } : undefined);
  const patternId = `braille-${useId().replace(/:/g, '')}-`;

  return (
    <svg
      className={`braille-art ${className}`}
      viewBox={`0 0 ${cols * CELL} ${lines * 4 * cellY}`}
      role="img"
      aria-label={label}
    >
      {backdrop && <rect width="100%" height="100%" fill={backdrop} />}
      {blocks.length > 0 && (
        <defs>
          {/* One full ⣿ cell of dots per color, tiled across blocks */}
          {blockColors.map((color) => (
            <pattern
              key={color}
              id={patternId + color}
              patternUnits="userSpaceOnUse"
              width={2 * CELL}
              height={4 * cellY}
            >
              {BRAILLE_DOTS.map(([bit, dx, dy]) => (
                <circle key={bit} cx={dx * CELL + CELL / 2} cy={dy * cellY + cellY / 2} r={r} style={colorStyle(color)} />
              ))}
            </pattern>
          ))}
        </defs>
      )}
      {blocks.filter((b) => b.row < shown).map(({ row, col, len, color }) => (
        <rect
          key={`${row}-${col}`}
          x={col * 2 * CELL}
          y={row * 4 * cellY}
          width={len * 2 * CELL}
          height={4 * cellY}
          fill={`url(#${patternId}${color})`}
        />
      ))}
      {dots.filter((d) => d.row < shown).map(({ x, y, color }) => (
        <circle
          key={`${x}-${y}`}
          cx={x * CELL + CELL / 2}
          cy={y * cellY + cellY / 2}
          r={r}
          style={colorStyle(color)}
        />
      ))}
    </svg>
  );
};

// The same art drawn on a canvas, sized to its box on screen (times the screen's pixel density) so
// it stays sharp without a huge bitmap. Rows are drawn as they print; a resize redraws them all.
const BrailleCanvas = ({ art, colors, label, squash = 1, interval = 8, animate = true, onProgress, className = '', backdrop, dot = 0.4 }) => {
  const { dots, blocks, cols, lines } = useMemo(() => parse(art), [art]);
  const shown = usePrinter(lines, { interval, step: 5, animate, onProgress });
  const cellY = CELL * squash;
  const artW = cols * CELL;
  const artH = lines * 4 * cellY;
  const canvasRef = useRef(null);
  const drawn = useRef(0); // rows drawn so far
  const shownRef = useRef(shown);
  shownRef.current = shown;

  // Loose dots and full-cell blocks, as dots grouped by row
  const rows = useMemo(() => {
    const byRow = Array.from({ length: lines }, () => []);
    dots.forEach((d) => byRow[d.row].push(d));
    blocks.forEach(({ row, col, len, color }) => {
      for (let c = col; c < col + len; c++) {
        BRAILLE_DOTS.forEach(([, dx, dy]) => byRow[row].push({ x: c * 2 + dx, y: row * 4 + dy, color }));
      }
    });
    return byRow;
  }, [dots, blocks, lines]);

  const drawRows = (from, to) => {
    const ctx = canvasRef.current.getContext('2d');
    const r = Math.min(CELL, cellY) * dot;
    for (let row = from; row < to; row++) {
      rows[row].forEach(({ x, y, color }) => {
        ctx.fillStyle = color != null ? colors[color] : '#fff';
        ctx.beginPath();
        ctx.arc(x * CELL + CELL / 2, y * cellY + cellY / 2, r, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  };

  // Size the bitmap to the box, then draw the background and every row printed so far
  useEffect(() => {
    const canvas = canvasRef.current;
    const redraw = () => {
      const scale = (canvas.clientWidth * (window.devicePixelRatio || 1)) / artW;
      if (!scale) return;
      canvas.width = Math.round(artW * scale);
      canvas.height = Math.round(artH * scale);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      if (backdrop) {
        ctx.fillStyle = backdrop;
        ctx.fillRect(0, 0, artW, artH);
      }
      drawRows(0, shownRef.current);
      drawn.current = shownRef.current;
    };
    redraw();
    const observer = new ResizeObserver(redraw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [rows, artW, artH, backdrop, dot]); // eslint-disable-line react-hooks/exhaustive-deps

  // Draw newly printed rows
  useEffect(() => {
    if (shown > drawn.current && canvasRef.current.width) {
      drawRows(drawn.current, shown);
      drawn.current = shown;
    }
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps

  return <canvas ref={canvasRef} className={`braille-art ${className}`} role="img" aria-label={label} />;
};

export default BrailleArt;
