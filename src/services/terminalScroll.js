import { prefersReducedMotion } from './motion';

// Pages follow their output down as it prints. Once the reader scrolls the terminal themselves (a
// touch or the mouse wheel), following stops, so it never fights their finger; it starts again when
// they run a command or open a page (resumeFollowing). Fighting the reader is worst on phones,
// where each automatic scroll cancels the swipe in progress.
let readerScrolled = false;
const watched = new WeakSet();
const watch = (terminal) => {
  if (watched.has(terminal)) return;
  watched.add(terminal);
  const stop = () => { readerScrolled = true; };
  terminal.addEventListener('touchstart', stop, { passive: true });
  terminal.addEventListener('wheel', stop, { passive: true });
};
export const resumeFollowing = () => { readerScrolled = false; };

// Smooth scrolling animates over several frames, during which a phone ignores the reader's swipe
const smooth = () => !prefersReducedMotion() && !window.matchMedia('(pointer: coarse)').matches;

// Scrolls the terminal that contains `el` all the way down (padding included),
// so the newest line never sits flush against the bottom edge.
// Does nothing once the reader has scrolled themselves (see above).
export const scrollTerminalToBottom = (el) => {
  const terminal = el?.closest('.ide-terminal-body');
  if (!terminal) return;
  watch(terminal);
  if (!readerScrolled) terminal.scrollTop = terminal.scrollHeight;
};

// Scrolls the terminal that contains `el` down just far enough to show el's bottom edge
// (plus the terminal's bottom padding), smoothly unless the reader prefers less motion.
// Never scrolls up, so it doesn't fight a reader who has scrolled further down, and does nothing once
// the reader has scrolled themselves (see above).
export const scrollTerminalToReveal = (el) => {
  const terminal = el?.closest('.ide-terminal-body');
  if (!terminal) return;
  watch(terminal);
  if (readerScrolled) return;
  const padding = parseFloat(getComputedStyle(terminal).paddingBottom) || 0;
  const overflow = el.getBoundingClientRect().bottom + padding - terminal.getBoundingClientRect().bottom;
  if (overflow <= 0) return;
  terminal.scrollBy({ top: overflow, behavior: smooth() ? 'smooth' : 'auto' });
};

// Stops following the output, as if the reader had scrolled themselves (e.g. they jumped to a section)
export const stopFollowing = () => { readerScrolled = true; };

// Scrolls the terminal that contains `el` so el's top sits near the terminal's top edge, and stops
// following the output so the page doesn't pull the reader back down. For jumping to a section.
export const scrollTerminalTo = (el) => {
  const terminal = el?.closest('.ide-terminal-body');
  if (!terminal) return;
  watch(terminal);
  stopFollowing();
  const top = el.getBoundingClientRect().top - terminal.getBoundingClientRect().top + terminal.scrollTop - 8;
  terminal.scrollTo({ top: Math.max(0, top), behavior: smooth() ? 'smooth' : 'auto' });
};

// Scrolls only the terminal (never the page) the least amount that brings `el` fully into view,
// whether or not the reader has scrolled. For the prompt once a phone's keyboard opens: scrolling the
// page itself instead is what leaves a gap between the site and the keyboard on iPhones.
export const scrollTerminalToShow = (el) => {
  const terminal = el?.closest('.ide-terminal-body');
  if (!terminal) return;
  const box = terminal.getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  const padding = parseFloat(getComputedStyle(terminal).paddingBottom) || 0;
  if (rect.bottom + padding > box.bottom) terminal.scrollTop += rect.bottom + padding - box.bottom;
  else if (rect.top < box.top) terminal.scrollTop -= box.top - rect.top;
};
