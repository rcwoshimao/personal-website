import { tagSlug } from '../../services/tags';
import SymbolBox, { BOX_ACCENTS } from '../SymbolBox/SymbolBox';
import './ProjectCard.css';

// A project in a symbol box: gif, description, date and tags, with a "view project" link in the footer.
// On desktop the title link stretches over the whole box (tag buttons sit above it so they stay
// clickable); on touch screens only the title and "view project" open it, to avoid misclicks while scrolling.
const ProjectCard = ({ project, index = 0, activeTag, onTag }) => {
  const { image, name, shortDescription, link, keywords = [], time } = project;

  return (
    <SymbolBox
      footer={
        // The title is the link screen readers and the keyboard use; this one is for the eyes and fingers
        <a className="pbox-view" href={link} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
          view project →
        </a>
      }
      accent={BOX_ACCENTS[index % BOX_ACCENTS.length]}
      title={
        <a className="pbox-title" href={link} target="_blank" rel="noopener noreferrer">
          {name}
        </a>
      }
    >
      {image ? (
        <img className="pbox-img" src={image} alt="" loading="lazy" />
      ) : (
        <div className="pbox-img is-blank" aria-hidden="true" />
      )}
      <p className="pbox-desc">{shortDescription}</p>
      <p className="pbox-tags">
        {time && <span className="pbox-time">{time}</span>}
        {/* Tags filter the list when there is one (onTag); otherwise they're plain labels */}
        {keywords.map((k) =>
          onTag ? (
            <button
              key={k}
              className={`pbox-tag ${activeTag === k ? 'is-active' : ''}`}
              onClick={() => onTag(k)}
            >
              #{tagSlug(k)}
            </button>
          ) : (
            <span key={k} className="pbox-tag">#{tagSlug(k)}</span>
          )
        )}
      </p>
    </SymbolBox>
  );
};

export default ProjectCard;
