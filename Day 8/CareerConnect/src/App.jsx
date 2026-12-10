import { useEffect, useState } from "react";
import jobs from "./data/jobs.js";
import Header from "./components/Header.jsx";
import SearchBar from "./components/SearchBar.jsx";
import JobFilters from "./components/JobFilters.jsx";
import JobList from "./components/JobList.jsx";
import ApplicationForm from "./components/ApplicationForm.jsx";
import SuccessMessage from "./components/SuccessMessage.jsx";
import Footer from "./components/Footer.jsx";

const locations = [...new Set(jobs.map((job) => job.location))].sort();
const employmentTypes = [...new Set(jobs.map((job) => job.employmentType))].sort();

export default function App() {
  // Search and filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedType, setSelectedType] = useState("");

  // Saved jobs (stored as an array of job objects)
  const [savedJobs, setSavedJobs] = useState([]);

  // Application flow
  const [selectedJob, setSelectedJob] = useState(null); // job being applied for
  const [submittedJob, setSubmittedJob] = useState(null); // job just applied for
  const [appliedIds, setAppliedIds] = useState([]);

  // Bring the form / success message into view when it appears.
  useEffect(() => {
    if (selectedJob || submittedJob) {
      document
        .getElementById("application-panel")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selectedJob, submittedJob]);

  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedLocation("");
    setSelectedType("");
  };

  // Save Job → event handler → state update → count + UI update
  const handleSaveJob = (job) => {
    setSavedJobs((prev) =>
      prev.some((saved) => saved.id === job.id) ? prev : [...prev, job]
    );
  };

  const handleRemoveSaved = (jobId) => {
    setSavedJobs((prev) => prev.filter((job) => job.id !== jobId));
  };

  const handleApply = (job) => {
    setSubmittedJob(null);
    setSelectedJob(job);
  };

  const handleCancelApply = () => setSelectedJob(null);

  const handleSubmitApplication = (job) => {
    setAppliedIds((prev) => (prev.includes(job.id) ? prev : [...prev, job.id]));
    setSubmittedJob(job);
    setSelectedJob(null);
  };

  const handleDismissSuccess = () => setSubmittedJob(null);

  // Derived data: no extra state needed for the filtered list.
  const query = searchTerm.trim().toLowerCase();
  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(query) &&
      (selectedLocation === "" || job.location === selectedLocation) &&
      (selectedType === "" || job.employmentType === selectedType)
  );

  const savedIds = savedJobs.map((job) => job.id);
  const hasActiveFilters = searchTerm !== "" || selectedLocation !== "" || selectedType !== "";

  return (
    <>
      <Header savedCount={savedJobs.length} />

      <main className="container">
        {selectedJob && (
          <ApplicationForm
            key={selectedJob.id}
            job={selectedJob}
            onSubmit={handleSubmitApplication}
            onCancel={handleCancelApply}
          />
        )}

        {submittedJob && (
          <SuccessMessage job={submittedJob} onDismiss={handleDismissSuccess} />
        )}

        <section className="panel" aria-label="Search and filters">
          <div className="filters">
            <SearchBar searchTerm={searchTerm} onSearchChange={setSearchTerm} />
            <JobFilters
              locations={locations}
              employmentTypes={employmentTypes}
              selectedLocation={selectedLocation}
              selectedType={selectedType}
              onLocationChange={setSelectedLocation}
              onTypeChange={setSelectedType}
              onClear={handleClearFilters}
              hasActiveFilters={hasActiveFilters}
            />
          </div>
        </section>

        <div className="layout">
          <section aria-labelledby="jobs-heading">
            <h2 id="jobs-heading">Open positions</h2>
            <p className="muted" aria-live="polite">
              Showing {filteredJobs.length} of {jobs.length} jobs
            </p>
            <JobList
              jobs={filteredJobs}
              savedIds={savedIds}
              appliedIds={appliedIds}
              onSave={handleSaveJob}
              onApply={handleApply}
              onClearFilters={handleClearFilters}
            />
          </section>

          <aside className="panel saved" id="saved-jobs" aria-labelledby="saved-heading">
            <h2 id="saved-heading">Saved jobs ({savedJobs.length})</h2>
            {savedJobs.length === 0 ? (
              <p className="muted">Nothing saved yet. Select "Save job" on any listing.</p>
            ) : (
              <ul className="saved-list">
                {savedJobs.map((job) => (
                  <li key={job.id}>
                    <div>
                      <strong>{job.title}</strong>
                      <span>{job.company} · {job.location}</span>
                    </div>
                    <div className="saved-actions">
                      <button type="button" className="link" onClick={() => handleApply(job)} disabled={appliedIds.includes(job.id)}>
                        {appliedIds.includes(job.id) ? "Applied" : "Apply"}
                      </button>
                      <button type="button" className="link danger" onClick={() => handleRemoveSaved(job.id)}>
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </main>

      <Footer />
    </>
  );
}
