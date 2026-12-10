import { useCallback, useEffect, useRef, useState } from "react";
import DashboardHeader from "./components/DashboardHeader.jsx";
import StatsCard from "./components/StatsCard.jsx";
import SearchBar from "./components/SearchBar.jsx";
import StatusFilter from "./components/StatusFilter.jsx";
import CandidateList from "./components/CandidateList.jsx";
import { DATA_SOURCE, getCandidates } from "./services/candidateService.js";

const REFRESH_INTERVAL_MS = 60000;

export default function App() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [simulateError, setSimulateError] = useState(false);

  // Refs hold values that effects/callbacks need without re-creating them.
  const simulateErrorRef = useRef(simulateError);
  const latestRequest = useRef(0);

  useEffect(() => {
    simulateErrorRef.current = simulateError;
  }, [simulateError]);

  // One loader for the first load, the Refresh button and the automatic refresh.
  // `silent` skips the loading screen so the list doesn't flash every minute.
  const loadCandidates = useCallback(async ({ silent = false } = {}) => {
    const requestId = ++latestRequest.current;
    try {
      if (!silent) setLoading(true);
      setError("");

      const data = await getCandidates({ shouldFail: simulateErrorRef.current });

      if (requestId !== latestRequest.current) return; // a newer request replaced this one
      setCandidates(data);
      setLastUpdated(new Date());
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      setError("Unable to load candidates. Please try again.");
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }, []);

  // 1. Load candidates when the page opens.
  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  // 2. Automatic refresh every 60 seconds, with cleanup.
  useEffect(() => {
    const interval = setInterval(() => {
      loadCandidates({ silent: true });
    }, REFRESH_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [loadCandidates]);

  // Derived data: calculated during render, not stored in state.
  const query = search.trim().toLowerCase();
  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch =
      candidate.name.toLowerCase().includes(query) ||
      candidate.position.toLowerCase().includes(query);
    const matchesStatus = status === "All" || candidate.status === status;
    return matchesSearch && matchesStatus;
  });

  const totalCandidates = candidates.length;
  const countByStatus = (value) => candidates.filter((c) => c.status === value).length;
  const shortlisted = countByStatus("Shortlisted");
  const interviews = countByStatus("Interview");
  const hired = countByStatus("Hired");

  // 3. Keep the browser tab title in sync with the candidate count.
  useEffect(() => {
    document.title = `${totalCandidates} Candidates | CareerConnect`;
  }, [totalCandidates]);

  const handleClearFilters = () => {
    setSearch("");
    setStatus("All");
  };

  return (
    <>
      <DashboardHeader
        lastUpdated={lastUpdated}
        loading={loading}
        onRefresh={() => loadCandidates()}
        simulateError={simulateError}
        onSimulateErrorChange={setSimulateError}
        dataSource={DATA_SOURCE}
      />

      <main className="container">
        <section className="stats-grid" aria-label="Candidate statistics">
          <StatsCard label="Total candidates" value={totalCandidates} />
          <StatsCard label="Shortlisted" value={shortlisted} tone="blue" />
          <StatsCard label="Interviews" value={interviews} tone="amber" />
          <StatsCard label="Hired" value={hired} tone="green" />
        </section>

        <section className="toolbar" aria-label="Search and filters">
          <SearchBar search={search} onSearchChange={setSearch} />
          <StatusFilter status={status} onStatusChange={setStatus} />
          <button
            type="button"
            className="btn ghost"
            onClick={handleClearFilters}
            disabled={search === "" && status === "All"}
          >
            Clear
          </button>
        </section>

        {!loading && !error && (
          <p className="muted" aria-live="polite">
            Showing {filteredCandidates.length} of {totalCandidates} candidates
          </p>
        )}

        <CandidateList
          candidates={filteredCandidates}
          loading={loading}
          error={error}
          onRetry={() => loadCandidates()}
          onClearFilters={handleClearFilters}
        />
      </main>
    </>
  );
}
