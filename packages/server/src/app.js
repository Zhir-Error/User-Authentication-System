import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { User } from "./models/User.js";
import { getDatabaseState } from "./config/database.js";
import { createAuthRouter } from "./auth/auth.routes.js";
import { createAuthenticate } from "./middleware/authenticate.js";
import { errorHandler, notFoundHandler } from "./middleware/errors.js";
import { createPrivateRouter } from "./routes/private.routes.js";
import { env } from "./config/env.js";

export function createApp({
  UserModel = User,
  enableRateLimit = true
} = {}) {
  const app = express();
  const authenticate = createAuthenticate(UserModel);

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({
    origin: env.CLIENT_ORIGIN,
    credentials: true,
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"]
  }));
  app.use(express.json({ limit: "10kb" }));
  app.use(cookieParser());

  app.get("/api/health", (req, res) => {
    const connected = getDatabaseState() === 1;

    if (!connected) {
      return res.status(503).json({
        data: { status: "unavailable", database: "disconnected" }
      });
    }

    return res.json({
      data: { status: "ok", database: "connected" }
    });
  });

  app.use("/api/auth", createAuthRouter(UserModel, authenticate, {
    enableRateLimit
  }));
  app.use("/api/private", createPrivateRouter(authenticate));

  app.use("/api", notFoundHandler);
  app.use(errorHandler);

  return app;
}
