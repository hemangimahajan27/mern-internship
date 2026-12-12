// Query strings can be repeated (?status=a&status=b -> array) or be objects.
// Keep only the allowed keys and always return plain trimmed strings.
export function pickFilters(query, allowedKeys) {
  const filters = {};
  for (const key of allowedKeys) {
    const raw = Array.isArray(query[key]) ? query[key][0] : query[key];
    if (typeof raw === "string" && raw.trim() !== "") filters[key] = raw.trim();
  }
  return filters;
}

export const includesText = (value, searchText) =>
  String(value ?? "").toLowerCase().includes(searchText);

export const equalsText = (value, filterText) =>
  String(value ?? "").toLowerCase() === filterText.toLowerCase();
