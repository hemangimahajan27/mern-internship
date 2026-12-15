import Application from "../models/Application.js";
import Candidate from "../models/Candidate.js";
import ApiError from "../utils/ApiError.js";
import { runListQuery, updateDocument } from "../utils/listQuery.js";
import {
  assertArrays, containsRegex, exactRegex, parseFields, parseNumber, parsePagination, parseSort, pickBody, pickQuery,
} from "../utils/query.js";

const FIELDS = ["name", "email", "phone", "location", "experience", "currentPosition", "skills", "status", "appliedAt"];
const SORT_FIELDS = ["appliedAt", "createdAt", "name", "experience", "status", "location"];
const OUTPUT_FIELDS = [...FIELDS, "createdAt", "updatedAt"];

const duplicateEmail = (email) => new ApiError(409, `A candidate with email "${email}" already exists`);

// GET /api/candidates?search=react&status=Interview&location=Bangalore&experienceMin=3&sort=-experience&page=1&limit=10
export async function list(rawQuery) {
  const query = pickQuery(rawQuery, [
    "search", "status", "location", "email", "skill", "experienceMin", "experienceMax",
    "sort", "page", "limit", "fields",
  ]);
  const filter = {};

  if (query.search) {
    const pattern = containsRegex(query.search);
    filter.$or = [{ name: pattern }, { email: pattern }, { currentPosition: pattern }, { skills: pattern }];
  }
  if (query.status) filter.status = query.status;
  if (query.location) filter.location = exactRegex(query.location);
  if (query.email) filter.email = query.email.toLowerCase();
  if (query.skill) filter.skills = exactRegex(query.skill);

  // experienceMin=3 -> experience >= 3, experienceMax=6 -> experience <= 6 (they can be combined)
  const experienceMin = parseNumber(query, "experienceMin");
  const experienceMax = parseNumber(query, "experienceMax");
  if (experienceMin !== undefined || experienceMax !== undefined) {
    filter.experience = {};
    if (experienceMin !== undefined) filter.experience.$gte = experienceMin;
    if (experienceMax !== undefined) filter.experience.$lte = experienceMax;
  }

  return runListQuery(Candidate, filter, {
    sort: parseSort(query.sort, SORT_FIELDS, "-appliedAt"),
    select: parseFields(query.fields, OUTPUT_FIELDS),
    ...parsePagination(query),
  });
}

export const getById = (id) => Candidate.findById(id);

export async function create(body) {
  const data = pickBody(body, FIELDS);
  assertArrays(data, ["skills"]);

  // Friendly pre-check; the unique index still protects against two requests arriving at once.
  if (typeof data.email === "string" && (await Candidate.exists({ email: data.email.trim().toLowerCase() }))) {
    throw duplicateEmail(data.email.trim().toLowerCase());
  }
  return Candidate.create(data);
}

export async function replace(id, body) {
  const data = pickBody(body, FIELDS);
  assertArrays(data, ["skills"]);
  const candidate = await Candidate.findById(id);
  if (!candidate) return null;

  if (typeof data.email === "string") {
    const email = data.email.trim().toLowerCase();
    if (await Candidate.exists({ email, _id: { $ne: id } })) throw duplicateEmail(email);
  }

  candidate.overwrite({ status: "Applied", appliedAt: candidate.appliedAt, ...data });
  await candidate.save();
  return candidate;
}

export async function update(id, body) {
  const changes = pickBody(body, FIELDS);
  assertArrays(changes, ["skills"]);
  if (Object.keys(changes).length === 0) throw ApiError.badRequest("Provide at least one valid field to update");

  if (typeof changes.email === "string") {
    const email = changes.email.trim().toLowerCase();
    if (await Candidate.exists({ email, _id: { $ne: id } })) throw duplicateEmail(email);
  }
  return updateDocument(Candidate, id, changes);
}

export async function remove(id) {
  const candidate = await Candidate.findByIdAndDelete(id);
  if (candidate) await Application.deleteMany({ candidateId: id });
  return candidate;
}
