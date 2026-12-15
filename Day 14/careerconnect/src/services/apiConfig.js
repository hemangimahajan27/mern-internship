// Development switch used by the "Simulate API error" checkbox in the navbar.
// While it is on, every API call fails immediately so the error screens can be tested.

let simulateError = false;

export function setSimulateError(value) {
  simulateError = Boolean(value);
}

export function getSimulateError() {
  return simulateError;
}
