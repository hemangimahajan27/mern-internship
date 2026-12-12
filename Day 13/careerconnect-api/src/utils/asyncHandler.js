// Wraps an async controller so a rejected promise reaches the error middleware
// (Express 4 doesn't do this on its own). Sync controllers work with it too.
export default function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}
