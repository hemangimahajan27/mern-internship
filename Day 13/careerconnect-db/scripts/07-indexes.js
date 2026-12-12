// 07 - Indexes.
//
// An index is a sorted lookup structure MongoDB keeps next to the collection.
// Without one, a query reads EVERY document (COLLSCAN). With one, MongoDB jumps straight
// to the matching entries (IXSCAN). On 30 documents you cannot feel the difference; on
// 300,000 you can. Indexes cost some disk space and make writes slightly slower, so we only
// add the ones that match real queries.

db = db.getSiblingDB("careerconnect");

// 1. Candidate email - UNIQUE.
//    Why: emails identify people (login, duplicate-application checks, "find candidate by email")
//    and two candidates must never share one. The unique index makes the DATABASE enforce that,
//    even if two requests arrive at the same moment or a bug skips the validation in code.
db.candidates.createIndex({ email: 1 }, { unique: true });

// 2. Job location.
//    Why: "jobs in Bangalore" is one of the most common searches on a job board, so the
//    location filter should not scan every job posting.
db.jobs.createIndex({ location: 1 });

// 3. Application candidateId.
//    Why: "show all applications of this candidate" runs on every candidate profile page.
//    candidateId is a reference to another collection, and MongoDB does not index references
//    automatically, so the lookup would otherwise scan every application.
db.applications.createIndex({ candidateId: 1 });

// ---- Supporting indexes used by the other queries in this project ----

// 4. Application jobId - "how many applications does this job have?" (Q11).
db.applications.createIndex({ jobId: 1 });

// 5. One application per candidate per job - UNIQUE compound index.
//    Why: stops the same person applying to the same job twice. (It also serves candidateId-first
//    lookups, which is why index 3 is kept separate only to match the project instructions.)
db.applications.createIndex({ candidateId: 1, jobId: 1 }, { unique: true });

// 6. Recruiter emails are unique too.
db.users.createIndex({ email: 1 }, { unique: true });

print("Indexes created.\n");
["candidates", "jobs", "applications", "users"].forEach((name) => {
  print(`${name}:`);
  db.getCollection(name).getIndexes().forEach((index) =>
    print(`  ${JSON.stringify(index.key).padEnd(34)} ${index.unique ? "unique" : ""}  (${index.name})`)
  );
});

// ---- Prove the indexes are used (explain) ----
function describePlan(label, cursor) {
  try {
    const plan = cursor.explain("executionStats");
    const winningPlan = plan.queryPlanner && plan.queryPlanner.winningPlan;
    if (!winningPlan) throw new Error("this server returns no query plan details");
    const stages = (JSON.stringify(winningPlan).match(/"stage":"([A-Z_]+)"/g) || [])
      .map((s) => s.replace(/"stage":"|"/g, ""));
    const stats = plan.executionStats || {};
    print(`  ${label}`);
    print(`    plan: ${stages.join(" -> ")}   examined ${stats.totalDocsExamined} documents, returned ${stats.nReturned}`);
  } catch (error) {
    print(`  ${label}\n    (explain not available on this server: ${error.message})`);
  }
}

const rahul = db.candidates.findOne({ email: "rahul@example.com" });
print("\nHow the queries run (IXSCAN = index used, COLLSCAN = whole collection read):");
describePlan('candidates by email            { email: "rahul@example.com" }', db.candidates.find({ email: "rahul@example.com" }));
describePlan('jobs by location               { location: "Bangalore" }', db.jobs.find({ location: "Bangalore" }));
describePlan("applications by candidateId    { candidateId: <rahul> }", db.applications.find({ candidateId: rahul._id }));
describePlan('candidates by currentPosition  (no index on purpose - expect COLLSCAN)', db.candidates.find({ currentPosition: "QA Engineer" }));

// ---- The unique index in action ----
print("\nUnique index test: inserting a second candidate with an existing email");
try {
  db.candidates.insertOne({ name: "[TEST] Duplicate", email: "rahul@example.com", isTestData: true });
  print("  UNEXPECTED: duplicate was accepted");
  db.candidates.deleteOne({ name: "[TEST] Duplicate", isTestData: true });
} catch (error) {
  print(`  Rejected as expected (${error.codeName || "duplicate key"}).`);
}
