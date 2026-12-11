import { useNavigate } from "react-router-dom";

export default function JobCard({ job }) {
  const navigate = useNavigate();

  return (
    <article className="card">
      <div className="card-top">
        <h3>{job.title}</h3>
        <span className="tag">{job.employmentType}</span>
      </div>
      <p className="company">{job.company}</p>
      <p className="meta">{job.location} · {job.experience} · {job.salary}</p>

      <ul className="skills" aria-label="Skills">
        {job.skills.map((skill) => (<li key={skill}>{skill}</li>))}
      </ul>

      <button type="button" className="btn primary" onClick={() => navigate(`/jobs/${job.id}`)}>
        View Details
      </button>
    </article>
  );
}
