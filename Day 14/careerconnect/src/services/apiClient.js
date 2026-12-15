import { getSimulateError } from "./apiConfig.js";

// Base URL of the Express API. Change it with REACT_APP_API_URL in a .env file.
export const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

// An error that remembers the HTTP status and the API's list of field messages,
// so forms can react to "409 duplicate email" or show every validation problem.
export class ApiRequestError extends Error {
  constructor(message, { status = 0, errors = [] } = {}) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.errors = errors;
  }
}

// Sends a request to the API.
//   normal result:  { success, data: [...] }  ->  [...]
//   { raw: true }:  the whole JSON body (needed for lists, which also carry `pagination`)
export async function apiRequest(method, path, body, { raw = false } = {}) {
  // The dev "Simulate API error" switch also works for real requests.
  if (getSimulateError()) throw new ApiRequestError("Simulated API failure");

  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch (error) {
    // fetch() only rejects when the server can't be reached at all.
    throw new ApiRequestError(`Cannot reach the CareerConnect API at ${API_BASE_URL}. Is the server running?`);
  }

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    // Validation errors arrive as { message: "Validation failed", errors: ["...", "..."] }.
    const errors = result?.errors || [];
    const details = errors.length ? `: ${errors.join(". ")}` : "";
    throw new ApiRequestError(`${result?.message || `Request failed with status ${response.status}`}${details}`, {
      status: response.status,
      errors,
    });
  }

  return raw ? result : result?.data;
}

// Builds "?a=1&b=2" from an object, skipping empty values.
export function toQueryString(params = {}) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "")
  ).toString();
  return query ? `?${query}` : "";
}

export const apiGet = (path, options) => apiRequest("GET", path, undefined, options);
export const apiPost = (path, body) => apiRequest("POST", path, body);
export const apiPut = (path, body) => apiRequest("PUT", path, body);
export const apiPatch = (path, body) => apiRequest("PATCH", path, body);
export const apiDelete = (path) => apiRequest("DELETE", path);
