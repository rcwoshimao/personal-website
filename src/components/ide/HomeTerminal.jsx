import { useEffect, useRef, useState } from 'react';
import { usePlayOnce } from './usePlayOnce';
import { scrollTerminalToBottom } from './terminalScroll';
import Prompt from './Prompt';
import ShellInput from './ShellInput';
import DotClock from './DotClock';
import BrailleArt from './BrailleArt';
import SymbolBox, { BOX_ACCENTS } from './SymbolBox';
import PrintLines from './PrintLines';
import { INFO, INTRO, SOCIALS } from './profile';
import ContributionGraph from './ContributionGraph';
import { fetchContributions, GITHUB_URL } from './github';
import { LINES as rcLogo, COLORS as rcColors } from './art/rcLogo';
import { LINES as daughter, COLORS as daughterColors } from './art/daughter';
import { LINES as yiyi, COLORS as yiyiColors } from './art/yiyi';
import AsciiAnimation from './AsciiAnimation';
import * as star from './art/magic/rotating-star';
import * as earth from './art/magic/earth-rotating';
import * as galaxy from './art/magic/spiral-galaxy';
import * as campfire from './art/magic/campfire';
import * as hilbert from './art/magic/hilbert-curve';
import * as mandelbrot from './art/magic/mandelbrot-zoom';
import './HomeTerminal.css';

const COMMAND = './home.exe';

const BOOT_LINES = [
  { status: 'ok', text: 'mounting /dev/brain' },
  { status: 'ok', text: 'loading coffee.dll' },
  { status: 'ok', text: 'untangling headphones' },
  { status: 'ok', text: 'calibrating vibes', progress: true },
  { status: '>>', text: 'starting home.exe' },
];

const PROGRESS_DOTS = 5;

// Everything on home sits on the terminal's character grid: widths in ch (one character),
// heights in rows (one line), so text and pictures line up like real terminal output.
// The intro frame's text area is FRAME_COLS characters wide (see .home-frame in the CSS), or
// however many fit on narrow screens.
const FRAME_COLS = 68;

// Width in grid columns: emoji take two, the invisible emoji variation selector none
const textWidth = (text) =>
  [...text].reduce((w, ch) => w + (ch === '\uFE0F' ? 0 : ch.codePointAt(0) > 0x2500 ? 2 : 1), 0);

// Word-wraps text to `cols` columns, like a terminal would
const wrap = (text, cols) => {
  const lines = [''];
  for (const word of text.split(' ')) {
    const line = lines[lines.length - 1];
    if (line && textWidth(`${line} ${word}`) > cols) lines.push(word);
    else lines[lines.length - 1] = line ? `${line} ${word}` : word;
  }
  return lines;
};

// Left offset that centers something `width` columns wide in `cols`, rounded down to a whole column
const centerOffset = (width, cols) => `${Math.max(0, Math.floor((cols - width) / 2))}ch`;

// key: value rows stay left-aligned among themselves; the block is centered as a whole
const KEY_COLS = 8; // tile-key is 7ch, plus a space
const INFO_COLS = KEY_COLS + Math.max(...INFO.map(([, value]) => textWidth(value)));
const infoLines = (cols) => INFO.map(([key, value]) => (
  <span style={{ marginLeft: centerOffset(INFO_COLS, cols) }}>
    <span className="tile-key">{key}</span> {value}
  </span>
));

const introLines = (cols) => INTRO.flatMap((paragraph) => wrap(paragraph, cols)).map((line) => (
  <span style={{ marginLeft: centerOffset(textWidth(line), cols) }}>{line}</span>
));

// neofetch-style color swatches, two columns each: every color in the logo
const PALETTE_COLS = rcColors.length * 2;

// The logo's size in the frame: LOGO_COLS wide, its height set in the CSS (.home-logo)
const LOGO_COLS = 18;

// How many characters fit across an element, updated as it resizes (a terminal reflowing its text).
// Returns a callback ref, so measuring starts whenever the element shows up.
const useColumns = (fallback) => {
  const [el, setEl] = useState(null);
  const [cols, setCols] = useState(fallback);
  useEffect(() => {
    if (!el) return undefined;
    const measure = () => {
      const charWidth = el.querySelector('.grid-probe').getBoundingClientRect().width / 10;
      // A hair of slack so 68 columns measured as 67.99 still count as 68
      setCols(Math.max(1, Math.floor(el.clientWidth / charWidth + 0.01)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [el]);
  return [setEl, cols];
};

const SOCIAL_LINES = SOCIALS.map(({ label, href }) => (
  <a className="term-link" href={href} target="_blank" rel="noopener noreferrer">→ {label}</a>
));

const CONTRIB_ERROR = [<span className="contrib-error">github: could not load contributions, try again later</span>];

// Animated pieces from ASCII Magic (MIT, see art/magic/README.md), shown without boxes
const ART = [star, earth, galaxy, campfire, hilbert, mandelbrot];
const ART_SITE = 'https://www.ascii-magic.com/ascii';

// Dashboard parts print in order: logo, info, intro, then the color strip with the clock and
// cat, yiyi, links, contributions, then the art and the prompt together
const LAST_STAGE = 7;

const HomeTerminal = () => {
  const skip = usePlayOnce('home');
  const [typed, setTyped] = useState(skip ? COMMAND.length : 0);
  const [lines, setLines] = useState(skip ? BOOT_LINES.length : 0);
  const [progress, setProgress] = useState(skip ? PROGRESS_DOTS : 0);
  const [stage, setStage] = useState(skip ? LAST_STAGE : 0);
  const [printed, setPrinted] = useState(0);
  const [contrib, setContrib] = useState(null);
  const [contribFailed, setContribFailed] = useState(false);
  const [frameRef, cols] = useColumns(FRAME_COLS);

  // Start fetching right away so the graph is usually ready by the time its box prints
  useEffect(() => {
    let live = true;
    fetchContributions()
      .then((d) => live && setContrib(d))
      .catch(() => live && setContribFailed(true));
    return () => { live = false; };
  }, []);

  // Progress handler for stage n: counts printed lines (for scrolling) and moves on when complete
  const advance = (n) => (_, complete) => {
    setPrinted((p) => p + 1);
    if (complete) setStage((s) => Math.max(s, n + 1));
  };

  useEffect(() => {
    if (skip) return;

    const timers = [];
    let t = 300;
    for (let i = 1; i <= COMMAND.length; i++) {
      t += 45;
      timers.push(setTimeout(() => setTyped(i), t));
    }
    t += 250;
    for (let i = 1; i <= BOOT_LINES.length; i++) {
      t += 110;
      timers.push(setTimeout(() => setLines(i), t));
      // Progress line: print dots one by one at an uneven pace before moving on
      if (BOOT_LINES[i - 1].progress) {
        for (let p = 1; p <= PROGRESS_DOTS; p++) {
          t += 30 + Math.random() * 60;
          timers.push(setTimeout(() => setProgress(p), t));
        }
      }
    }
    return () => timers.forEach(clearTimeout);
  }, [skip]);

  const typing = typed < COMMAND.length;
  const done = lines === BOOT_LINES.length;

  // Follow the boot output down like a real terminal, ending at the live prompt
  const endRef = useRef(null);
  useEffect(() => {
    scrollTerminalToBottom(endRef.current);
  }, [typed, lines, progress, done, stage, printed, contrib, contribFailed]);

  return (
    <>
      <Prompt path="home" cursor={typing || (!done && lines === 0)} status={done ? 'ok' : undefined}>
        {COMMAND.slice(0, typed)}
      </Prompt>

      {BOOT_LINES.slice(0, lines).map(({ status, text, progress: isProgress }) => {
        const loading = isProgress && progress < PROGRESS_DOTS;
        return (
          <div key={text} className="ide-line">
            <span className="boot-status">[{loading ? '..' : status}]</span> {text}
            {isProgress && ` ${'.'.repeat(progress)} ${Math.round((progress / PROGRESS_DOTS) * 100)}%`}
          </div>
        );
      })}

      {done && (
        <div className="tiles home-tiles">
          {/* The intro frame in the middle, the clock and my cat on either side of it */}
          <div className="tile-wide home-hero">
            <div className="home-hero-grid">
              <SymbolBox className="tile home-frame" accent={BOX_ACCENTS[0]} title={<h2 className="pbox-title">whoami</h2>}>
                <div ref={frameRef} className="home-measure" aria-hidden="true"><span className="grid-probe">0000000000</span></div>
                <div className="grid-pic home-logo" style={{ marginLeft: centerOffset(LOGO_COLS, cols) }}>
                  <BrailleArt art={rcLogo} colors={rcColors} label="RC logo" squash={0.83} animate={!skip} onProgress={advance(0)} />
                </div>
                {stage >= 1 && <PrintLines className="home-info" lines={infoLines(cols)} animate={!skip} onProgress={advance(1)} />}
                {stage >= 2 && <PrintLines className="home-intro" lines={introLines(cols)} animate={!skip} onProgress={advance(2)} />}
                {stage >= 3 && (
                  <div className="ide-line home-palette" aria-hidden="true">
                    <span className="tile-palette" style={{ marginLeft: centerOffset(PALETTE_COLS, cols) }}>
                      {rcColors.map((c) => <span key={c} style={{ background: c }} />)}
                    </span>
                  </div>
                )}
              </SymbolBox>

              {stage >= 3 && (
                <>
                  <div className="home-clock"><DotClock /></div>
                  <figure className="tile-cat home-daughter">
                    <div className="grid-pic">
                      <BrailleArt art={daughter} colors={daughterColors} label="my cat" squash={0.83} animate={!skip} onProgress={advance(3)} />
                    </div>
                    {stage >= 4 && <figcaption>my daughter</figcaption>}
                  </figure>
                </>
              )}
            </div>
          </div>

          {stage >= 4 && (
            <figure className="tile-wide tile-cat home-yiyi">
              <div className="grid-pic">
                <BrailleArt art={yiyi} colors={yiyiColors} label="Yiyi, my old cat" squash={0.83} animate={!skip} onProgress={advance(4)} />
              </div>
              {stage >= 5 && <figcaption>17 years. Not a fan of me.<br />Loved anyway.</figcaption>}
            </figure>
          )}

          {stage >= 5 && (
            <SymbolBox className="tile tile-wide" accent={BOX_ACCENTS[2]} title={<h2 className="pbox-title">links</h2>}>
              <PrintLines lines={SOCIAL_LINES} interval={120} animate={!skip} onProgress={advance(5)} />
            </SymbolBox>
          )}

          {stage >= 6 && (
            <SymbolBox className="tile tile-wide tile-contrib" accent={BOX_ACCENTS[5]} title={<h2 className="pbox-title">contributions</h2>}>
              {contrib ? (
                <>
                  <div className="ide-line contrib-total">
                    <a className="term-link" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                      {contrib.total.toLocaleString()}
                    </a> contributions in the last year
                  </div>
                  <ContributionGraph weeks={contrib.weeks} animate={!skip} onProgress={advance(6)} />
                </>
              ) : contribFailed ? (
                <PrintLines lines={CONTRIB_ERROR} animate={!skip} onProgress={advance(6)} />
              ) : (
                <div className="ide-line"><span className="boot-status">[..]</span> fetching contributions from github</div>
              )}
            </SymbolBox>
          )}

          {stage >= 7 && (
            <div className="art-tiles">
              {ART.map((piece) => (
                <figure key={piece.meta.slug} className="tile-cat">
                  <div className="grid-pic">
                    <AsciiAnimation piece={piece} label={`${piece.meta.name}, animated ASCII art`} />
                  </div>
                  <figcaption>
                    {piece.meta.name.toLowerCase()}
                    <br />
                    art by{' '}
                    <a className="art-credit" href={`${ART_SITE}/${piece.meta.slug}`} target="_blank" rel="noopener noreferrer">
                      Kailash · ASCII Magic
                    </a>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      )}
      {stage >= 7 && <ShellInput path="home" />}
      <div ref={endRef} />
    </>
  );
};

export default HomeTerminal;
