import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const SESSION_COOKIE_NAME = "aster_session";

function durationToMilliseconds(duration) {
  const match = /^(\d+)(s|m|h|d)$/.exec(duration);
  if (!match) {
    throw new Error("JWT_EXPIRES_IN must use seconds, minutes, hours, or days.");
  }

  const amount = Number(match[1]);
  const multipliers = {
    s: 1_000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000
  };

  return amount * multipliers[match[2]];
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: durationToMilliseconds(env.JWT_EXPIRES_IN)
  };
}

export function clearSessionCookie(res) {
  const options = sessionCookieOptions();
  delete options.maxAge;
  res.clearCookie(SESSION_COOKIE_NAME, options);
}

export function createSession(user, res) {
  const token = jwt.sign(
    { sessionVersion: user.sessionVersion ?? 0 },
    env.JWT_SECRET,
    {
      algorithm: "HS256",
      subject: String(user._id),
      issuer: "aster-id-api",
      audience: "aster-id-web",
      expiresIn: env.JWT_EXPIRES_IN
    }
  );

  res.cookie(SESSION_COOKIE_NAME, token, sessionCookieOptions());
}
