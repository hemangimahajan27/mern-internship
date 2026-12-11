import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import LoadingState from "../components/LoadingState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import { getJobById } from "../services/jobService.js";

export default function JobDetails() {
  const { jobId } = useParams(); // from /jobs/:jobId
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Load the job whenever the id in the URL changes.
  useEffect(() => {
    let ignore = false;

    async function loadJob() {
      try {
        setLoading(true);
        setError("");
        const data = await getJobById(jobId);
        if (!ignore) setJob(data);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadJob();
    return () => {
      ignore = true;
    };
  }, [jobId, reloadKey]);

  if (loading) return <LoadingState message="Loading job..." />;

  if (error) {
    return (
      <>
        <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
        <p><Link to="/jobs">← Back to jobs</Link></p>
      </>
    );
  }

  // Apply → the Add Candidate form with the position pre-filled (query parameter).
  const handleApply = () => {
    navigate(`/candidates/new?position=${encodeURIComponent(job.title)}`);
  };

  return (
    <article>
      <p><Link to="/jobs">← Back to jobs</Link></p>

      <div className="detail-head">
        <div>
          <h1>{job.title}</h1>
          <p className="company">{job.company}</p>
        </div>
        <span className="tag">{job.employmentType}</span>
      </div>

      <dl className="detail-grid">
        <div><dt>Location</dt><dd>{job.location}</dd></div>
        <div><dt>Experience</dt><dd>{job.experience}</dd></div>
        <div><dt>Salary</dt><dd>{job.salary}</dd></div>
        <div><dt>Job ID</dt><dd>{job.id}</dd></div>
      </dl>

      <h2>Skills</h2>
      <ul className="skills" aria-label="Skills">
        {job.skills.map((skill) => (<li key={skill}>{skill}</li>))}
      </ul>

      <h2>Description</h2>
      <p>{job.description}</p>

      <div className="button-row">
        <button type="button" className="btn primary" onClick={handleApply}>Apply</button>
        <Link to="/jobs" className="btn">Back to jobs</Link>
      </div>
    </article>
  );
}
