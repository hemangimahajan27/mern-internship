import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { companiesApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";
import useUrlParams from "../hooks/useUrlParams";
import SearchBox from "../components/SearchBox";
import Pagination from "../components/Pagination";
import ConfirmDialog from "../components/ConfirmDialog";
import DataState from "../components/DataState";
import Alert from "../components/Alert";
import { describeError } from "../utils/errors";

const LIMIT = 8;

// Recruiters: view and create (controlled). Admin: full create / edit / delete.
export default function Companies() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const { get, set, clear, page } = useUrlParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [actionError, setActionError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const q = get("q"), sort = get("sort", "name");
  const { data, state, error, reload } = useFetch(() => companiesApi.list({ search: q, sort, page, limit: LIMIT }), [q, sort, page]);

  const confirmDelete = async () => {
    setDeleting(true); setActionError("");
    try {
      await companiesApi.remove(toDelete._id);
      setNotice(`Company "${toDelete.name}" was deleted.`); setToDelete(null);
      if (data.companies.length === 1 && page > 1) set({ page: page - 1 }); else reload(true);
    } catch (e) { setActionError(describeError(e)); setToDelete(null); } // e.g. 409 "still has jobs"
    finally { setDeleting(false); }
  };

  const list = data?.companies || [];
  return (
    <section>
      <div className="row between"><h2>Companies {data && `(${data.pagination.total})`}</h2><Link className="btn" to="/companies/new">+ New company</Link></div>
      <Alert type="success" onClose={() => { setNotice(""); navigate(location.pathname + location.search, { replace: true, state: null }); }}>{notice}</Alert>
      <Alert type="error" onClose={() => setActionError("")}>{actionError}</Alert>
      <div className="toolbar">
        <SearchBox value={q} onSearch={(v) => set({ q: v })} placeholder="Search name, industry or location" />
        <select value={sort} onChange={(e) => set({ sort: e.target.value })}><option value="name">Name A–Z</option><option value="-name">Name Z–A</option><option value="industry">Industry</option><option value="-createdAt">Newest</option></select>
        <button className="btn btn-outline" onClick={clear}>Clear</button>
      </div>
      <DataState state={state} error={error} onRetry={reload} empty={state === "ok" && list.length === 0} emptyMessage={q ? "No companies match your search." : "No companies yet."}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Industry</th><th>Location</th><th>Website</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c._id}>
                  <td><strong>{c.name}</strong></td><td>{c.industry || "—"}</td><td>{c.location || "—"}</td><td>{c.website || "—"}</td>
                  <td className="actions">
                    <Link className="btn btn-outline btn-sm" to={`/companies/${c._id}`}>View</Link>
                    {isAdmin && <Link className="btn btn-outline btn-sm" to={`/companies/${c._id}/edit`}>Edit</Link>}
                    {isAdmin && <button className="btn btn-danger btn-sm" onClick={() => setToDelete(c)}>Delete</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination pagination={data?.pagination} onPage={(p) => set({ page: p })} />
      </DataState>
      <ConfirmDialog open={!!toDelete} busy={deleting} title="Delete this company?" message={toDelete ? `"${toDelete.name}" will be permanently deleted. Companies that still have jobs cannot be deleted.` : ""} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </section>
  );
}
