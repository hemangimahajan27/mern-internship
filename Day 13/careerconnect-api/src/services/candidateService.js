import seedCandidates from "../data/candidates.js";
import { equalsText, includesText } from "../utils/query.js";

// In-memory storage. It resets every time the server restarts.
let candidates = structuredClone(seedCandidates);
let nextId = Math.max(0, ...candidates.map((candidate) => candidate.id)) + 1;

const today = () => new Date().toISOString().slice(0, 10);

export function getAllCandidates({ search, status, location, position } = {}) {
  const searchText = search?.toLowerCase();

  const result = candidates.filter((candidate) => {
    const matchesSearch =
      !searchText ||
      includesText(candidate.name, searchText) ||
      includesText(candidate.email, searchText) ||
      includesText(candidate.position, searchText) ||
      candidate.skills.some((skill) => includesText(skill, searchText));

    return (
      matchesSearch &&
      (!status || equalsText(candidate.status, status)) &&
      (!location || equalsText(candidate.location, location)) &&
      (!position || includesText(candidate.position, position.toLowerCase()))
    );
  });

  return structuredClone(result);
}

export function getCandidateById(id) {
  const candidate = candidates.find((item) => item.id === id);
  return candidate ? structuredClone(candidate) : null;
}

export function createCandidate(data) {
  const candidate = { id: nextId++, ...data, appliedDate: data.appliedDate ?? today() };
  candidates = [...candidates, candidate];
  return structuredClone(candidate);
}

// PUT: replace everything except the id (the original applied date is kept if none is sent).
export function replaceCandidate(id, data) {
  const existing = candidates.find((item) => item.id === id);
  if (!existing) return null;
  const candidate = { id, ...data, appliedDate: data.appliedDate ?? existing.appliedDate };
  candidates = candidates.map((item) => (item.id === id ? candidate : item));
  return structuredClone(candidate);
}

// PATCH: change only the supplied fields.
export function updateCandidate(id, changes) {
  const existing = candidates.find((item) => item.id === id);
  if (!existing) return null;
  const candidate = { ...existing, ...changes, id };
  candidates = candidates.map((item) => (item.id === id ? candidate : item));
  return structuredClone(candidate);
}

export function deleteCandidate(id) {
  const existing = candidates.find((item) => item.id === id);
  if (!existing) return null;
  candidates = candidates.filter((item) => item.id !== id);
  return structuredClone(existing);
}
