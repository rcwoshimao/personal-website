import { useEffect, useState } from 'react';

// Phone-sized screens: the same breakpoint where the explorer turns into a drawer (App.css)
export const PHONE = '(max-width: 640px)';

// Whether a CSS media query matches, kept up to date as the window resizes or rotates
export const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    // Safari before 14 only has the older addListener
    if (mq.addEventListener) mq.addEventListener('change', update);
    else mq.addListener(update);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', update);
      else mq.removeListener(update);
    };
  }, [query]);
  return matches;
};
