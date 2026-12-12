import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from "./apiClient.js";

// Optional filters are sent as query parameters: getCandidates({ status: "Interview" })
export function getCandidates(filters = {}) {
  const params = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value !== undefined && value !== "")
  );
  const query = params.toString();
  return apiGet(`/api/candidates${query ? `?${query}` : ""}`);
}

export function getCandidateById(candidateId) {
  return apiGet(`/api/candidates/${candidateId}`);
}

export function createCandidate(candidate) {
  return apiPost("/api/candidates", candidate);
}

export function replaceCandidate(candidateId, candidate) {
  return apiPut(`/api/candidates/${candidateId}`, candidate);
}

// PATCH: send only what changed, e.g. updateCandidate(3, { status: "Interview" })
export function updateCandidate(candidateId, changes) {
  return apiPatch(`/api/candidates/${candidateId}`, changes);
}

export function deleteCandidate(candidateId) {
  return apiDelete(`/api/candidates/${candidateId}`);
}

// A candidate applying for a job: creates a candidate with status "Applied".
export function applyForJob(job, applicant) {
  return createCandidate({
    name: applicant.fullName.trim(),
    email: applicant.email.trim(),
    phone: applicant.phone.trim(),
    position: job.title,
    experience: Number(applicant.experience),
    location: applicant.currentLocation.trim() || "Not specified",
    status: "Applied",
    skills: [],
    jobId: job.id,
    company: job.company,
    resumeFilename: applicant.resumeFilename.trim(),
    coverLetter: applicant.coverLetter.trim(),
  });
}
