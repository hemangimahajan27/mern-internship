import { buildPagination } from "./query.js";

// Runs "find + count" together and returns the items with pagination details.
export async function runListQuery(Model, filter, { sort, select, populate, page, limit, skip }) {
  let query = Model.find(filter).select(select).sort(sort).skip(skip).limit(limit);
  if (populate) query = query.populate(populate);

  const [items, total] = await Promise.all([query, Model.countDocuments(filter)]);
  return { items, pagination: buildPagination(page, limit, total) };
}

// Update with full validation: load -> change -> save() runs every schema validator
// (including the "max >= min" rules), unlike findByIdAndUpdate which skips most of them.
export async function updateDocument(Model, id, changes, populate) {
  const doc = await Model.findById(id);
  if (!doc) return null;

  doc.set(changes);
  await doc.save();
  if (populate) await doc.populate(populate);
  return doc;
}
