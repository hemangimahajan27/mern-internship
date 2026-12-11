import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import CandidateCard from "../components/CandidateCard.jsx";
import SearchBar from "../components/SearchBar.jsx";
import StatusFilter from "../components/StatusFilter.jsx";
import LoadingState from "../components/LoadingState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import EmptyState from "../components/EmptyState.jsx";
import RefreshBar from "../components/RefreshBar.jsx";
import useFetch from "../hooks/useFetch.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { getCandidates } from "../services/candidateService.js";
import { STATUSES } from "../data/candidates.js";

export default function Candidates() {
  const { data: candidates, loading, error, lastUpdated, reload } = useFetch(getCandidates, [], {
    refreshInterval: 60000, // automatic refresh every 60 seconds
  });
  useDocumentTitle(`${candidates ? candidates.length : 0} Candidates | CareerConnect`);

  // ?q=react&status=Interview
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q") || "";
  const status = searchParams.get("status") || "";

  // Message sent by the Add Candidate page via navigate("/candidates", { state }).
  const routerLocation = useLocation();
  const [dismissed, setDismissed] = useState(false);
  const successMessage = dismissed ? "" : routerLocation.state?.message;

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true, state: routerLocation.state });
  };

  const clearFilters = () => setSearchParams({}, { replace: true, state: routerLocation.state });

  if (loading) return <LoadingState message="Loading candidates..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const query = search.trim().toLowerCase();
  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch =
      candidate.name.toLowerCase().includes(query) ||
      candidate.position.toLowerCase().includes(query) ||
      candidate.skills.some((skill) => skill.toLowerCase().includes(query));
    const matchesStatus = status === "" || candidate.status === status;
    return matchesSearch && matchesStatus;
  });

  return (
    <section>
      <div className="page-head">
        <h1>Candidates</h1>
        <Link to="/candidates/new" className="btn primary">+ Add candidate</Link>
      </div>

      {successMessage && (
        <p className="banner success" role="status">
          {successMessage}
          <button type="button" className="link" onClick={() => setDismissed(true)}>Dismiss</button>
        </p>
      )}

      <RefreshBar lastUpdated={lastUpdated} loading={loading} onRefresh={reload} />

      <p className="total">
        <strong>{candidates.length}</strong> total candidates
      </p>

      <div className="toolbar">
        <SearchBar
          label="Search candidates"
          placeholder="Search by name, position or skill"
          value={search}
          onChange={(value) => updateParam("q", value)}
        />
        <StatusFilter options={STATUSES} value={status} onChange={(value) => updateParam("status", value)} />
        <button type="button" className="btn ghost" onClick={clearFilters} disabled={!search && !status}>
          Clear
        </button>
      </div>

      <p className="muted" aria-live="polite">
        Showing {filteredCandidates.length} of {candidates.length} candidates
      </p>

      {filteredCandidates.length === 0 ? (
        <EmptyState message="No candidates found" actionLabel="Clear filters" onAction={clearFilters} />
      ) : (
        <div className="grid">
          {filteredCandidates.map((candidate) => (
            <CandidateCard key={candidate.id} candidate={candidate} />
          ))}
        </div>
      )}
    </section>
  );
}
