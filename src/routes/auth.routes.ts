import { Router } from "express";

import AuthController from "../controllers/auth.controller";
import authMiddleware from "../middlewares/auth.middleware";
import authorizeRoles from "../middlewares/role.middleware";

import { loginRateLimiter } from "../middlewares/rateLimiter.middleware";

const router = Router();

// Login
router.post("/login", loginRateLimiter, AuthController.login);

// Only Admin
router.get(
    "/admin-dashboard",
    authMiddleware,
    authorizeRoles("ADMIN"),
    (req, res) => {
        res.json({ message: "Welcome Admin" });
    }
);

// Admin and Client
router.get(
    "/dashboard",
    authMiddleware,
    authorizeRoles("ADMIN", "CLIENT"),
    (req, res) => {
        res.json({ message: "Welcome to Dashboard" });
    }
);

export default router;