// Whether the visitor asked their system for less motion. Animations check this and show
// their finished state instead (CSS animations use the matching @media query).
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
