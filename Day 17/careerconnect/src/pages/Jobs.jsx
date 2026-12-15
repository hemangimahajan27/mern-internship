import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { jobsApi } from "../services/api";
import JobCard from "../components/JobCard";
import { time } from "../utils/format";

const TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Remote"];

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(null);
  const [params, setParams] = useSearchParams();
  const created = useLocation().state?.created;
  const q = params.get("q") || "", location = params.get("location") || "", type = params.get("type") || "";

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try { setJobs((await jobsApi.list()).jobs); setError(""); setUpdated(new Date()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { document.title = "Jobs · CareerConnect"; load(); }, [load]);
  useEffect(() => { const id = setInterval(() => load(true), 60000); return () => clearInterval(id); }, [load]); // auto refresh

  const setParam = (k, v) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true }); };
  const locations = useMemo(() => [...new Set(jobs.map((j) => j.location))].sort(), [jobs]);
  const shown = jobs.filter((j) => j.title.toLowerCase().includes(q.toLowerCase()) && (!location || j.location === location) && (!type || j.employmentType === type));

  return (
    <section>
      <div className="row between"><h2>Jobs</h2><span className="muted">{updated && `Last updated ${time(updated)}`} <button className="btn btn-outline btn-sm" onClick={() => load()}>Refresh</button></span></div>
      <div className="filters">
        <input placeholder="Search by job title" value={q} onChange={(e) => setParam("q", e.target.value)} />
        <select value={location} onChange={(e) => setParam("location", e.target.value)}><option value="">All locations</option>{locations.map((l) => <option key={l}>{l}</option>)}</select>
        <select value={type} onChange={(e) => setParam("type", e.target.value)}><option value="">All types</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        <button className="btn btn-outline" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
      </div>
      {created && <p className="success">Job "{created}" was created and is now listed below.</p>}
      {loading && <p className="state">Loading jobs…</p>}
      {error && <p className="state error">{error} <button className="btn btn-sm" onClick={() => load()}>Try again</button></p>}
      {!loading && !error && <p className="muted">Showing {shown.length} of {jobs.length} jobs</p>}
      {!loading && !error && jobs.length === 0 && <p className="state">No jobs are available right now. Please check back later.</p>}
      {!loading && !error && jobs.length > 0 && shown.length === 0 && <p className="state">No jobs match your filters.</p>}
      <div className="grid">{shown.map((j) => <JobCard key={j._id} job={j} />)}</div>
    </section>
  );
}
