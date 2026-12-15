import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

// Filters, sort and page live in the URL so refresh, back button and shared links all work.
export default function useUrlParams() {
  const [params, setParams] = useSearchParams();
  const get = (key, fallback = "") => params.get(key) || fallback;
  const set = useCallback((values) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    Object.entries(values).forEach(([k, v]) => (v === "" || v == null ? next.delete(k) : next.set(k, String(v))));
    if (!("page" in values)) next.delete("page"); // any filter change returns to page 1
    return next;
  }, { replace: true }), [setParams]);
  const clear = useCallback(() => setParams({}, { replace: true }), [setParams]);
  return { get, set, clear, page: Number(params.get("page")) || 1 };
}
