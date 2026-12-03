// Steam games, from the site's own /api/steam (see api/steam.mjs; the key stays on the server).

// Fetched once per page load; reopening the tab reuses the same request
let request;

// Resolves to { name, profile, status, playing, top, recent, favorites }, where each list holds
// { name, image, url, recent, total, lastPlayed, achievements: { done, total } | null }
// (playtime in minutes, lastPlayed in unix seconds)
export const fetchSteam = () => {
  request ??= fetch('/api/steam')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .catch((err) => {
      request = undefined; // let the next visit try again
      throw err;
    });
  return request;
};

export const formatPlaytime = (minutes) => (minutes < 60 ? `${minutes}m` : `${(minutes / 60).toFixed(1)}h`);

// "today", "yesterday", "5 days ago", then a date ("Sep 1, 2025")
export const formatLastPlayed = (seconds) => {
  const days = Math.floor((Date.now() / 1000 - seconds) / 86400);
  if (days < 1) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(seconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};
