import mongoose from "mongoose";
import { env } from "./env.js";
import { User } from "../models/User.js";

export async function connectDatabase() {
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5_000,
    autoIndex: false
  });

  // Build declared unique indexes before accepting authentication traffic.
  await User.createIndexes();

  console.info("Connected to MongoDB and verified user indexes.");
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

export function getDatabaseState() {
  return mongoose.connection.readyState;
}
