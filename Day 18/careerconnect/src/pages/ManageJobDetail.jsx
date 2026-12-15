import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { jobsApi } from "../services/api";
import useFetch from "../hooks/useFetch";
import DataState from "../components/DataState";
import ConfirmDialog from "../components/ConfirmDialog";
import Alert from "../components/Alert";
import { describeError } from "../utils/errors";
import { date, experience, salary } from "../utils/format";

export default function ManageJobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { data, state, error, reload } = useFetch(() => jobsApi.managed(id), [id]);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const job = data?.job;

  const remove = async () => {
    setBusy(true);
    try { await jobsApi.remove(id); navigate("/recruiter/jobs", { state: { notice: `Job "${job.title}" was deleted.` } }); }
    catch (e) { setActionError(describeError(e)); setConfirm(false); }
    finally { setBusy(false); }
  };

  return (
    <section>
      <Link to="/recruiter/jobs">← All jobs</Link>
      <Alert type="success">{location.state?.notice}</Alert>
      <Alert type="error" onClose={() => setActionError("")}>{actionError}</Alert>
      <DataState state={state} error={error} onRetry={reload}>
        {job && (
          <div className="card">
            <div className="row between"><h2>{job.title}</h2><span className={`status status-${job.status}`}>{job.status}</span></div>
            <dl className="details">
              <dt>Company</dt><dd>{job.company?.name} ({job.company?.industry})</dd>
              <dt>Location</dt><dd>{job.location}</dd>
              <dt>Type</dt><dd>{job.employmentType}</dd>
              <dt>Experience</dt><dd>{experience(job)}</dd>
              <dt>Salary</dt><dd>{salary(job)}</dd>
              <dt>Skills</dt><dd>{job.skills.map((s) => <span key={s} className="chip">{s}</span>)}</dd>
              <dt>Description</dt><dd>{job.description || "—"}</dd>
              <dt>Created</dt><dd>{date(job.createdAt)}</dd>
              <dt>Last updated</dt><dd>{date(job.updatedAt)}</dd>
            </dl>
            <div className="row"><Link className="btn" to={`/recruiter/jobs/${job._id}/edit`}>Edit</Link><button className="btn btn-danger" onClick={() => setConfirm(true)}>Delete</button></div>
          </div>
        )}
      </DataState>
      <ConfirmDialog open={confirm} busy={busy} title="Delete this job?" message={`"${job?.title}" and all applications to it will be permanently deleted.`} onConfirm={remove} onCancel={() => setConfirm(false)} />
    </section>
  );
}
