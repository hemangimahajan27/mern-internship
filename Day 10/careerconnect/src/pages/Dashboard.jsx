import { Link } from "react-router-dom";
import StatsCard from "../components/StatsCard.jsx";
import LoadingState from "../components/LoadingState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import useFetch from "../hooks/useFetch.js";
import { getJobs } from "../services/jobService.js";
import { getCandidates } from "../services/candidateService.js";

export default function Dashboard() {
  const { data, loading, error, reload } = useFetch(async () => {
    const [jobs, candidates] = await Promise.all([getJobs(), getCandidates()]);
    return { jobs, candidates };
  });

  if (loading) return <LoadingState message="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const { jobs, candidates } = data;
  const countByStatus = (status) => candidates.filter((c) => c.status === status).length;
  const recent = [...candidates]
    .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate))
    .slice(0, 5);

  return (
    <section>
      <h1>Dashboard</h1>

      <div className="stats-grid">
        <StatsCard label="Total jobs" value={jobs.length} />
        <StatsCard label="Total candidates" value={candidates.length} tone="blue" />
        <StatsCard label="Interviews" value={countByStatus("Interview")} tone="amber" />
        <StatsCard label="Hired candidates" value={countByStatus("Hired")} tone="green" />
      </div>

      <h2>Recent applications</h2>
      <ul className="list">
        {recent.map((candidate) => (
          <li key={candidate.id}>
            <span>
              <strong>{candidate.name}</strong>
              <small>{candidate.position} · {candidate.status}</small>
            </span>
            <Link to={`/candidates/${candidate.id}`}>View</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
