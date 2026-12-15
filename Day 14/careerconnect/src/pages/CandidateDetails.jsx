import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import LoadingState from "../components/LoadingState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import useFetch from "../hooks/useFetch.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { getApplications } from "../services/applicationService.js";
import { deleteCandidate, getCandidateById, updateCandidate } from "../services/candidateService.js";
import { STATUSES } from "../data/constants.js";
import { formatDate, pluralYears } from "../utils/format.js";

export default function CandidateDetails() {
  const { candidateId } = useParams(); // from /candidates/:candidateId
  const navigate = useNavigate();
  const { data: candidate, loading, error, reload } = useFetch(() => getCandidateById(candidateId), [candidateId]);
  // The candidate's applications (each one already includes the job and its company).
  const { data: applications, loading: applicationsLoading, error: applicationsError } = useFetch(
    () => getApplications({ candidateId }),
    [candidateId]
  );

  useDocumentTitle(candidate ? `${candidate.name} | CareerConnect` : "Candidate | CareerConnect");

  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) return <LoadingState message="Loading candidate..." />;

  if (error) {
    return (
      <>
        <ErrorState message={error} onRetry={reload} />
        <p><Link to="/candidates">← Back to candidates</Link></p>
      </>
    );
  }

  const handleStatusChange = async (event) => {
    try {
      setBusy(true);
      setActionError("");
      await updateCandidate(candidate.id, { status: event.target.value });
      reload();
    } catch (err) {
      setActionError(`Could not update status: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete ${candidate.name} and their applications?`)) return;
    try {
      setBusy(true);
      setActionError("");
      await deleteCandidate(candidate.id);
      navigate("/candidates", { state: { message: `${candidate.name} was deleted.` } });
    } catch (err) {
      setActionError(`Could not delete candidate: ${err.message}`);
      setBusy(false);
    }
  };

  return (
    <article>
      <p><Link to="/candidates">← Back to candidates</Link></p>

      <div className="detail-head">
        <div>
          <h1>{candidate.name}</h1>
          <p className="company">{candidate.currentPosition}</p>
        </div>
        <span className={`badge status-${candidate.status.toLowerCase()}`}>{candidate.status}</span>
      </div>

      <dl className="detail-grid">
        <div><dt>Email</dt><dd><a href={`mailto:${candidate.email}`}>{candidate.email}</a></dd></div>
        <div><dt>Phone</dt><dd>{candidate.phone || "Not provided"}</dd></div>
        <div><dt>Experience</dt><dd>{candidate.experience} {pluralYears(candidate.experience)}</dd></div>
        <div><dt>Location</dt><dd>{candidate.location}</dd></div>
        <div><dt>Applied date</dt><dd>{formatDate(candidate.appliedAt)}</dd></div>
        <div><dt>Candidate ID</dt><dd>{candidate.id}</dd></div>
      </dl>

      <h2>Skills</h2>
      {candidate.skills.length === 0 ? (
        <p className="muted">No skills listed.</p>
      ) : (
        <ul className="skills" aria-label="Skills">
          {candidate.skills.map((skill) => (<li key={skill}>{skill}</li>))}
        </ul>
      )}

      <h2>Applications</h2>
      {applicationsLoading && <p className="muted">Loading applications…</p>}
      {applicationsError && <p className="error" role="alert">Could not load applications: {applicationsError}</p>}
      {applications && applications.length === 0 && <p className="muted">No applications yet.</p>}
      {applications && applications.length > 0 && (
        <ul className="list">
          {applications.map((application) => (
            <li key={application.id}>
              <span className="application-item">
                <strong>{application.job?.title ?? "Job removed"}</strong>
                <small>
                  {application.job?.company?.name} · applied {formatDate(application.appliedAt)}
                  {application.resumeFilename ? ` · resume: ${application.resumeFilename}` : ""}
                </small>
                {application.coverLetter && <small>“{application.coverLetter}”</small>}
              </span>
              <span className={`badge status-${application.status.toLowerCase()}`}>{application.status}</span>
            </li>
          ))}
        </ul>
      )}

      <h2>Manage</h2>
      <div className="toolbar">
        <div className="field">
          <label htmlFor="status">Update status</label>
          <select id="status" className="input" value={candidate.status} onChange={handleStatusChange} disabled={busy}>
            {STATUSES.map((status) => (<option key={status} value={status}>{status}</option>))}
          </select>
        </div>
        <button type="button" className="btn danger" onClick={handleDelete} disabled={busy}>
          Delete candidate
        </button>
      </div>
      {actionError && <p className="error" role="alert">{actionError}</p>}
    </article>
  );
}
