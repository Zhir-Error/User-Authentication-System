import { Router } from "express";

export function createPrivateRouter(authenticate) {
  const router = Router();

  router.get("/account", authenticate, (req, res) => {
    res.json({
      data: {
        account: {
          id: req.authUser.id,
          name: req.authUser.name,
          email: req.authUser.email,
          memberSince: req.authUser.createdAt
        },
        security: {
          authenticated: true,
          session: "active",
          protection: "HttpOnly session cookie"
        }
      }
    });
  });

  return router;
}
