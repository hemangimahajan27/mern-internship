import { useEffect, useState } from "react";

// Three sources let you test every UI state with a real fetch() call.
const SOURCES = {
  "/jobs.json": "Jobs list (success)",
  "/empty-jobs.json": "Empty list",
  "/missing-jobs.json": "Broken URL (error)",
};

export default function LoadJobs() {
  const [source, setSource] = useState("/jobs.json");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadJobs() {
      try {
        setLoading(true);
        setError("");

        // Small delay so the loading message is visible.
        await new Promise((resolve) => setTimeout(resolve, 700));

        const response = await fetch(source, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        const data = await response.json();
        setJobs(data);
      } catch (err) {
        if (err.name === "AbortError") return; // the effect was cleaned up
        setJobs([]);
        setError(`Unable to load jobs. ${err.message}`);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadJobs();

    // Cleanup: cancel the request if the source changes or the component unmounts.
    return () => controller.abort();
  }, [source, reloadCount]);

  return (
    <section>
      <h2>Load Jobs</h2>

      <div className="inline-form">
        <label htmlFor="source" className="sr-only">Data source</label>
        <select id="source" className="input" value={source} onChange={(e) => setSource(e.target.value)}>
          {Object.entries(SOURCES).map(([url, label]) => (
            <option key={url} value={url}>{label}</option>
          ))}
        </select>
        <button type="button" className="btn" onClick={() => setReloadCount((n) => n + 1)} disabled={loading}>
          Reload
        </button>
      </div>

      {loading && <p className="notice" role="status">Loading jobs…</p>}

      {!loading && error && <p className="notice error-box" role="alert">{error}</p>}

      {!loading && !error && jobs.length === 0 && <p className="notice">No jobs found</p>}

      {!loading && !error && jobs.length > 0 && (
        <ul className="plain-list">
          {jobs.map((job) => (
            <li key={job.id}>
              <span>
                <strong>{job.title}</strong>
                <small>{job.company} · {job.location}</small>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
