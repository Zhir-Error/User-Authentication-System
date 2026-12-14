import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { SESSION_COOKIE_NAME } from "../auth/token.js";

export function createAuthenticate(UserModel) {
  return async function authenticate(req, res, next) {
    const token = req.cookies?.[SESSION_COOKIE_NAME];

    if (!token) {
      return res.status(401).json({
        error: {
          code: "AUTHENTICATION_REQUIRED",
          message: "Please sign in to continue."
        }
      });
    }

    let payload;

    try {
      payload = jwt.verify(token, env.JWT_SECRET, {
        algorithms: ["HS256"],
        issuer: "aster-id-api",
        audience: "aster-id-web"
      });
    } catch {
      return res.status(401).json({
        error: {
          code: "SESSION_INVALID",
          message: "Your session is invalid or has expired. Please sign in again."
        }
      });
    }

    if (!payload || typeof payload !== "object" || typeof payload.sub !== "string") {
      return res.status(401).json({
        error: {
          code: "SESSION_INVALID",
          message: "Your session is invalid or has expired. Please sign in again."
        }
      });
    }

    // Let database failures reach Express error handling instead of disguising
    // an infrastructure problem as an invalid user session.
    const user = await UserModel.findById(payload.sub).select("+sessionVersion");

    if (!user || user.sessionVersion !== payload.sessionVersion) {
      return res.status(401).json({
        error: {
          code: "SESSION_INVALID",
          message: "Your session has expired. Please sign in again."
        }
      });
    }

    req.authUser = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      sessionVersion: user.sessionVersion
    };

    return next();
  };
}
