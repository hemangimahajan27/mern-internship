import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { candidatesApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { time } from "../utils/format";

const STATUSES = ["Applied", "Shortlisted", "Interview", "Hired", "Rejected"];
const NEXT = { Applied: "Shortlisted", Shortlisted: "Interview", Interview: "Hired" }; // Applied → Shortlisted → Interview → Hired

export default function Candidates() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "", status = params.get("status") || "", page = Number(params.get("page")) || 1;
  const expMin = params.get("expMin") || "", expMax = params.get("expMax") || "";
  const [search, setSearch] = useState(q);
  const [data, setData] = useState({ candidates: [], pagination: { page: 1, pages: 1, total: 0 } });
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setState("loading");
    try { setData(await candidatesApi.list({ search: q, status, experienceMin: expMin, experienceMax: expMax, page, limit: 6 })); setState("ok"); setUpdated(new Date()); }
    catch (e) { setError(e.message); setState("error"); }
  }, [q, status, expMin, expMax, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { const id = setInterval(() => load(true), 60000); return () => clearInterval(id); }, [load]);
  useEffect(() => { document.title = `${data.pagination.total} Candidates · CareerConnect`; }, [data.pagination.total]);

  // debounce the search box
  useEffect(() => { const id = setTimeout(() => { if (search !== q) set({ q: search, page: "" }); }, 400); return () => clearTimeout(id); }); // eslint-disable-line

  const set = (o) => { const n = new URLSearchParams(params); Object.entries(o).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k))); setParams(n, { replace: true }); };
  const changeStatus = async (c, s) => { setError(""); try { await candidatesApi.setStatus(c._id, s); load(true); } catch (e) { setError(e.message); } };
  const remove = async (c) => { if (!window.confirm(`Delete ${c.name}?`)) return; try { await candidatesApi.remove(c._id); load(true); } catch (e) { setError(e.message); } };
  const { pagination: pg } = data;

  return (
    <section>
      <div className="row between"><h2>Candidates ({pg.total})</h2><Link className="btn" to="/candidates/new">+ Add candidate</Link><span className="muted">{updated && `Last updated ${time(updated)}`} <button className="btn btn-outline btn-sm" onClick={() => load()}>Refresh</button></span></div>
      <div className="filters">
        <input placeholder="Search name, position or skill" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={status} onChange={(e) => set({ status: e.target.value, page: "" })}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <input type="number" min="0" className="small" placeholder="Min yrs" value={expMin} onChange={(e) => set({ expMin: e.target.value, page: "" })} />
        <input type="number" min="0" className="small" placeholder="Max yrs" value={expMax} onChange={(e) => set({ expMax: e.target.value, page: "" })} />
        <button className="btn btn-outline" onClick={() => { setSearch(""); setParams({}, { replace: true }); }}>Clear</button>
      </div>
      {state === "ok" && error && <p className="state error">{error}</p>}
      {state === "loading" && <p className="state">Loading candidates…</p>}
      {state === "error" && <p className="state error">{error} <button className="btn btn-sm" onClick={() => load()}>Try again</button></p>}
      {state === "ok" && data.candidates.length === 0 && <p className="state">No candidates found.</p>}
      {state === "ok" && data.candidates.map((c) => (
        <article className="card row between" key={c._id}>
          <div><strong>{c.name}</strong> <span className="muted">{c.email}</span><br /><span className="muted">{c.position || "—"} · {c.experience} yrs · {c.location || "—"}</span></div>
          <div className="row">
            {NEXT[c.status] && <button className="btn btn-outline btn-sm" onClick={() => changeStatus(c, NEXT[c.status])}>Move to {NEXT[c.status]} →</button>}
            <select value={c.status} onChange={(e) => changeStatus(c, e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
            {user.role === "admin" && <button className="btn btn-danger btn-sm" onClick={() => remove(c)}>Delete</button>}
          </div>
        </article>
      ))}
      <div className="row center">
        <button className="btn btn-outline btn-sm" disabled={pg.page <= 1} onClick={() => set({ page: String(pg.page - 1) })}>← Prev</button>
        <span>Page {pg.page} of {pg.pages}</span>
        <button className="btn btn-outline btn-sm" disabled={pg.page >= pg.pages} onClick={() => set({ page: String(pg.page + 1) })}>Next →</button>
      </div>
    </section>
  );
}
