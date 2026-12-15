import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";

export function notFound(req, res, next) {
  next(ApiError.notFound("Route not found"));
}

const FIELD_LABELS = { candidateId: "candidateId", jobId: "jobId", companyId: "companyId" };
const label = (path) => FIELD_LABELS[path] || `${path[0].toUpperCase()}${path.slice(1).replace(/([A-Z])/g, " $1").toLowerCase()}`;

// Mongoose's default cast message is technical ("Cast to Number failed for value ...").
function castMessage(error) {
  if (error.kind === "ObjectId") return `${error.path} must be a valid id`;
  return `${label(error.path)} must be a valid ${String(error.kind).toLowerCase()}`;
}

function duplicateKeyMessage(error) {
  const fields = Object.keys(error.keyPattern || error.keyValue || {});
  // Some servers do not return keyPattern; fall back to the index name ("email_1").
  const indexName = (/index: (\S+)/.exec(error.message) || [])[1] || "";
  if (fields.includes("candidateId") && fields.includes("jobId")) return "This candidate has already applied for this job";
  if (indexName.startsWith("candidateId_1_jobId_1")) return "This candidate has already applied for this job";

  const field = fields[0] || indexName.replace(/_-?1$/, "") || "value";
  const value = error.keyValue?.[field];
  return value !== undefined
    ? `A record with ${field} "${value}" already exists`
    : `A record with this ${field} already exists`;
}

// One place that turns every error into a JSON response (4 arguments = error middleware).
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message;
  let errors = err.errors;

  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  } else if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large";
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) => (e.name === "CastError" ? castMessage(e) : e.message));
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = castMessage(err);
    errors = undefined;
  } else if (err.code === 11000) {
    statusCode = 409;
    message = duplicateKeyMessage(err);
    errors = undefined;
  } else if (!err.isOperational) {
    // Unexpected bug: log everything for the developer, tell the client nothing sensitive.
    console.error(err);
    statusCode = 500;
    message = "Internal server error";
    errors = undefined;
  }

  const body = { success: false, message };
  if (Array.isArray(errors) && errors.length > 0) body.errors = errors;

  return res.status(statusCode).json(body);
}
