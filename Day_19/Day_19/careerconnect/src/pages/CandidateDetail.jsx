import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { candidatesApi } from "../services/api";
import useFetch from "../hooks/useFetch";
import DataState from "../components/DataState";
import ConfirmDialog from "../components/ConfirmDialog";
import Alert from "../components/Alert";
import { describeError } from "../utils/errors";
import { date } from "../utils/format";

export default function CandidateDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { data, state, error, reload } = useFetch(() => candidatesApi.get(id), [id]);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const c = data?.candidate;

  const remove = async () => {
    setBusy(true);
    try { await candidatesApi.remove(id); navigate("/candidates", { state: { notice: `Candidate "${c.name}" was deleted.` } }); }
    catch (e) { setActionError(describeError(e)); setConfirm(false); }
    finally { setBusy(false); }
  };

  return (
    <section>
      <Link to="/candidates">← All candidates</Link>
      <Alert type="success">{location.state?.notice}</Alert>
      <Alert type="error" onClose={() => setActionError("")}>{actionError}</Alert>
      <DataState state={state} error={error} onRetry={reload}>
        {c && (
          <div className="card">
            <div className="row between"><h2>{c.name}</h2><span className={`status status-${c.status}`}>{c.status}</span></div>
            <dl className="details">
              <dt>Email</dt><dd>{c.email}</dd>
              <dt>Phone</dt><dd>{c.phone || "—"}</dd>
              <dt>Location</dt><dd>{c.location || "—"}</dd>
              <dt>Experience</dt><dd>{c.experience} yrs</dd>
              <dt>Position</dt><dd>{c.position || "—"}</dd>
              <dt>Skills</dt><dd>{c.skills.length ? c.skills.map((s) => <span key={s} className="chip">{s}</span>) : "—"}</dd>
              <dt>Applied</dt><dd>{date(c.createdAt)}</dd>
              <dt>Last updated</dt><dd>{date(c.updatedAt)}</dd>
            </dl>
            {c.canManage
              ? <div className="row"><Link className="btn" to={`/candidates/${c._id}/edit`}>Edit</Link><button className="btn btn-danger" onClick={() => setConfirm(true)}>Delete</button></div>
              : <p className="muted">Read-only: you can edit candidates you added or who applied to your jobs.</p>}
          </div>
        )}
      </DataState>
      <ConfirmDialog open={confirm} busy={busy} title="Delete this candidate?" message={`${c?.name} will be permanently deleted.`} onConfirm={remove} onCancel={() => setConfirm(false)} />
    </section>
  );
}
