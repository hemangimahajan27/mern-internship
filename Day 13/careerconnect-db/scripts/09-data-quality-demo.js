// 09 - Data quality demo.
// Inserts clearly marked BAD test documents, runs the quality checks to show they are caught,
// then deletes ONLY those test documents (isTestData: true) - even if something goes wrong.
//
// Run it from the careerconnect-db folder (npm run db:quality-demo), because it loads the
// checks file by relative path.

db = db.getSiblingDB("careerconnect");

const realCompany = db.companies.findOne();
const ghostId = new ObjectId("000000000000000000000000"); // an id that exists nowhere
const base = { phone: "0000000000", location: "Testville", appliedAt: new Date(), isTestData: true };

try {
  print("Inserting deliberately broken test documents...\n");

  db.candidates.insertMany([
    { ...base, name: "[TEST] No Email", currentPosition: "Test", experience: 1, skills: ["Testing"], status: "Applied" },
    { ...base, name: "[TEST] Shouting Email", email: "RAHUL@EXAMPLE.COM", currentPosition: "Test", experience: 1, skills: ["Testing"], status: "Applied" },
    { ...base, name: "[TEST] Bad Status", email: "bad.status@careerconnect.test", currentPosition: "Test", experience: 1, skills: ["Testing"], status: "Pending" },
    { ...base, name: "[TEST] Bad Experience", email: "bad.experience@careerconnect.test", currentPosition: "Test", experience: -2, skills: ["Testing"], status: "Applied" },
    { ...base, name: "[TEST] Text Experience", email: "text.experience@careerconnect.test", currentPosition: "Test", experience: "five", skills: ["Testing"], status: "Applied" },
    { ...base, name: "[TEST] No Skills", email: "no.skills@careerconnect.test", currentPosition: "Test", experience: 2, skills: [], status: "Applied" },
  ]);

  const jobBase = { location: "Testville", employmentType: "Contract", experienceMin: 0, experienceMax: 1, salaryMin: 1, salaryMax: 2, skills: ["Testing"], status: "Open", isTestData: true };
  db.jobs.insertMany([
    { ...jobBase, companyId: realCompany._id },                                   // no title
    { ...jobBase, title: "[TEST] Orphan Job", companyId: ghostId },               // company does not exist
    { ...jobBase, title: "[TEST] No Company Job" },                               // no companyId at all
  ]);

  db.applications.insertOne({ candidateId: ghostId, jobId: ghostId, status: "Applied", appliedAt: new Date(), isTestData: true });

  print("Running the quality checks - FAIL lines below are expected:\n");
  load("scripts/08-data-quality-checks.js");
} finally {
  print("\nCleaning up: deleting only documents marked isTestData: true");
  const filter = { isTestData: true };
  ["candidates", "jobs", "applications"].forEach((name) => {
    const result = db.getCollection(name).deleteMany(filter);
    print(`  ${name}: deleted ${result.deletedCount}`);
  });
}

print("\nRunning the checks again on the cleaned database:\n");
load("scripts/08-data-quality-checks.js");
