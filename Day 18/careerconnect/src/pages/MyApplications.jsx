import { useState } from "react";
import { Link } from "react-router-dom";
import { applicationsApi } from "../services/api";
import useFetch from "../hooks/useFetch";
import useUrlParams from "../hooks/useUrlParams";
import Pagination from "../components/Pagination";
import ConfirmDialog from "../components/ConfirmDialog";
import DataState from "../components/DataState";
import Alert from "../components/Alert";
import { describeError } from "../utils/errors";
import { date } from "../utils/format";

export default function MyApplications() {
  const { set, page } = useUrlParams();
  const { data, state, error, reload } = useFetch(() => applicationsApi.list({ page, limit: 6 }), [page]);
  const [toWithdraw, setToWithdraw] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");

  const withdraw = async () => {
    setBusy(true); setActionError("");
    try {
      await applicationsApi.remove(toWithdraw._id);
      setNotice("Your application was withdrawn."); setToWithdraw(null);
      if (data.applications.length === 1 && page > 1) set({ page: page - 1 }); else reload(true);
    } catch (e) { setActionError(describeError(e)); setToWithdraw(null); }
    finally { setBusy(false); }
  };

  const apps = data?.applications || [];
  return (
    <section>
      <h2>My applications</h2>
      <Alert type="success" onClose={() => setNotice("")}>{notice}</Alert>
      <Alert type="error" onClose={() => setActionError("")}>{actionError}</Alert>
      <DataState state={state} error={error} onRetry={reload} empty={state === "ok" && apps.length === 0} emptyMessage={<>You have not applied to any jobs yet. <Link to="/jobs">Find a job</Link></>}>
        {apps.map((a) => (
          <article className="card row between" key={a._id}>
            <div>
              <h3>{a.jobId?.title || "Job no longer available"}</h3>
              <p className="muted">{a.jobId?.company?.name} · applied {date(a.createdAt)}</p>
              <p>Status: <span className={`status status-${a.status}`}>{a.status}</span></p>
            </div>
            <div className="row"><Link className="btn btn-outline btn-sm" to={`/my-applications/${a._id}`}>View</Link><button className="btn btn-danger btn-sm" onClick={() => setToWithdraw(a)}>Withdraw</button></div>
          </article>
        ))}
        <Pagination pagination={data?.pagination} onPage={(p) => set({ page: p })} />
      </DataState>
      <ConfirmDialog open={!!toWithdraw} busy={busy} confirmLabel="Withdraw" title="Withdraw this application?" message={`Your application for "${toWithdraw?.jobId?.title || "this job"}" will be removed.`} onConfirm={withdraw} onCancel={() => setToWithdraw(null)} />
    </section>
  );
}
