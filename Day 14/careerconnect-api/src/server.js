import "dotenv/config"; // loads .env into process.env (must come first)
import mongoose from "mongoose";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = Number(process.env.PORT) || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

async function start() {
  try {
    await connectDB(); // no point accepting requests if the database is unreachable
  } catch (error) {
    console.error(`Could not connect to MongoDB: ${error.message}`);
    console.error("Is MongoDB running, and is MONGODB_URI in .env correct?");
    process.exit(1);
  }

  const server = app.listen(PORT, () => {
    console.log(`CareerConnect API running in ${NODE_ENV} mode at http://localhost:${PORT}`);
  });

  server.on("error", (error) => {
    console.error(error.code === "EADDRINUSE" ? `Port ${PORT} is already in use. Change PORT in .env.` : error);
    process.exit(1);
  });

  // Ctrl+C: stop accepting requests, then close the database connection cleanly.
  process.on("SIGINT", () => {
    console.log("\nShutting down...");
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  });
}

start();
