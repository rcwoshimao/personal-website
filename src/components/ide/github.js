// GitHub contribution calendar for the last year.
// GitHub's own API only serves this over GraphQL with a token, which can't live in front-end code,
// so this uses a free public proxy that reads the graph from the profile page (no key needed).
export const GITHUB_USER = 'rcwoshimao';
export const GITHUB_URL = `https://github.com/${GITHUB_USER}`;

const API = `https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`;

// Fetched once per page load; reopening the tab reuses the same request
let request;

// Resolves to { total, weeks }: weeks run Sunday to Saturday, each a list of 7 days
// ({ date, count, level 0-4 }, or null before the first day)
export const fetchContributions = () => {
  request ??= fetch(API)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(({ total, contributions }) => {
      const days = contributions.map((d) => ({ ...d, date: new Date(`${d.date}T00:00`) }));
      const padded = [...Array(days[0].date.getDay()).fill(null), ...days];
      const weeks = [];
      for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));
      return { total: total.lastYear, weeks };
    })
    .catch((err) => {
      request = undefined; // let the next visit try again
      throw err;
    });
  return request;
};
