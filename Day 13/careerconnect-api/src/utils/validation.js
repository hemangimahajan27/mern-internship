export const isPlainObject = (value) =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const isNonEmptyString = (value) => typeof value === "string" && value.trim() !== "";

export const isValidEmail = (value) => typeof value === "string" && /^\S+@\S+\.\S+$/.test(value.trim());

export const isValidPhone = (value) => typeof value === "string" && /^\+?[0-9\s-]{10,15}$/.test(value.trim());

// "2026-11-02" -> true, "2026-13-45" -> false
export function isValidIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Skills must be an array of non-empty strings.
export function validateSkills(value) {
  if (!Array.isArray(value)) return { error: "Skills must be an array" };
  if (!value.every(isNonEmptyString)) return { error: "Every skill must be a non-empty text" };
  return { value: value.map((skill) => skill.trim()) };
}
