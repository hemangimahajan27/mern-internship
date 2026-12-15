import Company from "../models/Company.js";
import Job from "../models/Job.js";
import ApiError from "../utils/ApiError.js";
import { runListQuery, updateDocument } from "../utils/listQuery.js";
import {
  assertArrays, containsRegex, exactRegex, parseFields, parsePagination, parseSort, pickBody, pickQuery,
} from "../utils/query.js";

const FIELDS = ["name", "industry", "location", "website", "companySize", "description", "isActive"];
const SORT_FIELDS = ["name", "industry", "location", "createdAt"];
const OUTPUT_FIELDS = [...FIELDS, "createdAt", "updatedAt"];

// GET /api/companies?search=tech&industry=Software&isActive=true&sort=name&page=1&limit=10
export async function list(rawQuery) {
  const query = pickQuery(rawQuery, ["search", "industry", "location", "isActive", "sort", "page", "limit", "fields"]);
  const filter = {};

  if (query.search) {
    const pattern = containsRegex(query.search);
    filter.$or = [{ name: pattern }, { industry: pattern }, { description: pattern }];
  }
  if (query.industry) filter.industry = exactRegex(query.industry);
  if (query.location) filter.location = exactRegex(query.location);
  if (query.isActive) filter.isActive = query.isActive === "true";

  return runListQuery(Company, filter, {
    sort: parseSort(query.sort, SORT_FIELDS, "name"),
    select: parseFields(query.fields, OUTPUT_FIELDS),
    ...parsePagination(query),
  });
}

export const getById = (id) => Company.findById(id);

export async function create(body) {
  const data = pickBody(body, FIELDS);
  assertArrays(data, []);
  return Company.create(data);
}

export async function update(id, body) {
  const changes = pickBody(body, FIELDS);
  if (Object.keys(changes).length === 0) throw ApiError.badRequest("Provide at least one valid field to update");
  return updateDocument(Company, id, changes);
}

export async function remove(id) {
  // Refuse to leave jobs pointing at a company that no longer exists.
  if (await Job.exists({ companyId: id })) {
    throw new ApiError(409, "This company still has jobs. Delete or reassign its jobs first");
  }
  return Company.findByIdAndDelete(id);
}
