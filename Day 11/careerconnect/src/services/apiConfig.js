// Shared helpers for the simulated API.
// When the real Express backend exists, replace simulateRequest() with fetch() calls.

export const REQUEST_DELAY_MS = 800;

let simulateError = false;

export function setSimulateError(value) {
  simulateError = Boolean(value);
}

export function getSimulateError() {
  return simulateError;
}

// Deep copy so components can never mutate the "database" by accident.
export const clone = (value) => JSON.parse(JSON.stringify(value));

// Pretends to be a network call: waits, then either fails or returns data.
// `operation` runs when the "response" arrives, so it can also throw (e.g. not found).
export function simulateRequest(operation) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (simulateError) {
        reject(new Error("Simulated API failure"));
        return;
      }
      try {
        resolve(clone(operation()));
      } catch (error) {
        reject(error);
      }
    }, REQUEST_DELAY_MS);
  });
}
