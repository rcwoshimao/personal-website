import { VscClose, VscMenu } from 'react-icons/vsc';
import { iconOf, accentOf } from '../Explorer/Explorer';
import { NODES } from '../../data/site';

// The editor's open tabs, by site map id. Home can't be closed. On phones the menu button
// in front opens the explorer drawer.
const Tabs = ({ tabs, active, onSelect, onClose, onMenu }) => (
  <div className="ide-tabs" role="tablist">
    <button className="ide-menu-btn" onClick={onMenu} aria-label="open explorer">
      <VscMenu />
    </button>
    {tabs.map((id) => {
      const node = NODES[id];
      const Icon = iconOf(node);
      return (
        <div
          key={id}
          role="tab"
          aria-selected={active === id}
          className={`ide-tab ${active === id ? 'is-active' : ''}`}
          style={{ '--item-accent': accentOf(id) }}
          onClick={() => onSelect(id)}
        >
          <Icon className="ide-tab-icon" />
          <span>{node.label}</span>
          {id !== 'home' && (
            <button
              className="ide-tab-close"
              onClick={(e) => { e.stopPropagation(); onClose(id); }}
              aria-label={`close ${node.label}`}
            >
              <VscClose />
            </button>
          )}
        </div>
      );
    })}
  </div>
);

export default Tabs;
