import "dotenv/config"; // loads .env into process.env (must come first)
import express from "express";
import cors from "cors";
import requestLogger from "./middleware/requestLogger.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import statusRoutes from "./routes/statusRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import candidateRoutes from "./routes/candidateRoutes.js";

const PORT = Number(process.env.PORT) || 5000;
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
    endpoints: ["/api/status", "/api/jobs", "/api/jobs/:id", "/api/candidates", "/api/candidates/:id"],
  });
});
app.use("/api/status", statusRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/candidates", candidateRoutes);

// Development only: lets you check that unexpected errors return JSON instead of crashing.
if (NODE_ENV !== "production") {
  app.get("/api/test-error", () => {
    throw new Error("Deliberate test error");
  });
}

// ---------- Fallbacks (must be last) ----------
app.use(notFound);
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`CareerConnect API running in ${NODE_ENV} mode at http://localhost:${PORT}`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Stop the other process or change PORT in .env.`);
  } else {
    console.error(error);
  }
  process.exit(1);
});
