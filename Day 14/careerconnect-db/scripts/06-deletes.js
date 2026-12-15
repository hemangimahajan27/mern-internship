// 06 - Deleting safely: create clearly marked TEST data, delete only that, prove nothing else changed.
//
// Safety rules used here:
//   1. Test documents carry isTestData: true and obvious "[TEST]" names / ".test" emails.
//   2. Before every delete, run the SAME filter with find() and look at what matches.
//   3. Count the real documents before and after - the numbers must be identical.

db = db.getSiblingDB("careerconnect");

const realCounts = () => ({
  jobs: db.jobs.countDocuments({ isTestData: { $ne: true } }),
  candidates: db.candidates.countDocuments({ isTestData: { $ne: true } }),
  applications: db.applications.countDocuments({ isTestData: { $ne: true } }),
});

const before = realCounts();
print("Real data before:", JSON.stringify(before));

// ------------------------------------------------------------ create test records
const company = db.companies.findOne({ name: "CareerConnect Technologies" });

db.candidates.insertMany([
  { name: "[TEST] Candidate One", email: "test.one@careerconnect.test", phone: "0000000001", location: "Testville", experience: 1, currentPosition: "Test Role", skills: ["Testing"], status: "Applied", appliedAt: new Date(), isTestData: true },
  { name: "[TEST] Candidate Two", email: "test.two@careerconnect.test", phone: "0000000002", location: "Testville", experience: 2, currentPosition: "Test Role", skills: ["Testing"], status: "Applied", appliedAt: new Date(), isTestData: true },
  { name: "[TEST] Candidate Three", email: "test.three@careerconnect.test", phone: "0000000003", location: "Testville", experience: 3, currentPosition: "Test Role", skills: ["Testing"], status: "Applied", appliedAt: new Date(), isTestData: true },
]);
const testJob = db.jobs.insertOne({ title: "[TEST] Job Posting", companyId: company._id, location: "Testville", employmentType: "Contract", experienceMin: 0, experienceMax: 1, salaryMin: 1, salaryMax: 2, skills: ["Testing"], status: "Open", isTestData: true });
const testCandidate = db.candidates.findOne({ email: "test.one@careerconnect.test" });
db.applications.insertOne({ candidateId: testCandidate._id, jobId: testJob.insertedId, status: "Applied", appliedAt: new Date(), trackingCounter: 0, isTestData: true });

print("\nTest data created:");
print(`  candidates ${db.candidates.countDocuments({ isTestData: true })}, jobs ${db.jobs.countDocuments({ isTestData: true })}, applications ${db.applications.countDocuments({ isTestData: true })}`);

// ------------------------------------------------------------------ deleteOne
print("\n--- deleteOne: remove exactly one document");
const oneFilter = { email: "test.one@careerconnect.test" };
print("  preview  > db.candidates.find(" + JSON.stringify(oneFilter) + ")");
const preview = db.candidates.find(oneFilter).toArray();
preview.forEach((c) => print(`    would delete: ${c.name} <${c.email}>`));
if (preview.length !== 1 || preview[0].isTestData !== true) throw new Error("Safety check failed: expected exactly one test candidate");
print("  delete   > db.candidates.deleteOne(" + JSON.stringify(oneFilter) + ")");
print("  result:", JSON.stringify(db.candidates.deleteOne(oneFilter)));
print("  verify:  candidate still exists?", db.candidates.countDocuments(oneFilter) > 0);

// ----------------------------------------------------------------- deleteMany
print("\n--- deleteMany: remove all remaining test documents, collection by collection");
const testFilter = { isTestData: true };
["candidates", "applications", "jobs"].forEach((name) => {
  const collection = db.getCollection(name);
  const matches = collection.find(testFilter).toArray();
  print(`  ${name}: preview matched ${matches.length}`);
  matches.forEach((doc) => print(`    would delete: ${doc.name || doc.title || doc._id}`));

  // Safety net: abort if the filter would touch anything that is not clearly test data.
  if (matches.some((doc) => doc.isTestData !== true)) throw new Error(`Safety check failed in ${name}`);

  print(`  delete   > db.${name}.deleteMany({ isTestData: true })`);
  print("  result:", JSON.stringify(collection.deleteMany(testFilter)));
});

// ------------------------------------------------------------------- verify
const after = realCounts();
print("\nReal data after: ", JSON.stringify(after));
print("Test documents left:", db.candidates.countDocuments(testFilter) + db.jobs.countDocuments(testFilter) + db.applications.countDocuments(testFilter));
print(JSON.stringify(before) === JSON.stringify(after) ? "PASS: real CareerConnect data is untouched." : "FAIL: real data counts changed!");
