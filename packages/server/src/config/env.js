import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { z } from "zod";

dotenv.config({
  path: fileURLToPath(new URL("../../../../.env", import.meta.url))
});

const exampleSecret = "replace-with-a-random-secret-at-least-32-characters-long";

const environmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  CLIENT_ORIGIN: z.string().url().default("http://localhost:5173"),
  JWT_SECRET: z.string()
    .min(32, "JWT_SECRET must contain at least 32 characters")
    .refine((value) => value !== exampleSecret, "Generate a private JWT_SECRET before starting the API"),
  JWT_EXPIRES_IN: z.string().regex(/^\d+(s|m|h|d)$/).default("15m"),
  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(14).default(12)
});

const parsed = environmentSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid authentication environment:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
