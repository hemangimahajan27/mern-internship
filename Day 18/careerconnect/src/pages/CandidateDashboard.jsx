import { Link } from "react-router-dom";
import { applicationsApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useSavedJobs } from "../context/SavedJobsContext";
import useFetch from "../hooks/useFetch";
import DataState from "../components/DataState";
import { date } from "../utils/format";

const STATUSES = ["Applied", "Shortlisted", "Interview", "Hired", "Rejected"];

export default function CandidateDashboard() {
  const { user } = useAuth();
  const { saved } = useSavedJobs();
  const { data, state, error, reload } = useFetch(() => applicationsApi.list({ limit: 50 }), []);
  const apps = data?.applications || [];
  const count = (s) => apps.filter((a) => a.status === s).length;

  return (
    <section>
      <h2>Welcome, {user.name}</h2>
      <DataState state={state} error={error} onRetry={reload}>
        <div className="stats">
          <Link to="/my-applications" className="stat"><b>{data?.pagination.total ?? 0}</b>Applications</Link>
          {STATUSES.filter((s) => s !== "Applied").map((s) => <div className="stat" key={s}><b>{count(s)}</b>{s}</div>)}
          <Link to="/saved" className="stat"><b>{saved.length}</b>Saved jobs</Link>
        </div>
        <div className="row"><Link className="btn" to="/jobs">Browse jobs</Link><Link className="btn btn-outline" to="/my-details">Update my details</Link></div>
        <h3>Latest applications</h3>
        {apps.length === 0 && <p className="state">You have not applied to any jobs yet. <Link to="/jobs">Find a job</Link></p>}
        {apps.slice(0, 3).map((a) => (
          <article className="card row between" key={a._id}>
            <div><strong>{a.jobId?.title || "Job no longer available"}</strong><br /><span className="muted">{a.jobId?.company?.name} · applied {date(a.createdAt)}</span></div>
            <Link to={`/my-applications/${a._id}`}><span className={`status status-${a.status}`}>{a.status}</span></Link>
          </article>
        ))}
      </DataState>
    </section>
  );
}
