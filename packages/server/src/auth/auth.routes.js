import bcrypt from "bcryptjs";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";
import { loginSchema, registerSchema } from "./auth.schemas.js";
import {
  clearSessionCookie,
  createSession
} from "./token.js";
import { requireSameOrigin } from "../middleware/requireSameOrigin.js";

const dummyPasswordHash = bcrypt.hash("Aster ID timing guard", env.BCRYPT_ROUNDS);

function safeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt
  };
}

export function createAuthRouter(UserModel, authenticate, { enableRateLimit = true } = {}) {
  const router = Router();

  if (enableRateLimit) {
    router.use(rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 8,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: {
        error: {
          code: "AUTH_RATE_LIMITED",
          message: "Too many authentication attempts. Please try again later."
        }
      }
    }));
  }

  router.post("/register", requireSameOrigin, async (req, res) => {
    const input = registerSchema.parse(req.body);

    const existingUser = await UserModel.findOne({ email: input.email }).select("_id");
    if (existingUser) {
      return res.status(409).json({
        error: {
          code: "ACCOUNT_ALREADY_EXISTS",
          message: "An account with this email address already exists."
        }
      });
    }

    const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);
    const user = await UserModel.create({
      name: input.name,
      email: input.email,
      passwordHash
    });

    createSession(user, res);

    return res.status(201).json({
      data: {
        user: safeUser(user)
      }
    });
  });

  router.post("/login", requireSameOrigin, async (req, res) => {
    const input = loginSchema.parse(req.body);
    const user = await UserModel.findOne({ email: input.email })
      .select("+passwordHash +sessionVersion");

    // Use a dummy hash when the email is unknown so both failure paths perform
    // a bcrypt comparison instead of returning immediately for unknown users.
    const hashToCompare = user?.passwordHash ?? await dummyPasswordHash;
    const passwordMatches = await bcrypt.compare(input.password, hashToCompare);

    if (!user || !passwordMatches) {
      return res.status(401).json({
        error: {
          code: "INVALID_CREDENTIALS",
          message: "The email or password is incorrect."
        }
      });
    }

    createSession(user, res);

    return res.json({
      data: {
        user: safeUser(user)
      }
    });
  });

  router.post("/logout", authenticate, requireSameOrigin, async (req, res) => {
    await UserModel.updateOne(
      { _id: req.authUser.id },
      { $inc: { sessionVersion: 1 } }
    );

    clearSessionCookie(res);

    return res.json({
      data: {
        signedOut: true
      }
    });
  });

  router.get("/me", authenticate, (req, res) => {
    return res.json({
      data: {
        user: {
          id: req.authUser.id,
          name: req.authUser.name,
          email: req.authUser.email,
          createdAt: req.authUser.createdAt
        }
      }
    });
  });

  return router;
}
