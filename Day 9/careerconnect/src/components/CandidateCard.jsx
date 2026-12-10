export default function CandidateCard({ candidate }) {
  const initials = candidate.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

  return (
    <article className="candidate-card">
      <div className="candidate-top">
        <span className="avatar" aria-hidden="true">{initials}</span>
        <div>
          <h3>{candidate.name}</h3>
          <a href={`mailto:${candidate.email}`} className="email">{candidate.email}</a>
        </div>
        <span className={`badge status-${candidate.status.toLowerCase()}`}>{candidate.status}</span>
      </div>

      <p className="position">{candidate.position}</p>
      <p className="meta">
        {candidate.location} · {candidate.experience} {candidate.experience === 1 ? "year" : "years"} experience
      </p>

      <ul className="skills" aria-label="Skills">
        {candidate.skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>
    </article>
  );
}
