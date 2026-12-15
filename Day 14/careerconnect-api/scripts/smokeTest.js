// API testing checklist as a script. Start the API first (npm start), then run:  npm run test:api
// It creates its own records (names start with "[TEST]") and deletes them again at the end.
const BASE = process.env.API_URL || "http://localhost:5000";

let passed = 0;
let failed = 0;

async function call(method, path, body, rawBody) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  if (rawBody !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = rawBody;
  }
  const response = await fetch(`${BASE}${path}`, options);
  const json = await response.json().catch(() => null);
  return { status: response.status, json };
}

function check(name, condition, details = "") {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${name}`);
  } else {
    failed += 1;
    console.log(`  FAIL  ${name} ${details}`);
  }
}

const MISSING_ID = "64b7f0c2e1a2b3c4d5e6f708"; // valid format, but no such document

async function run() {
  console.log(`Testing ${BASE}\n`);

  console.log("Status, unknown routes, unexpected errors");
  let r = await call("GET", "/api/status");
  check("GET /api/status -> running and database connected", r.status === 200 && r.json.status === "running" && r.json.database === "connected");
  r = await call("GET", "/api/unknown");
  check("GET /api/unknown -> 404 JSON", r.status === 404 && r.json.message === "Route not found");
  r = await call("GET", "/api/test-error");
  check("Unexpected error -> 500 JSON without details", r.status === 500 && r.json.message === "Internal server error");

  console.log("\nCompanies");
  r = await call("POST", "/api/companies", { name: "[TEST] Acme Hiring", industry: "Testing", location: "Pune", website: "https://acme.example.com", companySize: "11-50", description: "Created by the smoke test." });
  check("POST /api/companies -> 201 with id, timestamps and isActive default", r.status === 201 && r.json.data.id?.length === 24 && r.json.data.createdAt && r.json.data.isActive === true);
  const companyId = r.json?.data?.id;
  r = await call("POST", "/api/companies", { name: "[TEST] Acme Hiring", industry: "Testing", location: "Pune" });
  check("Duplicate company name -> 409", r.status === 409);
  r = await call("POST", "/api/companies", { industry: "Testing", website: "ftp://nope", companySize: "huge" });
  check("Invalid company -> 400 with a list of errors", r.status === 400 && r.json.errors.length >= 3);
  r = await call("GET", "/api/companies");
  check("GET /api/companies -> list with pagination", r.status === 200 && r.json.data.length >= 7 && r.json.pagination.total >= 7);
  r = await call("GET", "/api/companies?search=acme");
  check("Company search", r.status === 200 && r.json.data.some((c) => c.id === companyId));
  r = await call("GET", `/api/companies/${companyId}`);
  check("GET /api/companies/:id -> 200", r.status === 200 && r.json.data.name === "[TEST] Acme Hiring");
  r = await call("PATCH", `/api/companies/${companyId}`, { isActive: false });
  check("PATCH company", r.status === 200 && r.json.data.isActive === false);

  console.log("\nJobs");
  const newJob = { title: "[TEST] Node.js Developer", companyId, location: "Bangalore", employmentType: "Full-time", experienceMin: 2, experienceMax: 4, salaryMin: 800000, salaryMax: 1200000, skills: ["Node.js", "Express.js"], description: "Smoke test job." };
  r = await call("POST", "/api/jobs", newJob);
  check("POST /api/jobs -> 201, status defaults to Open, company populated", r.status === 201 && r.json.data.status === "Open" && r.json.data.company?.name === "[TEST] Acme Hiring");
  const jobId = r.json?.data?.id;
  r = await call("POST", "/api/jobs", { ...newJob, companyId: MISSING_ID });
  check("Job with a company that does not exist -> 400", r.status === 400 && r.json.errors.some((e) => e.includes("existing company")));
  r = await call("POST", "/api/jobs", { ...newJob, companyId: "abc" });
  check("Job with a malformed companyId -> 400 (not a crash)", r.status === 400);
  r = await call("POST", "/api/jobs", { ...newJob, experienceMin: 5, experienceMax: 2, skills: "Node.js" });
  check("Job with max < min and skills not an array -> 400", r.status === 400);
  r = await call("POST", "/api/jobs", { ...newJob, salaryMin: 900000, salaryMax: 100000 });
  check("Job with salaryMax < salaryMin -> 400", r.status === 400 && r.json.errors.some((e) => e.includes("salary")));
  r = await call("GET", "/api/jobs?limit=100");
  check("GET /api/jobs -> at least 17 jobs, each with populated company", r.status === 200 && r.json.pagination.total >= 17 && r.json.data.every((j) => j.company?.name));
  check("Company details are limited (no website/description)", r.json.data[0].company.website === undefined && r.json.data[0].company.description === undefined);
  r = await call("GET", "/api/jobs?search=react&status=Open");
  check("Job search by title/skill + status filter", r.status === 200 && r.json.data.length > 0 && r.json.data.every((j) => j.status === "Open"));
  r = await call("GET", "/api/jobs?search=cloudnine");
  check("Job search by company name", r.status === 200 && r.json.data.length > 0 && r.json.data.every((j) => j.company.name === "CloudNine Systems"));
  r = await call("GET", "/api/jobs?location=bangalore&employmentType=Full-time");
  check("Job filters combine (case-insensitive location)", r.status === 200 && r.json.data.length > 0 && r.json.data.every((j) => j.location === "Bangalore" && j.employmentType === "Full-time"));
  r = await call("GET", "/api/jobs?experience=3&minSalary=1500000");
  check("Job filter by experience and salary", r.status === 200 && r.json.data.every((j) => j.experienceMin <= 3 && j.experienceMax >= 3 && j.salaryMax >= 1500000));
  r = await call("GET", `/api/jobs/${jobId}`);
  check("GET /api/jobs/:id -> 200", r.status === 200 && r.json.data.id === jobId);
  r = await call("GET", `/api/jobs/${MISSING_ID}`);
  check("Missing job -> 404", r.status === 404 && r.json.message === "Job not found");
  r = await call("PATCH", `/api/jobs/${jobId}`, { status: "Closed" });
  check("PATCH job status -> Closed sets closedAt", r.status === 200 && r.json.data.status === "Closed" && r.json.data.closedAt);
  r = await call("PATCH", `/api/jobs/${jobId}`, { experienceMax: 1 });
  check("PATCH that breaks max >= min -> 400", r.status === 400);
  r = await call("PATCH", `/api/jobs/${jobId}`, { status: "Open" });
  check("PATCH job back to Open clears closedAt", r.status === 200 && r.json.data.status === "Open" && !r.json.data.closedAt);
  r = await call("PUT", `/api/jobs/${jobId}`, { ...newJob, title: "[TEST] Senior Node.js Developer" });
  check("PUT job replaces it", r.status === 200 && r.json.data.title === "[TEST] Senior Node.js Developer");
  r = await call("PUT", `/api/jobs/${jobId}`, { title: "Incomplete" });
  check("PUT with missing fields -> 400", r.status === 400);
  r = await call("DELETE", `/api/companies/${companyId}`);
  check("Deleting a company that still has jobs -> 409", r.status === 409);

  console.log("\nCandidates");
  const newCandidate = { name: "[TEST] Ankit Kumar", email: "test.ankit@example.com", phone: "9876543210", location: "Bangalore", experience: 3, currentPosition: "Node.js Developer", skills: ["Node.js", "Express.js", "MongoDB"], status: "Applied" };
  r = await call("POST", "/api/candidates", newCandidate);
  check("POST /api/candidates -> 201 with ObjectId and timestamps", r.status === 201 && r.json.data.id.length === 24 && r.json.data.createdAt && r.json.data.updatedAt && r.json.data.appliedAt);
  const candidateId = r.json?.data?.id;
  r = await call("POST", "/api/candidates", { ...newCandidate, name: "[TEST] Duplicate", email: "TEST.Ankit@Example.com" });
  check("Duplicate email (even in other capitals) -> 409, not a crash", r.status === 409 && r.json.message.includes("already exists"));
  r = await call("POST", "/api/candidates", { email: "invalid", experience: -5 });
  check("Invalid candidate -> 400 listing every problem", r.status === 400 && r.json.errors.length >= 4);
  r = await call("POST", "/api/candidates", { ...newCandidate, email: "test.bad@example.com", experience: "lots" });
  check("Non-numeric experience -> 400 with a readable message", r.status === 400 && r.json.errors.some((e) => e.includes("Experience must be a valid number")));
  r = await call("POST", "/api/candidates", { ...newCandidate, email: "test.bad2@example.com", skills: "Node" });
  check("Skills not an array -> 400", r.status === 400 && r.json.message === "Skills must be an array");
  r = await call("POST", "/api/candidates", { ...newCandidate, email: "test.bad3@example.com", status: "Maybe" });
  check("Invalid status enum -> 400", r.status === 400);
  r = await call("POST", "/api/candidates", { ...newCandidate, email: "test.hack@example.com", _id: MISSING_ID, createdAt: "2000-01-01" });
  check("Cannot set _id / createdAt through the body", r.status === 201 && r.json.data.id !== MISSING_ID && !r.json.data.createdAt.startsWith("2000"));
  const hackId = r.json?.data?.id;
  r = await call("POST", "/api/candidates", undefined, "{ not json");
  check("Invalid JSON body -> 400", r.status === 400 && r.json.message === "Invalid JSON in request body");

  r = await call("GET", "/api/candidates?limit=100");
  check("GET /api/candidates -> data + pagination", r.status === 200 && r.json.pagination.total >= 28 && r.json.pagination.page === 1);
  r = await call("GET", "/api/candidates?page=2&limit=10");
  check("Pagination: page 2 of 10", r.status === 200 && r.json.data.length === 10 && r.json.pagination.page === 2 && r.json.pagination.totalPages >= 3);
  const page1 = (await call("GET", "/api/candidates?page=1&limit=10")).json.data.map((c) => c.id);
  check("Pages do not overlap", r.json.data.every((c) => !page1.includes(c.id)));
  r = await call("GET", "/api/candidates?page=0");
  check("Invalid page -> 400", r.status === 400);
  r = await call("GET", "/api/candidates?status=Interview");
  check("Filter by status", r.status === 200 && r.json.data.length >= 6 && r.json.data.every((c) => c.status === "Interview"));
  r = await call("GET", "/api/candidates?location=Bangalore");
  check("Filter by location", r.status === 200 && r.json.data.length >= 5 && r.json.data.every((c) => c.location === "Bangalore"));
  r = await call("GET", "/api/candidates?experienceMin=6");
  check("Filter by experienceMin", r.status === 200 && r.json.data.length >= 5 && r.json.data.every((c) => c.experience >= 6));
  r = await call("GET", "/api/candidates?experienceMin=3&experienceMax=4&status=Hired");
  check("Combined filters (experience range + status)", r.status === 200 && r.json.data.every((c) => c.experience >= 3 && c.experience <= 4 && c.status === "Hired"));
  r = await call("GET", "/api/candidates?experienceMin=abc");
  check("Non-numeric experienceMin -> 400", r.status === 400);
  r = await call("GET", "/api/candidates?search=React&limit=100");
  check("Search by skill (React)", r.status === 200 && r.json.data.length >= 8 && r.json.data.every((c) => c.skills.some((s) => /react/i.test(s)) || /react/i.test(c.currentPosition) || /react/i.test(c.name)));
  r = await call("GET", "/api/candidates?search=rahul");
  check("Search by name", r.status === 200 && r.json.data[0]?.name === "Rahul Sharma");
  r = await call("GET", "/api/candidates?search=priya@example");
  check("Search by email", r.status === 200 && r.json.data.length === 1);
  r = await call("GET", "/api/candidates?search=.*");
  check("Regex characters in search are treated as plain text", r.status === 200 && r.json.data.length === 0);
  r = await call("GET", "/api/candidates?status[$ne]=Hired");
  check("Query-operator injection is ignored", r.status === 200);
  r = await call("GET", "/api/candidates?sort=-experience&limit=3");
  check("Sorting: most experienced first", r.status === 200 && r.json.data[0].experience >= r.json.data[1].experience && r.json.data[1].experience >= r.json.data[2].experience);
  r = await call("GET", "/api/candidates?sort=password");
  check("Sorting by a non-allowed field -> 400", r.status === 400);
  r = await call("GET", "/api/candidates?fields=name,status&limit=2");
  check("Projection: only requested fields", r.status === 200 && r.json.data.every((c) => c.name && c.status && c.email === undefined && c.id));
  r = await call("GET", `/api/candidates/${candidateId}`);
  check("GET /api/candidates/:id -> 200", r.status === 200 && r.json.data.email === "test.ankit@example.com");
  r = await call("GET", "/api/candidates/abc123");
  check("Invalid id format -> 400", r.status === 400 && r.json.success === false);
  r = await call("GET", `/api/candidates/${MISSING_ID}`);
  check("Valid but unknown id -> 404", r.status === 404 && r.json.message === "Candidate not found");
  r = await call("PATCH", `/api/candidates/${candidateId}`, { status: "Interview", skills: ["Node.js", "Express.js", "MongoDB", "Docker"] });
  check("PATCH candidate (status + skills)", r.status === 200 && r.json.data.status === "Interview" && r.json.data.skills.length === 4 && r.json.data.name === "[TEST] Ankit Kumar");
  check("updatedAt changes after an update", new Date(r.json.data.updatedAt) > new Date(r.json.data.createdAt));
  r = await call("PATCH", `/api/candidates/${candidateId}`, { experience: -1 });
  check("PATCH with invalid experience -> 400 (validated on update)", r.status === 400);
  r = await call("PATCH", `/api/candidates/${candidateId}`, { email: "priya@example.com" });
  check("PATCH to an email that is taken -> 409", r.status === 409);
  r = await call("PATCH", `/api/candidates/${candidateId}`, {});
  check("PATCH with an empty body -> 400", r.status === 400);
  r = await call("PATCH", `/api/candidates/${MISSING_ID}`, { status: "Hired" });
  check("PATCH missing candidate -> 404", r.status === 404);
  r = await call("PUT", `/api/candidates/${candidateId}`, { ...newCandidate, name: "[TEST] Ankit K. Kumar", status: "Shortlisted" });
  check("PUT candidate replaces it", r.status === 200 && r.json.data.name === "[TEST] Ankit K. Kumar" && r.json.data.status === "Shortlisted");

  console.log("\nApplications");
  r = await call("POST", "/api/applications", { candidateId, jobId, coverLetter: "I would love to join.", resumeFilename: "ankit.pdf" });
  check("POST /api/applications -> 201 with candidate and job populated", r.status === 201 && r.json.data.candidate?.name && r.json.data.job?.title && r.json.data.job.company?.name);
  const applicationId = r.json?.data?.id;
  check("Application defaults: status Applied, trackingCounter 0", r.json.data.status === "Applied" && r.json.data.trackingCounter === 0);
  r = await call("POST", "/api/applications", { candidateId, jobId });
  check("Applying twice to the same job -> 409", r.status === 409 && r.json.message.includes("already applied"));
  r = await call("POST", "/api/applications", { candidateId: MISSING_ID, jobId });
  check("Application with an unknown candidate -> 400", r.status === 400 && r.json.errors.some((e) => e.includes("existing candidate")));
  r = await call("POST", "/api/applications", { candidateId, jobId: "nope" });
  check("Application with a malformed jobId -> 400", r.status === 400);
  const closedJob = (await call("GET", "/api/jobs?status=Closed&limit=1")).json.data[0];
  r = await call("POST", "/api/applications", { candidateId, jobId: closedJob.id });
  check("Applying to a closed job -> 400", r.status === 400 && r.json.message.includes("closed"));
  r = await call("GET", `/api/applications?candidateId=${candidateId}`);
  check("GET /api/applications?candidateId= filters and populates", r.status === 200 && r.json.data.length === 1 && r.json.data[0].job.title);
  r = await call("GET", "/api/applications?limit=100");
  check("GET /api/applications -> at least 35", r.status === 200 && r.json.pagination.total >= 35);
  r = await call("GET", `/api/applications/${applicationId}`);
  check("GET /api/applications/:id", r.status === 200 && r.json.data.id === applicationId);
  r = await call("PATCH", `/api/applications/${applicationId}`, { status: "Interview", trackingCounter: 2 });
  check("PATCH application", r.status === 200 && r.json.data.status === "Interview" && r.json.data.trackingCounter === 2);
  r = await call("PATCH", `/api/applications/${applicationId}`, { jobId: MISSING_ID });
  check("Application references cannot be changed (field ignored -> 400 nothing to update)", r.status === 400);

  console.log("\nCleaning up test data");
  r = await call("DELETE", `/api/applications/${applicationId}`);
  check("DELETE application -> 200", r.status === 200);
  r = await call("DELETE", `/api/applications/${applicationId}`);
  check("DELETE missing application -> 404", r.status === 404);
  await call("POST", "/api/applications", { candidateId, jobId });
  r = await call("DELETE", `/api/candidates/${candidateId}`);
  check("DELETE candidate -> 200", r.status === 200 && r.json.success === true);
  r = await call("GET", `/api/applications?candidateId=${candidateId}`);
  check("Deleting a candidate also removes their applications", r.status === 200 && r.json.pagination.total === 0);
  r = await call("DELETE", `/api/candidates/${candidateId}`);
  check("DELETE missing candidate -> 404", r.status === 404);
  await call("DELETE", `/api/candidates/${hackId}`);
  r = await call("DELETE", `/api/jobs/${jobId}`);
  check("DELETE job -> 200", r.status === 200);
  r = await call("DELETE", `/api/companies/${companyId}`);
  check("DELETE company (no jobs left) -> 200", r.status === 200);
  r = await call("GET", "/api/candidates?search=[TEST]");
  check("No test candidates left", r.status === 200 && r.json.pagination.total === 0);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exitCode = failed === 0 ? 0 : 1;
}

run().catch((error) => {
  console.error(`\nCould not reach ${BASE}. Is the API running? (${error.message})`);
  process.exitCode = 1;
});
