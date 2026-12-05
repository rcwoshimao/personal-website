# Context: showing recent blog posts from "Two Grains of Salt"

This repo (the personal website) should show a small "recent blog posts" box on its homepage.
The posts come from a separate blog, **Two Grains of Salt**, at
`https://two-grains-of-salt.vercel.app`. The blog already publishes a feed for this purpose.
**You don't need to change the blog.** All remaining work happens in this repo.

## The feed

```
GET https://two-grains-of-salt.vercel.app/posts.json
```

The feed is a static JSON file, rebuilt automatically every time the blog deploys. It's live now.

### Format

```json
{
  "posts": [
    {
      "title": "On Leading Through Complexity: A Coffee Chat with Principle TPM Patrick S",
      "date": "2026-11-11",
      "url": "https://two-grains-of-salt.vercel.app/post/20261111-patrick-coffee-chat",
      "summary": "A coffee chat with Patrick S, a Principal Technical Program Manager, about ..."
    }
  ]
}
```

| Field     | Always present? | Notes |
|-----------|-----------------|-------|
| `title`   | yes | Plain text. May be non-English (for example, Chinese). |
| `date`    | yes | Publish date, `YYYY-MM-DD`. |
| `url`     | yes | Absolute link to the post on the blog (`/post/<slug>`). |
| `summary` | **no** | Short, one-to-two-sentence description. Plain text. Leave it out of the box if missing. |

- Posts are **newest first**.
- There are **at most 3** posts. The array can be shorter, or empty. Don't assume an exact count.
- Only published posts are included. The feed never contains a post's full text, and none of
  the blog's hidden or draft posts.

### Server behaviour

- `Access-Control-Allow-Origin: *`, so the browser can fetch it from any origin. No credentials
  or API key are needed. Don't send cookies (use the default `credentials: 'same-origin'`, or `omit`).
- `Content-Type: application/json; charset=utf-8`
- `Cache-Control: public, max-age=3600`: browsers reuse their copy for up to an hour. A new
  post can take up to an hour to appear for a returning visitor. That's intended. Don't add
  polling, intervals or cache-busting query strings. Fetch at most once per page load.

## What to build here

A "Recent posts" section on the homepage that:

1. Fetches the feed once when the page loads, in the browser or at build/server time, whichever
   suits this site's framework.
2. Shows, for each post: the title (as a link to `url`), the date, and the summary if present.
3. Has a "Read more on the blog" link to `https://two-grains-of-salt.vercel.app`.
4. Fails quietly: if the request fails, times out (use about a 5-second timeout) or returns
   bad data, hide the section or show a simple link to the blog. Never break the homepage.
5. Shows nothing broken while loading. A small placeholder or nothing at all is fine.

Match the site's existing styles and components. Don't add a library just for this.

## Safety rules (please follow)

The feed comes from another site, so treat it as **untrusted input**:

- Render `title` and `summary` as **text only**: React `{post.title}`, `textContent`, or the
  framework's escaped output. Never use `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, etc.
- Only link to a `url` that starts with `https://two-grains-of-salt.vercel.app/`. Skip any post
  whose URL doesn't.
- Check types before use: `posts` is an array, each `title`/`date`/`url` is a string, and
  `summary` is a string or missing. Ignore anything else.
- Show at most 3 posts even if the feed ever returns more.
- Opening links in a new tab is optional. If you do, add `rel="noopener noreferrer"`.

## Reference implementation (plain JS, adapt to the framework)

```js
const FEED_URL = 'https://two-grains-of-salt.vercel.app/posts.json';
const BLOG_ORIGIN = 'https://two-grains-of-salt.vercel.app/';

export async function getRecentPosts() {
  try {
    const res = await fetch(FEED_URL, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data?.posts)) return [];
    return data.posts
      .filter(
        (p) =>
          typeof p?.title === 'string' &&
          typeof p?.date === 'string' &&
          typeof p?.url === 'string' &&
          p.url.startsWith(BLOG_ORIGIN)
      )
      .slice(0, 3)
      .map((p) => ({
        title: p.title,
        date: p.date,
        url: p.url,
        summary: typeof p.summary === 'string' ? p.summary : undefined,
      }));
  } catch {
    return [];
  }
}
```

Format `date` for display by parsing it as a calendar date, not a UTC timestamp, to avoid
off-by-one-day issues. For example, split on `-` or use `new Date(date + 'T00:00:00')`.

## How to check it

- `curl -i https://two-grains-of-salt.vercel.app/posts.json` returns JSON with
  `access-control-allow-origin: *`.
- The homepage shows up to 3 posts, newest first, each linking to the right blog post.
- With the network blocked (DevTools → offline, or a bad `FEED_URL`), the homepage still loads
  and the section hides or falls back to a plain blog link.
- The browser console shows no CORS errors.
- Only one request to `posts.json` per page load.

## Out of scope

- Changing the blog or its feed. If the format needs to change, that's done in the blog's repo
  (`two-grains-of-salt`, file `scripts/published-posts-plugin.js`).
- Showing full post content. The feed intentionally doesn't include it.
