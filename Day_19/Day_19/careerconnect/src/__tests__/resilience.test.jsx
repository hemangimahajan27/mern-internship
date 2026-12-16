// Failure-mode UI tests: API failure, empty state, loading state, render crash, request timeout.
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

jest.mock("../services/api", () => ({
  jobsApi: { list: jest.fn(), locations: jest.fn() },
}));
jest.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
jest.mock("../context/SavedJobsContext", () => ({ useSavedJobs: () => ({ saved: [], isSaved: () => false, saveJob: jest.fn() }) }));
const api = require("../services/api");
const Jobs = require("../pages/Jobs").default;
const ErrorBoundary = require("../components/ErrorBoundary").default;
const { describeError } = require("../utils/errors");

const job = (i) => ({ _id: `j${i}`, title: `Job ${i}`, company: { name: "Tech" }, location: "Pune", employmentType: "Full-time", skills: [], experienceMin: 0, experienceMax: 2, salaryMin: 1, salaryMax: 2 });
const apiErr = (status, code) => Object.assign(new Error("x"), { status, code, errors: {} });
const renderJobs = (path = "/jobs") => render(<MemoryRouter initialEntries={[path]}><Jobs /></MemoryRouter>);

beforeEach(() => { jest.clearAllMocks(); api.jobsApi.locations.mockResolvedValue({ locations: ["Pune"] }); });

test("loading state is shown while the request is pending", async () => {
  api.jobsApi.list.mockReturnValue(new Promise(() => {}));
  renderJobs();
  expect(await screen.findByText(/Loading/)).toBeInTheDocument();
});

test("API failure shows an error message and Try again, not a blank screen; retry works", async () => {
  api.jobsApi.list.mockRejectedValueOnce(apiErr(0, "NETWORK"));
  renderJobs();
  expect(await screen.findByText(/Cannot reach the server/)).toBeInTheDocument();
  api.jobsApi.list.mockResolvedValue({ jobs: [job(1)], pagination: { page: 1, limit: 12, total: 1, pages: 1 } });
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText("Job 1")).toBeInTheDocument();
});

test("503 from the API (database down) shows a friendly message", async () => {
  api.jobsApi.list.mockRejectedValue(apiErr(503, "DB_UNAVAILABLE"));
  renderJobs();
  expect(await screen.findByText(/temporarily unavailable/)).toBeInTheDocument();
});

test("search with no results says 'No jobs found' and names the query", async () => {
  api.jobsApi.list.mockResolvedValue({ jobs: [], pagination: { page: 1, limit: 12, total: 0, pages: 1 } });
  renderJobs("/jobs?q=zzzz");
  expect(await screen.findByText(/No jobs found for “zzzz”/)).toBeInTheDocument();
  expect(api.jobsApi.list).toHaveBeenCalledWith(expect.objectContaining({ search: "zzzz", page: 1 }));
});

test("empty database (no filters) shows a different, honest message", async () => {
  api.jobsApi.list.mockResolvedValue({ jobs: [], pagination: { page: 1, limit: 12, total: 0, pages: 1 } });
  renderJobs();
  expect(await screen.findByText(/No jobs are available right now/)).toBeInTheDocument();
});

test("pagination: page 2 is requested from the server", async () => {
  api.jobsApi.list.mockResolvedValue({ jobs: [job(1)], pagination: { page: 1, limit: 12, total: 30, pages: 3 } });
  renderJobs();
  await screen.findByText("Job 1");
  await userEvent.click(screen.getByRole("button", { name: /Next/ }));
  await waitFor(() => expect(api.jobsApi.list).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 })));
});

describe("ErrorBoundary", () => {
  const Bomb = () => { throw new Error("render crash"); };
  test("a component that throws shows a fallback instead of a blank page", () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    render(<ErrorBoundary><Bomb /></ErrorBoundary>);
    expect(screen.getByRole("alert")).toHaveTextContent(/Something went wrong/);
    expect(screen.getByRole("button", { name: "Reload page" })).toBeInTheDocument();
    spy.mockRestore();
  });
});

test("describeError covers timeout and server-unavailable cases", () => {
  expect(describeError(apiErr(0, "TIMEOUT"))).toMatch(/too long/);
  expect(describeError(apiErr(503, "DB_UNAVAILABLE"))).toMatch(/temporarily unavailable/);
  expect(describeError(apiErr(500))).toMatch(/Something went wrong/);
});
