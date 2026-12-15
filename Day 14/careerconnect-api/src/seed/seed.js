// Fills MongoDB with the CareerConnect development data:  npm run seed
// It EMPTIES the companies, jobs, candidates and applications collections first (the users
// collection is left alone), so it refuses to run in production.
import "dotenv/config";
import { connectDB, disconnectDB } from "../config/db.js";
import Application from "../models/Application.js";
import Candidate from "../models/Candidate.js";
import Company from "../models/Company.js";
import Job from "../models/Job.js";
import { applicationRows, candidateRows, companies, jobDescriptions, jobs } from "./seedData.js";

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to seed: NODE_ENV is production.");
  process.exit(1);
}

const at = (date) => new Date(`${date}T09:00:00Z`);

async function seed() {
  await connectDB();

  console.log("Clearing old development data...");
  await Application.deleteMany({});
  await Job.deleteMany({});
  await Candidate.deleteMany({});
  await Company.deleteMany({});
  await Promise.all([Company.init(), Candidate.init(), Application.init()]); // make sure the indexes exist

  // insertMany runs the schema validation, so the seed data is checked too.
  const companyDocs = await Company.insertMany(companies);
  const companyId = Object.fromEntries(companyDocs.map((doc) => [doc.name, doc._id]));

  const jobDocs = await Job.insertMany(
    jobs.map(({ key, company, postedAt, ...job }) => ({
      ...job,
      description: jobDescriptions[key],
      companyId: companyId[company],
      postedAt: at(postedAt),
    }))
  );
  const jobId = Object.fromEntries(jobs.map((job, index) => [job.key, jobDocs[index]._id]));

  const candidateDocs = await Candidate.insertMany(
    candidateRows.map(([name, email, phone, location, experience, currentPosition, skills, status, appliedAt]) => ({
      name, email, phone, location, experience, currentPosition, skills, status, appliedAt: at(appliedAt),
    }))
  );
  const candidateByEmail = Object.fromEntries(candidateDocs.map((doc) => [doc.email, doc]));

  await Application.insertMany(
    applicationRows.map(([email, key, status, appliedAt]) => {
      const candidate = candidateByEmail[email];
      return {
        candidateId: candidate._id,
        jobId: jobId[key],
        status: status || candidate.status,
        appliedAt: appliedAt ? at(appliedAt) : candidate.appliedAt,
      };
    })
  );

  console.log("\nSeed complete:");
  for (const [label, Model] of [["companies", Company], ["jobs", Job], ["candidates", Candidate], ["applications", Application]]) {
    console.log(`  ${label.padEnd(13)} ${await Model.countDocuments()}`);
  }
}

seed()
  .catch((error) => {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
