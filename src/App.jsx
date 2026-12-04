import { useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
// Theme first, so component styles can override its defaults
import './styles/theme.css';
import SidebarResizer, { SIDEBAR_DEFAULT } from './components/SidebarResizer/SidebarResizer';
import {
  VscHome, VscFolder, VscBook, VscMarkdown, VscClose, VscSourceControl,
  VscRepo, VscChevronRight, VscFileCode, VscMenu,
  VscArrowLeft, VscArrowRight, VscChevronDown, VscError, VscWarning, VscGlobe,
  VscLayout, VscLayoutSidebarLeft, VscLayoutPanel, VscLayoutSidebarRight,
} from 'react-icons/vsc';
import { FaGithub, FaLinkedin, FaFileLines, FaPenNib } from 'react-icons/fa6';
import { SOCIALS } from './data/profile';
import ShellInput from './components/shell/ShellInput';
import StatusKeycast from './components/StatusKeycast/StatusKeycast';
import Starfield from './components/Starfield/Starfield';
import { ShellContext } from './components/shell/shellContext';
import Home from './experiences/home/Home';
import Projects from './experiences/projects/Projects';
import Misc from './experiences/misc/Misc';
import { Courses, Resources } from './experiences/misc/Lists';
import { tagSlug } from './services/tags';
import { BOX_ACCENTS } from './components/SymbolBox/SymbolBox';
import { FONT, fontVars } from './services/fonts';
import { projectsData } from './data/personal-data';
import './App.css';

// Root folder; every node with a `page` flag can be opened as a tab,
// and nodes with an `href` are plain links that open in a new browser tab.
// Node ids double as paths (e.g. projects/solarify).
const TREE = {
  id: 'root', label: 'jiayingchen.dev', icon: VscRepo, children: [
    { id: 'home', label: 'home.exe', icon: VscHome, page: true },
    {
      id: 'projects', label: 'projects/', icon: VscFolder, page: true,
      children: projectsData.map(({ name, link }) => ({
        id: `projects/${tagSlug(name)}`, label: `${tagSlug(name)}.exe`, href: link,
      })),
    },
    {
      id: 'misc', label: 'misc/', icon: VscFolder, page: true, children: [
        { id: 'misc/ucsd-courses', label: 'ucsd-courses.md', icon: VscMarkdown, page: true },
        { id: 'misc/tech-resources', label: 'tech-resources.md', icon: VscMarkdown, page: true },
      ],
    },
    { id: 'blog', label: 'blog.md', icon: VscBook, page: true },
  ],
};

// Icons for the status bar links, by SOCIALS label
const SOCIAL_ICONS = { github: FaGithub, linkedin: FaLinkedin, resume: FaFileLines, blog: FaPenNib };

// Each item (top to bottom) gets the next color of the project boxes, used for its highlight and tab
const NODES = {};
let accentIndex = 0;
const index = (node) => {
  NODES[node.id] = node;
  if (node.id !== 'root') node.accent = BOX_ACCENTS[accentIndex++ % BOX_ACCENTS.length];
  node.children?.forEach(index);
};
index(TREE);

const isOnPath = (id, active) => active === id || active.startsWith(`${id}/`);

const TreeNode = ({ node, active, expanded, onOpen, onToggle, className = '' }) => {
  const Icon = node.icon ?? VscFileCode;
  const isFolder = !!node.children;
  const isOpen = expanded.has(node.id);
  const pathIndex = isFolder ? node.children.findIndex((c) => isOnPath(c.id, active)) : -1;

  const handleClick = () => {
    if (node.page) onOpen(node.id);
    else onToggle(node.id);
  };

  return (
    <li className={`tree-node ${className}`}>
      <div className={`tree-row ${active === node.id ? 'is-active' : ''}`} style={{ '--item-accent': node.accent }}>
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
          <a className="tree-label" href={node.href} target="_blank" rel="noopener noreferrer" title={node.label}>
            <Icon className="tree-icon" />
            <span>{node.label}</span>
          </a>
        ) : (
          <button className="tree-label" onClick={handleClick} title={node.label}>
            <Icon className="tree-icon" />
            <span>{node.label}</span>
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
                className={i === pathIndex ? 'on-path' : i < pathIndex ? 'path-pass' : ''}
              />
            ))}
          </ul>
        </div>
      )}
    </li>
  );
};

const App = () => {
  const [tabs, setTabs] = useState(['home']);
  const [active, setActive] = useState('home');
  const [expanded, setExpanded] = useState(new Set(['root']));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT);

  const open = (id) => {
    if (!tabs.includes(id)) setTabs([...tabs, id]);
    setActive(id);
    if (NODES[id].children) setExpanded(new Set([...expanded, id]));
    setDrawerOpen(false);
  };

  const toggle = (id) => {
    const next = new Set(expanded);
    next.has(id) ? next.delete(id) : next.add(id);
    setExpanded(next);
  };

  const close = (id, e) => {
    e.stopPropagation();
    const i = tabs.indexOf(id);
    const next = tabs.filter((t) => t !== id);
    setTabs(next);
    if (active === id) setActive(next[Math.max(0, i - 1)]);
  };

  // Clicking anywhere in the terminal focuses the prompt, unless the user is selecting text
  const focusShell = (e) => {
    if (window.getSelection()?.toString()) return;
    e.currentTarget.querySelector('.shell-field')?.focus({ preventScroll: true });
  };

  return (
    <div className="ide" style={{ '--sidebar-width': `${sidebarWidth}px`, ...fontVars(FONT) }}>
      <Starfield />
      {/* Decorative VS Code title bar; nothing here is interactive */}
      <header className="ide-titlebar" aria-hidden="true">
        <div className="ide-titlebar-center">
          <VscArrowLeft className="ide-titlebar-icon ide-titlebar-nav" />
          <VscArrowRight className="ide-titlebar-icon ide-titlebar-nav is-dim" />
          <div className="ide-titlebar-search">
            <span>jiayingchen.dev</span>
            <span className="ide-titlebar-search-end">
              <VscChevronDown />
            </span>
          </div>
        </div>
        <div className="ide-titlebar-right">
          <VscLayout className="ide-titlebar-icon" />
          <VscLayoutSidebarLeft className="ide-titlebar-icon" />
          <VscLayoutPanel className="ide-titlebar-icon" />
          <VscLayoutSidebarRight className="ide-titlebar-icon" />
        </div>
      </header>

      <div className="ide-main">
        <nav className={`ide-sidebar ${drawerOpen ? 'is-open' : ''}`}>
          <div className="ide-sidebar-title">EXPLORER</div>
          {/* The branch lines to the open page take that page's color */}
          <ul className="tree" style={{ '--path-accent': NODES[active]?.accent }}>
            <TreeNode
              node={TREE}
              active={active}
              expanded={expanded}
              onOpen={open}
              onToggle={toggle}
            />
          </ul>
        </nav>
        <SidebarResizer width={sidebarWidth} onResize={setSidebarWidth} />
        {drawerOpen && <div className="ide-backdrop" onClick={() => setDrawerOpen(false)} />}

        <section className="ide-editor">
          <div className="ide-tabs" role="tablist">
            <button className="ide-menu-btn" onClick={() => setDrawerOpen(true)} aria-label="open explorer">
              <VscMenu />
            </button>
            {tabs.map((id) => {
              const { label, icon: Icon = VscFileCode } = NODES[id];
              return (
              <div
                key={id}
                role="tab"
                aria-selected={active === id}
                className={`ide-tab ${active === id ? 'is-active' : ''}`}
                style={{ '--item-accent': NODES[id].accent }}
                onClick={() => setActive(id)}
              >
                <Icon className="ide-tab-icon" />
                <span>{label}</span>
                {id !== 'home' && (
                  <button className="ide-tab-close" onClick={(e) => close(id, e)} aria-label={`close ${label}`}>
                    <VscClose />
                  </button>
                )}
              </div>
              );
            })}
          </div>

          <div className="ide-terminal">
            <div className="ide-terminal-header">TERMINAL</div>
            <div className="ide-terminal-body" onClick={focusShell}>
              <ShellContext.Provider value={{ open }}>
                {active === 'home' ? (
                  <Home />
                ) : active === 'projects' ? (
                  <Projects />
                ) : active === 'misc' ? (
                  <Misc />
                ) : active === 'misc/ucsd-courses' ? (
                  <Courses />
                ) : active === 'misc/tech-resources' ? (
                  <Resources />
                ) : active === 'blog' ? (
                  // The blog lives on its own site: ask before opening it
                  <ShellInput key={active} path={active} initial="blog" />
                ) : (
                  <ShellInput key={active} path={active} />
                )}
              </ShellContext.Provider>
            </div>
          </div>
        </section>
      </div>

      {/* VS Code style status bar: decorative items, plus my links, which are real and one click from any page */}
      <footer className="ide-statusbar">
        <span className="ide-status-item ide-status-deco" aria-hidden="true">
          <VscSourceControl />
          main
        </span>
        <span className="ide-status-item ide-status-deco" aria-hidden="true">
          <VscError /> 0
          <VscWarning /> 0
        </span>
        <StatusKeycast />
        <nav className="ide-status-links" aria-label="links">
          {SOCIALS.map(({ label, href }) => {
            const Icon = SOCIAL_ICONS[label];
            return (
              <a key={label} className="ide-status-link" href={href} target="_blank" rel="noopener noreferrer">
                {Icon && <Icon aria-hidden="true" />}
                {label}
              </a>
            );
          })}
        </nav>
        <span className="ide-status-item ide-status-deco" aria-hidden="true">
          <VscGlobe />
          <span className="ide-status-label">Connected to The World</span>
        </span>
      </footer>
      <Analytics />
    </div>
  );
};

export default App;
