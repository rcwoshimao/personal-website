import { useEffect, useState } from 'react';

// Types `text` out one character at a time, like a command being entered at the prompt.
// It waits `delay` ms before the first character, then `speed` ms per character; it doesn't
// start until `start` is true, and with `skip` the text is typed out from the beginning.
//
// Returns { shown, typing, restart }: the part typed so far, whether it's still going, and
// restart({ instant }) to type it again from scratch (or show it at once) after `text` changes.
export const useTyping = (text, { skip = false, start = true, delay = 80, speed = 12 } = {}) => {
  // Infinity stands for "all of it", whatever the text currently is
  const [typed, setTyped] = useState(skip ? Infinity : 0);
  const typing = typed < text.length;

  useEffect(() => {
    if (!start || !typing) return undefined;
    const id = setTimeout(() => setTyped(typed + 1), typed === 0 ? delay : speed);
    return () => clearTimeout(id);
  }, [start, typed, typing, delay, speed]);

  const restart = ({ instant = false } = {}) => setTyped(instant ? Infinity : 0);

  return { shown: text.slice(0, typed), typing, restart };
};
