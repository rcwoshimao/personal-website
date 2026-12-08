import { useState } from 'react';
// Theme first, so component styles can override its defaults
import './styles/theme.css';
import Starfield from './components/Starfield/Starfield';
import TitleBar from './components/TitleBar/TitleBar';
import Explorer from './components/Explorer/Explorer';
import SidebarResizer, { SIDEBAR_DEFAULT } from './components/SidebarResizer/SidebarResizer';
import Tabs from './components/Tabs/Tabs';
import StatusBar from './components/StatusBar/StatusBar';
import ShellInput from './components/shell/ShellInput';
import { ShellContext } from './components/shell/shellContext';
import Home from './experiences/home/Home';
import Projects from './experiences/projects/Projects';
import Misc from './experiences/misc/Misc';
import { Courses, Resources } from './experiences/misc/Lists';
import Credits from './experiences/credits/Credits';
import { NODES } from './data/site';
import { FONT, fontVars } from './services/fonts';
import { colorVars } from './styles/colors';
import { startVisit, recordTab } from './services/visitor';
import { resumeFollowing } from './services/terminalScroll';
import './App.css';

// Starts noticing this visit for the WHOAMI command (all kept in the visitor's own browser)
startVisit();

// What each page of the site map (data/site.js) shows. A page not listed here is a plain terminal.
const PAGES = {
  home: Home,
  projects: Projects,
  misc: Misc,
  'misc/ucsd-courses': Courses,
  'misc/tech-resources': Resources,
  credits: Credits,
};

// Commands that type themselves out when their page opens: the blog lives on its own site, so ask first
const AUTO_COMMANDS = { blog: 'blog' };

const App = () => {
  const [tabs, setTabs] = useState(['home']);
  const [active, setActive] = useState('home');
  // Home starts expanded, so its sections are there to jump to
  const [expanded, setExpanded] = useState(new Set(['root', 'home']));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT);
  const [jump, setJump] = useState(null);

  const open = (id) => {
    recordTab(id);
    resumeFollowing();
    if (!tabs.includes(id)) setTabs([...tabs, id]);
    setActive(id);
    if (NODES[id].children) setExpanded(new Set([...expanded, id]));
    setDrawerOpen(false);
  };

  // A section of home picked in the explorer's outline: show home, and home scrolls to it
  const jumpTo = (id) => {
    if (active !== 'home') open('home');
    setJump({ id, at: Date.now() });
    setDrawerOpen(false);
  };

  const toggle = (id) => {
    const next = new Set(expanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpanded(next);
  };

  const close = (id) => {
    const i = tabs.indexOf(id);
    const next = tabs.filter((t) => t !== id);
    setTabs(next);
    if (active === id) setActive(next[Math.max(0, i - 1)]);
  };

  // Clicking anywhere in the terminal focuses the prompt, unless the user is selecting text. Not on
  // touch screens, where that would pop up the keyboard at every tap: there, tapping the prompt does it
  const focusShell = (e) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.getSelection()?.toString()) return;
    e.currentTarget.querySelector('.shell-field')?.focus({ preventScroll: true });
  };

  const Page = PAGES[active];

  return (
    <div className="ide" style={{ '--sidebar-width': `${sidebarWidth}px`, ...colorVars(), ...fontVars(FONT) }}>
      <Starfield />
      <TitleBar />

      <div className="ide-main">
        <Explorer active={active} expanded={expanded} onOpen={open} onToggle={toggle} onJump={jumpTo} drawerOpen={drawerOpen} />
        <SidebarResizer width={sidebarWidth} onResize={setSidebarWidth} />
        {drawerOpen && <div className="ide-backdrop" onClick={() => setDrawerOpen(false)} />}

        <section className="ide-editor">
          <Tabs tabs={tabs} active={active} onSelect={(id) => { resumeFollowing(); setActive(id); }} onClose={close} onMenu={() => setDrawerOpen(true)} />

          <div className="ide-terminal">
            <div className="ide-terminal-header">TERMINAL</div>
            <div className="ide-terminal-body" onClick={focusShell}>
              <ShellContext.Provider value={{ open, jump, jumpTo }}>
                {Page ? <Page /> : <ShellInput key={active} path={active} initial={AUTO_COMMANDS[active]} />}
              </ShellContext.Provider>
            </div>
          </div>
        </section>
      </div>

      <StatusBar />
    </div>
  );
};

export default App;
