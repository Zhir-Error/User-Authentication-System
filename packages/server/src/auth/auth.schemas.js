import { z } from "zod";

const emailSchema = z.string()
  .trim()
  .email()
  .max(254)
  .transform((value) => value.toLowerCase());

function enforceBcryptByteLimit(schema) {
  return schema.refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Password must not exceed 72 UTF-8 bytes."
  );
}

const registrationPasswordSchema = enforceBcryptByteLimit(
  z.string().min(12, "Use at least 12 characters.")
);

const loginPasswordSchema = enforceBcryptByteLimit(
  z.string().min(1).max(72)
);

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: emailSchema,
  password: registrationPasswordSchema
}).strict();

export const loginSchema = z.object({
  email: emailSchema,
  password: loginPasswordSchema
}).strict();
