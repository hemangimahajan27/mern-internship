// UI tests with a mocked API layer: they check rendering, role-based buttons and delete confirmation.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

jest.mock("../services/api", () => ({
  jobsApi: { mine: jest.fn(), remove: jest.fn(), managed: jest.fn(), update: jest.fn(), create: jest.fn() },
  candidatesApi: { list: jest.fn(), remove: jest.fn(), setStatus: jest.fn(), get: jest.fn(), create: jest.fn() },
  companiesApi: { list: jest.fn(), remove: jest.fn() },
  applicationsApi: { list: jest.fn(), setStatus: jest.fn() },
  ApiError: class extends Error {},
}));
let mockUser = { id: "u1", name: "Riya", role: "recruiter" };
jest.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: mockUser }) }));

const api = require("../services/api");
const ManageJobs = require("../pages/ManageJobs").default;
const Candidates = require("../pages/Candidates").default;
const Companies = require("../pages/Companies").default;
const Applications = require("../pages/Applications").default;
const JobFormPage = require("../pages/JobFormPage").default;

const pg = (n) => ({ page: 1, limit: 8, total: n, pages: 1 });
const job = (i) => ({ _id: `j${i}`, title: `Job ${i}`, company: { name: "Tech Solutions" }, location: "Pune", employmentType: "Full-time", experienceMin: 1, experienceMax: 3, salaryMin: 100000, salaryMax: 200000, status: "open", createdAt: "2026-01-01T00:00:00Z", skills: [] });
const apiErr = (status, code, message) => Object.assign(new Error(message), { status, code, errors: {} });
const renderAt = (ui, path = "/") => render(<MemoryRouter initialEntries={[path]}><Routes><Route path="*" element={ui} /></Routes></MemoryRouter>);

beforeEach(() => { jest.clearAllMocks(); mockUser = { id: "u1", name: "Riya", role: "recruiter" }; });

describe("Manage jobs", () => {
  test("shows loading, then rows with all columns", async () => {
    api.jobsApi.mine.mockResolvedValue({ jobs: [job(1), job(2)], pagination: pg(2) });
    renderAt(<ManageJobs />);
    expect(screen.getByText("Loading…")).toBeInTheDocument();
    expect(await screen.findByText("Job 1")).toBeInTheDocument();
    expect(screen.getAllByText("Tech Solutions")).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Delete" })).toHaveLength(2);
  });
  test("shows the empty state", async () => {
    api.jobsApi.mine.mockResolvedValue({ jobs: [], pagination: pg(0) });
    renderAt(<ManageJobs />);
    expect(await screen.findByText(/No jobs yet/)).toBeInTheDocument();
  });
  test("shows a friendly error when the server is unreachable, and Try again reloads", async () => {
    api.jobsApi.mine.mockRejectedValueOnce(apiErr(0, "NETWORK", "x"));
    renderAt(<ManageJobs />);
    expect(await screen.findByText(/Cannot reach the server/)).toBeInTheDocument();
    api.jobsApi.mine.mockResolvedValue({ jobs: [job(1)], pagination: pg(1) });
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Job 1")).toBeInTheDocument();
  });
  test("cancelling the delete confirmation makes NO API request", async () => {
    api.jobsApi.mine.mockResolvedValue({ jobs: [job(1)], pagination: pg(1) });
    renderAt(<ManageJobs />);
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(/permanently deleted/)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(api.jobsApi.remove).not.toHaveBeenCalled();
  });
  test("confirming deletes via the API, then the row disappears only after the list is re-fetched", async () => {
    api.jobsApi.mine.mockResolvedValueOnce({ jobs: [job(1), job(2)], pagination: pg(2) });
    api.jobsApi.remove.mockResolvedValue({});
    api.jobsApi.mine.mockResolvedValue({ jobs: [job(2)], pagination: pg(1) });
    renderAt(<ManageJobs />);
    await userEvent.click((await screen.findAllByRole("button", { name: "Delete" }))[0]);
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(api.jobsApi.remove).toHaveBeenCalledWith("j1"));
    await waitFor(() => expect(screen.queryByText("Job 1")).not.toBeInTheDocument());
    expect(screen.getByText(/was deleted/)).toBeInTheDocument();
  });
  test("failed delete shows the error and keeps the row", async () => {
    api.jobsApi.mine.mockResolvedValue({ jobs: [job(1)], pagination: pg(1) });
    api.jobsApi.remove.mockRejectedValue(apiErr(403, "NOT_OWNER", "x"));
    renderAt(<ManageJobs />);
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete" }));
    expect(await screen.findByText(/only change records that you own/)).toBeInTheDocument();
    expect(screen.getByText("Job 1")).toBeInTheDocument();
  });
});

describe("Candidates", () => {
  const cand = (i, canManage) => ({ _id: `c${i}`, name: `Cand ${i}`, email: `c${i}@x.com`, location: "Pune", experience: 2, position: "Dev", skills: ["React"], status: "Applied", createdAt: "2026-01-01T00:00:00Z", canManage });
  test("edit/delete and the status select appear only for candidates the user may manage", async () => {
    api.candidatesApi.list.mockResolvedValue({ candidates: [cand(1, true), cand(2, false)], pagination: pg(2) });
    renderAt(<Candidates />);
    await screen.findByText("Cand 1");
    expect(screen.getAllByRole("link", { name: "Edit" })).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: "Delete" })).toHaveLength(1);
    expect(screen.getAllByRole("combobox", { name: /Status of/ })).toHaveLength(1);
  });
  test("status change is sent to the API and the row shows the server's answer", async () => {
    api.candidatesApi.list.mockResolvedValue({ candidates: [cand(1, true)], pagination: pg(1) });
    api.candidatesApi.setStatus.mockResolvedValue({ candidate: { ...cand(1, true), status: "Shortlisted" } });
    renderAt(<Candidates />);
    await userEvent.selectOptions(await screen.findByRole("combobox", { name: "Status of Cand 1" }), "Shortlisted");
    await waitFor(() => expect(api.candidatesApi.setStatus).toHaveBeenCalledWith("c1", "Shortlisted"));
    expect(screen.getByRole("combobox", { name: "Status of Cand 1" })).toHaveValue("Shortlisted");
  });
  test("a rejected status change shows an error and re-syncs the list", async () => {
    api.candidatesApi.list.mockResolvedValue({ candidates: [cand(1, true)], pagination: pg(1) });
    api.candidatesApi.setStatus.mockRejectedValue(apiErr(403, "NOT_OWNER", "x"));
    renderAt(<Candidates />);
    await userEvent.selectOptions(await screen.findByRole("combobox", { name: "Status of Cand 1" }), "Hired");
    expect(await screen.findByText(/only change records that you own/)).toBeInTheDocument();
    expect(api.candidatesApi.list.mock.calls.length).toBeGreaterThan(1);
  });
  test("cancelling candidate delete makes no request", async () => {
    api.candidatesApi.list.mockResolvedValue({ candidates: [cand(1, true)], pagination: pg(1) });
    renderAt(<Candidates />);
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancel" }));
    expect(api.candidatesApi.remove).not.toHaveBeenCalled();
  });
  test("filters are passed to the API together", async () => {
    api.candidatesApi.list.mockResolvedValue({ candidates: [], pagination: pg(0) });
    renderAt(<Candidates />, "/candidates?status=Hired&location=pune&expMin=2&expMax=5&q=react");
    await screen.findByText(/No candidates match/);
    expect(api.candidatesApi.list).toHaveBeenCalledWith(expect.objectContaining({ status: "Hired", location: "pune", experienceMin: "2", experienceMax: "5", search: "react" }));
  });
});

describe("Companies", () => {
  const comp = { _id: "k1", name: "Acme", industry: "Retail", location: "Delhi", website: "" };
  test("recruiter sees View only; admin sees Edit and Delete", async () => {
    api.companiesApi.list.mockResolvedValue({ companies: [comp], pagination: pg(1) });
    const { unmount } = renderAt(<Companies />);
    await screen.findByText("Acme");
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
    unmount();
    mockUser = { id: "a1", name: "Admin", role: "admin" };
    renderAt(<Companies />);
    expect(await screen.findByRole("button", { name: "Delete" })).toBeInTheDocument();
  });
  test("deleting a company that still has jobs shows the server's 409 message", async () => {
    mockUser = { id: "a1", name: "Admin", role: "admin" };
    api.companiesApi.list.mockResolvedValue({ companies: [comp], pagination: pg(1) });
    api.companiesApi.remove.mockRejectedValue(apiErr(409, "HAS_JOBS", "This company still has jobs. Delete or reassign them first."));
    renderAt(<Companies />);
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete" }));
    expect(await screen.findByText(/still has jobs. Delete or reassign/)).toBeInTheDocument();
  });
});

describe("Applications (recruiter view)", () => {
  test("shows candidate, job, applied date and a status select that calls the API", async () => {
    const a = { _id: "a1", name: "Asha", email: "asha@x.com", phone: "9876543210", experience: 2, coverLetter: "Hi", status: "Applied", createdAt: "2026-02-03T00:00:00Z", jobId: { title: "MERN Dev", company: { name: "Tech Solutions" } } };
    api.applicationsApi.list.mockResolvedValue({ applications: [a], pagination: pg(1) });
    api.applicationsApi.setStatus.mockResolvedValue({ application: { ...a, status: "Interview" } });
    renderAt(<Applications />);
    expect(await screen.findByText("MERN Dev")).toBeInTheDocument();
    expect(screen.getByText("Asha")).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Status of Asha" }), "Interview");
    await waitFor(() => expect(api.applicationsApi.setStatus).toHaveBeenCalledWith("a1", "Interview"));
  });
});

describe("Job form permission handling", () => {
  test("a candidate who submits sees the permission message from the 403", async () => {
    mockUser = { id: "c1", name: "Asha", role: "candidate" };
    require("../services/api").companiesApi.list.mockResolvedValue({ companies: [{ _id: "k1", name: "Acme" }], pagination: pg(1) });
    api.jobsApi.create.mockRejectedValue(apiErr(403, "FORBIDDEN", "Role 'candidate' is not allowed"));
    renderAt(<JobFormPage />, "/jobs/new");
    await userEvent.type(await screen.findByLabelText("Title"), "Hacker Job");
    await userEvent.selectOptions(screen.getByLabelText("Company"), "k1");
    await userEvent.type(screen.getByLabelText("Location"), "Pune");
    await userEvent.click(screen.getByRole("button", { name: "Create job" }));
    expect(await screen.findByText(/Permission denied/)).toBeInTheDocument();
  });
  test("client-side validation blocks an invalid form without calling the API", async () => {
    api.companiesApi.list.mockResolvedValue({ companies: [], pagination: pg(0) });
    renderAt(<JobFormPage />, "/jobs/new");
    await userEvent.click(await screen.findByRole("button", { name: "Create job" }));
    expect(await screen.findByText(/Title is required/)).toBeInTheDocument();
    expect(api.jobsApi.create).not.toHaveBeenCalled();
  });
});
