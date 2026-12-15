class AppError extends Error {
  constructor(message, statusCode = 500, code, details) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
  }
}

const notFound = (req, res, next) => next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, "NOT_FOUND"));

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message;
  let code = err.code;
  let details = err.details;

  if (err.name === "ValidationError" && err.errors) {
    status = 400;
    code = "VALIDATION_ERROR";
    message = "Validation failed";
    details = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
  } else if (err.name === "CastError") {
    status = 400;
    code = "INVALID_ID";
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    status = 409;
    code = "DUPLICATE";
    // Real MongoDB sends keyPattern/keyValue; some MongoDB-compatible servers only put the index name in the message.
    // As a last resort, use the collection name (each collection here has one unique field).
    const UNIQUE_FIELD = { users: "email", candidates: "email", companies: "name", applications: "userId" };
    const collection = (/collection:\s*\w+\.(\w+)/.exec(err.message || "") || [])[1];
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || UNIQUE_FIELD[collection] || "value";
    message = field === "userId" || field === "jobId" ? "You have already applied to this job" : `${field} already exists`;
    details = { [field]: message };
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    code = "INVALID_JSON";
    message = "Request body is not valid JSON";
  } else if (err.type === "entity.too.large") {
    status = 413;
    code = "BODY_TOO_LARGE";
    message = "Request body too large";
  } else if (!err.isOperational) {
    console.error(err); // log internals on the server only
    status = 500;
    message = "Internal server error";
    code = "SERVER_ERROR";
  }

  res.status(status).json({ success: false, message, ...(code && { code }), ...(details && { errors: details }) });
};

module.exports = { AppError, notFound, errorHandler };
