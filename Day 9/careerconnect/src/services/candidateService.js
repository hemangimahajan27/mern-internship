import candidateData from "../data/candidates.js";

// Set REACT_APP_USE_API=true in a .env file to use the real Express API instead.
const USE_API = process.env.REACT_APP_USE_API === "true";

export const DATA_SOURCE = USE_API ? "Live API" : "Simulated API";

// Simulated API: a Promise that resolves (or rejects) after a short delay.
function getSimulatedCandidates({ shouldFail }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new Error("Simulated network error"));
      } else {
        // Return copies, the way a real API would return fresh data.
        resolve(candidateData.map((candidate) => ({ ...candidate })));
      }
    }, 1000);
  });
}

// Real API: GET /api/candidates (forwarded to http://localhost:5000 by the "proxy" setting).
async function getApiCandidates() {
  const response = await fetch("/api/candidates");
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json();
}

export function getCandidates({ shouldFail = false } = {}) {
  return USE_API ? getApiCandidates() : getSimulatedCandidates({ shouldFail });
}
