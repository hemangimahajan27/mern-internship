import seedCandidates from "../data/candidates.js";
import { clone, simulateRequest } from "./apiConfig.js";

// In-memory "database". Resets when the page is refreshed.
let candidates = clone(seedCandidates);

export function getCandidates() {
  return simulateRequest(() => candidates);
}

export function getCandidateById(candidateId) {
  return simulateRequest(() => {
    const candidate = candidates.find((item) => item.id === Number(candidateId));
    if (!candidate) throw new Error("Candidate not found");
    return candidate;
  });
}

export function createCandidate(candidate) {
  return simulateRequest(() => {
    const newCandidate = {
      ...candidate,
      id: Math.max(0, ...candidates.map((item) => item.id)) + 1,
      appliedDate: new Date().toISOString().slice(0, 10),
    };
    candidates = [...candidates, newCandidate];
    return newCandidate;
  });
}

export function updateCandidate(candidateId, changes) {
  return simulateRequest(() => {
    const existing = candidates.find((item) => item.id === Number(candidateId));
    if (!existing) throw new Error("Candidate not found");
    const updated = { ...existing, ...changes, id: existing.id };
    candidates = candidates.map((item) => (item.id === existing.id ? updated : item));
    return updated;
  });
}

export function deleteCandidate(candidateId) {
  return simulateRequest(() => {
    if (!candidates.some((item) => item.id === Number(candidateId))) {
      throw new Error("Candidate not found");
    }
    candidates = candidates.filter((item) => item.id !== Number(candidateId));
    return { id: Number(candidateId), deleted: true };
  });
}

// A candidate applying for a job: creates a candidate with status "Applied".
export function applyForJob(job, applicant) {
  return simulateRequest(() => {
    const newCandidate = {
      id: Math.max(0, ...candidates.map((item) => item.id)) + 1,
      name: applicant.fullName.trim(),
      email: applicant.email.trim(),
      phone: applicant.phone.trim(),
      position: job.title,
      experience: Number(applicant.experience),
      location: applicant.currentLocation.trim() || "Not specified",
      status: "Applied",
      skills: [],
      appliedDate: new Date().toISOString().slice(0, 10),
      jobId: job.id,
      company: job.company,
      resumeFilename: applicant.resumeFilename.trim(),
      coverLetter: applicant.coverLetter.trim(),
    };
    candidates = [...candidates, newCandidate];
    return newCandidate;
  });
}
