// API testing checklist as a script. Start the API first (npm start), then run:  npm run test:api
// It creates its own records and deletes them again, so the seed data is left as it was.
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

const newJob = {
  title: "Node.js Developer",
  company: "Smoke Test Ltd",
  location: "Bangalore",
  employmentType: "Full-time",
  experience: "2-4 years",
  salary: "8-12 LPA",
  skills: ["Node.js", "Express.js"],
  description: "Created by the smoke test.",
};

const newCandidate = {
  name: "Ankit Kumar",
  email: "ankit@example.com",
  phone: "9876543210",
  position: "Node.js Developer",
  experience: 3,
  location: "Bangalore",
  status: "Applied",
  skills: ["Node.js", "Express.js", "MongoDB"],
};

async function run() {
  console.log(`Testing ${BASE}\n`);

  console.log("Status and unknown routes");
  let r = await call("GET", "/api/status");
  check("GET /api/status -> 200 running", r.status === 200 && r.json.status === "running");
  r = await call("GET", "/api/unknown");
  check("GET /api/unknown -> 404 JSON", r.status === 404 && r.json.success === false && r.json.message === "Route not found");
  r = await call("GET", "/api/test-error");
  check("Unexpected error -> 500 JSON without details", r.status === 500 && r.json.message === "Internal server error");

  console.log("\nJobs");
  r = await call("GET", "/api/jobs");
  check("GET /api/jobs -> 200, count matches data", r.status === 200 && r.json.count === r.json.data.length && r.json.count >= 10);
  r = await call("GET", "/api/jobs?search=react");
  check("Job search by title/skill (search=react)", r.status === 200 && r.json.count > 0);
  r = await call("GET", "/api/jobs?search=cloudnine");
  check("Job search by company", r.status === 200 && r.json.count > 0 && r.json.data.every((j) => j.company === "CloudNine"));
  r = await call("GET", "/api/jobs?location=Pune&employmentType=Full-time&status=Open");
  check("Job filters combine (location + type + status)", r.status === 200 && r.json.data.every((j) => j.location === "Pune" && j.employmentType === "Full-time" && j.status === "Open"));
  r = await call("GET", "/api/jobs/101");
  check("GET /api/jobs/101 -> 200", r.status === 200 && r.json.data.id === 101);
  r = await call("GET", "/api/jobs/99999");
  check("Missing job -> 404", r.status === 404 && r.json.message === "Job not found");
  r = await call("GET", "/api/jobs/abc");
  check("Invalid job id -> 400", r.status === 400 && r.json.success === false);

  r = await call("POST", "/api/jobs", newJob);
  check("POST /api/jobs -> 201 with new id and default status", r.status === 201 && r.json.data.id > 0 && r.json.data.status === "Open");
  const jobId = r.json?.data?.id;
  r = await call("POST", "/api/jobs", { title: "Only a title" });
  check("POST job with missing fields -> 400 with errors list", r.status === 400 && r.json.errors.length >= 4);
  r = await call("POST", "/api/jobs", { ...newJob, skills: "Node.js" });
  check("POST job with skills not an array -> 400", r.status === 400 && r.json.errors.some((e) => e.includes("Skills must be an array")));
  r = await call("POST", "/api/jobs", undefined, "{ this is not json");
  check("Invalid JSON body -> 400 JSON error", r.status === 400 && r.json.message === "Invalid JSON in request body");
  r = await call("PUT", `/api/jobs/${jobId}`, { ...newJob, title: "Senior Node.js Developer", status: "Closed" });
  check("PUT /api/jobs/:id replaces the job", r.status === 200 && r.json.data.title === "Senior Node.js Developer" && r.json.data.status === "Closed");
  r = await call("PUT", `/api/jobs/${jobId}`, { title: "Incomplete" });
  check("PUT job with missing fields -> 400", r.status === 400);
  r = await call("PATCH", `/api/jobs/${jobId}`, { status: "Open" });
  check("PATCH /api/jobs/:id changes only status", r.status === 200 && r.json.data.status === "Open" && r.json.data.title === "Senior Node.js Developer");
  r = await call("PATCH", `/api/jobs/${jobId}`, {});
  check("PATCH job with empty body -> 400", r.status === 400);
  r = await call("DELETE", `/api/jobs/${jobId}`);
  check("DELETE /api/jobs/:id -> 200", r.status === 200 && r.json.success === true);
  r = await call("GET", `/api/jobs/${jobId}`);
  check("Deleted job is gone -> 404", r.status === 404);
  r = await call("DELETE", `/api/jobs/${jobId}`);
  check("DELETE missing job -> 404", r.status === 404);

  console.log("\nCandidates");
  r = await call("GET", "/api/candidates");
  check("GET /api/candidates -> 200, at least 15", r.status === 200 && r.json.count >= 15 && r.json.count === r.json.data.length);
  r = await call("GET", "/api/candidates?search=rahul");
  check("Candidate search by name", r.status === 200 && r.json.count >= 1 && r.json.data[0].name.includes("Rahul"));
  r = await call("GET", "/api/candidates?search=example.com");
  check("Candidate search by email", r.status === 200 && r.json.count >= 15);
  r = await call("GET", "/api/candidates?search=figma");
  check("Candidate search by skill", r.status === 200 && r.json.count >= 1);
  r = await call("GET", "/api/candidates?status=Interview&location=Bangalore");
  check("Candidate filters combine (status + location)", r.status === 200 && r.json.data.every((c) => c.status === "Interview" && c.location === "Bangalore"));
  r = await call("GET", "/api/candidates/1");
  check("GET /api/candidates/1 -> 200", r.status === 200 && r.json.data.id === 1);
  r = await call("GET", "/api/candidates/99999");
  check("Missing candidate -> 404", r.status === 404 && r.json.message === "Candidate not found");
  r = await call("GET", "/api/candidates/-3");
  check("Invalid candidate id -> 400", r.status === 400);

  r = await call("POST", "/api/candidates", newCandidate);
  check("POST /api/candidates -> 201 with appliedDate", r.status === 201 && r.json.data.id > 0 && /^\d{4}-\d{2}-\d{2}$/.test(r.json.data.appliedDate));
  const candidateId = r.json?.data?.id;
  r = await call("POST", "/api/candidates", { ...newCandidate, email: "not-an-email", experience: "lots", skills: "Node" });
  check("POST candidate with invalid email/experience/skills -> 400", r.status === 400 && r.json.errors.length === 3);
  r = await call("POST", "/api/candidates", {});
  check("POST candidate with empty body -> 400", r.status === 400 && r.json.errors.length >= 6);
  r = await call("PATCH", `/api/candidates/${candidateId}`, { status: "Interview" });
  check("PATCH candidate status only", r.status === 200 && r.json.data.status === "Interview" && r.json.data.name === "Ankit Kumar");
  r = await call("PATCH", `/api/candidates/${candidateId}`, { status: "Maybe" });
  check("PATCH candidate with invalid status -> 400", r.status === 400);
  r = await call("PUT", `/api/candidates/${candidateId}`, { ...newCandidate, name: "Ankit K. Kumar", status: "Shortlisted" });
  check("PUT /api/candidates/:id replaces the candidate", r.status === 200 && r.json.data.name === "Ankit K. Kumar" && r.json.data.status === "Shortlisted");
  r = await call("DELETE", `/api/candidates/${candidateId}`);
  check("DELETE /api/candidates/:id -> 200", r.status === 200 && r.json.success === true);
  r = await call("DELETE", `/api/candidates/${candidateId}`);
  check("DELETE missing candidate -> 404", r.status === 404);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exitCode = failed === 0 ? 0 : 1;
}

run().catch((error) => {
  console.error(`\nCould not reach ${BASE}. Is the API running? (${error.message})`);
  process.exitCode = 1;
});
