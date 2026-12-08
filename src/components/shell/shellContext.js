import { createContext } from 'react';

// What terminal commands can do to the UI; provided by App.
//   open(id): open a page as a tab (e.g. 'projects')
//   jumpTo(section): open home and scroll to one of its sections (e.g. 'blog')
//   jump:     the latest section of home picked in the explorer's outline, as { id, at } (`at` makes
//             picking the same section twice a new request), or null
export const ShellContext = createContext({ open: () => {}, jumpTo: () => {}, jump: null });
