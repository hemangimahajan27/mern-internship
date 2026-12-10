export default function DashboardHeader({
  lastUpdated,
  loading,
  onRefresh,
  simulateError,
  onSimulateErrorChange,
  dataSource,
}) {
  return (
    <header className="dashboard-header">
      <div className="container header-inner">
        <div>
          <h1>CareerConnect <span>Recruitment Dashboard</span></h1>
          <p className="updated" aria-live="polite">
            {lastUpdated ? `Last updated: ${lastUpdated.toLocaleTimeString()}` : "Not loaded yet"}
            <span className="source">{dataSource}</span>
          </p>
        </div>

        <div className="header-actions">
          {dataSource === "Simulated API" && (
            <label className="check">
              <input
                type="checkbox"
                checked={simulateError}
                onChange={(event) => onSimulateErrorChange(event.target.checked)}
              />
              Simulate error
            </label>
          )}
          <button type="button" className="btn light" onClick={onRefresh} disabled={loading}>
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>
    </header>
  );
}
