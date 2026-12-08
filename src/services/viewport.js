import { scrollTerminalToShow } from './terminalScroll';

// Keeps the site exactly the size of what's visible, so a phone's on-screen keyboard pushes the site
// up instead of covering it.
//
// Phones don't shrink the page when the keyboard opens: they shrink only the "visual viewport" (the
// part you can see), so a full-height site ends up half under the keyboard. iPhones also scroll the
// whole page up to show the text field, even though this page can't scroll, which leaves an empty gap
// between the site and the keyboard. So: undo that page scroll, and size the site (App.css, .ide) to
// the visual viewport through --app-height / --app-top, then bring the prompt back into view.
export const fitToVisualViewport = () => {
  const vv = window.visualViewport;
  if (!vv) return;
  const root = document.documentElement;
  let frame = 0;

  const sync = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      // While pinch-zoomed the visual viewport is small too, but the site should keep its size
      if (vv.scale > 1.01) {
        root.style.removeProperty('--app-height');
        root.style.removeProperty('--app-top');
        return;
      }
      if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
      root.style.setProperty('--app-height', `${Math.round(vv.height)}px`);
      root.style.setProperty('--app-top', `${Math.round(vv.offsetTop)}px`);
      // The keyboard opened (or closed) while typing: keep the prompt in view
      const field = document.activeElement;
      if (field?.classList?.contains('shell-field')) scrollTerminalToShow(field);
    });
  };

  vv.addEventListener('resize', sync);
  vv.addEventListener('scroll', sync);
  // iPhones can scroll the page after the visual viewport settles, e.g. as the field takes focus
  window.addEventListener('scroll', sync, { passive: true });
  sync();
};
