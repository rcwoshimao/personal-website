import SymbolBox, { accentAt } from '../../components/SymbolBox/SymbolBox';
import ExtLink from '../../components/ExtLink/ExtLink';
import { ListPage } from '../misc/Lists';
import { credits, creditsIntro } from '../../data/credits';
import '../misc/Lists.css';

// credits.txt, at the root of the site: who made the art and the tools behind it (data/credits.js),
// one box per section, printed like the misc pages
const blocks = [
  <p key="intro" className="tile tile-wide doc-intro">{creditsIntro}</p>,
  ...credits.map(({ title, items }, i) => (
    <SymbolBox key={title} className="tile tile-wide" accent={accentAt(i)} title={title}>
      <ul className="doc-links">
        {items.map(({ name, href, note }) => (
          <li key={name}>
            {href ? <ExtLink href={href} className="credit-name">→ {name}</ExtLink> : <span className="credit-name">→ {name}</span>}
            {note && <span className="credit-note"> {note}</span>}
          </li>
        ))}
      </ul>
    </SymbolBox>
  )),
];

const Credits = () => <ListPage id="credits" file="credits.txt" blocks={blocks} path="" />;

export default Credits;
