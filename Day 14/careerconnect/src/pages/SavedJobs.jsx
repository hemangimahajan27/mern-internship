import { Link, useNavigate } from "react-router-dom";
import { companyName } from "../utils/format.js";
import EmptyState from "../components/EmptyState.jsx";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { useJobActivity } from "../context/JobActivityContext.jsx";

export default function SavedJobs() {
  const navigate = useNavigate();
  const { savedJobs, removeSavedJob, isApplied } = useJobActivity();

  useDocumentTitle(`Saved Jobs (${savedJobs.length}) | CareerConnect`);

  return (
    <section>
      <h1>Saved jobs ({savedJobs.length})</h1>

      {savedJobs.length === 0 ? (
        <>
          <EmptyState message="Nothing saved yet" />
          <p className="muted center"><Link to="/jobs">Browse jobs</Link> and select "Save job" on any listing.</p>
        </>
      ) : (
        <ul className="list">
          {savedJobs.map((job) => (
            <li key={job.id}>
              <span>
                <strong>{job.title}</strong>
                <small>{companyName(job)} · {job.location}</small>
              </span>
              <span className="row-actions">
                <button type="button" className="link" onClick={() => navigate(`/jobs/${job.id}`)}>Details</button>
                <button type="button" className="link" onClick={() => navigate(`/jobs/${job.id}/apply`)} disabled={isApplied(job.id)}>
                  {isApplied(job.id) ? "Applied" : "Apply"}
                </button>
                <button type="button" className="link danger" onClick={() => removeSavedJob(job.id)}>Remove</button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
