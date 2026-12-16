import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { candidatesApi } from "../services/api";
import useFetch from "../hooks/useFetch";
import useUrlParams from "../hooks/useUrlParams";
import SearchBox from "../components/SearchBox";
import Pagination from "../components/Pagination";
import ConfirmDialog from "../components/ConfirmDialog";
import DataState from "../components/DataState";
import Alert from "../components/Alert";
import { describeError } from "../utils/errors";
import { date, time } from "../utils/format";

export const STATUSES = ["Applied", "Shortlisted", "Interview", "Hired", "Rejected"];
const LIMIT = 8;

export default function Candidates() {
  const { get, set, clear, page } = useUrlParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [actionError, setActionError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updated, setUpdated] = useState(null);

  const q = get("q"), status = get("status"), loc = get("location"), expMin = get("expMin"), expMax = get("expMax"), sort = get("sort", "-createdAt");
  const { data, state, error, reload, setData } = useFetch(
    () => candidatesApi.list({ search: q, status, location: loc, experienceMin: expMin, experienceMax: expMax, sort, page, limit: LIMIT }),
    [q, status, loc, expMin, expMax, sort, page]
  );
  useEffect(() => { if (state === "ok") setUpdated(new Date()); }, [data, state]);
  useEffect(() => { const id = setInterval(() => reload(true), 60000); return () => clearInterval(id); }, [reload]); // auto refresh
  useEffect(() => { if (data) document.title = `${data.pagination.total} Candidates · CareerConnect`; }, [data]);

  // Server-confirmed status update: the row changes only after PATCH succeeds, using the record the server returns.
  const changeStatus = async (c, newStatus) => {
    setActionError("");
    try {
      const r = await candidatesApi.setStatus(c._id, newStatus);
      setData((d) => ({ ...d, candidates: d.candidates.map((x) => (x._id === c._id ? r.candidate : x)) }));
    } catch (e) { setActionError(describeError(e)); reload(true); }
  };

  const confirmDelete = async () => {
    setDeleting(true); setActionError("");
    try {
      await candidatesApi.remove(toDelete._id);
      setNotice(`Candidate "${toDelete.name}" was deleted.`); setToDelete(null);
      if (data.candidates.length === 1 && page > 1) set({ page: page - 1 }); else reload(true);
    } catch (e) { setActionError(describeError(e)); setToDelete(null); }
    finally { setDeleting(false); }
  };

  const list = data?.candidates || [];
  const filtered = q || status || loc || expMin || expMax;
  return (
    <section>
      <div className="row between"><h2>Candidates {data && `(${data.pagination.total})`}</h2><Link className="btn" to="/candidates/new">+ Add candidate</Link></div>
      <Alert type="success" onClose={() => { setNotice(""); navigate(location.pathname + location.search, { replace: true, state: null }); }}>{notice}</Alert>
      <Alert type="error" onClose={() => setActionError("")}>{actionError}</Alert>

      <div className="toolbar">
        <SearchBox value={q} onSearch={(v) => set({ q: v })} placeholder="Search name, email, skill, position, city" />
        <SearchBox value={loc} onSearch={(v) => set({ location: v })} placeholder="Location" />
        <select value={status} onChange={(e) => set({ status: e.target.value })}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <input type="number" min="0" className="small" placeholder="Min yrs" value={expMin} onChange={(e) => set({ expMin: e.target.value })} />
        <input type="number" min="0" className="small" placeholder="Max yrs" value={expMax} onChange={(e) => set({ expMax: e.target.value })} />
        <select value={sort} onChange={(e) => set({ sort: e.target.value })}>
          <option value="-createdAt">Newest first</option><option value="createdAt">Oldest first</option>
          <option value="name">Name A–Z</option><option value="-experience">Most experience</option><option value="experience">Least experience</option>
        </select>
        <button className="btn btn-outline" onClick={clear}>Clear</button>
        <button className="btn btn-outline btn-sm" onClick={() => reload()}>Refresh</button>
        {updated && <span className="muted">Last updated {time(updated)}</span>}
      </div>

      <DataState state={state} error={error} onRetry={reload} empty={state === "ok" && list.length === 0}
        emptyMessage={filtered ? "No candidates match your search and filters." : "No candidates yet. Add the first one."}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Location</th><th>Experience</th><th>Position</th><th>Skills</th><th>Status</th><th>Applied</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c._id}>
                  <td><strong>{c.name}</strong></td><td>{c.email}</td><td>{c.location || "—"}</td><td>{c.experience} yrs</td><td>{c.position || "—"}</td>
                  <td>{c.skills.map((s) => <span key={s} className="chip">{s}</span>)}</td>
                  <td>
                    {c.canManage
                      ? <select aria-label={`Status of ${c.name}`} value={c.status} onChange={(e) => changeStatus(c, e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                      : <span className={`status status-${c.status}`}>{c.status}</span>}
                  </td>
                  <td>{date(c.createdAt)}</td>
                  <td className="actions">
                    <Link className="btn btn-outline btn-sm" to={`/candidates/${c._id}`}>View</Link>
                    {c.canManage && <Link className="btn btn-outline btn-sm" to={`/candidates/${c._id}/edit`}>Edit</Link>}
                    {c.canManage && <button className="btn btn-danger btn-sm" onClick={() => setToDelete(c)}>Delete</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination pagination={data?.pagination} onPage={(p) => set({ page: p })} />
      </DataState>

      <ConfirmDialog open={!!toDelete} busy={deleting} title="Delete this candidate?" message={toDelete ? `${toDelete.name} (${toDelete.email}) will be permanently deleted.` : ""}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </section>
  );
}
