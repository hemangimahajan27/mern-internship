import { apiDelete, apiGet, apiPatch, apiPost, apiPut, toQueryString } from "./apiClient.js";
import { createApplication } from "./applicationService.js";

// All candidates (up to the API's maximum page size of 100). Used by the dashboard statistics.
export function getCandidates(filters = {}) {
  return apiGet(`/api/candidates${toQueryString({ limit: 100, ...filters })}`);
}

// One page of candidates plus pagination details:
//   getCandidatesPage({ search: "react", status: "Interview", page: 2, limit: 9 })
//   -> { items: [...], pagination: { page, limit, total, totalPages } }
export async function getCandidatesPage(filters = {}) {
  const result = await apiGet(`/api/candidates${toQueryString(filters)}`, { raw: true });
  return { items: result.data, pagination: result.pagination };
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

// PATCH: send only what changed, e.g. updateCandidate(id, { status: "Interview" })
export function updateCandidate(candidateId, changes) {
  return apiPatch(`/api/candidates/${candidateId}`, changes);
}

export function deleteCandidate(candidateId) {
  return apiDelete(`/api/candidates/${candidateId}`);
}

// Applying for a job takes two steps:
//   1. find the candidate by email (or create one if this is a new applicant)
//   2. create an application that links that candidate to the job
export async function applyForJob(job, applicant) {
  const email = applicant.email.trim().toLowerCase();

  const [existing] = await getCandidates({ email });
  const candidate =
    existing ||
    (await createCandidate({
      name: applicant.fullName.trim(),
      email,
      phone: applicant.phone.trim(),
      location: applicant.currentLocation.trim() || "Not specified",
      experience: Number(applicant.experience),
      currentPosition: "Not specified",
      skills: [],
      status: "Applied",
    }));

  return createApplication({
    candidateId: candidate.id,
    jobId: job.id,
    coverLetter: applicant.coverLetter.trim(),
    resumeFilename: applicant.resumeFilename.trim(),
  });
}
