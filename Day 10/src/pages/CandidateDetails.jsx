import { Link, useParams } from "react-router-dom";

export default function CandidateDetails() {
  const { candidateId } = useParams();

  return (
    <section>
      <h1>Candidate Details</h1>
      <p>Candidate ID from the URL: <strong>{candidateId}</strong></p>
      <p><Link to="/candidates">← Back to candidates</Link></p>
    </section>
  );
}
