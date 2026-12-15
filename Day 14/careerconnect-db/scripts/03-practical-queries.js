// 03 - Practical exercises: query jobs and candidates.
// Each block prints the mongosh command it runs, how many documents matched, and a short summary.

db = db.getSiblingDB("careerconnect");

const companyNames = {};
db.companies.find().forEach((c) => { companyNames[c._id.toString()] = c.name; });

const money = (n) => `${(n / 100000).toFixed(1)}L`;
const job = (j) => `${j.title} | ${companyNames[j.companyId.toString()]} | ${j.location} | ${j.employmentType} | ${j.experienceMin}-${j.experienceMax} yrs | ${money(j.salaryMin)}-${money(j.salaryMax)} | ${j.status}`;
const candidate = (c) => `${c.name} | ${c.currentPosition} | ${c.location} | ${c.experience} yrs | ${c.status} | ${c.skills.join(", ")}`;

function run(title, command, cursor, format) {
  const docs = cursor.toArray();
  print(`\n${title}  [${docs.length}]`);
  print(`  > ${command}`);
  docs.forEach((doc) => print(`    - ${format(doc)}`));
}

print("================ JOBS ================");

run("All open jobs", 'db.jobs.find({ status: "Open" })',
  db.jobs.find({ status: "Open" }), job);

run("All Bangalore jobs", 'db.jobs.find({ location: "Bangalore" })',
  db.jobs.find({ location: "Bangalore" }), job);

run("All full-time jobs", 'db.jobs.find({ employmentType: "Full-time" })',
  db.jobs.find({ employmentType: "Full-time" }), job);

// Matching a value inside an array field: just compare with the value.
run("Jobs requiring React", 'db.jobs.find({ skills: "React" })',
  db.jobs.find({ skills: "React" }), job);

// "requires at least two years" = the minimum experience asked for is 2 or more.
run("Jobs requiring at least two years of experience", "db.jobs.find({ experienceMin: { $gte: 2 } })",
  db.jobs.find({ experienceMin: { $gte: 2 } }), job);

run("Jobs with salaryMin greater than 500000", "db.jobs.find({ salaryMin: { $gt: 500000 } })",
  db.jobs.find({ salaryMin: { $gt: 500000 } }), job);

run("Jobs in Bangalore or Delhi", 'db.jobs.find({ location: { $in: ["Bangalore", "Delhi"] } })',
  db.jobs.find({ location: { $in: ["Bangalore", "Delhi"] } }), job);

print("\n================ CANDIDATES ================");

print(`\nAll candidates  [${db.candidates.countDocuments({})}]`);
print("  > db.candidates.find()   (listing only the first 5 here)");
db.candidates.find().limit(5).forEach((c) => print(`    - ${candidate(c)}`));

run("Candidates in Bangalore", 'db.candidates.find({ location: "Bangalore" })',
  db.candidates.find({ location: "Bangalore" }), candidate);

run("Candidates with more than three years of experience", "db.candidates.find({ experience: { $gt: 3 } })",
  db.candidates.find({ experience: { $gt: 3 } }), candidate);

run("Candidates with React skills", 'db.candidates.find({ skills: "React" })',
  db.candidates.find({ skills: "React" }), candidate);

run("Interview candidates", 'db.candidates.find({ status: "Interview" })',
  db.candidates.find({ status: "Interview" }), candidate);

run("Shortlisted candidates", 'db.candidates.find({ status: "Shortlisted" })',
  db.candidates.find({ status: "Shortlisted" }), candidate);

run("Hired candidates", 'db.candidates.find({ status: "Hired" })',
  db.candidates.find({ status: "Hired" }), candidate);

run("Candidates from Bangalore or Delhi", 'db.candidates.find({ location: { $in: ["Bangalore", "Delhi"] } })',
  db.candidates.find({ location: { $in: ["Bangalore", "Delhi"] } }), candidate);

// sort({ experience: -1 }) = highest first; the name is a tie-breaker so the result is stable.
run("The five most experienced candidates", "db.candidates.find().sort({ experience: -1, name: 1 }).limit(5)",
  db.candidates.find().sort({ experience: -1, name: 1 }).limit(5), candidate);
