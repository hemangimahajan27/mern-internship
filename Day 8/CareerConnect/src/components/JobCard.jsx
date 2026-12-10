import SaveButton from "./SaveButton.jsx";

export default function JobCard({ job, isSaved, isApplied, onSave, onApply }) {
  return (
    <article className="job-card">
      <div className="job-card-top">
        <h3>{job.title}</h3>
        <span className="tag">{job.employmentType}</span>
      </div>
      <p className="company">{job.company} · {job.location}</p>

      <dl className="job-meta">
        <div><dt>Salary</dt><dd>{job.salary}</dd></div>
        <div><dt>Experience</dt><dd>{job.experience}</dd></div>
      </dl>

      <ul className="skills" aria-label="Required skills">
        {job.skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>

      <div className="button-row">
        <button
          type="button"
          className="btn primary"
          onClick={() => onApply(job)}
          disabled={isApplied}
        >
          {isApplied ? "Applied" : "Apply"}
        </button>
        <SaveButton isSaved={isSaved} onSave={() => onSave(job)} />
      </div>
    </article>
  );
}
