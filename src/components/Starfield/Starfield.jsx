import { useEffect, useRef } from 'react';
import './Starfield.css';
import { prefersReducedMotion } from '../../services/motion';

// ASCII starfield background (based on redesign-references/ascii-starfield.html):
// twinkling stars, two small shaded planets and the odd shooting star, drawn as text on a canvas.
// Fills its parent, uses theme colors, pauses while the tab is hidden and stays still under reduced motion.

const FONT_SIZE = 12;
const LINE = FONT_SIZE * 1.15;
// Twinkling is slow, so a low frame rate looks the same and costs less
const FPS = 12;
// Animation was tuned at 20 fps; scale each step so speeds stay the same at any FPS
const STEP = 20 / FPS;
const STAR_DENSITY = 0.09; // stars per character cell

// Star glyphs from dimmest to brightest (index 0 = invisible)
const GLYPHS = [' ', '.', '·', '+', '*', '✦'];
// Planet shading ramp, dark -> bright
const RAMP = ' .:-=+*#%@';
const LIGHT = [-0.6, -0.45, 0.66]; // upper-left, toward viewer

// Planets: center as a fraction of the grid, radius as a fraction of the smaller side
// (so they shrink on phones). Colors are theme variables; `band` stripes the planet in a
// second color, `ring` gives it a ring in that color.
const PLANETS = [
  { fx: 0.13, fy: 0.74, rf: 0.1, col: '--path', band: '--logo-11' },
  { fx: 0.83, fy: 0.22, rf: 0.07, col: '--logo-4', ring: '--logo-12' },
  { fx: 0.58, fy: 0.9, rf: 0.045, col: '--accent', band: '--logo-7' },
  { fx: 0.4, fy: 0.12, rf: 0.035, col: '--prompt', ring: '--logo-13' },
];

const Starfield = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduced = prefersReducedMotion();

    // Theme colors, read once from the nearest themed ancestor
    const css = getComputedStyle(canvas);
    const v = (name) => css.getPropertyValue(name).trim();
    const colors = {
      star: v('--text'),
      warm: v('--logo-13'),
      cool: v('--logo-1'),
      meteor: v('--text-bright'),
    };
    const planets = PLANETS.map((p) => ({
      ...p,
      col: v(p.col),
      band: p.band && v(p.band),
      ring: p.ring && v(p.ring),
    }));
    const font = `${FONT_SIZE}px ${css.fontFamily}`;

    let W = 0, H = 0, cw = 7, stars = [], meteor = null, t = 0;
    let raf = 0, last = 0;

    const setup = () => {
      const dpr = window.devicePixelRatio || 1;
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = font;
      ctx.textBaseline = 'top';
      cw = ctx.measureText('M').width || 7;
      W = Math.ceil(width / cw);
      H = Math.ceil(height / LINE);

      stars = Array.from({ length: Math.round(W * H * STAR_DENSITY) }, () => {
        const r = Math.random();
        return {
          x: (Math.random() * W) | 0,
          y: (Math.random() * H) | 0,
          ph: Math.random() * Math.PI * 2, // phase offset, so stars don't blink in sync
          sp: 0.3 + Math.random() * 1.2,   // own twinkle speed
          b: 0.3 + Math.random() * 0.7,    // peak brightness
          c: r < 0.15 ? colors.warm : r < 0.3 ? colors.cool : colors.star,
        };
      });
    };

    const put = (x, y, glyph, color, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillText(glyph, x * cw, y * LINE);
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Twinkling stars
      for (const s of stars) {
        const tw = 0.5 + 0.5 * Math.sin(t * s.sp + s.ph);
        const b = s.b * tw * tw; // squared -> longer dim periods
        const gi = Math.min(GLYPHS.length - 1, Math.floor(b * GLYPHS.length));
        if (gi) put(s.x, s.y, GLYPHS[gi], s.c, 0.35 + 0.65 * b);
      }

      // Shaded planets (Lambert lighting on a sphere), drawn over the stars
      for (const p of planets) {
        const r = Math.max(1.5, p.rf * Math.min(H, W * 0.5));
        const cx = p.fx * W, cy = p.fy * H;
        const span = Math.ceil(r * (p.ring ? 4.5 : 2.5));
        for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
          for (let x = Math.floor(cx - span); x <= cx + span; x++) {
            const dx = (x - cx) * 0.5; // characters are ~2x taller than wide
            const dy = y - cy;
            const d2 = dx * dx + dy * dy;

            if (p.ring) {
              const e = (dx / (r * 2)) ** 2 + (dy / (r * 0.42)) ** 2;
              const front = dy >= 0 || d2 >= r * r;
              if (e > 0.55 && e < 1 && front) {
                ctx.clearRect(x * cw, y * LINE, cw, LINE);
                put(x, y, e > 0.8 ? '-' : '=', p.ring, 0.8);
                continue;
              }
            }

            if (d2 < r * r) {
              const z = Math.sqrt(r * r - d2);
              const lum = Math.max(0, (dx * LIGHT[0] + dy * LIGHT[1] + z * LIGHT[2]) / r);
              // Gas-giant stripes: alternate latitude bands take the second color
              const striped = p.band && Math.sin((dy / r) * Math.PI * 2.5) > 0.35;
              ctx.clearRect(x * cw, y * LINE, cw, LINE);
              put(x, y, RAMP[Math.min(RAMP.length - 1, 1 + Math.floor(lum * (RAMP.length - 1)))],
                striped ? p.band : p.col, 0.25 + 0.75 * lum);
            }
          }
        }
      }

      // Occasional shooting star with a fading tail
      if (!reduced) {
        if (!meteor && Math.random() < 0.006 * STEP) {
          meteor = { x: Math.random() * W * 0.7, y: Math.random() * H * 0.3, life: 0 };
        }
        if (meteor) {
          meteor.life += STEP;
          for (let i = 0; i < 8; i++) {
            const x = Math.round(meteor.x + (meteor.life - i) * 1.6);
            const y = Math.round(meteor.y + (meteor.life - i) * 0.5);
            put(x, y, i === 0 ? '*' : '\\', colors.meteor, 1 - i / 8);
          }
          if (meteor.life > 40) meteor = null;
        }
      }
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / FPS) return;
      last = now;
      t += 0.05 * STEP;
      draw();
    };

    const start = () => {
      if (!raf && !reduced && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    const ro = new ResizeObserver(() => {
      setup();
      draw();
    });
    ro.observe(canvas);
    document.addEventListener('visibilitychange', onVisibility);
    start();

    return () => {
      stop();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="starfield" aria-hidden="true" />;
};

export default Starfield;
