import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import LoadingState from "../components/LoadingState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import useFetch from "../hooks/useFetch.js";
import { deleteCandidate, getCandidateById, updateCandidate } from "../services/candidateService.js";
import { STATUSES } from "../data/candidates.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";

export default function CandidateDetails() {
  const { candidateId } = useParams(); // from /candidates/:candidateId
  const navigate = useNavigate();
  const { data: candidate, loading, error, reload } = useFetch(() => getCandidateById(candidateId), [candidateId]);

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
    if (!window.confirm(`Delete ${candidate.name}?`)) return;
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
          <p className="company">{candidate.position}</p>
        </div>
        <span className={`badge status-${candidate.status.toLowerCase()}`}>{candidate.status}</span>
      </div>

      <dl className="detail-grid">
        <div><dt>Email</dt><dd><a href={`mailto:${candidate.email}`}>{candidate.email}</a></dd></div>
        <div><dt>Phone</dt><dd>{candidate.phone}</dd></div>
        <div><dt>Experience</dt><dd>{candidate.experience} {Number(candidate.experience) === 1 ? "year" : "years"}</dd></div>
        <div><dt>Location</dt><dd>{candidate.location}</dd></div>
        <div>
          <dt>Applied date</dt>
          <dd>{new Date(`${candidate.appliedDate}T00:00:00`).toLocaleDateString(undefined, { dateStyle: "medium" })}</dd>
        </div>
        <div><dt>Candidate ID</dt><dd>{candidate.id}</dd></div>
        {candidate.company && <div><dt>Applied to</dt><dd>{candidate.company}</dd></div>}
        {candidate.resumeFilename && <div><dt>Resume</dt><dd>{candidate.resumeFilename}</dd></div>}
      </dl>

      <h2>Skills</h2>
      {candidate.skills.length === 0 ? (
        <p className="muted">No skills listed.</p>
      ) : (
        <ul className="skills" aria-label="Skills">
          {candidate.skills.map((skill) => (<li key={skill}>{skill}</li>))}
        </ul>
      )}

      {candidate.coverLetter && (
        <>
          <h2>Cover letter</h2>
          <p className="prewrap">{candidate.coverLetter}</p>
        </>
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
