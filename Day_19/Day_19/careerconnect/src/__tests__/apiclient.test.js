// Request timeout and network failure handling in the API client (real fetch wrapper, mocked global fetch).
const { request } = require("../services/api");

afterEach(() => { jest.useRealTimers(); delete global.fetch; });

test("a request that never answers is aborted and reported as TIMEOUT", async () => {
  jest.useFakeTimers();
  global.fetch = jest.fn((url, opts) => new Promise((_, reject) => opts.signal.addEventListener("abort", () => reject(new Error("aborted")))));
  const p = request("/jobs", { auth: false });
  const assertion = expect(p).rejects.toMatchObject({ code: "TIMEOUT", status: 0 });
  jest.advanceTimersByTime(15001);
  await assertion;
});

test("connection refused is reported as NETWORK", async () => {
  global.fetch = jest.fn().mockRejectedValue(new TypeError("Failed to fetch"));
  await expect(request("/jobs", { auth: false })).rejects.toMatchObject({ code: "NETWORK" });
});

test("non-JSON 502 from a proxy still becomes a clean ApiError", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 502, json: () => Promise.reject(new Error("not json")) });
  await expect(request("/jobs", { auth: false })).rejects.toMatchObject({ status: 502 });
});
