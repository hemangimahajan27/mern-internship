import { useNavigate } from "react-router-dom";

export default function JobCard({ job }) {
  const navigate = useNavigate();

  return (
    <article className="card">
      <h3>{job.title}</h3>
      <p>{job.company}</p>
      <p className="muted">{job.location} · {job.experience}</p>
      <button type="button" className="btn primary" onClick={() => navigate(`/jobs/${job.id}`)}>
        View Details
      </button>
    </article>
  );
}
