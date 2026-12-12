import seedJobs from "../data/jobs.js";
import { equalsText, includesText } from "../utils/query.js";

// In-memory storage. It resets every time the server restarts.
// Day 13-14: these functions will talk to MongoDB (Mongoose) instead; controllers stay the same.
let jobs = structuredClone(seedJobs);
let nextId = Math.max(0, ...jobs.map((job) => job.id)) + 1;

export function getAllJobs({ search, location, employmentType, status } = {}) {
  const searchText = search?.toLowerCase();

  const result = jobs.filter((job) => {
    const matchesSearch =
      !searchText ||
      includesText(job.title, searchText) ||
      includesText(job.company, searchText) ||
      job.skills.some((skill) => includesText(skill, searchText));

    return (
      matchesSearch &&
      (!location || equalsText(job.location, location)) &&
      (!employmentType || equalsText(job.employmentType, employmentType)) &&
      (!status || equalsText(job.status, status))
    );
  });

  return structuredClone(result);
}

export function getJobById(id) {
  const job = jobs.find((item) => item.id === id);
  return job ? structuredClone(job) : null;
}

export function createJob(data) {
  const job = { id: nextId++, ...data };
  jobs = [...jobs, job];
  return structuredClone(job);
}

// PUT: replace everything except the id.
export function replaceJob(id, data) {
  if (!jobs.some((item) => item.id === id)) return null;
  const job = { id, ...data };
  jobs = jobs.map((item) => (item.id === id ? job : item));
  return structuredClone(job);
}

// PATCH: change only the supplied fields.
export function updateJob(id, changes) {
  const existing = jobs.find((item) => item.id === id);
  if (!existing) return null;
  const job = { ...existing, ...changes, id };
  jobs = jobs.map((item) => (item.id === id ? job : item));
  return structuredClone(job);
}

export function deleteJob(id) {
  const existing = jobs.find((item) => item.id === id);
  if (!existing) return null;
  jobs = jobs.filter((item) => item.id !== id);
  return structuredClone(existing);
}
