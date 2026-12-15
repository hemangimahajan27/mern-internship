import { Link } from "react-router-dom";
import StatsCard from "../components/StatsCard.jsx";
import LoadingState from "../components/LoadingState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import RefreshBar from "../components/RefreshBar.jsx";
import useFetch from "../hooks/useFetch.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { useJobActivity } from "../context/JobActivityContext.jsx";
import { getJobs } from "../services/jobService.js";
import { getCandidates } from "../services/candidateService.js";

const REFRESH_INTERVAL_MS = 60000;

export default function Dashboard() {
  const { savedCount } = useJobActivity();

  // Refreshes automatically every 60 seconds (the interval is cleaned up on leave).
  const { data, loading, error, lastUpdated, reload } = useFetch(
    async () => {
      const [jobs, candidates] = await Promise.all([getJobs(), getCandidates()]);
      return { jobs, candidates };
    },
    [],
    { refreshInterval: REFRESH_INTERVAL_MS }
  );

  useDocumentTitle(`${data ? data.candidates.length : 0} Candidates | CareerConnect`);

  if (loading) return <LoadingState message="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const { jobs, candidates } = data;
  const countByStatus = (status) => candidates.filter((c) => c.status === status).length;
  const recent = [...candidates].sort((a, b) => b.appliedAt.localeCompare(a.appliedAt)).slice(0, 5);

  return (
    <section>
      <h1>Dashboard</h1>
      <RefreshBar lastUpdated={lastUpdated} loading={loading} onRefresh={reload} />

      <div className="stats-grid">
        <StatsCard label="Total jobs" value={jobs.length} />
        <StatsCard label="Total candidates" value={candidates.length} tone="blue" />
        <StatsCard label="Interviews" value={countByStatus("Interview")} tone="amber" />
        <StatsCard label="Hired candidates" value={countByStatus("Hired")} tone="green" />
      </div>

      <div className="stats-grid secondary">
        <StatsCard label="Shortlisted" value={countByStatus("Shortlisted")} tone="blue" />
        <StatsCard label="Applied" value={countByStatus("Applied")} />
        <StatsCard label="Rejected" value={countByStatus("Rejected")} tone="red" />
        <StatsCard label="Saved jobs" value={savedCount} tone="amber" />
      </div>

      <h2>Recent applications</h2>
      <ul className="list">
        {recent.map((candidate) => (
          <li key={candidate.id}>
            <span>
              <strong>{candidate.name}</strong>
              <small>{candidate.currentPosition} · {candidate.status}</small>
            </span>
            <Link to={`/candidates/${candidate.id}`}>View</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
