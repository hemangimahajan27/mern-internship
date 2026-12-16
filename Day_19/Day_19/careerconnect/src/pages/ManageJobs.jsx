import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { jobsApi } from "../services/api";
import useFetch from "../hooks/useFetch";
import useUrlParams from "../hooks/useUrlParams";
import SearchBox from "../components/SearchBox";
import Pagination from "../components/Pagination";
import ConfirmDialog from "../components/ConfirmDialog";
import DataState from "../components/DataState";
import Alert from "../components/Alert";
import { describeError } from "../utils/errors";
import { date, experience, salary } from "../utils/format";

const TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Remote"];
const LIMIT = 8;

export default function ManageJobs() {
  const { get, set, clear, page } = useUrlParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [notice, setNotice] = useState(location.state?.notice || "");
  const created = location.state?.created;
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");

  const q = get("q"), loc = get("location"), type = get("type"), status = get("status"), sort = get("sort", "-createdAt");
  const { data, state, error, reload } = useFetch(
    () => jobsApi.mine({ search: q, location: loc, employmentType: type, status, sort, page, limit: LIMIT }),
    [q, loc, type, status, sort, page]
  );

  const confirmDelete = async () => {
    setDeleting(true); setActionError("");
    try {
      await jobsApi.remove(toDelete._id);              // DELETE /api/jobs/:id
      setNotice(`Job "${toDelete.title}" was deleted.`);
      setToDelete(null);
      // Server-confirmed: the list is re-fetched, so the row disappears only because the database no longer has it.
      if (data.jobs.length === 1 && page > 1) set({ page: page - 1 }); else reload(true);
    } catch (e) { setActionError(describeError(e)); setToDelete(null); }
    finally { setDeleting(false); }
  };

  const jobs = data?.jobs || [];
  return (
    <section>
      <div className="row between"><h2>Manage jobs</h2><Link className="btn" to="/jobs/new">+ Create job</Link></div>
      <Alert type="success" onClose={() => { setNotice(""); navigate(location.pathname + location.search, { replace: true, state: null }); }}>{notice || (created && `Job "${created.title}" was created.`)}</Alert>
      <Alert type="error" onClose={() => setActionError("")}>{actionError}</Alert>

      <div className="toolbar">
        <SearchBox value={q} onSearch={(v) => set({ q: v })} placeholder="Search by title" />
        <SearchBox value={loc} onSearch={(v) => set({ location: v })} placeholder="Location" />
        <select value={type} onChange={(e) => set({ type: e.target.value })}><option value="">All types</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        <select value={status} onChange={(e) => set({ status: e.target.value })}><option value="">Open and closed</option><option value="open">Open</option><option value="closed">Closed</option></select>
        <select value={sort} onChange={(e) => set({ sort: e.target.value })}>
          <option value="-createdAt">Newest first</option><option value="createdAt">Oldest first</option>
          <option value="title">Title A–Z</option><option value="-title">Title Z–A</option>
          <option value="-salaryMax">Highest salary</option><option value="experienceMin">Least experience</option>
        </select>
        <button className="btn btn-outline" onClick={clear}>Clear</button>
      </div>

      <DataState state={state} error={error} onRetry={reload} empty={state === "ok" && jobs.length === 0}
        emptyMessage={q || loc || type || status ? "No jobs match your filters." : "No jobs yet. Create your first job."}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Company</th><th>Location</th><th>Type</th><th>Experience</th><th>Salary</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j._id} className={created && created.id === j._id ? "highlight" : ""}>
                  <td><strong>{j.title}</strong></td>
                  <td>{j.company?.name}</td><td>{j.location}</td><td>{j.employmentType}</td>
                  <td>{experience(j)}</td><td>{salary(j)}</td>
                  <td><span className={`status status-${j.status}`}>{j.status}</span></td>
                  <td>{date(j.createdAt)}</td>
                  <td className="actions">
                    <Link className="btn btn-outline btn-sm" to={`/recruiter/jobs/${j._id}`}>View</Link>
                    <Link className="btn btn-outline btn-sm" to={`/recruiter/jobs/${j._id}/edit`}>Edit</Link>
                    <button className="btn btn-danger btn-sm" onClick={() => setToDelete(j)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination pagination={data?.pagination} onPage={(p) => set({ page: p })} />
      </DataState>

      <ConfirmDialog open={!!toDelete} busy={deleting} title="Delete this job?"
        message={toDelete ? `"${toDelete.title}" and all applications to it will be permanently deleted.` : ""}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </section>
  );
}
