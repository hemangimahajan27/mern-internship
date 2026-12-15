import express from "express";
import cors from "cors";
import requestLogger from "./middleware/requestLogger.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import statusRoutes from "./routes/statusRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import candidateRoutes from "./routes/candidateRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";

const NODE_ENV = process.env.NODE_ENV || "development";
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();
app.disable("x-powered-by");

// ---------- Middleware (order matters) ----------
app.use(cors({ origin: allowedOrigins, methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"] }));
app.use(requestLogger);
app.use(express.json({ limit: "100kb" })); // parses JSON request bodies into req.body

// ---------- Routes ----------
app.get("/api", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CareerConnect API",
    endpoints: ["/api/status", "/api/companies", "/api/jobs", "/api/candidates", "/api/applications"],
  });
});
app.use("/api/status", statusRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/applications", applicationRoutes);

// Development only: checks that unexpected errors return JSON instead of crashing the server.
if (NODE_ENV !== "production") {
  app.get("/api/test-error", () => {
    throw new Error("Deliberate test error");
  });
}

// ---------- Fallbacks (must be last) ----------
app.use(notFound);
app.use(errorHandler);

export default app;
