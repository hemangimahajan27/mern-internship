export default function SuccessMessage({ job, onDismiss }) {
  return (
    <section className="panel success" id="application-panel" role="status">
      <h2>Application Submitted Successfully</h2>
      <p className="success-job">{job.title}</p>
      <p>{job.company}</p>
      <p>Your application has been recorded.</p>
      <button type="button" className="btn" onClick={onDismiss}>Back to jobs</button>
    </section>
  );
}
