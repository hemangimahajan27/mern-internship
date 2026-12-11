import { Link } from "react-router-dom";

export default function NewCandidate() {
  return (
    <section>
      <h1>Add Candidate</h1>
      <p>The candidate form will go here.</p>
      <p><Link to="/candidates">← Back to candidates</Link></p>
    </section>
  );
}
