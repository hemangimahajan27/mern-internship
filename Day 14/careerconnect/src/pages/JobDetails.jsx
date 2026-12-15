import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import LoadingState from "../components/LoadingState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import { companyName, formatExperience, formatSalary } from "../utils/format.js";
import SaveButton from "../components/SaveButton.jsx";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { useJobActivity } from "../context/JobActivityContext.jsx";
import { getJobById } from "../services/jobService.js";

export default function JobDetails() {
  const { jobId } = useParams(); // from /jobs/:jobId
  const navigate = useNavigate();
  const { isSaved, saveJob, isApplied } = useJobActivity();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useDocumentTitle(job ? `${job.title} | CareerConnect` : "Job | CareerConnect");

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

  // Apply → the application form for this job: /jobs/:jobId/apply
  const handleApply = () => {
    navigate(`/jobs/${job.id}/apply`);
  };

  return (
    <article>
      <p><Link to="/jobs">← Back to jobs</Link></p>

      <div className="detail-head">
        <div>
          <h1>{job.title}</h1>
          <p className="company">{companyName(job)}</p>
        </div>
        <span className="tag">{job.status === "Closed" ? "Closed" : job.employmentType}</span>
      </div>

      <dl className="detail-grid">
        <div><dt>Location</dt><dd>{job.location}</dd></div>
        <div><dt>Experience</dt><dd>{formatExperience(job)}</dd></div>
        <div><dt>Salary</dt><dd>{formatSalary(job)}</dd></div>
        <div><dt>Job ID</dt><dd>{job.id}</dd></div>
      </dl>

      <h2>Skills</h2>
      <ul className="skills" aria-label="Skills">
        {job.skills.map((skill) => (<li key={skill}>{skill}</li>))}
      </ul>

      <h2>Description</h2>
      <p>{job.description}</p>

      <div className="button-row">
        <button type="button" className="btn primary" onClick={handleApply} disabled={isApplied(job.id) || job.status === "Closed"}>
          {isApplied(job.id) ? "Applied" : job.status === "Closed" ? "Closed" : "Apply"}
        </button>
        <SaveButton isSaved={isSaved(job.id)} onSave={() => saveJob(job)} />
        <Link to="/jobs" className="btn">Back to jobs</Link>
      </div>
    </article>
  );
}
