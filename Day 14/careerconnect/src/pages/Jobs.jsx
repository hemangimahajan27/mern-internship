import { useSearchParams } from "react-router-dom";
import JobCard from "../components/JobCard.jsx";
import SearchBar from "../components/SearchBar.jsx";
import StatusFilter from "../components/StatusFilter.jsx";
import LoadingState from "../components/LoadingState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import EmptyState from "../components/EmptyState.jsx";
import RefreshBar from "../components/RefreshBar.jsx";
import { companyName } from "../utils/format.js";
import useFetch from "../hooks/useFetch.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { getJobs } from "../services/jobService.js";

export default function Jobs() {
  const { data: jobs, loading, error, lastUpdated, reload } = useFetch(getJobs);
  useDocumentTitle("Jobs | CareerConnect");

  // Search and filters live in the URL (?q=react&location=Pune&type=Full-time),
  // so they survive a refresh and can be shared as a link.
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q") || "";
  const location = searchParams.get("location") || "";
  const type = searchParams.get("type") || "";

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => setSearchParams({}, { replace: true });

  if (loading) return <LoadingState message="Loading jobs..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  // Derived data: no extra state for the filtered list.
  const query = search.trim().toLowerCase();
  const locations = [...new Set(jobs.map((job) => job.location))].sort();
  const types = [...new Set(jobs.map((job) => job.employmentType))].sort();
  const filteredJobs = jobs.filter(
    (job) =>
      (job.title.toLowerCase().includes(query) || companyName(job).toLowerCase().includes(query)) &&
      (location === "" || job.location === location) &&
      (type === "" || job.employmentType === type)
  );

  return (
    <section>
      <h1>Jobs</h1>
      <RefreshBar lastUpdated={lastUpdated} loading={loading} onRefresh={reload} source="Express API" />

      <div className="toolbar">
        <SearchBar label="Search jobs" placeholder="Search by title or company" value={search} onChange={(value) => updateParam("q", value)} />
        <StatusFilter label="Location" allLabel="All locations" options={locations} value={location} onChange={(value) => updateParam("location", value)} />
        <StatusFilter label="Employment type" allLabel="All types" options={types} value={type} onChange={(value) => updateParam("type", value)} />
        <button type="button" className="btn ghost" onClick={clearFilters} disabled={!search && !location && !type}>Clear filters</button>
      </div>

      <p className="muted" aria-live="polite">Showing {filteredJobs.length} of {jobs.length} jobs</p>

      {filteredJobs.length === 0 ? (
        <EmptyState message="No jobs found" actionLabel="Clear filters" onAction={clearFilters} />
      ) : (
        <div className="grid">
          {filteredJobs.map((job) => (<JobCard key={job.id} job={job} />))}
        </div>
      )}
    </section>
  );
}
