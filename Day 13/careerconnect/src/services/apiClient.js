import { getSimulateError } from "./apiConfig.js";

// Base URL of the Express API. Change it with REACT_APP_API_URL in a .env file.
export const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

// Sends a request to the API and returns the `data` field of its JSON response.
//   { "success": true, "data": [...] }  ->  [...]
export async function apiRequest(method, path, body) {
  // The dev "Simulate API error" switch also works for real requests.
  if (getSimulateError()) throw new Error("Simulated API failure");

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
    throw new Error(`Cannot reach the CareerConnect API at ${API_BASE_URL}. Is the server running?`);
  }

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    // Validation errors arrive as { message: "Validation failed", errors: ["...", "..."] }.
    const details = result?.errors?.length ? `: ${result.errors.join(". ")}` : "";
    throw new Error(`${result?.message || `Request failed with status ${response.status}`}${details}`);
  }

  return result?.data;
}

export const apiGet = (path) => apiRequest("GET", path);
export const apiPost = (path, body) => apiRequest("POST", path, body);
export const apiPut = (path, body) => apiRequest("PUT", path, body);
export const apiPatch = (path, body) => apiRequest("PATCH", path, body);
export const apiDelete = (path) => apiRequest("DELETE", path);
