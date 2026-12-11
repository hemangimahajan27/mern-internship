// Practical Exercise — File System
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ES modules have no __dirname, so build it from import.meta.url.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const jobsFile = path.join(__dirname, "data", "jobs.json");

try {
  const fileContent = await readFile(jobsFile, "utf8"); // 1. read the file (a string)
  const jobs = JSON.parse(fileContent);                  // 2. parse the JSON (an array)

  console.log("Total jobs:", jobs.length);

  console.log("\nJob titles:");
  jobs.forEach((job) => console.log(" -", job.title));

  const bangaloreJobs = jobs.filter((job) => job.location === "Bangalore");
  console.log(`\nJobs in Bangalore (${bangaloreJobs.length}):`);
  bangaloreJobs.forEach((job) => console.log(` - ${job.title} at ${job.company}`));
} catch (error) {
  console.error("Could not read jobs.json:", error.message);
  process.exitCode = 1;
}
