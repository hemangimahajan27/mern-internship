import { useCallback, useEffect, useRef, useState } from "react";

// Runs an API call and tracks loading / error / data. Ignores stale responses (fast typing, quick page changes).
export default function useFetch(fn, deps) {
  const [data, setData] = useState(null);
  const [state, setState] = useState("loading"); // loading | ok | error
  const [error, setError] = useState(null);
  const latest = useRef(0);

  const reload = useCallback(async (silent = false) => {
    const id = ++latest.current;
    if (!silent) setState("loading");
    try {
      const result = await fn();
      if (id !== latest.current) return;
      setData(result); setError(null); setState("ok");
    } catch (e) {
      if (id !== latest.current) return;
      setError(e); setState("error");
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { reload(); }, [reload]);
  return { data, state, error, reload, setData };
}
