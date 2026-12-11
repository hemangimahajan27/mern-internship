import { Link, useParams } from "react-router-dom";

export default function JobDetails() {
  // useParams returns the dynamic part of the URL: /jobs/:jobId
  const { jobId } = useParams();

  return (
    <section>
      <h1>Job Details</h1>
      <p>Job ID from the URL: <strong>{jobId}</strong></p>
      <p><Link to="/jobs">← Back to jobs</Link></p>
    </section>
  );
}
