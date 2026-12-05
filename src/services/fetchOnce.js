// Makes a function that fetches JSON from `url`, once per page load: every call shares the same
// request (so reopening a tab doesn't fetch again), and a failed request is forgotten so the next
// call tries again. `transform` reshapes the JSON before it's handed out.
// With `timeout` (ms), a request that takes longer is given up on and counts as failed.
export const fetchOnce = (url, transform = (json) => json, { timeout } = {}) => {
  let request = null;
  return () => {
    if (!request) {
      // AbortController rather than AbortSignal.timeout, which older Safari lacks
      const controller = timeout ? new AbortController() : null;
      const timer = controller && setTimeout(() => controller.abort(), timeout);
      request = fetch(url, controller ? { signal: controller.signal } : undefined)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then(transform)
        .catch((err) => {
          request = null;
          throw err;
        })
        .finally(() => clearTimeout(timer));
    }
    return request;
  };
};
