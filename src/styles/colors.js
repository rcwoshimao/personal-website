// The site's shared colors, defined once. The animated art needs real hex values (it can't read CSS
// variables), so they live here: the art imports them by name, and App turns them into the CSS
// variables (--logo-0 … --logo-15, --muted, ...) that the stylesheets use (see colorVars).
// theme.css holds the rest of the theme, which only the stylesheets use.

// The RC logo's palette, by index: --logo-0 … --logo-15 (art/rcLogo.js refers to them by index)
export const LOGO = [
  '#000000',
  '#00FFFF', //  1 cyan
  '#33FFFF', //  2 bright cyan
  '#66CCCC', //  3 teal
  '#66CCFF', //  4 sky
  '#66FFCC', //  5 sea green
  '#9999CC', //  6 slate violet
  '#99CC99', //  7 matcha
  '#CCCCFF', //  8 lavender
  '#FF00FF', //  9 magenta
  '#FF66CC', // 10 hot pink
  '#FF9999', // 11 salmon / coral
  '#FFCC66', // 12 gold / orange
  '#FFCC99', // 13 peach
  '#FFCCFF', // 14 light pink
  '#FFFF66', // 15 lemon yellow
];

// The logo colors by name, for the art
export const CYAN = LOGO[1];
export const BRIGHT_CYAN = LOGO[2];
export const TEAL = LOGO[3];
export const SKY = LOGO[4];
export const SEA_GREEN = LOGO[5];
export const SLATE = LOGO[6];
export const LAVENDER = LOGO[8];
export const HOT_PINK = LOGO[10];
export const SALMON = LOGO[11];
export const GOLD = LOGO[12];
export const PEACH = LOGO[13];
export const LIGHT_PINK = LOGO[14];
export const LEMON = LOGO[15];

// Theme colors the art shares with the page
export const WHITE = '#ffffff';  // --text-bright
export const MINT = '#aeffeb';   // --terminal-text
export const MUTED = '#9db8d9';  // --muted, dusty blue
export const LILAC = '#e4b0ff';  // --prompt
export const ROSE = '#cb84a7';   // --path
export const BLUE = '#3794ff';   // --ok

// The CSS variables for the colors above, for the site's root element's style
export const colorVars = () => ({
  ...Object.fromEntries(LOGO.map((hex, i) => [`--logo-${i}`, hex])),
  '--text-bright': WHITE,
  '--terminal-text': MINT,
  '--muted': MUTED,
  '--prompt': LILAC,
  '--path': ROSE,
  '--ok': BLUE,
});
