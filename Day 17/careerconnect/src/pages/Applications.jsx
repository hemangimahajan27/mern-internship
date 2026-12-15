import { useState } from "react";
import { applicationsApi } from "../services/api";
import useFetch from "../hooks/useFetch";
import useUrlParams from "../hooks/useUrlParams";
import Pagination from "../components/Pagination";
import DataState from "../components/DataState";
import Alert from "../components/Alert";
import { describeError } from "../utils/errors";
import { date } from "../utils/format";
import { STATUSES } from "./Candidates";

// Recruiter / admin view. The backend returns only applications for the recruiter's own jobs (admin: all)
// and rejects status changes on anyone else's.
export default function Applications() {
  const { get, set, clear, page } = useUrlParams();
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const status = get("status"), sort = get("sort", "-createdAt");
  const { data, state, error, reload, setData } = useFetch(() => applicationsApi.list({ status, sort, page, limit: 8 }), [status, sort, page]);

  const changeStatus = async (a, newStatus) => {
    setActionError(""); setNotice("");
    try {
      const r = await applicationsApi.setStatus(a._id, newStatus);   // PATCH /api/applications/:id/status
      setData((d) => ({ ...d, applications: d.applications.map((x) => (x._id === a._id ? { ...x, status: r.application.status } : x)) }));
      setNotice(`${a.name}: status set to ${r.application.status}.`);
    } catch (e) { setActionError(describeError(e)); reload(true); }
  };

  const list = data?.applications || [];
  return (
    <section>
      <h2>Applications {data && `(${data.pagination.total})`}</h2>
      <Alert type="success" onClose={() => setNotice("")}>{notice}</Alert>
      <Alert type="error" onClose={() => setActionError("")}>{actionError}</Alert>
      <div className="toolbar">
        <select value={status} onChange={(e) => set({ status: e.target.value })}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={sort} onChange={(e) => set({ sort: e.target.value })}><option value="-createdAt">Newest first</option><option value="createdAt">Oldest first</option><option value="name">Candidate A–Z</option></select>
        <button className="btn btn-outline" onClick={clear}>Clear</button>
        <button className="btn btn-outline btn-sm" onClick={() => reload()}>Refresh</button>
      </div>
      <DataState state={state} error={error} onRetry={reload} empty={state === "ok" && list.length === 0} emptyMessage={status ? "No applications with that status." : "No applications for your jobs yet."}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Candidate</th><th>Job</th><th>Applied</th><th>Cover letter</th><th>Status</th></tr></thead>
            <tbody>
              {list.map((a) => (
                <tr key={a._id}>
                  <td><strong>{a.name}</strong><br /><span className="muted">{a.email}<br />{a.phone} · {a.experience} yrs{a.location && ` · ${a.location}`}</span>{a.resumeFilename && <><br /><span className="chip">{a.resumeFilename}</span></>}</td>
                  <td>{a.jobId?.title || "Job removed"}<br /><span className="muted">{a.jobId?.company?.name}</span></td>
                  <td>{date(a.createdAt)}</td>
                  <td><details><summary>Read</summary><p>{a.coverLetter}</p></details></td>
                  <td><select aria-label={`Status of ${a.name}`} value={a.status} onChange={(e) => changeStatus(a, e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination pagination={data?.pagination} onPage={(p) => set({ page: p })} />
      </DataState>
    </section>
  );
}
