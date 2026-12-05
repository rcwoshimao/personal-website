import { useEffect, useState } from 'react';

// Calls `fetcher` (e.g. fetchSteam) once, when the page mounts. Returns { data, failed }:
// data stays null until it arrives; failed turns true if the request fails.
// `fetcher` should be a module-level function, so it's the same on every render.
export const useFetch = (fetcher) => {
  const [state, setState] = useState({ data: null, failed: false });
  useEffect(() => {
    let live = true; // ignore a late answer after the page closed
    fetcher().then(
      (data) => live && setState({ data, failed: false }),
      () => live && setState({ data: null, failed: true }),
    );
    return () => { live = false; };
  }, [fetcher]);
  return state;
};
