import ApiError from "../utils/ApiError.js";

// Runs when no route matched.
export function notFound(req, res, next) {
  next(ApiError.notFound("Route not found"));
}

// One place that turns every error into a JSON response (4 arguments = error middleware).
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message;
  let errors = err.errors;

  // Errors thrown by express.json() while reading the body.
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  } else if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large";
  } else if (!err.isOperational) {
    // Unexpected bug: log everything for the developer, tell the client nothing sensitive.
    console.error(err);
    statusCode = 500;
    message = "Internal server error";
    errors = undefined;
  }

  const body = { success: false, message };
  if (errors?.length) body.errors = errors;

  return res.status(statusCode).json(body);
}
