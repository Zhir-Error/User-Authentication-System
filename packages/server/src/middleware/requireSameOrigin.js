import { env } from "../config/env.js";

export function requireSameOrigin(req, res, next) {
  const origin = req.get("origin");

  if (origin !== env.CLIENT_ORIGIN) {
    return res.status(403).json({
      error: {
        code: "ORIGIN_NOT_ALLOWED",
        message: "This request origin is not allowed."
      }
    });
  }

  return next();
}
