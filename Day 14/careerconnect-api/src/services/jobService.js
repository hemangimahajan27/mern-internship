import Application from "../models/Application.js";
import Company from "../models/Company.js";
import Job from "../models/Job.js";
import ApiError from "../utils/ApiError.js";
import { runListQuery, updateDocument } from "../utils/listQuery.js";
import {
  assertArrays, containsRegex, exactRegex, parseFields, parseNumber, parseObjectId, parsePagination, parseSort,
  pickBody, pickQuery,
} from "../utils/query.js";

const FIELDS = [
  "title", "companyId", "location", "employmentType", "experienceMin", "experienceMax",
  "salaryMin", "salaryMax", "skills", "status", "description", "postedAt",
];
const SORT_FIELDS = ["postedAt", "createdAt", "title", "salaryMin", "salaryMax", "experienceMin"];
const OUTPUT_FIELDS = [...FIELDS, "closedAt", "createdAt", "updatedAt"];

// Only the company fields the API needs are returned (not website, description, size, ...).
const POPULATE = { path: "companyId", select: "name industry location" };

// GET /api/jobs?search=react&location=Pune&employmentType=Full-time&status=Open&experience=3&sort=-postedAt
export async function list(rawQuery) {
  const query = pickQuery(rawQuery, [
    "search", "location", "employmentType", "status", "companyId", "skill", "experience", "minSalary",
    "sort", "page", "limit", "fields",
  ]);
  const filter = {};

  if (query.search) {
    const pattern = containsRegex(query.search);
    // A job also matches when its COMPANY name matches.
    const companies = await Company.find({ name: pattern }).select("_id");
    filter.$or = [
      { title: pattern },
      { skills: pattern },
      { description: pattern },
      ...(companies.length ? [{ companyId: { $in: companies.map((company) => company._id) } }] : []),
    ];
  }
  if (query.location) filter.location = exactRegex(query.location);
  if (query.employmentType) filter.employmentType = query.employmentType;
  if (query.status) filter.status = query.status;
  if (query.skill) filter.skills = exactRegex(query.skill);

  const companyId = parseObjectId(query, "companyId");
  if (companyId) filter.companyId = companyId;

  // experience=3 -> jobs whose experience range includes 3 years
  const experience = parseNumber(query, "experience");
  if (experience !== undefined) {
    filter.experienceMin = { $lte: experience };
    filter.experienceMax = { $gte: experience };
  }
  // minSalary=1000000 -> jobs that can pay at least that much
  const minSalary = parseNumber(query, "minSalary");
  if (minSalary !== undefined) filter.salaryMax = { $gte: minSalary };

  return runListQuery(Job, filter, {
    sort: parseSort(query.sort, SORT_FIELDS, "-postedAt"),
    select: parseFields(query.fields, OUTPUT_FIELDS),
    populate: POPULATE,
    ...parsePagination(query),
  });
}

export const getById = (id) => Job.findById(id).populate(POPULATE);

export async function create(body) {
  const data = pickBody(body, FIELDS);
  assertArrays(data, ["skills"]);
  const job = await Job.create(data);
  return job.populate(POPULATE);
}

// PUT: replace the whole job (required fields must all be present again).
export async function replace(id, body) {
  const data = pickBody(body, FIELDS);
  assertArrays(data, ["skills"]);
  const job = await Job.findById(id);
  if (!job) return null;

  job.overwrite({ status: "Open", postedAt: job.postedAt, ...data });
  await job.save();
  return job.populate(POPULATE);
}

// PATCH: change only the supplied fields.
export async function update(id, body) {
  const changes = pickBody(body, FIELDS);
  assertArrays(changes, ["skills"]);
  if (Object.keys(changes).length === 0) throw ApiError.badRequest("Provide at least one valid field to update");
  return updateDocument(Job, id, changes, POPULATE);
}

export async function remove(id) {
  const job = await Job.findByIdAndDelete(id);
  if (job) await Application.deleteMany({ jobId: id }); // no applications left pointing at a deleted job
  return job;
}
