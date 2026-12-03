// Scrolls the terminal that contains `el` all the way down (padding included),
// so the newest line never sits flush against the bottom edge.
export const scrollTerminalToBottom = (el) => {
  const terminal = el?.closest('.ide-terminal-body');
  if (terminal) terminal.scrollTop = terminal.scrollHeight;
};

// Scrolls the terminal that contains `el` down just far enough to show el's bottom edge
// (plus the terminal's bottom padding), smoothly unless the reader prefers less motion.
// Never scrolls up, so it doesn't fight a reader who has scrolled further down.
export const scrollTerminalToReveal = (el) => {
  const terminal = el?.closest('.ide-terminal-body');
  if (!terminal) return;
  const padding = parseFloat(getComputedStyle(terminal).paddingBottom) || 0;
  const overflow = el.getBoundingClientRect().bottom + padding - terminal.getBoundingClientRect().bottom;
  if (overflow <= 0) return;
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  terminal.scrollBy({ top: overflow, behavior: smooth ? 'smooth' : 'auto' });
};
