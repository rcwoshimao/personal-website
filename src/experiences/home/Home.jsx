import { useContext, useEffect, useRef, useState } from 'react';
import { ShellContext } from '../../components/shell/shellContext';
import { usePlayOnce } from '../../services/usePlayOnce';
import { useSteps } from '../../services/useSteps';
import { useTyping } from '../../services/useTyping';
import { useFetch } from '../../services/useFetch';
import { useMediaQuery, PHONE } from '../../services/useMediaQuery';
import { prefersReducedMotion } from '../../services/motion';
import { scrollTerminalToReveal, scrollTerminalTo } from '../../services/terminalScroll';
import Prompt from '../../components/Prompt/Prompt';
import ShellInput from '../../components/shell/ShellInput';
import Cmd from '../../components/shell/Cmd';
import DotClock from '../../components/DotClock/DotClock';
import BrailleArt, { brailleAspect } from '../../components/BrailleArt/BrailleArt';
import SymbolBox, { BOX_ACCENTS } from '../../components/SymbolBox/SymbolBox';
import PrintLines from '../../components/PrintLines/PrintLines';
import FetchState from '../../components/FetchState/FetchState';
import ExtLink from '../../components/ExtLink/ExtLink';
import { INFO, INTRO, SOCIALS, TEACHING, TECH_STACK } from '../../data/profile';
import ContributionGraph from '../../components/ContributionGraph/ContributionGraph';
import { projectsData } from '../../data/personal-data';
import ProjectCard from '../../components/ProjectCard/ProjectCard';
import { fetchContributions, GITHUB_URL } from '../../services/github';
import { fetchRecentPosts, formatPostDate, BLOG_URL } from '../../services/blog';
import { LINES as rcLogo, COLORS as rcColors } from './art/rcLogo';
import { LINES as daughter, COLORS as daughterColors } from './art/daughter';
import { LINES as yiyi, COLORS as yiyiColors } from './art/yiyi';
import catComputer from './art/cat_computer.mp4';
import AsciiAnimation from '../../components/AsciiAnimation/AsciiAnimation';
import * as earth from './art/magic/earth-rotating';
import * as galaxy from './art/magic/spiral-galaxy';
import * as hilbert from './art/magic/hilbert-curve';
import * as mandelbrot from './art/magic/mandelbrot-zoom';
import * as star from './art/magic/rotating-star';
import * as swirl from './art/swirl-galaxy';
// The infinity ribbon in shade blocks; './art/infinity-flow' is the same ribbon in line characters
import * as infinity from './art/infinity-blocks';
import * as crest from './art/winged-crest-blocks';

// The sparkles of the dividers between sections, repeated more times than any screen is wide;
// the CSS cuts them off at the terminal's edge
const SPARKLES = Array(12).fill('*ੈ✩‧₊˚༺☆༻*ੈ✩‧₊˚').join(' ');
// The sun sigil in shade blocks; './art/sun-sigil' is the same emblem in characters
import * as sigil from './art/sun-sigil-blocks';
import './Home.css';

const COMMAND = './home.exe';

const BOOT_LINES = [
  { status: 'ok', text: 'mounting /dev/brain' },
  { status: 'ok', text: 'loading coffee.dll' },
  { status: 'ok', text: 'untangling headphones' },
  { status: 'ok', text: 'calibrating vibes', progress: true },
  { status: '>>', text: 'starting home.exe' },
];

const PROGRESS_DOTS = 5;

// How much faster than the shared defaults home prints the first time it plays (typing, boot lines,
// and every section's lines); raise it to speed the whole sequence up, 1 for the original pace
const SPEED = 3;
const fast = (ms) => ms / SPEED;

// Everything on home sits on the terminal's character grid: widths in ch (one character),
// heights in rows (one line), so text and pictures line up like real terminal output.
// The intro frame stretches to fill the screen; its text area is measured (useColumns) and is
// FRAME_COLS characters wide at the narrowest, or however many fit on small screens.
const FRAME_COLS = 68;
// Columns the frame adds around its text area: four of padding on each side (see .home-frame)
const FRAME_PAD = 8;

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

// Links under the intro: big solid buttons (like "see all projects") on one centered row, so a
// visitor can't miss them; on narrow screens they wrap onto more rows, each centered (in the CSS)
const linkLines = () => [
  <span className="home-link-row">
    {SOCIALS.map(({ label, href }) => (
      <ExtLink key={label} className="home-link" href={href}>{label} →</ExtLink>
    ))}
  </span>,
];

// Buttons under the teaching: the resume (from the socials) and every experience (LinkedIn's list)
const RESUME_URL = SOCIALS.find(({ label }) => label === 'resume').href;
const EXPERIENCE_URL = 'https://docs.google.com/document/d/1Yv5ym9m05G0Pq_AWwiIaXIdCLAekrKbW8FzWx8qAxtY/edit?usp=sharing';

// Teaching: per place, a header row (place and dates), the role and skills, then bullet points;
// a blank row between places; then the resume and experience buttons
const teachingLines = () => TEACHING.flatMap(({ org, skills, role, dates, points }, i) => [
  ...(i ? [''] : []),
  <span className="teach-head"><span className="teach-org">{org}</span><span className="teach-dates">{dates}</span></span>,
  <span><span className="teach-role">{role}</span> <span className="teach-skills">· {skills}</span></span>,
  ...points.map((point) => <span className="teach-point">- {point}</span>),
]).concat([
  '',
  <span className="home-button-row">
    <ExtLink className="home-see-all" href={RESUME_URL}>see my resume →</ExtLink>
    <ExtLink className="home-see-all" href={EXPERIENCE_URL}>see all my experiences →</ExtLink>
  </span>,
]);

// Recent blog posts: each one's title (a link) and date, then its summary if it has one. Always ends
// with a link to the whole blog, which is all that shows if the posts couldn't be loaded.
const postLines = (posts = []) => [
  ...posts.flatMap(({ title, date, url, summary }, i) => [
    ...(i ? [''] : []),
    <span className="teach-head post-head">
      <ExtLink href={url}>{title}</ExtLink><span className="teach-dates">{formatPostDate(date)}</span>
    </span>,
    ...(summary ? [<span className="post-summary">{summary}</span>] : []),
  ]),
  ...(posts.length ? [''] : []),
  <ExtLink className="home-see-all" href={BLOG_URL}>read more on the blog →</ExtLink>,
];

// The tech stack as terminal output, like `ls --icons` (eza): the command, then per group a folder
// name and its tools in columns, each a brand-colored icon beside its name; a blank row between
// groups. Printed one group at a time.
const stackFolder = (group) => `${group.toLowerCase().replace(/\s*&\s*/g, '-').replace(/\s+/g, '-')}/`;
const STACK_LINES = [
  ...TECH_STACK.map(({ group, items }) => (
    <section className="stack-group" aria-label={group}>
      <h3 className="stack-dir">{stackFolder(group)}</h3>
      <ul className="stack-list">
        {items.map(({ label, icon: Icon, color }) => (
          <li key={label} className="stack-item" style={{ '--brand': color }}>
            <Icon className="stack-icon" aria-hidden="true" />{label}
          </li>
        ))}
      </ul>
    </section>
  )),
];

// A post counts as new (a pulsing "★ new post" badge) for this many days after its date
const NEW_POST_DAYS = 21;
const isRecent = (date) => {
  const [y, m, d] = date.split('-').map(Number);
  return (Date.now() - new Date(y, m - 1, d)) / 86400000 <= NEW_POST_DAYS;
};

// Featured projects, by name from the projects list, as the same boxes the projects page shows,
// printed one box at a time
const FEATURED = ['Toy Harness', 'System design notes', 'Ground Control'];
const FEATURED_LINES = FEATURED.map((name) => projectsData.find((p) => p.name === name))
  .filter(Boolean)
  .map((project, i) => <ProjectCard project={project} index={i} />);

// Animated pieces from ASCII Magic (MIT, see art/magic/README.md), all by the same artist,
// credited once under the intro frame. Each is drawn in cells twice as tall as wide.
const ART_CREDIT = 'animated ascii art by Kailash · ASCII Magic   → all credits';
const ART_SOURCE = 'https://github.com/kailashsr38/ascii-magic-art/tree/main';
const DAUGHTER_ASPECT = brailleAspect(daughter, 0.83);
const YIYI_ASPECT = brailleAspect(yiyi, 0.83);
const CAT_COMPUTER_ASPECT = 960 / 964; // the video's width over height
const artAspect = ({ meta }) => meta.cols / (2 * meta.rows);

// How tall each side column's pictures stack per unit of width (the sum of height / width).
// The CSS uses these to keep the columns no taller than the middle (see --side in Home.css).
const LEFT_HEIGHT_PER_WIDTH = 1 / DAUGHTER_ASPECT + 1 / artAspect(galaxy) + 1 / artAspect(mandelbrot);
const RIGHT_HEIGHT_PER_WIDTH = 1 / YIYI_ASPECT + 1 / artAspect(hilbert) + 1 / artAspect(earth);

// A short muted video on loop. Pauses while scrolled out of view; when the visitor prefers reduced
// motion it stays on its first frame. `onReady` fires once it can show a frame (or fails to load).
const LoopVideo = ({ src, label, onReady }) => {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    if (prefersReducedMotion()) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);
  return (
    <video ref={ref} className="loop-video" src={src} aria-label={label} role="img"
      muted loop playsInline preload="auto" onLoadedData={onReady} onError={onReady} />
  );
};

// A picture beside the frame: as wide as its column, as tall as its shape needs (rounded to whole rows,
// see .home-side in the CSS). Its space, caption included, is taken from the start so nothing moves
// while home prints; the picture is drawn once `show` is set, the caption once `showCaption` is.
const SidePic = ({ aspect, caption, show, showCaption = show, children }) => (
  <figure className="tile-cat">
    <div className="grid-pic" style={{ '--aspect': aspect }}>{show && children}</div>
    {caption && <figcaption className={showCaption ? 'shown' : undefined}>{caption}</figcaption>}
  </figure>
);

// A divider between sections: a line of sparkles running out to each edge of the terminal, with
// `children` (a piece of art) centered between them if given
const Divider = ({ children }) => (
  <div className="tile-wide home-divider">
    <div className="home-sparkles home-sparkles-left" aria-hidden="true"><span>{SPARKLES}</span></div>
    {children}
    <div className="home-sparkles" aria-hidden="true"><span>{SPARKLES}</span></div>
  </div>
);

const ArtPic =({ piece, show, backdrop }) => (
  <SidePic aspect={artAspect(piece)} show={show}>
    <AsciiAnimation piece={piece} label={`${piece.meta.name}, animated ASCII art`} backdrop={backdrop} />
  </SidePic>
);

// The middle stack (clock, frame, credit) and the two picture columns are different heights: this moves the shorter ones down by
// whole rows so all three are centered on each other (only while they sit side by side, which the CSS
// signals with --center: 1). Returns a callback ref for the grid.
const useCenterRows = () => {
  const [el, setEl] = useState(null);
  useEffect(() => {
    if (!el) return undefined;
    const items = () => [...el.querySelectorAll(':scope > .home-center, :scope > .home-side')];
    const layout = () => {
      const list = items();
      const sideBySide = getComputedStyle(el).getPropertyValue('--center').trim() === '1';
      const row = el.querySelector('.grid-row-probe').getBoundingClientRect().height;
      const rows = list.map((c) => Math.round(c.offsetHeight / row));
      const tallest = Math.max(...rows);
      list.forEach((c, i) => {
        c.style.marginTop = sideBySide ? `calc(${Math.floor((tallest - rows[i]) / 2)} * var(--row))` : '';
      });
    };
    const resize = new ResizeObserver(layout);
    const watch = () => {
      resize.disconnect();
      resize.observe(el);
      items().forEach((c) => resize.observe(c));
    };
    // Columns appear stage by stage: watch new ones as they show up
    const added = new MutationObserver(watch);
    added.observe(el, { childList: true });
    watch();
    return () => {
      resize.disconnect();
      added.disconnect();
    };
  }, [el]);
  return setEl;
};

// Home prints one step at a time, in this order; each step starts once the one before it finishes.
// Some steps bring smaller pieces along with them (noted beside each).
const STEPS = [
  'logo',
  'info',
  'intro',
  'daughter', // also the color strip under the intro
  'yiyi', //     also my daughter's caption
  'art', //      also the links, the art credit and yiyi's caption
  'featured', // also the latest-post line and the infinity divider above it
  'teaching', // also the "see all projects" link
  'github',
  'stack', //    also the sun sigil beside it
  'video', //    the cat under the featured projects
  'blog', //     also the winged crest divider above it
  'prompt', //   also the rotating star divider that ends the page
];

// The outline jump (ShellContext's `jump`) home last scrolled to, so reopening home later doesn't
// scroll to it again
let handledJump = null;

// How long a section just jumped to stays lit up (.is-jumped in App.css)
const JUMP_FLASH_MS = 1700;

const Home = () => {
  const skip = usePlayOnce('home');
  const { open, jump } = useContext(ShellContext);
  // Set once the reader jumps to a section from the outline: whatever is still printing shows at once,
  // so the page stops growing and the section stays where the jump put it
  const [jumped, setJumped] = useState(false);
  const instant = skip || jumped;
  const [jumpTarget, setJumpTarget] = useState(null);
  const command = useTyping(COMMAND, { skip, delay: fast(130), speed: fast(12) });
  const [lines, setLines] = useState(skip ? BOOT_LINES.length : 0);
  const [progress, setProgress] = useState(skip ? PROGRESS_DOTS : 0);
  const { reached, finish, markDone, finishAll, stage, printed } = useSteps(STEPS, skip);
  // Fetched right away, so the graph is usually ready by the time its box prints
  const contrib = useFetch(fetchContributions);
  const blog = useFetch(fetchRecentPosts);
  const latest = blog.data?.[0];
  const [frameRef, cols] = useColumns(FRAME_COLS);
  const heroRef = useCenterRows();
  // Phones leave out the animated art: too small to enjoy there, and each one keeps redrawing
  const showArt = !useMediaQuery(PHONE);

  // Once the command is typed, the boot lines print, the progress line filling in dots
  useEffect(() => {
    if (skip || command.typing) return undefined;

    const timers = [];
    let t = fast(120);
    for (let i = 1; i <= BOOT_LINES.length; i++) {
      t += fast(110);
      // Never fewer lines than already shown (a jump from the outline shows them all at once)
      timers.push(setTimeout(() => setLines((l) => Math.max(l, i)), t));
      // Progress line: print dots one by one at an uneven pace before moving on
      if (BOOT_LINES[i - 1].progress) {
        for (let p = 1; p <= PROGRESS_DOTS; p++) {
          t += fast(30 + Math.random() * 60);
          timers.push(setTimeout(() => setProgress((shown) => Math.max(shown, p)), t));
        }
      }
    }
    return () => timers.forEach(clearTimeout);
  }, [skip, command.typing]);

  const done = lines === BOOT_LINES.length;

  // A section picked in the explorer's outline: show everything right away, then scroll to it
  useEffect(() => {
    if (!jump || jump.at === handledJump) return;
    handledJump = jump.at;
    setJumped(true);
    setLines(BOOT_LINES.length);
    setProgress(PROGRESS_DOTS);
    finishAll();
    setJumpTarget(jump.id);
  }, [jump]);

  // Scrolls once the section is on screen, a frame later so the rest of the page has laid out, and
  // lights it up for a moment so the eye finds it
  useEffect(() => {
    if (!jumpTarget) return;
    const el = document.getElementById(`home-${jumpTarget}`);
    if (!el) return;
    setJumpTarget(null);
    requestAnimationFrame(() => {
      scrollTerminalTo(el);
      el.classList.remove('is-jumped');
      void el.offsetWidth; // restarts the animation when the same section is picked twice
      el.classList.add('is-jumped');
      setTimeout(() => el.classList.remove('is-jumped'), JUMP_FLASH_MS);
    });
  }, [jumpTarget, stage, done]);

  // The cat video's step moves on as soon as its space is on screen, not once the video has
  // downloaded, so a slow connection doesn't hold up the blog posts and the prompt after it
  const videoReached = reached('video');
  useEffect(() => {
    if (videoReached) markDone('video');
  }, [videoReached]);

  // The first time home plays, follow the output down like a real terminal, ending at the live prompt.
  // While the intro prints, only scroll as far as the frame (the pictures beside it already have their
  // space and may reach lower); once the teaching box prints, follow it down to the end.
  // Reopening the tab later shows everything at once from the top, without jumping down.
  const endRef = useRef(null);
  const centerRef = useRef(null);
  useEffect(() => {
    if (!skip) return;
    const terminal = endRef.current?.closest('.ide-terminal-body');
    if (terminal) terminal.scrollTop = 0;
  }, []);
  useEffect(() => {
    if (skip) return;
    const printingIntro = done && !reached('featured');
    // When the layout stacks, the middle column's wrapper has no box of its own (display: contents);
    // follow the whole intro area instead
    const center = centerRef.current;
    const intro = center && getComputedStyle(center).display === 'contents' ? center.parentElement : center;
    scrollTerminalToReveal(printingIntro ? intro : endRef.current);
  }, [command.shown, lines, progress, done, stage, printed, contrib, blog]);

  return (
    <>
      <Prompt path="home" cursor={command.typing || (!done && lines === 0)} status={done ? 'ok' : undefined}>
        {command.shown}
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
            <div ref={heroRef} className="home-hero-grid"
              style={{ '--left-hpw': LEFT_HEIGHT_PER_WIDTH, '--right-hpw': RIGHT_HEIGHT_PER_WIDTH }}>
              <div className="grid-row-probe" aria-hidden="true" />
              {/* The clock, the frame and the art credit stay together in the middle column */}
              <div ref={centerRef} className="home-center">
                <div className="home-clock">
                  <DotClock />
                  {/* A galaxy on each side of the clock, mirror images of each other, hanging off its
                      sides so the clock stays centered */}
                  {showArt && (
                    <>
                      <div className="home-clock-art home-clock-left" style={{ '--aspect': artAspect(swirl) }}>
                        <AsciiAnimation piece={swirl} label="A spiral galaxy, animated ASCII art" backdrop={false} />
                      </div>
                      <div className="home-clock-art home-clock-right" style={{ '--aspect': artAspect(swirl) }}>
                        <AsciiAnimation piece={swirl.mirrored} label="A spiral galaxy, animated ASCII art" backdrop={false} />
                      </div>
                    </>
                  )}
                </div>

                <SymbolBox id="home-whoami" className="tile home-frame" accent={BOX_ACCENTS[0]} title="whoami">
                  <div ref={frameRef} className="home-measure" aria-hidden="true"><span className="grid-probe">0000000000</span></div>
                  <div className="grid-pic home-logo" style={{ marginLeft: centerOffset(LOGO_COLS, cols) }}>
                    <BrailleArt interval={fast(8)} art={rcLogo} colors={rcColors} label="RC logo" squash={0.83} animate={!instant} onProgress={finish('logo')} />
                  </div>
                  {reached('info') && <PrintLines className="home-info" interval={fast(60)} lines={infoLines(cols)} animate={!instant} onProgress={finish('info')} />}
                  {reached('intro') && <PrintLines className="home-intro" interval={fast(60)} lines={introLines(cols)} animate={!instant} onProgress={finish('intro')} />}
                  {reached('daughter') && (
                    <div className="ide-line home-palette" aria-hidden="true">
                      <span className="tile-palette" style={{ marginLeft: centerOffset(PALETTE_COLS, cols) }}>
                        {rcColors.map((c) => <span key={c} style={{ background: c }} />)}
                      </span>
                    </div>
                  )}
                  {reached('art') && <PrintLines className="home-links" interval={fast(60)} lines={linkLines()} animate={!instant} onProgress={finish('art')} />}
                </SymbolBox>

                {/* One credit for the animated art, right under the frame, and a link to every credit (credits.txt) */}
                {showArt && reached('art') && (
                  <div className="ide-line home-credit" style={{ marginLeft: centerOffset(textWidth(ART_CREDIT), cols + FRAME_PAD) }}>
                    animated ascii art by{' '}
                    <ExtLink className="art-credit" href={ART_SOURCE}>Kailash · ASCII Magic</ExtLink>
                    {'   '}
                    <button type="button" className="term-link art-credit" onClick={() => open('credits')}>→ all credits</button>
                  </div>
                )}
              </div>

              {/* Left of the frame: my daughter, then the galaxy and the mandelbrot zoom (on phones,
                  the cats sit side by side under the frame, without the art) */}
              <div className="home-side home-left">
                <SidePic aspect={DAUGHTER_ASPECT} caption="my daughter" show={reached('daughter')} showCaption={reached('yiyi')}>
                  <BrailleArt interval={fast(8)} art={daughter} colors={daughterColors} label="my cat" squash={0.83} backdrop="#000" dot={0.48} animate={!instant} onProgress={finish('daughter')} />
                </SidePic>
                {showArt && <ArtPic piece={galaxy} show={reached('art')} />}
                {showArt && <ArtPic piece={mandelbrot} show={reached('art')} />}
              </div>

              {/* Right of the frame: yiyi, then the hilbert curve and the earth */}
              <div className="home-side home-right">
                <SidePic aspect={YIYI_ASPECT} caption={<>17 years...Not a fan of me. Loved anyways.</>} show={reached('yiyi')} showCaption={reached('art')}>
                  <BrailleArt interval={fast(8)} art={yiyi} colors={yiyiColors} label="Yiyi, my old cat" squash={0.83} backdrop="#000" dot={0.48} animate={!instant} onProgress={finish('yiyi')} />
                </SidePic>
                {showArt && <ArtPic piece={hilbert} show={reached('art')} backdrop={false} />}
                {showArt && <ArtPic piece={earth} show={reached('art')} />}
              </div>
            </div>
          </div>

          {/* Under the intro: one line with my newest post (a link to the blog if the feed can't be
              reached), then the infinity ribbon. The line keeps its row while the feed loads, so
              nothing below it moves when the post appears */}
          {reached('featured') && (
            <div className="tile-wide ide-line home-latest">
              {latest ? (
                <ExtLink className="latest-banner" href={latest.url}>
                  <span className={`latest-badge${isRecent(latest.date) ? ' is-new' : ''}`}>
                    {isRecent(latest.date) ? '★ newest blog post' : 'latest blog post'}
                  </span>
                  <span className="latest-title">{latest.title}</span>
                  <span className="latest-date">{formatPostDate(latest.date)}</span>
                  <span className="latest-arrow" aria-hidden="true">read →</span>
                </ExtLink>
              ) : blog.data || blog.failed ? (
                <ExtLink href={BLOG_URL}>→ read my blog</ExtLink>
              ) : null}
            </div>
          )}
          {showArt && reached('featured') && (
            <Divider>
              <div className="grid-pic home-infinity" style={{ '--aspect': artAspect(infinity) }}>
                <AsciiAnimation piece={infinity} label="An infinity ribbon around a star, animated ASCII art" backdrop={false} />
              </div>
            </Divider>
          )}

          {/* Featured projects in a column on the left; teaching, then github contributions, on the right */}
          {reached('featured') && (
            <div className="tile-wide home-split">
              <div id="home-featured" className="home-featured-col">
                <h2 className="ide-line home-featured-title">Featured Projects</h2>
                {/* Opens the projects tab; the hint teaches the command that does the same */}
                {reached('teaching') && (
                  <div className="ide-line home-all-projects">
                    <button className="home-see-all" onClick={() => open('projects')}>see all projects →</button>
                    <span className="term-comment home-cd-hint"># or type: <Cmd>cd projects</Cmd></span>
                  </div>
                )}
                <PrintLines lines={FEATURED_LINES} interval={fast(120)} animate={!instant} onProgress={finish('featured')}
                  className="card-grid" lineClassName="" />
                {/* A cat at the computer (a looping video) under the projects */}
                {reached('video') && (
                  <figure className="tile-cat home-featured-cat">
                    <div className="grid-pic home-pic" style={{ '--aspect': CAT_COMPUTER_ASPECT }}>
                      <LoopVideo src={catComputer} label="A cat at the computer" />
                    </div>
                  </figure>
                )}
              </div>
              <div className="home-right-col">
                {reached('teaching') && (
                  <SymbolBox id="home-teaching" className="tile" accent={BOX_ACCENTS[1]}
                    title={<h2 className="pbox-title home-box-title">Teaching Experience</h2>}>
                    <PrintLines className="home-teaching" lines={teachingLines()} interval={fast(40)} animate={!instant} onProgress={finish('teaching')} />
                  </SymbolBox>
                )}
                {reached('github') && (
                  <SymbolBox id="home-github" className="tile tile-contrib" accent={BOX_ACCENTS[5]} footer="github" title="github contributions">
                    <FetchState {...contrib} what="contributions from github" error="github: could not load contributions, try again later"
                      animate={!instant} onProgress={finish('github')}>
                      {({ total, weeks }) => (
                        <>
                          <div className="ide-line contrib-total">
                            <ExtLink href={GITHUB_URL}>{total.toLocaleString()}</ExtLink> contributions on GitHub in the last year
                          </div>
                          <ContributionGraph weeks={weeks} animate={!instant} onProgress={finish('github')} />
                        </>
                      )}
                    </FetchState>
                  </SymbolBox>
                )}
                {/* Tech stack under github, the Flame Chaser's sun sigil beside it (on phones, the box alone) */}
                {reached('stack') && (
                  <div className="home-stack-row">
                    <SymbolBox id="home-stack" className="tile" accent={BOX_ACCENTS[4]} footer="tools i reach for" title="tech stack">
                      <PrintLines lines={STACK_LINES} interval={fast(150)} animate={!instant} onProgress={finish('stack')}
                        className="stack-grid" lineClassName="" />
                    </SymbolBox>
                    {showArt && (
                      <div className="grid-pic home-pic home-stack-sigil" style={{ '--aspect': artAspect(sigil) }}>
                        <AsciiAnimation piece={sigil} label="A thorny sun emblem, animated ASCII art" backdrop={false} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* After the projects: Firefly's winged crest between sparkles, then my recent blog posts
              across the whole width. If the feed can't be reached, the box quietly shows just the
              link to the blog */}
          {showArt && reached('blog') && (
            <Divider>
              <div className="grid-pic home-crest" style={{ '--aspect': artAspect(crest) }}>
                <AsciiAnimation piece={crest} label="A winged crest, animated ASCII art" backdrop={false} />
              </div>
            </Divider>
          )}
          {reached('blog') && (
            <SymbolBox id="home-blog" className="tile tile-wide" accent={BOX_ACCENTS[3]} footer="two grains of salt"
              title={<h2 className="pbox-title home-box-title">Recent Posts On My Blog</h2>}>
              {blog.data || blog.failed ? (
                <PrintLines lines={postLines(blog.data ?? undefined)} interval={fast(60)} animate={!instant} onProgress={finish('blog')} />
              ) : (
                <div className="ide-line"><span className="boot-status">[..]</span> fetching recent posts</div>
              )}
            </SymbolBox>
          )}

          {/* The end of the page: the rotating star between sparkles */}
          {showArt && reached('prompt') && (
            <Divider>
              <div className="grid-pic home-end-star" style={{ '--aspect': artAspect(star) }}>
                <AsciiAnimation piece={star} label={`${star.meta.name}, animated ASCII art`} backdrop={false} />
              </div>
            </Divider>
          )}
        </div>
      )}
      {reached('prompt') && <ShellInput path="home" />}
      <div ref={endRef} />
    </>
  );
};

export default Home;
