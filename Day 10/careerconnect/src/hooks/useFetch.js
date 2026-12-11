import { useEffect, useState } from "react";

// Runs `fetcher` when the page opens (and whenever `deps` change or reload() is called)
// and reports the loading / error / success state.
export default function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false; // cleanup flag: ignore results from outdated requests

    setLoading(true);
    setError("");

    fetcher()
      .then((result) => {
        if (!ignore) setData(result);
      })
      .catch((err) => {
        if (!ignore) setError(err.message || "Something went wrong.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [...deps, reloadKey]);

  return { data, loading, error, reload: () => setReloadKey((key) => key + 1) };
}
