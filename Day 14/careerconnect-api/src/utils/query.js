import ApiError from "./ApiError.js";

export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

// Query strings can contain repeated keys or nested objects (?status[$ne]=x), which could change
// the meaning of a database filter. Keep only the allowed keys, and only plain strings.
export function pickQuery(query, allowedKeys) {
  const picked = {};
  for (const key of allowedKeys) {
    const raw = Array.isArray(query[key]) ? query[key][0] : query[key];
    if (typeof raw === "string" && raw.trim() !== "") picked[key] = raw.trim();
  }
  return picked;
}

export function parseNumber(query, key) {
  if (query[key] === undefined) return undefined;
  const value = Number(query[key]);
  if (!Number.isFinite(value)) throw ApiError.badRequest(`${key} must be a number`);
  return value;
}

export function parseObjectId(query, key) {
  if (query[key] === undefined) return undefined;
  if (!OBJECT_ID_PATTERN.test(query[key])) throw ApiError.badRequest(`${key} must be a valid id`);
  return query[key];
}

// ?page=2&limit=10  ->  { page, limit, skip }
export function parsePagination(query, { defaultLimit = 10, maxLimit = 100 } = {}) {
  const page = query.page === undefined ? 1 : Number(query.page);
  const requestedLimit = query.limit === undefined ? defaultLimit : Number(query.limit);

  if (!Number.isInteger(page) || page < 1) throw ApiError.badRequest("page must be a positive whole number");
  if (!Number.isInteger(requestedLimit) || requestedLimit < 1) throw ApiError.badRequest("limit must be a positive whole number");

  const limit = Math.min(requestedLimit, maxLimit);
  return { page, limit, skip: (page - 1) * limit };
}

export const buildPagination = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});

// ?sort=-experience,name  ->  { experience: -1, name: 1 }   (only whitelisted fields)
export function parseSort(value, allowedFields, fallback) {
  const sort = {};
  for (const part of (value || fallback).split(",")) {
    const field = part.trim().replace(/^-/, "");
    if (!allowedFields.includes(field)) {
      throw ApiError.badRequest(`Cannot sort by "${field}". Allowed fields: ${allowedFields.join(", ")}`);
    }
    sort[field] = part.trim().startsWith("-") ? -1 : 1;
  }
  return { ...sort, _id: 1 }; // _id keeps the order stable between pages
}

// ?fields=name,email,status  ->  "name email status"   (projection)
export function parseFields(value, allowedFields) {
  if (!value) return "";
  const fields = value.split(",").map((field) => field.trim()).filter(Boolean);
  const unknown = fields.filter((field) => !allowedFields.includes(field));
  if (unknown.length > 0) {
    throw ApiError.badRequest(`Unknown field(s): ${unknown.join(", ")}. Allowed fields: ${allowedFields.join(", ")}`);
  }
  return fields.join(" ");
}

export const containsRegex = (text) => new RegExp(escapeRegex(text), "i");
export const exactRegex = (text) => new RegExp(`^${escapeRegex(text)}$`, "i");

// Body helpers --------------------------------------------------------------

// Mass-assignment protection: only copy fields the API allows (never _id, createdAt, ...).
export function pickBody(body, allowedFields) {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw ApiError.badRequest("Request body must be a JSON object");
  }
  const picked = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) picked[field] = body[field];
  }
  return picked;
}

// Mongoose would quietly turn "Node" into ["Node"]; the API wants a real array.
export function assertArrays(data, fields) {
  for (const field of fields) {
    if (data[field] !== undefined && !Array.isArray(data[field])) {
      throw ApiError.badRequest(`${field[0].toUpperCase()}${field.slice(1)} must be an array`);
    }
  }
}
