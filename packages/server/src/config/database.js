import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDatabase() {
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5_000,
    autoIndex: env.NODE_ENV !== "production"
  });

  console.info("Connected to MongoDB.");
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

export function getDatabaseState() {
  return mongoose.connection.readyState;
}
