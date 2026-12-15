import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ApplicationForm from "../components/ApplicationForm.jsx";
import SuccessMessage from "../components/SuccessMessage.jsx";
import LoadingState from "../components/LoadingState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import useFetch from "../hooks/useFetch.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { useJobActivity } from "../context/JobActivityContext.jsx";
import { getJobById } from "../services/jobService.js";
import { applyForJob } from "../services/candidateService.js";

export default function ApplyJob() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { markApplied, isApplied } = useJobActivity();
  const { data: job, loading, error, reload } = useFetch(() => getJobById(jobId), [jobId]);
  const [submittedJob, setSubmittedJob] = useState(null);

  useDocumentTitle(job ? `Apply: ${job.title} | CareerConnect` : "Apply | CareerConnect");

  if (loading) return <LoadingState message="Loading job..." />;

  if (error) {
    return (
      <>
        <ErrorState message={error} onRetry={reload} />
        <p><Link to="/jobs">← Back to jobs</Link></p>
      </>
    );
  }

  if (submittedJob) return <SuccessMessage job={submittedJob} />;

  if (job.status === "Closed") {
    return (
      <section className="state-box">
        <p><strong>{job.title} is no longer accepting applications.</strong></p>
        <Link to="/jobs" className="btn">Back to jobs</Link>
      </section>
    );
  }

  if (isApplied(job.id)) {
    return (
      <section className="state-box">
        <p><strong>You have already applied for {job.title}.</strong></p>
        <Link to="/jobs" className="btn">Back to jobs</Link>
      </section>
    );
  }

  const handleSubmit = async (formData) => {
    await applyForJob(job, formData);
    markApplied(job.id);
    setSubmittedJob(job);
  };

  return (
    <>
      <p><Link to={`/jobs/${job.id}`}>← Back to job details</Link></p>
      <h1>Apply</h1>
      <ApplicationForm job={job} onSubmit={handleSubmit} onCancel={() => navigate(`/jobs/${job.id}`)} />
    </>
  );
}
