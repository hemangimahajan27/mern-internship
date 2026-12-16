import { describeError } from "../utils/errors";

// Shows the loading / error / empty states for a list or detail screen; renders children when there is data.
export default function DataState({ state, error, onRetry, empty, emptyMessage, children }) {
  if (state === "loading") return <p className="state" role="status" aria-live="polite">Loading…</p>;
  if (state === "error") return <div className="state error" role="alert">{describeError(error)} {onRetry && <button className="btn btn-sm" onClick={() => onRetry()}>Try again</button>}</div>;
  if (empty) return <p className="state">{emptyMessage}</p>;
  return children;
}
