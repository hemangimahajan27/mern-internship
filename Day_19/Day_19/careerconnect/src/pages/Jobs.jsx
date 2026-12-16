import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { jobsApi } from "../services/api";
import useFetch from "../hooks/useFetch";
import useUrlParams from "../hooks/useUrlParams";
import JobCard from "../components/JobCard";
import SearchBox from "../components/SearchBox";
import Pagination from "../components/Pagination";
import DataState from "../components/DataState";
import { time } from "../utils/format";

const TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Remote"];
const LIMIT = 12;

// Search, filters and page are sent to the API (server-side), so only one page of jobs is ever downloaded or rendered.
export default function Jobs() {
  const { get, set, clear, page } = useUrlParams();
  const created = useLocation().state?.created;
  const q = get("q"), location = get("location"), type = get("type");
  const [locations, setLocations] = useState([]);
  const [updated, setUpdated] = useState(null);

  const { data, state, error, reload } = useFetch(
    () => jobsApi.list({ search: q, location, employmentType: type, page, limit: LIMIT }),
    [q, location, type, page]
  );

  useEffect(() => { document.title = "Jobs · CareerConnect"; jobsApi.locations().then((r) => setLocations(r.locations)).catch(() => {}); }, []);
  useEffect(() => { if (state === "ok") setUpdated(new Date()); }, [data, state]);
  // Quiet refresh once a minute, only while the tab is visible. A failed quiet refresh keeps the current list on screen.
  useEffect(() => {
    const id = setInterval(() => { if (!document.hidden) reload(true); }, 60000);
    return () => clearInterval(id);
  }, [reload]);

  const jobs = data?.jobs || [];
  const filtered = Boolean(q || location || type);
  const emptyMessage = filtered
    ? `No jobs found${q ? ` for “${q}”` : ""}. Try a different keyword or clear the filters.`
    : "No jobs are available right now. Please check back later.";

  return (
    <section>
      <div className="row between"><h2>Jobs</h2><span className="muted">{updated && `Last updated ${time(updated)}`} <button className="btn btn-outline btn-sm" onClick={() => reload()}>Refresh</button></span></div>
      <div className="filters">
        <SearchBox value={q} onSearch={(v) => set({ q: v })} placeholder="Search by job title" label="Search jobs by title" />
        <select aria-label="Filter by location" value={location} onChange={(e) => set({ location: e.target.value })}><option value="">All locations</option>{locations.map((l) => <option key={l}>{l}</option>)}</select>
        <select aria-label="Filter by job type" value={type} onChange={(e) => set({ type: e.target.value })}><option value="">All types</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        <button className="btn btn-outline" onClick={clear}>Clear filters</button>
      </div>
      {created && <p className="success">Job "{created}" was created and is now listed below.</p>}
      <DataState state={state} error={error} onRetry={reload} empty={state === "ok" && jobs.length === 0} emptyMessage={emptyMessage}>
        <p className="muted" aria-live="polite">Showing {jobs.length} of {data?.pagination?.total ?? jobs.length} jobs</p>
        <div className="grid">{jobs.map((j) => <JobCard key={j._id} job={j} />)}</div>
        <Pagination pagination={data?.pagination} onPage={(p) => set({ page: p })} />
      </DataState>
    </section>
  );
}
