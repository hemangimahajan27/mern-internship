// One place that turns an ApiError into a message a person can act on.
export function describeError(err) {
  if (!err) return "";
  if (err.code === "TIMEOUT") return "The server is taking too long to respond. Please try again.";
  if (err.code === "NETWORK" || err.status === 0) return "Cannot reach the server. Check your connection and make sure the API is running.";
  switch (err.status) {
    case 400: return err.code === "INVALID_ID" ? "That ID is not valid." : err.code === "VALIDATION_ERROR" ? "Some fields are invalid. Please check the form." : err.message || "The request was not valid.";
    case 401: return "Your session is not valid. Please log in again.";
    case 403: return err.code === "NOT_OWNER" ? "You can only access or change records that you own." : err.code === "ACCOUNT_INACTIVE" ? err.message : "You do not have permission to do this.";
    case 404: return "That record was not found. It may have been deleted.";
    case 409: return err.message || "That conflicts with existing data.";
    case 413: return "The data you sent is too large.";
    case 429: return "Too many requests. Please wait a moment and try again.";
    case 502: case 503: case 504: return "The server is temporarily unavailable. Please try again shortly.";
    default: return err.status >= 500 ? "Something went wrong on the server. Please try again." : err.message || "Something went wrong.";
  }
}

// Field errors from the API ({ field: message }) for showing under inputs.
export const fieldErrors = (err) => (err && err.errors ? err.errors : {});
