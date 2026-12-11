import {
  isNonEmptyString,
  isPlainObject,
  isValidEmail,
  isValidIsoDate,
  isValidPhone,
  validateSkills,
} from "../utils/validation.js";

export const CANDIDATE_STATUSES = ["Applied", "Shortlisted", "Interview", "Hired", "Rejected"];

const REQUIRED_TEXT = { name: "Name", position: "Position", location: "Location" };
const OPTIONAL_TEXT = { company: "Company", resumeFilename: "Resume filename", coverLetter: "Cover letter" };

// Returns { errors, data } with only whitelisted, cleaned fields.
// partial = true is used for PATCH (only the sent fields are validated).
export function validateCandidate(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!isPlainObject(body)) {
    return { errors: ["Request body must be a JSON object"], data };
  }

  for (const [field, label] of Object.entries(REQUIRED_TEXT)) {
    if (body[field] === undefined) {
      if (!partial) errors.push(`${label} is required`);
    } else if (!isNonEmptyString(body[field])) {
      errors.push(`${label} must be a non-empty text`);
    } else {
      data[field] = body[field].trim();
    }
  }
  if (data.name && data.name.length < 2) errors.push("Name must be at least 2 characters");

  if (body.email === undefined) {
    if (!partial) errors.push("Email is required");
  } else if (!isValidEmail(body.email)) {
    errors.push("Email must be a valid email address");
  } else {
    data.email = body.email.trim();
  }

  // Phone is optional, but when it is sent it must look like a phone number.
  if (body.phone !== undefined) {
    if (!isValidPhone(body.phone)) errors.push("Phone must contain 10 to 15 digits");
    else data.phone = body.phone.trim();
  }

  if (body.experience === undefined || body.experience === "") {
    if (!partial || body.experience === "") errors.push("Experience is required");
  } else {
    const years = typeof body.experience === "string" ? Number(body.experience) : body.experience;
    if (typeof years !== "number" || !Number.isFinite(years) || years < 0 || years > 50) {
      errors.push("Experience must be a valid number between 0 and 50");
    } else {
      data.experience = years;
    }
  }

  if (body.status === undefined) {
    if (!partial) errors.push("Status is required");
  } else if (!CANDIDATE_STATUSES.includes(body.status)) {
    errors.push(`Status must be one of: ${CANDIDATE_STATUSES.join(", ")}`);
  } else {
    data.status = body.status;
  }

  if (body.skills === undefined) {
    if (!partial) errors.push("Skills are required and must be an array");
  } else {
    const result = validateSkills(body.skills);
    if (result.error) errors.push(result.error);
    else data.skills = result.value;
  }

  if (body.appliedDate !== undefined) {
    if (!isValidIsoDate(body.appliedDate)) errors.push("Applied date must be a valid date (YYYY-MM-DD)");
    else data.appliedDate = body.appliedDate;
  }

  if (body.jobId !== undefined) {
    if (!Number.isInteger(body.jobId) || body.jobId < 1) errors.push("Job id must be a positive whole number");
    else data.jobId = body.jobId;
  }

  for (const [field, label] of Object.entries(OPTIONAL_TEXT)) {
    if (body[field] === undefined) continue;
    if (typeof body[field] !== "string") errors.push(`${label} must be text`);
    else data[field] = body[field].trim();
  }

  if (partial && errors.length === 0 && Object.keys(data).length === 0) {
    errors.push("Provide at least one valid field to update");
  }

  return { errors, data };
}
