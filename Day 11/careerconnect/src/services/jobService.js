import seedJobs from "../data/jobs.js";
import { clone, simulateRequest } from "./apiConfig.js";
import { apiGet } from "./apiClient.js";

// Day 11: reading jobs now goes to the real Node.js API (GET /api/jobs, GET /api/jobs/:id).
// createJob / updateJob / deleteJob stay simulated until the Express backend adds those routes.
export function getJobs() {
  return apiGet("/api/jobs");
}

export function getJobById(jobId) {
  return apiGet(`/api/jobs/${jobId}`);
}

// In-memory "database" for the write operations below. Resets when the page is refreshed.
let jobs = clone(seedJobs);

export function createJob(job) {
  return simulateRequest(() => {
    const newJob = { ...job, id: Math.max(0, ...jobs.map((item) => item.id)) + 1 };
    jobs = [...jobs, newJob];
    return newJob;
  });
}

export function updateJob(jobId, changes) {
  return simulateRequest(() => {
    const existing = jobs.find((item) => item.id === Number(jobId));
    if (!existing) throw new Error("Job not found");
    const updated = { ...existing, ...changes, id: existing.id };
    jobs = jobs.map((item) => (item.id === existing.id ? updated : item));
    return updated;
  });
}

export function deleteJob(jobId) {
  return simulateRequest(() => {
    if (!jobs.some((item) => item.id === Number(jobId))) throw new Error("Job not found");
    jobs = jobs.filter((item) => item.id !== Number(jobId));
    return { id: Number(jobId), deleted: true };
  });
}
