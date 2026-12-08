import {
  VscHome, VscFolder, VscBook, VscMarkdown, VscRepo, VscChevronRight, VscFileCode, VscFile, VscTerminal,
} from 'react-icons/vsc';
import ExtLink from '../ExtLink/ExtLink';
import { accentAt } from '../SymbolBox/SymbolBox';
import { SITE, NODES } from '../../data/site';

// The icon for a node of the site map: a few have their own, the rest go by kind
const OWN_ICONS = { root: VscRepo, home: VscHome, blog: VscBook };
export const iconOf = (node) =>
  OWN_ICONS[node.id] ?? (node.label.endsWith('.sh') ? VscTerminal : null) ??
  (node.children ? VscFolder : node.label.endsWith('.md') ? VscMarkdown : node.label.endsWith('.txt') ? VscFile : VscFileCode);

// Each item (top to bottom) gets the next color of the project boxes, used for its highlight and tab,
// unless it has its own color here. Home's sections count on their own, so the items after them keep
// their colors.
const OWN_ACCENTS = { misc: 'var(--logo-12)' };
const ACCENTS = {};
const nodes = Object.values(NODES).filter(({ id }) => id !== 'root');
nodes.filter((n) => !n.section).forEach(({ id }, i) => { ACCENTS[id] = OWN_ACCENTS[id] ?? accentAt(i); });
nodes.filter((n) => n.section).forEach(({ id }, i) => { ACCENTS[id] = accentAt(i); });
export const accentOf = (id) => ACCENTS[id];

const isOnPath = (id, active) => active === id || active.startsWith(`${id}/`);

const TreeNode = ({ node, active, expanded, onOpen, onToggle, onJump, className = '' }) => {
  const Icon = iconOf(node);
  const isFolder = !!node.children;
  const isOpen = expanded.has(node.id);
  const pathIndex = isFolder ? node.children.findIndex((c) => isOnPath(c.id, active)) : -1;
  const label = (
    <>
      <Icon className="tree-icon" />
      <span>{node.label}</span>
    </>
  );

  return (
    <li className={`tree-node ${className}`}>
      <div className={`tree-row ${active === node.id ? 'is-active' : ''}`} style={{ '--item-accent': accentOf(node.id) }}>
        {isFolder && (
          <button
            className={`tree-chevron ${isOpen ? 'is-open' : ''}`}
            onClick={() => onToggle(node.id)}
            aria-label={`${isOpen ? 'collapse' : 'expand'} ${node.label}`}
            aria-expanded={isOpen}
          >
            <VscChevronRight />
          </button>
        )}
        {node.href ? (
          <ExtLink className="tree-label" href={node.href} title={node.label}>{label}</ExtLink>
        ) : (
          <button
            className="tree-label"
            onClick={() => (node.section ? onJump(node.section) : (node.page ? onOpen : onToggle)(node.id))}
            title={node.section ? `jump to ${node.label}` : node.label}
          >
            {label}
          </button>
        )}
      </div>

      {isFolder && (
        <div className={`tree-collapse ${isOpen ? 'is-open' : ''}`}>
          <ul className="tree-children">
            {node.children.map((child, i) => (
              <TreeNode
                key={child.id}
                node={child}
                active={active}
                expanded={expanded}
                onOpen={onOpen}
                onToggle={onToggle}
                onJump={onJump}
                className={i === pathIndex ? 'on-path' : i < pathIndex ? 'path-pass' : ''}
              />
            ))}
          </ul>
        </div>
      )}
    </li>
  );
};

// The sidebar's file tree: pages open as tabs, folders expand, links open in a new browser tab.
// Home's sections scroll home to them. On phones it's a drawer, shown while `drawerOpen`.
const Explorer = ({ active, expanded, onOpen, onToggle, onJump, drawerOpen }) => (
  <nav className={`ide-sidebar ${drawerOpen ? 'is-open' : ''}`}>
    <div className="ide-sidebar-title">EXPLORER</div>
    {/* The branch lines to the open page take that page's color */}
    <ul className="tree" style={{ '--path-accent': accentOf(active) }}>
      <TreeNode node={SITE} active={active} expanded={expanded} onOpen={onOpen} onToggle={onToggle} onJump={onJump} />
    </ul>
  </nav>
);

export default Explorer;
