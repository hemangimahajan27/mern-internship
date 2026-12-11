import { readFile } from "node:fs/promises";

// Reads a JSON file and returns the parsed value.
// Throws if the file is missing or contains invalid JSON; callers handle it with try/catch.
export async function readJsonFile(filePath) {
  const file = await readFile(filePath, "utf8");

  return JSON.parse(file);
}
