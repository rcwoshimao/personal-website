import {
  VscArrowLeft, VscArrowRight, VscChevronDown,
  VscLayout, VscLayoutSidebarLeft, VscLayoutPanel, VscLayoutSidebarRight,
} from 'react-icons/vsc';

// Decorative VS Code title bar; nothing here is interactive
const TitleBar = () => (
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
);

export default TitleBar;
