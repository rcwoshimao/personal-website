// Makes a function that fetches JSON from `url`, once per page load: every call shares the same
// request (so reopening a tab doesn't fetch again), and a failed request is forgotten so the next
// call tries again. `transform` reshapes the JSON before it's handed out.
export const fetchOnce = (url, transform = (json) => json) => {
  let request = null;
  return () => {
    if (!request) {
      request = fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then(transform)
        .catch((err) => {
          request = null;
          throw err;
        });
    }
    return request;
  };
};
