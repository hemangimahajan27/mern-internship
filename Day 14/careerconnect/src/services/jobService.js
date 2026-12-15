import { apiDelete, apiGet, apiPatch, apiPost, apiPut, toQueryString } from "./apiClient.js";

// Every function maps to one Express endpoint. Pages never call fetch() directly.

// getJobs({ search: "react", location: "Pune" }) -> GET /api/jobs?limit=100&search=react&location=Pune
// (limit=100 is the API's maximum page size; there are far fewer jobs than that.)
export function getJobs(filters = {}) {
  return apiGet(`/api/jobs${toQueryString({ limit: 100, ...filters })}`);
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
