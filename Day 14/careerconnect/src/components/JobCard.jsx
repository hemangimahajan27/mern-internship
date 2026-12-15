import { useNavigate } from "react-router-dom";
import SaveButton from "./SaveButton.jsx";
import { companyName, formatExperience, formatSalary } from "../utils/format.js";
import { useJobActivity } from "../context/JobActivityContext.jsx";

export default function JobCard({ job }) {
  const navigate = useNavigate();
  const { isSaved, saveJob, isApplied } = useJobActivity();
  const applied = isApplied(job.id);
  const closed = job.status === "Closed";

  return (
    <article className="card">
      <div className="card-top">
        <h3>{job.title}</h3>
        <span className="tag">{closed ? "Closed" : job.employmentType}</span>
      </div>
      <p className="company">{companyName(job)}</p>
      <p className="meta">{job.location} · {formatExperience(job)} · {formatSalary(job)}</p>

      <ul className="skills" aria-label="Skills">
        {job.skills.map((skill) => (<li key={skill}>{skill}</li>))}
      </ul>

      <div className="button-row card-actions">
        <button type="button" className="btn" onClick={() => navigate(`/jobs/${job.id}`)}>View Details</button>
        <button type="button" className="btn primary" onClick={() => navigate(`/jobs/${job.id}/apply`)} disabled={applied || closed}>
          {applied ? "Applied" : closed ? "Closed" : "Apply"}
        </button>
        <SaveButton isSaved={isSaved(job.id)} onSave={() => saveJob(job)} />
      </div>
    </article>
  );
}
