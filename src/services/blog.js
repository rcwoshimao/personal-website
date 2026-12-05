import { fetchOnce } from './fetchOnce';

// The latest posts from my blog, Two Grains of Salt. The blog writes this feed every time it
// deploys (see its scripts/published-posts-plugin.js) and lets any site read it.
export const BLOG_URL = 'https://two-grains-of-salt.vercel.app/';
const FEED = `${BLOG_URL}posts.json`;
const MAX_POSTS = 3;

// The feed comes from another site, so only trust what has the expected shape: posts with a
// string title, date and url, linking back to the blog. Titles and summaries are only ever
// shown as text.
const isPost = (p) =>
  typeof p?.title === 'string' && typeof p.date === 'string' &&
  typeof p.url === 'string' && p.url.startsWith(BLOG_URL);

// Resolves to up to 3 posts, newest first: { title, date, url, summary? }
export const fetchRecentPosts = fetchOnce(FEED, (json) => {
  if (!Array.isArray(json?.posts)) throw new Error('unexpected feed');
  return json.posts.filter(isPost).slice(0, MAX_POSTS).map(({ title, date, url, summary }) => ({
    title, date, url, summary: typeof summary === 'string' ? summary : undefined,
  }));
}, { timeout: 5000 });

// "2026-11-11" → "Nov 11, 2026", read as a calendar date so no time zone can shift the day
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const formatPostDate = (date) => {
  const [y, m, d] = date.split('-').map(Number);
  return MONTHS[m - 1] && d ? `${MONTHS[m - 1]} ${d}, ${y}` : date;
};
