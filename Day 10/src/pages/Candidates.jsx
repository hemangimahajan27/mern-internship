import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCandidates } from "../services/candidateService.js";

export default function Candidates() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const data = await getCandidates();
        if (!ignore) setCandidates(data);
      } catch (err) {
        if (!ignore) setError("Unable to load candidates.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true; // ignore the result if the page was left before the request finished
    };
  }, []);

  return (
    <section>
      <h1>Candidates</h1>
      <p><Link to="/candidates/new">+ Add candidate</Link></p>

      {loading && <p className="notice" role="status">Loading candidates…</p>}
      {error && <p className="notice error" role="alert">{error}</p>}
      {!loading && !error && candidates.length === 0 && <p className="notice">No candidates found.</p>}

      {!loading && !error && candidates.length > 0 && (
        <ul className="list">
          {candidates.map((candidate) => (
            <li key={candidate.id}>
              <span>
                <strong>{candidate.name}</strong>
                <small>{candidate.position} · {candidate.status}</small>
              </span>
              <Link to={`/candidates/${candidate.id}`}>View</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
