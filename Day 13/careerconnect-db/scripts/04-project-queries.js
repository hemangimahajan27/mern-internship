// 04 - Mini project: the twelve business questions.

db = db.getSiblingDB("careerconnect");

const companyNames = {};
db.companies.find().forEach((c) => { companyNames[c._id.toString()] = c.name; });

const job = (j) => `${j.title} (${companyNames[j.companyId.toString()]}, ${j.location}, ${j.employmentType})`;
const candidate = (c) => `${c.name} - ${c.currentPosition}, ${c.location}, ${c.experience} yrs, ${c.status}`;

function question(number, text, command) {
  print(`\nQ${number}. ${text}`);
  print(`   > ${command}`);
}

question(1, "How many open jobs exist?", 'db.jobs.countDocuments({ status: "Open" })');
print(`   Answer: ${db.jobs.countDocuments({ status: "Open" })}`);

question(2, "How many candidates are currently in the Interview stage?", 'db.candidates.countDocuments({ status: "Interview" })');
print(`   Answer: ${db.candidates.countDocuments({ status: "Interview" })}`);

question(3, "Which jobs are available in Bangalore?", 'db.jobs.find({ location: "Bangalore", status: "Open" })');
db.jobs.find({ location: "Bangalore", status: "Open" }).forEach((j) => print(`   - ${job(j)}`));

question(4, "Which jobs require React?", 'db.jobs.find({ skills: "React" })');
db.jobs.find({ skills: "React" }).forEach((j) => print(`   - ${job(j)}`));

question(5, "Which candidates have more than three years of experience?", "db.candidates.find({ experience: { $gt: 3 } })");
db.candidates.find({ experience: { $gt: 3 } }).sort({ experience: -1 }).forEach((c) => print(`   - ${candidate(c)}`));

// $all = the array must contain every listed value (order does not matter).
question(6, "Which candidates know both React and Node.js?", 'db.candidates.find({ skills: { $all: ["React", "Node.js"] } })');
db.candidates.find({ skills: { $all: ["React", "Node.js"] } }).forEach((c) => print(`   - ${candidate(c)}`));

question(7, "Which candidates are currently shortlisted?", 'db.candidates.find({ status: "Shortlisted" })');
db.candidates.find({ status: "Shortlisted" }).forEach((c) => print(`   - ${candidate(c)}`));

question(8, "Which jobs are full-time?", 'db.jobs.find({ employmentType: "Full-time" })');
db.jobs.find({ employmentType: "Full-time" }).forEach((j) => print(`   - ${job(j)}`));

question(9, "Which candidates are located in Delhi or Bangalore?", 'db.candidates.find({ location: { $in: ["Delhi", "Bangalore"] } })');
db.candidates.find({ location: { $in: ["Delhi", "Bangalore"] } }).sort({ location: 1, name: 1 }).forEach((c) => print(`   - ${candidate(c)}`));

question(10, "What are the five most experienced candidates?", "db.candidates.find().sort({ experience: -1, name: 1 }).limit(5)");
db.candidates.find().sort({ experience: -1, name: 1 }).limit(5).forEach((c) => print(`   - ${candidate(c)}`));

// Applications store jobId (a reference), so first find the job, then count by its _id.
const mern = db.jobs.findOne({
  title: "MERN Stack Developer",
  companyId: db.companies.findOne({ name: "CareerConnect Technologies" })._id,
});
question(11, 'How many applications exist for "MERN Stack Developer" at CareerConnect Technologies?', "db.applications.countDocuments({ jobId: mern._id })");
print(`   Answer: ${db.applications.countDocuments({ jobId: mern._id })}`);

const since = new Date("2026-11-15T00:00:00Z");
question(12, "Which applications were created after 15 November 2026?", 'db.applications.find({ appliedAt: { $gt: ISODate("2026-11-15") } })');
const recentApplications = db.applications.find({ appliedAt: { $gt: since } }).sort({ appliedAt: 1 }).toArray();
print(`   ${recentApplications.length} found:`);
recentApplications.forEach((a) => {
  const c = db.candidates.findOne({ _id: a.candidateId });
  const j = db.jobs.findOne({ _id: a.jobId });
  print(`   - ${a.appliedAt.toISOString().slice(0, 10)}  ${c.name} -> ${j.title}  [${a.status}]`);
});

// ------------------------------------------------------------------ bonus
// Combining collections with an aggregation pipeline ($lookup follows the references).
print("\nBonus. Applications per job (aggregation with $lookup)");
try {
  db.applications.aggregate([
    { $group: { _id: "$jobId", applications: { $sum: 1 } } },
    { $lookup: { from: "jobs", localField: "_id", foreignField: "_id", as: "job" } },
    { $unwind: "$job" },
    { $sort: { applications: -1, "job.title": 1 } },
    { $limit: 5 },
  ]).forEach((row) => print(`   - ${String(row.applications).padStart(2)}  ${row.job.title}`));
} catch (error) {
  print(`   (skipped: this server does not support $lookup - ${error.message})`);
}
