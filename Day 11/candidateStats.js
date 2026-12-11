// Practical Exercise — Candidate Data
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const candidatesFile = path.join(__dirname, "data", "candidates.json");

try {
  const candidates = JSON.parse(await readFile(candidatesFile, "utf8"));

  const countByStatus = (status) => candidates.filter((c) => c.status === status).length;
  const totalExperience = candidates.reduce((sum, c) => sum + c.experience, 0);
  const averageExperience = candidates.length ? totalExperience / candidates.length : 0;

  console.log("Total candidates:      ", candidates.length);
  console.log("Shortlisted candidates:", countByStatus("Shortlisted"));
  console.log("Interview candidates:  ", countByStatus("Interview"));
  console.log("Hired candidates:      ", countByStatus("Hired"));
  console.log("Average experience:    ", averageExperience.toFixed(1), "years");
} catch (error) {
  console.error("Could not read candidates.json:", error.message);
  process.exitCode = 1;
}
