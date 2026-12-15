// Run with the API started on the same machine:  npm start   then   npm run test:api
// Uses the demo accounts created by `npm run seed`.
const jwt = require("jsonwebtoken");
require("dotenv").config();

const BASE = process.env.TEST_BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
let pass = 0, fail = 0;

async function call(method, path, { token, body, headers = {} } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  let data = {};
  try { data = await res.json(); } catch {}
  return { status: res.status, data };
}
function check(name, cond, extra = "") {
  if (cond) { pass++; console.log("  ok   " + name); }
  else { fail++; console.log("  FAIL " + name + " " + extra); }
}
const login = async (email, password) => (await call("POST", "/api/auth/login", { body: { email, password } })).data.token;

(async () => {
  const stamp = Date.now();
  console.log("Registration");
  let r = await call("POST", "/api/auth/register", { body: { name: "Test User", email: `  TeSt${stamp}@Example.com `, password: "Passw0rd!", role: "admin" } });
  check("201 and role forced to candidate even if client sends admin", r.status === 201 && r.data.user.role === "candidate", JSON.stringify(r.data));
  check("email normalized to lowercase", r.data.user && r.data.user.email === `test${stamp}@example.com`);
  check("password is not returned", r.data.user && !("password" in r.data.user));
  r = await call("POST", "/api/auth/register", { body: { name: "Dup", email: `TEST${stamp}@example.com`, password: "Passw0rd!" } });
  check("duplicate email (different case) -> 409", r.status === 409);
  r = await call("POST", "/api/auth/register", { body: { email: "bad", password: "123" } });
  check("missing name / bad email / weak password -> 400 with field errors", r.status === 400 && r.data.errors.name && r.data.errors.email && r.data.errors.password);
  r = await call("POST", "/api/auth/register", { body: "{not json", headers: {} });
  check("malformed JSON -> 400", r.status === 400);

  console.log("Login");
  r = await call("POST", "/api/auth/login", { body: { email: `test${stamp}@example.com`, password: "Passw0rd!" } });
  check("valid login -> 200 with token and safe user", r.status === 200 && r.data.token && !("password" in r.data.user));
  const candToken0 = r.data.token;
  const wrongPw = await call("POST", "/api/auth/login", { body: { email: `test${stamp}@example.com`, password: "WrongPass1" } });
  const noUser = await call("POST", "/api/auth/login", { body: { email: "nobody@example.com", password: "WrongPass1" } });
  check("wrong password -> 401", wrongPw.status === 401);
  check("unknown email -> same 401 and same message (no user enumeration)", noUser.status === 401 && noUser.data.message === wrongPw.data.message);
  r = await call("POST", "/api/auth/login", { body: { email: `test${stamp}@example.com` } });
  check("missing password -> 400", r.status === 400);
  r = await call("POST", "/api/auth/login", { body: { email: { $ne: null }, password: { $ne: null } } });
  check("NoSQL operator injection rejected", r.status === 400 || r.status === 401);

  console.log("Authentication middleware");
  r = await call("GET", "/api/auth/profile");
  check("no token -> 401 NO_TOKEN", r.status === 401 && r.data.code === "NO_TOKEN");
  r = await call("GET", "/api/auth/profile", { headers: { Authorization: "Basic abc" } });
  check("non-Bearer scheme -> 401", r.status === 401 && r.data.code === "BAD_AUTH_HEADER");
  r = await call("GET", "/api/auth/profile", { token: "not.a.jwt" });
  check("garbage token -> 401 INVALID_TOKEN", r.status === 401 && r.data.code === "INVALID_TOKEN");
  r = await call("GET", "/api/auth/profile", { token: jwt.sign({ userId: "x", role: "admin" }, "wrong-secret-wrong-secret-wrong-secret") });
  check("token signed with another secret -> 401", r.status === 401 && r.data.code === "INVALID_TOKEN");
  const base = jwt.decode(candToken0);
  r = await call("GET", "/api/auth/profile", { token: jwt.sign({ userId: base.userId, role: base.role }, process.env.JWT_SECRET, { expiresIn: -10 }) });
  check("expired token -> 401 TOKEN_EXPIRED", r.status === 401 && r.data.code === "TOKEN_EXPIRED");
  r = await call("GET", "/api/auth/profile", { token: candToken0 });
  check("profile with valid token -> 200, no password", r.status === 200 && r.data.user.email === `test${stamp}@example.com` && !("password" in r.data.user));
  r = await call("GET", "/api/auth/profile", { token: jwt.sign({ userId: base.userId, role: "admin" }, process.env.JWT_SECRET) });
  check("forged role claim in a validly signed token does not elevate access (role read from DB)", r.status === 200 && r.data.user.role === "candidate");

  const admin = await login("admin@careerconnect.test", "Admin@12345");
  const rec1 = await login("recruiter1@careerconnect.test", "Recruit@12345");
  const rec2 = await login("recruiter2@careerconnect.test", "Recruit@12345");
  const asha = await login("asha@careerconnect.test", "Candidate@123");
  check("seeded demo accounts can log in (run `npm run seed` first)", admin && rec1 && rec2 && asha);

  console.log("authorize(): role matrix");
  r = await call("GET", "/api/admin/users", { token: asha });
  check("candidate -> GET /api/admin/users 403", r.status === 403);
  r = await call("GET", "/api/admin/users", { token: rec1 });
  check("recruiter -> GET /api/admin/users 403", r.status === 403);
  r = await call("GET", "/api/admin/users");
  check("anonymous -> GET /api/admin/users 401", r.status === 401);
  r = await call("GET", "/api/admin/users", { token: admin });
  check("admin -> GET /api/admin/users 200, no passwords", r.status === 200 && r.data.users.length >= 6 && r.data.users.every((u) => !("password" in u)));

  console.log("Jobs");
  r = await call("GET", "/api/jobs");
  check("public can list jobs (open only)", r.status === 200 && r.data.jobs.length === 11 && r.data.jobs.every((j) => j.status === "open") && !r.data.jobs[0].recruiterId);
  const companyId = r.data.jobs[0].company._id;
  const newJob = { title: "Security Engineer", company: companyId, location: "Pune", employmentType: "Full-time", skills: ["JWT"], salaryMin: 1, salaryMax: 2 };
  r = await call("POST", "/api/jobs", { token: asha, body: newJob });
  check("candidate cannot create job -> 403", r.status === 403);
  r = await call("POST", "/api/jobs", { body: newJob });
  check("anonymous cannot create job -> 401", r.status === 401);
  const rec1Id = jwt.decode(rec1).userId, rec2Id = jwt.decode(rec2).userId;
  r = await call("POST", "/api/jobs", { token: rec1, body: { ...newJob, recruiterId: rec2Id, status: "open" } });
  check("recruiter creates job; recruiterId comes from token, not body", r.status === 201 && r.data.job.recruiterId === rec1Id, JSON.stringify(r.data));
  const jobId = r.data.job._id;
  r = await call("POST", "/api/jobs", { token: rec1, body: { title: "x" } });
  check("invalid job -> 400 with field errors", r.status === 400 && r.data.errors);
  r = await call("PATCH", `/api/jobs/${jobId}`, { token: rec2, body: { title: "Hijacked" } });
  check("other recruiter cannot update my job -> 403", r.status === 403 && r.data.code === "NOT_OWNER");
  r = await call("DELETE", `/api/jobs/${jobId}`, { token: rec2 });
  check("other recruiter cannot delete my job -> 403", r.status === 403);
  r = await call("PATCH", `/api/jobs/${jobId}`, { token: rec1, body: { title: "Senior Security Engineer", recruiterId: rec2Id } });
  check("owner can update; recruiterId change ignored", r.status === 200 && r.data.job.title === "Senior Security Engineer" && r.data.job.recruiterId === rec1Id);
  r = await call("PATCH", `/api/jobs/${jobId}`, { token: admin, body: { status: "closed" } });
  check("admin can update any job", r.status === 200 && r.data.job.status === "closed");
  r = await call("GET", `/api/jobs/${jobId}`);
  check("closed job hidden from public detail -> 404", r.status === 404);
  r = await call("GET", "/api/jobs/abc123");
  check("invalid job id -> 400", r.status === 400);

  console.log("Applications");
  const openJob = (await call("GET", "/api/jobs")).data.jobs[1]._id;
  const appBody = { jobId: openJob, phone: "9876543210", experience: 2, location: "Pune", resumeFilename: "cv.pdf", coverLetter: "Hello", userId: "000000000000000000000000", name: "Fake" };
  r = await call("POST", "/api/applications", { token: rec1, body: appBody });
  check("recruiter cannot submit application -> 403", r.status === 403);
  r = await call("POST", "/api/applications", { token: admin, body: appBody });
  check("admin cannot submit application (candidate only) -> 403", r.status === 403);
  r = await call("POST", "/api/applications", { body: appBody });
  check("anonymous -> 401", r.status === 401);
  r = await call("POST", "/api/applications", { token: candToken0, body: { jobId: openJob } });
  check("missing phone/experience/cover letter -> 400", r.status === 400 && r.data.errors.phone && r.data.errors.coverLetter);
  r = await call("POST", "/api/applications", { token: candToken0, body: appBody });
  check("candidate applies -> 201; identity taken from account, not body", r.status === 201 && r.data.application.name === "Test User" && r.data.application.userId === base.userId, JSON.stringify(r.data));
  r = await call("POST", "/api/applications", { token: candToken0, body: appBody });
  check("duplicate application -> 409", r.status === 409);
  r = await call("POST", "/api/applications", { token: candToken0, body: { ...appBody, jobId: jobId } });
  check("closed job -> 409", r.status === 409 && r.data.code === "JOB_CLOSED");
  r = await call("GET", "/api/applications", { token: candToken0 });
  check("candidate sees only own applications", r.status === 200 && r.data.count === 1);
  r = await call("GET", "/api/applications", { token: admin });
  check("admin sees all applications", r.status === 200 && r.data.count >= 2);
  const ownerOfOpen = (await call("GET", "/api/jobs/mine", { token: admin })).data.jobs.find((j) => j._id === openJob).recruiterId;
  const ownerTok = ownerOfOpen === rec1Id ? rec1 : rec2, otherTok = ownerOfOpen === rec1Id ? rec2 : rec1;
  r = await call("GET", "/api/applications", { token: ownerTok });
  check("job owner sees applications for their job", r.data.applications.some((a) => a.email === `test${stamp}@example.com`));
  r = await call("GET", "/api/applications", { token: otherTok });
  check("other recruiter does not see them", !r.data.applications.some((a) => a.email === `test${stamp}@example.com`));
  const appId = (await call("GET", "/api/applications", { token: admin })).data.applications.find((a) => a.email === `test${stamp}@example.com`)._id;
  r = await call("PATCH", `/api/applications/${appId}/status`, { token: otherTok, body: { status: "Shortlisted" } });
  check("non-owner recruiter cannot change status -> 403", r.status === 403);
  r = await call("PATCH", `/api/applications/${appId}/status`, { token: ownerTok, body: { status: "Shortlisted" } });
  check("owner recruiter can change status", r.status === 200 && r.data.application.status === "Shortlisted");

  console.log("Candidates (staff only)");
  r = await call("GET", "/api/candidates", { token: asha });
  check("candidate cannot list candidates -> 403", r.status === 403);
  r = await call("GET", "/api/candidates?search=mern&limit=5", { token: rec1 });
  check("recruiter can list with pagination", r.status === 200 && r.data.pagination.limit === 5);
  r = await call("DELETE", `/api/candidates/${(await call("GET", "/api/candidates", { token: admin })).data.candidates[0]._id}`, { token: rec1 });
  check("recruiter cannot delete candidate -> 403", r.status === 403);

  console.log("Candidates: create and experience filter");
  const cEmail = `cand${stamp}@example.com`;
  const cBody = { name: "Created Candidate", email: cEmail, phone: "9876543210", position: "React Developer", experience: 4, location: "Pune", skills: "React, Node.js" };
  r = await call("POST", "/api/candidates", { token: asha, body: cBody });
  check("candidate cannot create candidate records -> 403", r.status === 403);
  r = await call("POST", "/api/candidates", { body: cBody });
  check("anonymous cannot create candidate records -> 401", r.status === 401);
  r = await call("POST", "/api/candidates", { token: rec1, body: cBody });
  check("recruiter creates candidate -> 201, skills string split into array", r.status === 201 && r.data.candidate.status === "Applied" && r.data.candidate.skills.length === 2, JSON.stringify(r.data));
  const newCandId = r.data.candidate._id;
  r = await call("POST", "/api/candidates", { token: rec1, body: { ...cBody, email: cEmail.toUpperCase() } });
  check("duplicate email -> 409 with email error", r.status === 409 && r.data.errors && r.data.errors.email);
  r = await call("POST", "/api/candidates", { token: rec1, body: { name: "X", email: "bad", experience: 99 } });
  check("invalid candidate -> 400 with field errors", r.status === 400 && r.data.errors.email && r.data.errors.experience);
  r = await call("POST", "/api/candidates", { token: rec1, body: { ...cBody, name: "Second Candidate", email: `x${stamp}@example.com`, userId: "000000000000000000000000", _id: "000000000000000000000000" } });
  check("userId and _id from the client are ignored", r.status === 201 && r.data.candidate.userId === null && r.data.candidate._id !== "000000000000000000000000");
  r = await call("GET", "/api/candidates?experienceMin=4&experienceMax=4&limit=50", { token: rec1 });
  check("experience filter returns only matching candidates", r.status === 200 && r.data.candidates.length > 0 && r.data.candidates.every((c) => c.experience === 4));
  r = await call("GET", "/api/candidates?experienceMin=abc", { token: rec1 });
  check("non-numeric experience filter -> 400", r.status === 400);
  for (const st of ["Shortlisted", "Interview", "Hired"]) {
    r = await call("PATCH", `/api/candidates/${newCandId}`, { token: rec1, body: { status: st } });
    check(`status -> ${st} persisted`, r.status === 200 && r.data.candidate.status === st);
  }
  r = await call("GET", "/api/candidates?search=Created%20Candidate", { token: rec1 });
  check("status change is stored in the database (re-read)", r.data.candidates[0] && r.data.candidates[0].status === "Hired");
  r = await call("PATCH", `/api/candidates/${newCandId}`, { token: rec1, body: { status: "Nope" } });
  check("invalid status -> 400", r.status === 400);

  console.log("Admin management");
  r = await call("POST", "/api/admin/users", { token: admin, body: { name: "New Recruiter", email: `rec${stamp}@example.com`, password: "Recruit123", role: "recruiter" } });
  check("admin creates recruiter account", r.status === 201 && r.data.user.role === "recruiter");
  const newUserId = r.data.user.id;
  r = await call("PATCH", `/api/admin/users/${newUserId}`, { token: admin, body: { isActive: false } });
  check("admin deactivates user", r.status === 200 && r.data.user.isActive === false);
  r = await call("POST", "/api/auth/login", { body: { email: `rec${stamp}@example.com`, password: "Recruit123" } });
  check("deactivated user cannot log in -> 403", r.status === 403 && r.data.code === "ACCOUNT_INACTIVE");
  const adminId = jwt.decode(admin).userId;
  r = await call("PATCH", `/api/admin/users/${adminId}`, { token: admin, body: { isActive: false } });
  check("admin cannot deactivate themselves -> 400", r.status === 400);
  // deactivate the live test candidate: their existing token must stop working immediately
  const testUserId = base.userId;
  await call("PATCH", `/api/admin/users/${testUserId}`, { token: admin, body: { isActive: false } });
  r = await call("GET", "/api/auth/profile", { token: candToken0 });
  check("token of a deactivated user stops working immediately -> 403", r.status === 403);

  console.log("Security headers and CORS");
  const h = await fetch(BASE + "/api/status", { headers: { Origin: "http://localhost:3000" } });
  check("Helmet header present", h.headers.get("x-content-type-options") === "nosniff");
  check("x-powered-by removed", !h.headers.get("x-powered-by"));
  check("CORS allows configured client origin", h.headers.get("access-control-allow-origin") === "http://localhost:3000");
  const h2 = await fetch(BASE + "/api/status", { headers: { Origin: "http://evil.example" } });
  check("CORS does not allow other origins", h2.headers.get("access-control-allow-origin") !== "http://evil.example");

  console.log("Login rate limiting (run last)");
  let limited = 0;
  for (let i = 0; i < 15; i++) {
    const x = await call("POST", "/api/auth/login", { body: { email: "ratelimit@example.com", password: "WrongPass1" } });
    if (x.status === 429) limited++;
  }
  check("repeated failed logins eventually return 429", limited > 0);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
