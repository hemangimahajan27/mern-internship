import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import CandidateCard from "../components/CandidateCard.jsx";
import SearchBar from "../components/SearchBar.jsx";
import StatusFilter from "../components/StatusFilter.jsx";
import Pagination from "../components/Pagination.jsx";
import LoadingState from "../components/LoadingState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import EmptyState from "../components/EmptyState.jsx";
import RefreshBar from "../components/RefreshBar.jsx";
import useFetch from "../hooks/useFetch.js";
import useDocumentTitle from "../hooks/useDocumentTitle.js";
import { getCandidatesPage } from "../services/candidateService.js";
import { STATUSES } from "../data/constants.js";

const PAGE_SIZE = 9;
const DEFAULT_SORT = "-appliedAt";

const SORT_OPTIONS = [
  { value: "-appliedAt", label: "Newest applications" },
  { value: "appliedAt", label: "Oldest applications" },
  { value: "-experience", label: "Most experienced" },
  { value: "name", label: "Name A-Z" },
];

const EXPERIENCE_OPTIONS = [
  { value: "", label: "Any experience" },
  { value: "1", label: "1+ years" },
  { value: "3", label: "3+ years" },
  { value: "5", label: "5+ years" },
];

export default function Candidates() {
  // Everything the user picks lives in the URL: ?q=react&status=Interview&experienceMin=3&sort=name&page=2
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const status = searchParams.get("status") || "";
  const experienceMin = searchParams.get("experienceMin") || "";
  const sort = searchParams.get("sort") || DEFAULT_SORT;
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  // Message sent by the Add Candidate page via navigate("/candidates", { state }).
  const routerLocation = useLocation();
  const [dismissed, setDismissed] = useState(false);
  const successMessage = dismissed ? "" : routerLocation.state?.message;

  const experienceId = useId();
  const sortId = useId();

  // The server does the searching, filtering, sorting and paging: this page asks for one page at a time.
  const { data, loading, error, lastUpdated, reload } = useFetch(
    () => getCandidatesPage({ search: q, status, experienceMin, sort, page, limit: PAGE_SIZE }),
    [q, status, experienceMin, sort, page],
    { refreshInterval: 60000 } // automatic refresh every 60 seconds
  );
  const candidates = data?.items ?? [];
  const pagination = data?.pagination;

  useDocumentTitle(`${pagination ? pagination.total : 0} Candidates | CareerConnect`);

  // Functional update: always builds on the CURRENT URL, even when called from a timer.
  const updateParams = (changes) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
        if (!("page" in changes)) next.delete("page"); // a new filter starts again from page 1
        return next;
      },
      { replace: true, state: routerLocation.state }
    );
  };

  // The search box updates instantly; the request waits until typing pauses (debounce).
  const [searchInput, setSearchInput] = useState(q);
  const searchTimer = useRef(null);
  useEffect(() => () => clearTimeout(searchTimer.current), []);

  const handleSearchChange = (value) => {
    setSearchInput(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => updateParams({ q: value.trim() }), 350);
  };

  const clearFilters = () => {
    clearTimeout(searchTimer.current);
    setSearchInput("");
    setSearchParams({}, { replace: true, state: routerLocation.state });
  };

  const hasFilters = Boolean(q || status || experienceMin || sort !== DEFAULT_SORT);
  const firstShown = pagination && pagination.total > 0 ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const lastShown = pagination ? firstShown + candidates.length - (candidates.length ? 1 : 0) : 0;

  let results;
  if (error) {
    results = <ErrorState message={error} onRetry={reload} />;
  } else if (loading && !data) {
    results = <LoadingState message="Loading candidates..." />;
  } else if (candidates.length === 0) {
    results = <EmptyState message="No candidates found" actionLabel="Clear filters" onAction={clearFilters} />;
  } else {
    results = (
      <>
        <p className="muted" aria-live="polite">
          Showing {firstShown}-{lastShown} of {pagination.total} candidates
        </p>
        <div className="grid">
          {candidates.map((candidate) => (<CandidateCard key={candidate.id} candidate={candidate} />))}
        </div>
        <Pagination pagination={pagination} onPageChange={(nextPage) => updateParams({ page: nextPage > 1 ? String(nextPage) : "" })} />
      </>
    );
  }

  return (
    <section>
      <div className="page-head">
        <h1>Candidates</h1>
        <Link to="/candidates/new" className="btn primary">+ Add candidate</Link>
      </div>

      {successMessage && (
        <p className="banner success" role="status">
          {successMessage}
          <button type="button" className="link" onClick={() => setDismissed(true)}>Dismiss</button>
        </p>
      )}

      <RefreshBar lastUpdated={lastUpdated} loading={loading} onRefresh={reload} source="Express + MongoDB" />

      <div className="toolbar">
        <SearchBar label="Search candidates" placeholder="Search by name, email, position or skill" value={searchInput} onChange={handleSearchChange} />
        <StatusFilter options={STATUSES} value={status} onChange={(value) => updateParams({ status: value })} />

        <div className="field">
          <label htmlFor={experienceId}>Experience</label>
          <select id={experienceId} className="input" value={experienceMin} onChange={(event) => updateParams({ experienceMin: event.target.value })}>
            {EXPERIENCE_OPTIONS.map((option) => (<option key={option.value} value={option.value}>{option.label}</option>))}
          </select>
        </div>

        <div className="field">
          <label htmlFor={sortId}>Sort by</label>
          <select id={sortId} className="input" value={sort} onChange={(event) => updateParams({ sort: event.target.value })}>
            {SORT_OPTIONS.map((option) => (<option key={option.value} value={option.value}>{option.label}</option>))}
          </select>
        </div>

        <button type="button" className="btn ghost" onClick={clearFilters} disabled={!hasFilters}>Clear</button>
      </div>

      <div className={loading && data ? "results loading" : "results"} aria-busy={loading}>
        {results}
      </div>
    </section>
  );
}
