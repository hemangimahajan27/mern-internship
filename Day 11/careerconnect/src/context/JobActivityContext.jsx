import { createContext, useContext, useState } from "react";

// Saved jobs and applied jobs are needed on several pages (navbar badge, job cards,
// job details, saved list), so they live in one shared context instead of one page.
const JobActivityContext = createContext(null);

export function JobActivityProvider({ children }) {
  const [savedJobs, setSavedJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);

  // Immutable update + duplicate check: the same job can never be saved twice.
  const saveJob = (job) => {
    setSavedJobs((prev) => (prev.some((saved) => saved.id === job.id) ? prev : [...prev, job]));
  };

  const removeSavedJob = (jobId) => {
    setSavedJobs((prev) => prev.filter((job) => job.id !== jobId));
  };

  const markApplied = (jobId) => {
    setAppliedJobIds((prev) => (prev.includes(jobId) ? prev : [...prev, jobId]));
  };

  const value = {
    savedJobs,
    savedCount: savedJobs.length,
    saveJob,
    removeSavedJob,
    isSaved: (jobId) => savedJobs.some((job) => job.id === jobId),
    markApplied,
    isApplied: (jobId) => appliedJobIds.includes(jobId),
  };

  return <JobActivityContext.Provider value={value}>{children}</JobActivityContext.Provider>;
}

export function useJobActivity() {
  const context = useContext(JobActivityContext);
  if (!context) throw new Error("useJobActivity must be used inside <JobActivityProvider>");
  return context;
}
