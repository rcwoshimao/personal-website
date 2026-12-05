import { VscSourceControl, VscError, VscWarning, VscGlobe } from 'react-icons/vsc';
import { FaGithub, FaLinkedin, FaFileLines, FaPenNib } from 'react-icons/fa6';
import ExtLink from '../ExtLink/ExtLink';
import StatusKeycast from '../StatusKeycast/StatusKeycast';
import { SOCIALS } from '../../data/profile';

// Icons for the links, by SOCIALS label
const SOCIAL_ICONS = { github: FaGithub, linkedin: FaLinkedin, resume: FaFileLines, blog: FaPenNib };

// VS Code style status bar: decorative items, plus my links, which are real and one click from any page
const StatusBar = () => (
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
          <ExtLink key={label} className="ide-status-link" href={href}>
            {Icon && <Icon aria-hidden="true" />}
            {label}
          </ExtLink>
        );
      })}
    </nav>
    <span className="ide-status-item ide-status-deco" aria-hidden="true">
      <VscGlobe />
      <span className="ide-status-label">Connected to The World</span>
    </span>
  </footer>
);

export default StatusBar;
