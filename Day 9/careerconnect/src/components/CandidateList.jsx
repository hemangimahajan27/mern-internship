import CandidateCard from "./CandidateCard.jsx";
import LoadingState from "./LoadingState.jsx";

export default function CandidateList({ candidates, loading, error, onRetry, onClearFilters }) {
  if (loading) return <LoadingState />;

  if (error) {
    return (
      <div className="state-box error" role="alert">
        <p><strong>{error}</strong></p>
        <button type="button" className="btn" onClick={onRetry}>Try again</button>
      </div>
    );
  }

  if (candidates.length === 0) {
    return (
      <div className="state-box">
        <p><strong>No candidates found.</strong></p>
        <p className="muted">Try a different search or status.</p>
        <button type="button" className="btn" onClick={onClearFilters}>Clear filters</button>
      </div>
    );
  }

  return (
    <div className="candidate-list">
      {candidates.map((candidate) => (
        <CandidateCard key={candidate.id} candidate={candidate} />
      ))}
    </div>
  );
}
