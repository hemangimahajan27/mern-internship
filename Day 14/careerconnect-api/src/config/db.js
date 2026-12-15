import mongoose from "mongoose";

// Reusable MongoDB connection. Call it once, before the server starts listening.
export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Add it to your .env file (see .env.example).");
  }

  mongoose.set("strictQuery", true);

  // Log problems that happen after the first successful connection.
  mongoose.connection.on("error", (error) => console.error("MongoDB error:", error.message));
  mongoose.connection.on("disconnected", () => console.warn("MongoDB disconnected"));

  const { connection } = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log(`MongoDB connected: ${connection.host}:${connection.port}/${connection.name}`);
  return connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
