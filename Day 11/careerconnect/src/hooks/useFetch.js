import { useCallback, useEffect, useRef, useState } from "react";

// Loads data and reports the loading / error / success state.
//   deps                 – reload when these values change (e.g. a URL parameter)
//   options.refreshInterval – silently reload every N milliseconds (0 = off)
export default function useFetch(fetcher, deps = [], { refreshInterval = 0 } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetcherRef = useRef(fetcher);
  const latestRequest = useRef(0);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  // `silent` reloads in the background without showing the loading screen.
  const load = useCallback(async ({ silent = false } = {}) => {
    const requestId = ++latestRequest.current;
    try {
      if (!silent) setLoading(true);
      setError("");
      const result = await fetcherRef.current();
      if (requestId !== latestRequest.current) return; // a newer request replaced this one
      setData(result);
      setLastUpdated(new Date());
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      setError(err.message || "Something went wrong.");
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }, []);

  // Load when the page opens or when `deps` change.
  useEffect(() => {
    load();
  }, [...deps, load]);

  // Automatic refresh with cleanup.
  useEffect(() => {
    if (!refreshInterval) return undefined;
    const interval = setInterval(() => load({ silent: true }), refreshInterval);
    return () => clearInterval(interval);
  }, [refreshInterval, load]);

  return { data, loading, error, lastUpdated, reload: () => load() };
}
