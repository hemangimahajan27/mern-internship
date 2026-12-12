// 08 - Data quality checks.
//
// Every check looks for ONE kind of problem and reports PASS (nothing found) or FAIL (with examples).
// Run it regularly - after imports, after bulk updates and before a release.
// On healthy data all checks pass; 09-data-quality-demo.js shows what failures look like.

db = db.getSiblingDB("careerconnect");

const CANDIDATE_STATUSES = ["Applied", "Shortlisted", "Interview", "Rejected", "Hired"];
const JOB_STATUSES = ["Open", "Closed"];
const label = (doc) => doc.name || doc.title || doc.email || String(doc._id);

const results = [];
function check(name, problems) {
  results.push({ name, count: problems.length });
  if (problems.length === 0) {
    print(`  PASS  ${name}`);
  } else {
    print(`  FAIL  ${name}  (${problems.length})`);
    problems.slice(0, 5).forEach((problem) => print(`          - ${problem}`));
    if (problems.length > 5) print(`          ... and ${problems.length - 5} more`);
  }
}

// Reference data used by several checks.
const companyIds = new Set(db.companies.find({}, { _id: 1 }).toArray().map((c) => c._id.toString()));
const candidateIds = new Set(db.candidates.find({}, { _id: 1 }).toArray().map((c) => c._id.toString()));
const jobIds = new Set(db.jobs.find({}, { _id: 1 }).toArray().map((j) => j._id.toString()));

print("Candidates");

// 1. Missing candidate emails: field absent, null, empty or only spaces.
check("Every candidate has an email",
  db.candidates.find({ $or: [{ email: { $exists: false } }, { email: null }, { email: /^\s*$/ }] }).toArray().map(label));

// 2. Duplicate emails. A plain unique index is case-sensitive, so "A@x.com" and "a@x.com"
//    would both be accepted - compare lower-cased values to catch that too.
const emailOwners = {};
db.candidates.find({ email: { $type: "string" } }, { name: 1, email: 1 }).forEach((c) => {
  const key = c.email.trim().toLowerCase();
  (emailOwners[key] = emailOwners[key] || []).push(c.name);
});
check("No duplicate candidate emails (ignoring upper/lower case)",
  Object.entries(emailOwners).filter(([, owners]) => owners.length > 1).map(([email, owners]) => `${email}: ${owners.join(" / ")}`));

// 3. Invalid statuses.
check(`Candidate status is one of ${CANDIDATE_STATUSES.join("/")}`,
  db.candidates.find({ status: { $nin: CANDIDATE_STATUSES } }).toArray().map((c) => `${label(c)} has status ${JSON.stringify(c.status)}`));

// 4. Invalid experience values: not a number, negative, or unrealistic.
check("Candidate experience is a number from 0 to 50",
  db.candidates.find({ $or: [{ experience: { $not: { $type: "number" } } }, { experience: { $lt: 0 } }, { experience: { $gt: 50 } }] })
    .toArray().map((c) => `${label(c)} has experience ${JSON.stringify(c.experience)}`));

// 5. Empty skill arrays (or skills that are not an array at all).
check("Every candidate has at least one skill",
  db.candidates.find({ $or: [{ skills: { $exists: false } }, { skills: { $not: { $type: "array" } } }, { skills: { $size: 0 } }] })
    .toArray().map(label));

print("\nJobs");

// 6. Missing job titles.
check("Every job has a title",
  db.jobs.find({ $or: [{ title: { $exists: false } }, { title: null }, { title: /^\s*$/ }] }).toArray().map((j) => `job ${j._id}`));

// 7. Jobs without a company (missing, null, or pointing to a company that does not exist).
check("Every job references an existing company",
  db.jobs.find().toArray().filter((j) => !j.companyId || !companyIds.has(j.companyId.toString())).map((j) => `${j.title || j._id}`));

check(`Job status is one of ${JOB_STATUSES.join("/")}`,
  db.jobs.find({ status: { $nin: JOB_STATUSES } }).toArray().map((j) => `${label(j)} has status ${JSON.stringify(j.status)}`));

check("Job experience and salary ranges make sense (min <= max, no negatives)",
  db.jobs.find().toArray().filter((j) =>
    typeof j.experienceMin !== "number" || typeof j.experienceMax !== "number" ||
    typeof j.salaryMin !== "number" || typeof j.salaryMax !== "number" ||
    j.experienceMin < 0 || j.experienceMin > j.experienceMax || j.salaryMin < 0 || j.salaryMin > j.salaryMax
  ).map(label));

check("Every job lists at least one required skill",
  db.jobs.find({ $or: [{ skills: { $exists: false } }, { skills: { $not: { $type: "array" } } }, { skills: { $size: 0 } }] })
    .toArray().map(label));

print("\nApplications");

// 8. Applications referencing IDs that do not exist.
check("Every application points to an existing candidate",
  db.applications.find().toArray().filter((a) => !a.candidateId || !candidateIds.has(a.candidateId.toString())).map((a) => `application ${a._id}`));
check("Every application points to an existing job",
  db.applications.find().toArray().filter((a) => !a.jobId || !jobIds.has(a.jobId.toString())).map((a) => `application ${a._id}`));
check("Application status is valid",
  db.applications.find({ status: { $nin: CANDIDATE_STATUSES } }).toArray().map((a) => `application ${a._id} has status ${JSON.stringify(a.status)}`));

const failed = results.filter((r) => r.count > 0);
print(`\n${results.length - failed.length} of ${results.length} checks passed.`);
print(failed.length === 0 ? "Database quality: GOOD." : `Database quality: ${failed.length} check(s) need attention.`);
