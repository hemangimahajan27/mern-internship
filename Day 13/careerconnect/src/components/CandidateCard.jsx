import { useNavigate } from "react-router-dom";

export default function CandidateCard({ candidate }) {
  const navigate = useNavigate();
  const initials = candidate.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return (
    <article className="card">
      <div className="card-top">
        <span className="avatar" aria-hidden="true">{initials}</span>
        <div className="grow-text">
          <h3>{candidate.name}</h3>
          <p className="meta">{candidate.position}</p>
        </div>
        <span className={`badge status-${candidate.status.toLowerCase()}`}>{candidate.status}</span>
      </div>
      <p className="meta">
        {candidate.location} · {candidate.experience} {Number(candidate.experience) === 1 ? "year" : "years"} experience
      </p>
      <div className="button-row card-actions">
        <button type="button" className="btn primary" onClick={() => navigate(`/candidates/${candidate.id}`)}>
          View Details
        </button>
      </div>
    </article>
  );
}
