// The main font, and the fonts to choose from. To switch, change FONT below to another name
// from FONTS (the dev server updates the page as soon as you save).
//
// Each font carries its own tuning, since a fix for one font looks wrong on another:
//   weight      the weight used for normal text
//   stroke      extra outline that thickens thin strokes ('0px' for none)
//   sizeAdjust  CSS font-size-adjust, evens out small lowercase letters ('none' to leave as is)
// All but GW Monospace load from Google Fonts (index.html); a browser only downloads the one in use.
export const FONT = 'menlo';

export const FONTS = {
  gw: { family: 'GW Monospace', note: 'typewriter, the current look', weight: 700, stroke: '0.15px', sizeAdjust: 'ex-height 0.53' },
  'courier-prime': { family: 'Courier Prime', note: 'typewriter, cleaner and easier to read', weight: 700 },
  jetbrains: { family: 'JetBrains Mono', note: 'the original font, a modern coding font', weight: 500 },
  // Built into Macs, not downloaded: other systems fall back to JetBrains Mono (see fontVars)
  menlo: { family: 'Menlo', note: "the Mac Terminal's font", weight: 400 },
  'ibm-plex': { family: 'IBM Plex Mono', note: 'slightly typewriter-ish, very legible', weight: 500 },
  'space-mono': { family: 'Space Mono', note: 'quirky retro-futuristic', weight: 400 },
  'dm-mono': { family: 'DM Mono', note: 'soft and rounded', weight: 400 },
  geist: { family: 'Geist Mono', note: 'crisp and minimal', weight: 400 },
  vt323: { family: 'VT323', note: 'old terminal pixels', weight: 400, sizeAdjust: 'ex-height 0.55' },
};

// The CSS variables (see theme.css) that put a font to use on the .ide element
export const fontVars = (name) => {
  const { family, weight, stroke = '0px', sizeAdjust = 'none' } = FONTS[name] ?? FONTS[FONT];
  return {
    '--font-mono': `'${family}', 'JetBrains Mono', Menlo, Consolas, monospace`,
    '--font-weight': weight,
    '--font-stroke': stroke,
    '--font-size-adjust': sizeAdjust,
  };
};
