import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSavedJobs } from "../context/SavedJobsContext";
import { salary, experience } from "../utils/format";

export default function JobCard({ job }) {
  const { user } = useAuth();
  const { isSaved, saveJob } = useSavedJobs();
  const saved = isSaved(job._id);
  return (
    <article className="card">
      <h3>{job.title}</h3>
      <p className="muted">{job.company?.name} · {job.location} · {job.employmentType}</p>
      <p>{salary(job)} · {experience(job)}</p>
      <p>{job.skills.map((s) => <span key={s} className="chip">{s}</span>)}</p>
      <div className="row">
        {(!user || user.role === "candidate") && <button className="btn btn-outline" disabled={saved} onClick={() => saveJob(job)}>{saved ? "Saved ✓" : "Save Job"}</button>}
        <Link className="btn" to={`/jobs/${job._id}`}>{user?.role === "candidate" || !user ? "View & Apply" : "View Details"}</Link>
      </div>
    </article>
  );
}
