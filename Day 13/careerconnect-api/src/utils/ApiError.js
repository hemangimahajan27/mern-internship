// An error that carries an HTTP status code, so the central error handler
// knows what to send back to the client.
export default class ApiError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors; // optional list of field messages (validation)
    this.isOperational = true; // expected error, safe to show its message
  }

  static badRequest(message, errors) {
    return new ApiError(400, message, errors);
  }

  static notFound(message = "Resource not found") {
    return new ApiError(404, message);
  }
}
