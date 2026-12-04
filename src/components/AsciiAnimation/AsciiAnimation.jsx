import { useEffect, useRef } from 'react';
import './AsciiAnimation.css';
import { prefersReducedMotion } from '../../services/motion';

// Each character gets a fixed cell (cells are twice as tall as wide, as the pieces expect),
// so glyphs our fonts lack can't knock the columns out of line the way plain text would
const CELL_W = 8;
const CELL_H = 16;

// Shade blocks are drawn as filled cells so they tile without gaps
const BLOCKS = { '█': 1, '▓': 0.75, '▒': 0.5, '░': 0.25 };

const draw = (ctx, frame, palette, ink, backdrop) => {
  const text = typeof frame === 'string' ? frame : frame.text;
  const colors = typeof frame === 'string' ? '' : frame.color;
  const rows = text.split('\n');
  const colorRows = colors.split('\n');
  // The pieces are made for black: paint it first (unless `backdrop` is off) so blanks and the
  // see-through shade blocks fade to black, not to the terminal's color
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (backdrop) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === ' ') continue;
      ctx.fillStyle = palette[colorRows[y]?.[x]] ?? ink;
      const block = BLOCKS[ch];
      if (block) {
        ctx.globalAlpha = block;
        ctx.fillRect(x * CELL_W, y * CELL_H, CELL_W, CELL_H);
        ctx.globalAlpha = 1;
      } else {
        ctx.fillText(ch, x * CELL_W + CELL_W / 2, y * CELL_H + CELL_H / 2);
      }
    }
  });
};

// Plays an ASCII Magic piece ({ meta, default: create }) at its own frame rate.
// Pauses while scrolled out of view; shows a single still frame when the visitor prefers reduced motion.
// `backdrop`: draw on black (the default), or straight on the terminal when false.
const AsciiAnimation = ({ piece, label, backdrop = true }) => {
  const canvasRef = useRef(null);
  const { cols, rows, fps, palette } = piece.meta;

  useEffect(() => {
    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = cols * CELL_W * dpr;
    canvas.height = rows * CELL_H * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.font = `${CELL_H * 0.85}px Menlo, Consolas, 'DejaVu Sans Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const ink = getComputedStyle(canvas).color;
    const render = piece.default();

    if (prefersReducedMotion()) {
      draw(ctx, render(2), palette, ink, backdrop);
      return undefined;
    }

    let visible = false;
    let raf = 0;
    let last = -Infinity;
    const start = performance.now();
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!visible || now - last < 1000 / fps) return;
      last = now;
      draw(ctx, render((now - start) / 1000), palette, ink, backdrop);
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(canvas);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [piece, backdrop]);

  return (
    <canvas
      ref={canvasRef}
      className="ascii-anim"
      style={{ aspectRatio: `${cols * CELL_W} / ${rows * CELL_H}` }}
      role="img"
      aria-label={label}
    />
  );
};

export default AsciiAnimation;
