// Authentication and route-protection tests. The REAL AuthContext, API client, router and pages are used;
// only window.fetch is replaced, so we can see exactly which API requests the app makes.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useNavigate } from "react-router-dom";
import App from "../App";
import { AuthProvider } from "../context/AuthContext";
import { SavedJobsProvider } from "../context/SavedJobsContext";

const user = (role, name = role) => ({ id: `${role}-1`, name, email: `${role}@x.com`, role, isActive: true, createdAt: "2026-01-01T00:00:00Z" });
const pg = (n = 0) => ({ page: 1, limit: 8, total: n, pages: 1 });
const job = { _id: "j1", title: "MERN Developer", company: { name: "Tech Solutions" }, location: "Pune", employmentType: "Full-time", experienceMin: 1, experienceMax: 3, salaryMin: 1, salaryMax: 2, status: "open", createdAt: "2026-01-01T00:00:00Z", skills: ["React"] };

// handlers: "METHOD /path" -> body | [status, body] | (opts) => [status, body]
function mockFetch(handlers = {}) {
  const defaults = {
    "GET /applications": { applications: [], pagination: pg() },
    "GET /jobs": { jobs: [job] },
    "GET /jobs/mine": { jobs: [], pagination: pg() },
    "GET /candidates": { candidates: [], pagination: pg() },
    "GET /companies": { companies: [], pagination: pg() },
    "GET /admin/users": { users: [], count: 3 },
    "POST /auth/logout": { success: true },
  };
  const all = { ...defaults, ...handlers };
  global.fetch = jest.fn(async (url, opts = {}) => {
    const path = String(url).replace(/^.*\/api/, "").split("?")[0];
    let h = all[`${opts.method || "GET"} ${path}`];
    if (h === undefined) h = [404, { success: false, message: "not mocked" }];
    if (typeof h === "function") h = h(opts);
    const [status, body] = Array.isArray(h) ? h : [200, h];
    return { ok: status < 400, status, json: async () => body };
  });
  return global.fetch;
}
const calls = (method, path) => global.fetch.mock.calls.filter(([u, o = {}]) => (o.method || "GET") === method && String(u).includes(`/api${path}`));

function GoTo({ to }) { const nav = useNavigate(); return <button onClick={() => nav(to)}>{`go ${to}`}</button>; }
const renderApp = (path = "/", extra = null) => render(
  <MemoryRouter initialEntries={[path]}>
    <AuthProvider><SavedJobsProvider><App />{extra}</SavedJobsProvider></AuthProvider>
  </MemoryRouter>
);
const nav = () => within(screen.getByRole("banner"));
async function loginThroughForm(email = "me@x.com") {
  await userEvent.type(await screen.findByLabelText("Email"), email);
  await userEvent.type(screen.getByLabelText("Password"), "Passw0rd!");
  await userEvent.click(screen.getByRole("button", { name: "Login" }));
}

beforeEach(() => { localStorage.clear(); });

describe("Candidate login", () => {
  test("login succeeds, user info loads, candidate navigation and dashboard appear, jobs and applications can be viewed", async () => {
    mockFetch({ "POST /auth/login": { token: "tok", user: user("candidate", "Asha") } });
    renderApp("/login");
    await loginThroughForm();
    expect(await screen.findByRole("heading", { name: "Welcome, Asha" })).toBeInTheDocument();   // candidate dashboard
    expect(localStorage.getItem("cc_token")).toBe("tok");
    expect(nav().getByText("Asha")).toBeInTheDocument();                                          // user info loaded
    ["Dashboard", "Jobs", "Saved", "My Applications", "My Details"].forEach((n) => expect(nav().getByRole("link", { name: new RegExp(n) })).toBeInTheDocument());
    ["Manage Jobs", "Candidates", "Companies", "Applications", "Users"].forEach((n) => expect(nav().queryByRole("link", { name: new RegExp(`^${n}$`) })).not.toBeInTheDocument());
    await userEvent.click(nav().getByRole("link", { name: "Jobs" }));
    expect(await screen.findByText("MERN Developer")).toBeInTheDocument();
    await userEvent.click(nav().getByRole("link", { name: "My Applications" }));
    expect(await screen.findByRole("heading", { name: "My applications" })).toBeInTheDocument();
  });
  test("wrong password shows the server's message and stores no token", async () => {
    mockFetch({ "POST /auth/login": [401, { code: "INVALID_CREDENTIALS", message: "Invalid email or password" }] });
    renderApp("/login");
    await loginThroughForm();
    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
    expect(localStorage.getItem("cc_token")).toBeNull();
  });
  test("empty fields show errors and send no request", async () => {
    mockFetch();
    renderApp("/login");
    await userEvent.click(await screen.findByRole("button", { name: "Login" }));
    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
    expect(calls("POST", "/auth/login")).toHaveLength(0);
  });
  test("registering a candidate account logs in and opens the candidate dashboard", async () => {
    mockFetch({ "POST /auth/register": [201, { user: user("candidate", "New Person") }], "POST /auth/login": { token: "tok2", user: user("candidate", "New Person") } });
    renderApp("/register");
    await userEvent.type(await screen.findByLabelText("Full name"), "New Person");
    await userEvent.type(screen.getByLabelText("Email"), "new@x.com");
    await userEvent.type(screen.getByLabelText("Password"), "Passw0rd!");
    await userEvent.type(screen.getByLabelText("Confirm password"), "Passw0rd!");
    await userEvent.click(screen.getByRole("button", { name: "Register" }));
    expect(await screen.findByRole("heading", { name: "Welcome, New Person" })).toBeInTheDocument();
    const body = JSON.parse(calls("POST", "/auth/register")[0][1].body);
    expect(body).not.toHaveProperty("role");   // the server decides the role
  });
});

describe("Recruiter login", () => {
  test("recruiter navigation and dashboard; jobs, candidates and applications pages open; no admin links", async () => {
    mockFetch({ "POST /auth/login": { token: "tok", user: user("recruiter", "Riya") } });
    renderApp("/login");
    await loginThroughForm();
    expect(await screen.findByRole("heading", { name: "Recruiter dashboard" })).toBeInTheDocument();
    ["Manage Jobs", "Candidates", "Companies", "Applications"].forEach((n) => expect(nav().getByRole("link", { name: n })).toBeInTheDocument());
    expect(nav().queryByRole("link", { name: "Users" })).not.toBeInTheDocument();
    expect(nav().queryByRole("link", { name: /Saved/ })).not.toBeInTheDocument();
    await userEvent.click(nav().getByRole("link", { name: "Manage Jobs" }));
    expect(await screen.findByRole("heading", { name: "Manage jobs" })).toBeInTheDocument();
    await userEvent.click(nav().getByRole("link", { name: "Candidates" }));
    expect(await screen.findByRole("heading", { name: /Candidates/ })).toBeInTheDocument();
    await userEvent.click(nav().getByRole("link", { name: "Applications" }));
    expect(await screen.findByRole("heading", { name: /Applications/ })).toBeInTheDocument();
  });
});

describe("Administrator login", () => {
  test("admin navigation, dashboard, company and user management", async () => {
    mockFetch({ "POST /auth/login": { token: "tok", user: user("admin", "Root") } });
    renderApp("/login");
    await loginThroughForm();
    expect(await screen.findByRole("heading", { name: "Admin dashboard" })).toBeInTheDocument();
    expect(nav().getByRole("link", { name: "Users" })).toBeInTheDocument();
    await userEvent.click(nav().getByRole("link", { name: "Companies" }));
    expect(await screen.findByRole("heading", { name: /Companies/ })).toBeInTheDocument();
    await userEvent.click(nav().getByRole("link", { name: "Users" }));
    expect(await screen.findByRole("heading", { name: "User management" })).toBeInTheDocument();
  });
});

describe("Candidate permission test (frontend)", () => {
  test.each([["/recruiter/jobs", "/jobs/mine"], ["/admin/users", "/admin/users"], ["/recruiter/dashboard", "/jobs/mine"], ["/admin/dashboard", "/admin/users"], ["/candidates", "/candidates"]])(
    "a candidate opening %s sees the 403 page and no protected API call is made", async (path, apiPath) => {
      localStorage.setItem("cc_token", "tok");
      mockFetch({ "GET /auth/profile": { user: user("candidate", "Asha") } });
      renderApp(path);
      expect(await screen.findByText(/403 · Not allowed/)).toBeInTheDocument();
      expect(calls("GET", apiPath)).toHaveLength(0);
    });
  test("the candidate nav does not even offer the staff pages", async () => {
    localStorage.setItem("cc_token", "tok");
    mockFetch({ "GET /auth/profile": { user: user("candidate", "Asha") } });
    renderApp("/profile");
    await screen.findByText("My profile");
    expect(nav().queryByRole("link", { name: "Users" })).not.toBeInTheDocument();
    expect(nav().queryByRole("link", { name: "Manage Jobs" })).not.toBeInTheDocument();
  });
  test("a recruiter cannot open the admin pages", async () => {
    localStorage.setItem("cc_token", "tok");
    mockFetch({ "GET /auth/profile": { user: user("recruiter", "Riya") } });
    renderApp("/admin/users");
    expect(await screen.findByText(/403 · Not allowed/)).toBeInTheDocument();
  });
  test("a logged-out visitor is sent to login", async () => {
    mockFetch();
    renderApp("/recruiter/jobs");
    expect(await screen.findByRole("button", { name: "Login" })).toBeInTheDocument();
    expect(calls("GET", "/jobs/mine")).toHaveLength(0);
  });
});

describe("Application privacy (frontend)", () => {
  test("opening someone else's application shows the permission message from the 403", async () => {
    localStorage.setItem("cc_token", "tok");
    mockFetch({ "GET /auth/profile": { user: user("candidate", "Bea") }, "GET /applications/abc": [403, { code: "NOT_OWNER", message: "You are not allowed to view this application." }] });
    renderApp("/my-applications/abc");
    expect(await screen.findByText(/records that you own|do not have permission/)).toBeInTheDocument();
  });
});

describe("Logout", () => {
  test("clears user state, changes the navigation, blocks protected routes, calls the API and requires login again", async () => {
    localStorage.setItem("cc_token", "tok");
    mockFetch({ "GET /auth/profile": { user: user("recruiter", "Riya") } });
    renderApp("/recruiter/dashboard", <GoTo to="/recruiter/jobs" />);
    expect(await screen.findByRole("heading", { name: "Recruiter dashboard" })).toBeInTheDocument();
    await userEvent.click(nav().getByRole("button", { name: "Logout" }));
    await waitFor(() => expect(calls("POST", "/auth/logout")).toHaveLength(1));
    expect(calls("POST", "/auth/logout")[0][1].headers.Authorization).toBe("Bearer tok");   // sent while still authenticated
    expect(localStorage.getItem("cc_token")).toBeNull();                                      // token removed
    expect(await screen.findByRole("button", { name: "Login" })).toBeInTheDocument();         // login required again
    expect(nav().queryByRole("button", { name: "Logout" })).not.toBeInTheDocument();          // navigation changed
    expect(nav().queryByText("Riya")).not.toBeInTheDocument();                                // user state cleared
    expect(nav().queryByRole("link", { name: "Manage Jobs" })).not.toBeInTheDocument();
    const before = calls("GET", "/jobs/mine").length;
    await userEvent.click(screen.getByRole("button", { name: "go /recruiter/jobs" }));       // try a protected route directly
    expect(await screen.findByRole("button", { name: "Login" })).toBeInTheDocument();
    expect(calls("GET", "/jobs/mine").length).toBe(before);                                  // no protected API call
  });
  test("logout still clears the session when the server cannot be reached", async () => {
    localStorage.setItem("cc_token", "tok");
    mockFetch({ "GET /auth/profile": { user: user("candidate", "Asha") }, "POST /auth/logout": () => { throw new Error("offline"); } });
    global.fetch.mockImplementation(async (url, o = {}) => { if (o.method === "POST") throw new Error("offline"); return { ok: true, status: 200, json: async () => ({ user: user("candidate", "Asha"), applications: [], pagination: pg() }) }; });
    renderApp("/candidate/dashboard");
    await userEvent.click(await nav().findByRole("button", { name: "Logout" }));
    expect(await screen.findByRole("button", { name: "Login" })).toBeInTheDocument();
    expect(localStorage.getItem("cc_token")).toBeNull();
  });
});

describe("Expired or invalid authentication", () => {
  test.each([
    ["TOKEN_EXPIRED", /session has expired/],
    ["INVALID_TOKEN", /no longer valid/],
    ["TOKEN_REVOKED", /signed out/],
  ])("a protected request answered 401 %s logs the user out and explains why", async (code, text) => {
    localStorage.setItem("cc_token", "tok");
    mockFetch({ "GET /auth/profile": { user: user("recruiter", "Riya") }, "GET /jobs/mine": [401, { code, message: "x" }] });
    renderApp("/recruiter/jobs");
    expect(await screen.findByText(text)).toBeInTheDocument();
    expect(localStorage.getItem("cc_token")).toBeNull();
    expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
    expect(nav().queryByText("Riya")).not.toBeInTheDocument();
  });
  test("an expired token found at page load is discarded and the visitor must log in", async () => {
    localStorage.setItem("cc_token", "old");
    mockFetch({ "GET /auth/profile": [401, { code: "TOKEN_EXPIRED", message: "x" }] });
    renderApp("/recruiter/dashboard");
    expect(await screen.findByRole("button", { name: "Login" })).toBeInTheDocument();
    expect(localStorage.getItem("cc_token")).toBeNull();
  });
  test("developer tool 'Simulate invalid token' makes the next API call fail and logs out", async () => {
    localStorage.setItem("cc_token", "tok");
    mockFetch({ "GET /auth/profile": (o) => (o.headers.Authorization === "Bearer this.is.not-a-real-token" ? [401, { code: "INVALID_TOKEN", message: "x" }] : [200, { user: user("recruiter", "Riya") }]) });
    renderApp("/profile");
    await userEvent.click(await screen.findByRole("button", { name: "Simulate invalid token" }));
    expect(await screen.findByText(/no longer valid/)).toBeInTheDocument();
    expect(localStorage.getItem("cc_token")).toBeNull();
  });
  test("developer tool 'Simulate expired session' fetches an expired token and the next call logs out", async () => {
    localStorage.setItem("cc_token", "tok");
    mockFetch({
      "POST /dev/expired-token": { token: "expired.jwt.token" },
      "GET /auth/profile": (o) => (o.headers.Authorization === "Bearer expired.jwt.token" ? [401, { code: "TOKEN_EXPIRED", message: "x" }] : [200, { user: user("recruiter", "Riya") }]),
    });
    renderApp("/profile");
    await userEvent.click(await screen.findByRole("button", { name: "Simulate expired session" }));
    expect(await screen.findByText(/session has expired/)).toBeInTheDocument();
  });
});
