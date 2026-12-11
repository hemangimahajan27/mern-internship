import * as candidateService from "../services/candidateService.js";
import { validateCandidate } from "../validators/candidateValidator.js";
import { pickFilters } from "../utils/query.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

function validateOrThrow(body, options) {
  const { errors, data } = validateCandidate(body, options);
  if (errors.length > 0) throw ApiError.badRequest("Validation failed", errors);
  return data;
}

// GET /api/candidates?search=rahul&status=Interview&location=Bangalore&position=developer
export const listCandidates = asyncHandler((req, res) => {
  const filters = pickFilters(req.query, ["search", "status", "location", "position"]);
  const candidates = candidateService.getAllCandidates(filters);

  res.status(200).json({ success: true, count: candidates.length, data: candidates });
});

export const getCandidate = asyncHandler((req, res) => {
  const candidate = candidateService.getCandidateById(req.resourceId);
  if (!candidate) throw ApiError.notFound("Candidate not found");

  res.status(200).json({ success: true, data: candidate });
});

export const createCandidate = asyncHandler((req, res) => {
  const data = validateOrThrow(req.body);
  const candidate = candidateService.createCandidate(data);

  res.status(201).json({ success: true, data: candidate });
});

export const replaceCandidate = asyncHandler((req, res) => {
  const data = validateOrThrow(req.body);
  const candidate = candidateService.replaceCandidate(req.resourceId, data);
  if (!candidate) throw ApiError.notFound("Candidate not found");

  res.status(200).json({ success: true, data: candidate });
});

export const updateCandidate = asyncHandler((req, res) => {
  const changes = validateOrThrow(req.body, { partial: true });
  const candidate = candidateService.updateCandidate(req.resourceId, changes);
  if (!candidate) throw ApiError.notFound("Candidate not found");

  res.status(200).json({ success: true, data: candidate });
});

export const deleteCandidate = asyncHandler((req, res) => {
  const candidate = candidateService.deleteCandidate(req.resourceId);
  if (!candidate) throw ApiError.notFound("Candidate not found");

  res.status(200).json({ success: true, message: "Candidate deleted successfully", data: candidate });
});
