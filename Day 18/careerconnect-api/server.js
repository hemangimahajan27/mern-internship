require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const connectDB = require("./config/db");
const sanitize = require("./middleware/sanitize");
const { apiLimiter } = require("./middleware/rateLimiters");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

// Fail fast on an unsafe configuration.
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET must be set in .env and be at least 32 characters long.");
  process.exit(1);
}

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000").split(",").map((s) => s.trim());

app.use(helmet());
app.use(cors({ origin: allowedOrigins, methods: ["GET", "POST", "PATCH", "DELETE"], allowedHeaders: ["Content-Type", "Authorization"] }));
app.use(express.json({ limit: "10kb" }));
app.use(sanitize);
app.use("/api", apiLimiter);

app.get("/api/status", (req, res) => res.json({ success: true, status: "ok", time: new Date().toISOString() }));
if (process.env.NODE_ENV !== "production" && process.env.ENABLE_DEV_TOOLS === "true") {
  console.warn("DEV TOOLS ENABLED: /api/dev/* routes are mounted. Do not use this in production.");
  app.use("/api/dev", require("./routes/devRoutes"));
}
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/companies", require("./routes/companyRoutes"));
app.use("/api/jobs", require("./routes/jobRoutes"));
app.use("/api/candidates", require("./routes/candidateRoutes"));
app.use("/api/applications", require("./routes/applicationRoutes"));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`CareerConnect API running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error("Failed to start:", err.message);
    process.exit(1);
  });

module.exports = app;
