import * as jobService from "../services/jobService.js";
import { validateJob } from "../validators/jobValidator.js";
import { pickFilters } from "../utils/query.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

// Controllers translate HTTP <-> service calls. Business/data logic lives in the service.

function validateOrThrow(body, options) {
  const { errors, data } = validateJob(body, options);
  if (errors.length > 0) throw ApiError.badRequest("Validation failed", errors);
  return data;
}

// GET /api/jobs?search=react&location=Pune&employmentType=Full-time&status=Open
export const listJobs = asyncHandler((req, res) => {
  const filters = pickFilters(req.query, ["search", "location", "employmentType", "status"]);
  const jobs = jobService.getAllJobs(filters);

  res.status(200).json({ success: true, count: jobs.length, data: jobs });
});

export const getJob = asyncHandler((req, res) => {
  const job = jobService.getJobById(req.resourceId);
  if (!job) throw ApiError.notFound("Job not found");

  res.status(200).json({ success: true, data: job });
});

export const createJob = asyncHandler((req, res) => {
  const data = validateOrThrow(req.body);
  const job = jobService.createJob(data);

  res.status(201).json({ success: true, data: job });
});

export const replaceJob = asyncHandler((req, res) => {
  const data = validateOrThrow(req.body);
  const job = jobService.replaceJob(req.resourceId, data);
  if (!job) throw ApiError.notFound("Job not found");

  res.status(200).json({ success: true, data: job });
});

export const updateJob = asyncHandler((req, res) => {
  const changes = validateOrThrow(req.body, { partial: true });
  const job = jobService.updateJob(req.resourceId, changes);
  if (!job) throw ApiError.notFound("Job not found");

  res.status(200).json({ success: true, data: job });
});

export const deleteJob = asyncHandler((req, res) => {
  const job = jobService.deleteJob(req.resourceId);
  if (!job) throw ApiError.notFound("Job not found");

  res.status(200).json({ success: true, message: "Job deleted successfully", data: job });
});
