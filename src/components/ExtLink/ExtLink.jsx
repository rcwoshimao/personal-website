// A link that opens in a new browser tab. `rel` keeps the new tab from reaching back into this one.
// Styled as an accent terminal link unless given another className.
const ExtLink = ({ href, className = 'term-link', children, ...rest }) => (
  <a className={className} href={href} target="_blank" rel="noopener noreferrer" {...rest}>
    {children}
  </a>
);

export default ExtLink;
