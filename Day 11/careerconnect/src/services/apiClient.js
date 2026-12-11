import { getSimulateError } from "./apiConfig.js";

// Base URL of the Node.js API. Change it with REACT_APP_API_URL in a .env file.
export const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

// GET a path from the real API and return the `data` field of its JSON response.
//   { "success": true, "data": [...] }  ->  [...]
export async function apiGet(path) {
  // The dev "Simulate API error" switch also works for real requests.
  if (getSimulateError()) throw new Error("Simulated API failure");

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`);
  } catch (error) {
    // fetch() only rejects when the server can't be reached at all.
    throw new Error(`Cannot reach the CareerConnect API at ${API_BASE_URL}. Is the server running?`);
  }

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.message || `Request failed with status ${response.status}`);
  }

  return result.data;
}
