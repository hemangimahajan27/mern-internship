import ApiError from "../utils/ApiError.js";
import { OBJECT_ID_PATTERN } from "../utils/query.js";

// router.param("id", validateObjectId): rejects ids such as "abc123" with a 400 before any
// database call. A valid id has exactly 24 hexadecimal characters.
export default function validateObjectId(req, res, next, value) {
  if (!OBJECT_ID_PATTERN.test(value)) {
    return next(ApiError.badRequest(`Invalid id "${value}". An id must be a 24-character hexadecimal string`));
  }
  req.resourceId = value;
  return next();
}
