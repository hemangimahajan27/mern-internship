import { Link } from "react-router-dom";

export default function SuccessMessage({ job }) {
  return (
    <section className="success-panel" role="status">
      <h2>Application Submitted Successfully</h2>
      <p className="success-job">{job.title}</p>
      <p>{job.company}</p>
      <p>Your application has been recorded.</p>
      <div className="button-row">
        <Link to="/jobs" className="btn">Back to jobs</Link>
        <Link to="/candidates" className="btn">View candidates</Link>
      </div>
    </section>
  );
}
