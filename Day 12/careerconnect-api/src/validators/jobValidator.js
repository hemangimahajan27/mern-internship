import { isNonEmptyString, isPlainObject, validateSkills } from "../utils/validation.js";

export const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
export const JOB_STATUSES = ["Open", "Closed"];

const REQUIRED_TEXT = {
  title: "Title",
  company: "Company",
  location: "Location",
  employmentType: "Employment type",
  experience: "Experience",
};

// Returns { errors, data }. `data` contains only whitelisted, cleaned fields.
//   partial = false -> POST / PUT (all required fields must be present)
//   partial = true  -> PATCH (validate only the fields that were sent)
export function validateJob(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!isPlainObject(body)) {
    return { errors: ["Request body must be a JSON object"], data };
  }

  for (const [field, label] of Object.entries(REQUIRED_TEXT)) {
    const value = body[field];

    if (value === undefined) {
      if (!partial) errors.push(`${label} is required`);
      continue;
    }

    // Experience may be written as "2-4 years" or sent as a number.
    const text = typeof value === "number" && Number.isFinite(value) ? String(value) : value;
    if (!isNonEmptyString(text)) errors.push(`${label} must be a non-empty text`);
    else data[field] = text.trim();
  }

  if (data.employmentType && !EMPLOYMENT_TYPES.includes(data.employmentType)) {
    errors.push(`Employment type must be one of: ${EMPLOYMENT_TYPES.join(", ")}`);
  }

  for (const field of ["salary", "description"]) {
    if (body[field] === undefined) continue;
    if (typeof body[field] !== "string") errors.push(`${field[0].toUpperCase()}${field.slice(1)} must be text`);
    else data[field] = body[field].trim();
  }

  if (body.skills === undefined) {
    if (!partial) errors.push("Skills are required and must be an array");
  } else {
    const result = validateSkills(body.skills);
    if (result.error) errors.push(result.error);
    else data.skills = result.value;
  }

  if (body.status === undefined) {
    if (!partial) data.status = "Open";
  } else if (!JOB_STATUSES.includes(body.status)) {
    errors.push(`Status must be one of: ${JOB_STATUSES.join(", ")}`);
  } else {
    data.status = body.status;
  }

  if (partial && errors.length === 0 && Object.keys(data).length === 0) {
    errors.push("Provide at least one valid field to update");
  }

  return { errors, data };
}
