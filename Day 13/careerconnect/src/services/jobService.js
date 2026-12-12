import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from "./apiClient.js";

// Every function maps to one Express endpoint. Pages never call fetch() directly.

// Optional filters are sent as query parameters: getJobs({ search: "react", location: "Pune" })
export function getJobs(filters = {}) {
  const params = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value !== undefined && value !== "")
  );
  const query = params.toString();
  return apiGet(`/api/jobs${query ? `?${query}` : ""}`);
}

export function getJobById(jobId) {
  return apiGet(`/api/jobs/${jobId}`);
}

export function createJob(job) {
  return apiPost("/api/jobs", job);
}

export function replaceJob(jobId, job) {
  return apiPut(`/api/jobs/${jobId}`, job);
}

export function updateJob(jobId, changes) {
  return apiPatch(`/api/jobs/${jobId}`, changes);
}

export function deleteJob(jobId) {
  return apiDelete(`/api/jobs/${jobId}`);
}
