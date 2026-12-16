import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { companiesApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";
import DataState from "../components/DataState";
import ConfirmDialog from "../components/ConfirmDialog";
import Alert from "../components/Alert";
import { describeError } from "../utils/errors";
import { date } from "../utils/format";

export default function CompanyDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { data, state, error, reload } = useFetch(() => companiesApi.get(id), [id]);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const c = data?.company;

  const remove = async () => {
    setBusy(true);
    try { await companiesApi.remove(id); navigate("/companies", { state: { notice: `Company "${c.name}" was deleted.` } }); }
    catch (e) { setActionError(describeError(e)); setConfirm(false); }
    finally { setBusy(false); }
  };

  return (
    <section>
      <Link to="/companies">← All companies</Link>
      <Alert type="success">{location.state?.notice}</Alert>
      <Alert type="error" onClose={() => setActionError("")}>{actionError}</Alert>
      <DataState state={state} error={error} onRetry={reload}>
        {c && (
          <div className="card">
            <h2>{c.name}</h2>
            <dl className="details">
              <dt>Industry</dt><dd>{c.industry || "—"}</dd><dt>Location</dt><dd>{c.location || "—"}</dd><dt>Website</dt><dd>{c.website || "—"}</dd>
              <dt>Jobs</dt><dd>{c.jobCount}</dd><dt>Created</dt><dd>{date(c.createdAt)}</dd><dt>Last updated</dt><dd>{date(c.updatedAt)}</dd>
            </dl>
            {user.role === "admin"
              ? <div className="row"><Link className="btn" to={`/companies/${c._id}/edit`}>Edit</Link><button className="btn btn-danger" onClick={() => setConfirm(true)}>Delete</button></div>
              : <p className="muted">Only administrators can edit or delete companies.</p>}
          </div>
        )}
      </DataState>
      <ConfirmDialog open={confirm} busy={busy} title="Delete this company?" message={`"${c?.name}" will be permanently deleted.`} onConfirm={remove} onCancel={() => setConfirm(false)} />
    </section>
  );
}
