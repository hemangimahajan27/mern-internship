import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

const DATABASE_STATES = { 0: "disconnected", 1: "connected", 2: "connecting", 3: "disconnecting" };

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    service: "CareerConnect API",
    status: "running",
    environment: process.env.NODE_ENV || "development",
    database: DATABASE_STATES[mongoose.connection.readyState] || "unknown",
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

export default router;
