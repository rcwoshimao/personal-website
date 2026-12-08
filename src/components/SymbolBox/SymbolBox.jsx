import './SymbolBox.css';

// Long runs of border characters; CSS clips them to whatever width/height the box ends up.
// 4000 columns covers a full-width box at the browser's minimum zoom (25%) on very wide screens.
const DASHES = '-+*%$%*+'.repeat(500);
const PIPES = '|\n'.repeat(200);

// The logo's main colors, for giving neighbouring boxes different hover colors
export const BOX_ACCENTS = [1, 14, 11, 10, 15, 13].map((i) => `var(--logo-${i})`);

// The accent for the i-th of a run of boxes, cycling through BOX_ACCENTS
export const accentAt = (i) => BOX_ACCENTS[i % BOX_ACCENTS.length];

// An ssh-keygen "randomart" style box:
// +---[ title ]------+
// |  content         |
// +-------[ footer ]-+
// `title` is text (shown as a heading) or an element to render as given, e.g. a link with the
// pbox-title class. `footer` (text or e.g. a link) is optional.
// `accent` is the border color on hover (any CSS color); defaults to the theme accent.
const SymbolBox = ({ id, title, footer, accent, className = '', children }) => (
  <article id={id} className={`pbox ${className}`} style={accent ? { '--box-accent': accent } : undefined}>
    <div className="pbox-edge">
      <span aria-hidden="true">+--[</span>
      {typeof title === 'string' ? <h2 className="pbox-title">{title}</h2> : title}
      <span aria-hidden="true">]</span>
      <span className="pbox-fill" aria-hidden="true">{DASHES}</span>
      <span aria-hidden="true">+</span>
    </div>

    <div className="pbox-body">
      <span className="pbox-side pbox-side-left" aria-hidden="true">{PIPES}</span>
      <span className="pbox-side pbox-side-right" aria-hidden="true">{PIPES}</span>
      {children}
    </div>

    <div className="pbox-edge">
      <span aria-hidden="true">+</span>
      <span className="pbox-fill" aria-hidden="true">{DASHES}</span>
      {footer ? (
        <>
          <span aria-hidden="true">[</span>
          <span className="pbox-footer">{footer}</span>
          <span aria-hidden="true">]--+</span>
        </>
      ) : (
        <span aria-hidden="true">+</span>
      )}
    </div>
  </article>
);

export default SymbolBox;
