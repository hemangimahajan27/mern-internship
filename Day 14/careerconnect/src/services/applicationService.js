import { apiDelete, apiGet, apiPatch, apiPost, toQueryString } from "./apiClient.js";

export function getApplications(filters = {}) {
  return apiGet(`/api/applications${toQueryString({ limit: 100, ...filters })}`);
}

export function getApplicationById(applicationId) {
  return apiGet(`/api/applications/${applicationId}`);
}

// createApplication({ candidateId, jobId, coverLetter, resumeFilename })
export function createApplication(application) {
  return apiPost("/api/applications", application);
}

export function updateApplication(applicationId, changes) {
  return apiPatch(`/api/applications/${applicationId}`, changes);
}

export function deleteApplication(applicationId) {
  return apiDelete(`/api/applications/${applicationId}`);
}
