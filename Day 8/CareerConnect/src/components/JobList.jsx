import JobCard from "./JobCard.jsx";

export default function JobList({ jobs, savedIds, appliedIds, onSave, onApply, onClearFilters }) {
  if (jobs.length === 0) {
    return (
      <div className="empty">
        <p><strong>No jobs match your search.</strong></p>
        <p>Try a different title, or clear the filters to see every opening.</p>
        <button type="button" className="btn" onClick={onClearFilters}>Clear filters</button>
      </div>
    );
  }

  return (
    <div className="job-grid">
      {jobs.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          isSaved={savedIds.includes(job.id)}
          isApplied={appliedIds.includes(job.id)}
          onSave={onSave}
          onApply={onApply}
        />
      ))}
    </div>
  );
}
