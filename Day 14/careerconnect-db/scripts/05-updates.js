// 05 - Updates. Every update targets ONE specific document, then verifies the result.
//
// The status changes include the status the document must currently have in their filter,
// so running the script twice does not move the same candidate again (the second run reports
// 0 matched). The skill and counter updates are different: $addToSet adds nothing new and
// $inc adds +1 on every run, which is exactly what a counter should do.
// To start over, re-run 02-seed-data.js and 07-indexes.js (npm run db:setup).

db = db.getSiblingDB("careerconnect");

function report(label, result) {
  print(`  ${label}: matched ${result.matchedCount}, modified ${result.modifiedCount}`);
}

print("=== Practical exercise: Shortlisted -> Interview");
print('  > db.candidates.updateOne(');
print('      { email: "neha@example.com", status: "Shortlisted" },');
print('      { $set: { status: "Interview" }, $currentDate: { updatedAt: true } }');
print("    )");
report("updateOne", db.candidates.updateOne(
  { email: "neha@example.com", status: "Shortlisted" },
  { $set: { status: "Interview" }, $currentDate: { updatedAt: true } }
));
const neha = db.candidates.findOne({ email: "neha@example.com" }, { name: 1, status: 1, updatedAt: 1, _id: 0 });
print("  verify:", JSON.stringify(neha));

print("\n=== Project: move candidates through the hiring pipeline");

report("Applied -> Shortlisted (Pooja Kulkarni)", db.candidates.updateOne(
  { email: "pooja@example.com", status: "Applied" },
  { $set: { status: "Shortlisted" }, $currentDate: { updatedAt: true } }
));
print("  verify:", JSON.stringify(db.candidates.findOne({ email: "pooja@example.com" }, { name: 1, status: 1, _id: 0 })));

report("Shortlisted -> Interview (Tanvi Deshmukh)", db.candidates.updateOne(
  { email: "tanvi@example.com", status: "Shortlisted" },
  { $set: { status: "Interview" }, $currentDate: { updatedAt: true } }
));
print("  verify:", JSON.stringify(db.candidates.findOne({ email: "tanvi@example.com" }, { name: 1, status: 1, _id: 0 })));

report("Interview -> Hired (Sanjay Iyer)", db.candidates.updateOne(
  { email: "sanjay@example.com", status: "Interview" },
  { $set: { status: "Hired" }, $currentDate: { updatedAt: true } }
));
print("  verify:", JSON.stringify(db.candidates.findOne({ email: "sanjay@example.com" }, { name: 1, status: 1, _id: 0 })));

print("\n=== Close one job");
const ctId = db.companies.findOne({ name: "CareerConnect Technologies" })._id;
report("QA Automation Engineer -> Closed", db.jobs.updateOne(
  { title: "QA Automation Engineer", companyId: ctId, status: "Open" },
  { $set: { status: "Closed", closedAt: new Date() } }
));
print("  verify:", JSON.stringify(db.jobs.findOne({ title: "QA Automation Engineer", companyId: ctId }, { title: 1, status: 1, _id: 0 })));

print("\n=== Add a skill to one candidate ($addToSet never adds a duplicate)");
report("Pooja Kulkarni + TypeScript", db.candidates.updateOne(
  { email: "pooja@example.com" },
  { $addToSet: { skills: "TypeScript" }, $currentDate: { updatedAt: true } }
));
print("  verify:", JSON.stringify(db.candidates.findOne({ email: "pooja@example.com" }, { name: 1, skills: 1, _id: 0 })));

print("\n=== Increase an application's tracking counter ($inc)");
const rahul = db.candidates.findOne({ email: "rahul@example.com" });
const mern = db.jobs.findOne({ title: "MERN Stack Developer", companyId: ctId });
const filter = { candidateId: rahul._id, jobId: mern._id };
report("trackingCounter + 1 (Rahul -> MERN Stack Developer)", db.applications.updateOne(filter, { $inc: { trackingCounter: 1 } }));
print("  verify:", JSON.stringify(db.applications.findOne(filter, { status: 1, trackingCounter: 1, _id: 0 })));

print("\nPipeline now:");
db.candidates.aggregate([{ $group: { _id: "$status", total: { $sum: 1 } } }, { $sort: { _id: 1 } }])
  .forEach((row) => print(`  ${String(row._id).padEnd(12)} ${row.total}`));
