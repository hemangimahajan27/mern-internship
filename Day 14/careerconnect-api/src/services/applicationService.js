import Application from "../models/Application.js";
import Job from "../models/Job.js";
import ApiError from "../utils/ApiError.js";
import { runListQuery, updateDocument } from "../utils/listQuery.js";
import {
  OBJECT_ID_PATTERN, parseFields, parseObjectId, parsePagination, parseSort, pickBody, pickQuery,
} from "../utils/query.js";

const CREATE_FIELDS = ["candidateId", "jobId", "status", "appliedAt", "coverLetter", "resumeFilename"];
// candidateId / jobId cannot be moved to another record after creation.
const UPDATE_FIELDS = ["status", "coverLetter", "resumeFilename", "trackingCounter"];
const SORT_FIELDS = ["appliedAt", "createdAt", "status"];
const OUTPUT_FIELDS = ["candidateId", "jobId", "status", "appliedAt", "coverLetter", "resumeFilename", "trackingCounter", "createdAt", "updatedAt"];

// Return only the candidate and job fields the API needs (plus the company name for each job).
const POPULATE = [
  { path: "candidateId", select: "name email currentPosition location status" },
  { path: "jobId", select: "title location employmentType status companyId", populate: { path: "companyId", select: "name" } },
];

const alreadyApplied = () => new ApiError(409, "This candidate has already applied for this job");

// GET /api/applications?candidateId=...&jobId=...&status=Applied&sort=-appliedAt&page=1&limit=10
export async function list(rawQuery) {
  const query = pickQuery(rawQuery, ["candidateId", "jobId", "status", "sort", "page", "limit", "fields"]);
  const filter = {};

  const candidateId = parseObjectId(query, "candidateId");
  const jobId = parseObjectId(query, "jobId");
  if (candidateId) filter.candidateId = candidateId;
  if (jobId) filter.jobId = jobId;
  if (query.status) filter.status = query.status;

  return runListQuery(Application, filter, {
    sort: parseSort(query.sort, SORT_FIELDS, "-appliedAt"),
    select: parseFields(query.fields, OUTPUT_FIELDS),
    populate: POPULATE,
    ...parsePagination(query),
  });
}

export const getById = (id) => Application.findById(id).populate(POPULATE);

export async function create(body) {
  const data = pickBody(body, CREATE_FIELDS);

  for (const field of ["candidateId", "jobId"]) {
    if (data[field] !== undefined && !OBJECT_ID_PATTERN.test(String(data[field]))) {
      throw ApiError.badRequest(`${field} must be a valid id`);
    }
  }

  if (data.jobId) {
    const job = await Job.findById(data.jobId).select("status");
    if (job && job.status === "Closed") {
      throw ApiError.badRequest("This job is closed and no longer accepts applications");
    }
  }

  if (data.candidateId && data.jobId && (await Application.exists({ candidateId: data.candidateId, jobId: data.jobId }))) {
    throw alreadyApplied();
  }

  const application = await Application.create(data); // schema validators check that both ids exist
  return application.populate(POPULATE);
}

export async function update(id, body) {
  const changes = pickBody(body, UPDATE_FIELDS);
  if (Object.keys(changes).length === 0) throw ApiError.badRequest("Provide at least one valid field to update");
  return updateDocument(Application, id, changes, POPULATE);
}

export const remove = (id) => Application.findByIdAndDelete(id);
