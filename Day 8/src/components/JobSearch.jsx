import { useState } from "react";

const jobs = [
  { id: 1, title: "Frontend Developer", company: "Pixel Labs", location: "Pune" },
  { id: 2, title: "Backend Developer", company: "DataBridge", location: "Mumbai" },
  { id: 3, title: "Full Stack Developer", company: "Stackly", location: "Bengaluru" },
  { id: 4, title: "UI/UX Designer", company: "Designwave", location: "Remote" },
  { id: 5, title: "Data Analyst", company: "Insightful", location: "Hyderabad" },
  { id: 6, title: "DevOps Engineer", company: "CloudNine", location: "Pune" },
  { id: 7, title: "QA Engineer", company: "TestRight", location: "Chennai" },
  { id: 8, title: "Product Manager", company: "Launchpad", location: "Delhi" },
  { id: 9, title: "React Developer", company: "Componentry", location: "Remote" },
  { id: 10, title: "Mobile App Developer", company: "TapForge", location: "Pune" },
];

export default function JobSearch() {
  const [searchTerm, setSearchTerm] = useState("");

  const handleChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleClear = () => {
    setSearchTerm("");
  };

  // Derived on every render, so the list updates as the user types.
  const query = searchTerm.trim().toLowerCase();
  const filteredJobs = jobs.filter((job) => job.title.toLowerCase().includes(query));

  return (
    <section>
      <h2>Job Search</h2>

      <div className="search-row">
        <label htmlFor="job-search" className="sr-only">
          Search by job title
        </label>
        <input
          id="job-search"
          type="text"
          className="input"
          placeholder="Search by job title, e.g. developer"
          value={searchTerm}
          onChange={handleChange}
        />
        <button type="button" className="btn ghost" onClick={handleClear} disabled={!searchTerm}>
          Clear
        </button>
      </div>

      <p className="muted" aria-live="polite">
        Showing {filteredJobs.length} of {jobs.length} jobs
      </p>

      {filteredJobs.length > 0 ? (
        <ul className="job-list">
          {filteredJobs.map((job) => (
            <li key={job.id} className="job">
              <strong>{job.title}</strong>
              <span>
                {job.company} – {job.location}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="notice">
          No jobs match "{searchTerm}". Try a different title or clear the search.
        </p>
      )}
    </section>
  );
}
