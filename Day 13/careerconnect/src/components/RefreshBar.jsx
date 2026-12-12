export default function RefreshBar({ lastUpdated, loading, onRefresh, source }) {
  return (
    <div className="refresh-bar">
      <p aria-live="polite">
        {lastUpdated ? `Last updated: ${lastUpdated.toLocaleTimeString()}` : "Not loaded yet"}
        {source && <span className="source"> · Source: {source}</span>}
      </p>
      <button type="button" className="btn" onClick={onRefresh} disabled={loading}>Refresh</button>
    </div>
  );
}
