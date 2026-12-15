// How documents look in API responses: `_id` becomes a string `id` and `__v` is hidden.
// Models that reference others extend `transform` to tidy up populated fields.
export const baseTransform = (doc, ret) => {
  ret.id = String(ret._id);
  delete ret._id;
  return ret;
};

export const toJSONOptions = { versionKey: false, transform: baseTransform };

// Turns a populated reference into { id, ...fields } and keeps the plain id string next to it.
//   jobs:  companyId (populated) -> company: { id, name, ... }, companyId: "<id>"
export function splitReference(ret, idField, outputField, fields) {
  const value = ret[idField];
  if (value && typeof value === "object" && !(value._bsontype === "ObjectId")) {
    const id = String(value.id ?? value._id);
    const summary = { id };
    fields.forEach((field) => {
      if (value[field] !== undefined) summary[field] = value[field];
    });
    ret[outputField] = summary;
    ret[idField] = id;
  } else if (value) {
    ret[idField] = String(value);
  }
}
