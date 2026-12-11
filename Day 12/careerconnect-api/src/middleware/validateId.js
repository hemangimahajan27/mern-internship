import ApiError from "../utils/ApiError.js";

// Used with router.param("id", validateId): runs whenever a route contains ":id".
// Rejects ids like "abc" or "-5" with a 400 and stores the numeric id on req.resourceId.
export default function validateId(req, res, next, value) {
  if (!/^\d+$/.test(value) || Number(value) < 1) {
    return next(ApiError.badRequest(`Invalid id: "${value}". The id must be a positive whole number`));
  }

  req.resourceId = Number(value);
  return next();
}
