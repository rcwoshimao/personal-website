// Steam games, from the site's own /api/steam (see functions/api/steam.js; the key stays on the server).
import { fetchOnce } from './fetchOnce';

// Resolves to { name, profile, status, playing, favorites, recent }, where each list holds
// { name, image, url, recent, total, lastPlayed, achievements: { done, total } | null }
// (playtime in minutes, lastPlayed in unix seconds)
export const fetchSteam = fetchOnce('/api/steam');

export const formatPlaytime = (minutes) => (minutes < 60 ? `${minutes}m` : `${(minutes / 60).toFixed(1)}h`);

// "today", "yesterday", "5 days ago", then a date ("Sep 1, 2025")
export const formatLastPlayed = (seconds) => {
  const days = Math.floor((Date.now() / 1000 - seconds) / 86400);
  if (days < 1) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(seconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};
