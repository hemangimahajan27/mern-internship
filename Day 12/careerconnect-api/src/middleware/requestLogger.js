// Logs every request once the response has been sent:
//   [2026-12-11T10:15:30.123Z] GET /api/jobs 200 4ms
export default function requestLogger(req, res, next) {
  const startedAt = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs.toFixed(0)}ms`
    );
  });

  next();
}
