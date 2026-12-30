import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import User from "../models/User";
import { UnauthorizedError } from "../utils/APIError";
import asyncHandler from "../utils/asyncHadler";

interface TokenPayload {
    id: number;
    role: "ADMIN" | "CLIENT";
}

const authMiddleware = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new UnauthorizedError("Authentication token is required.");
        }

        const token = authHeader.split(" ")[1];
        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET is not configured.");
        }

        let decoded: TokenPayload;

        try {
            const verified = jwt.verify(token, secret);

            if (
                typeof verified !== "object" ||
                !Number.isInteger(verified.id) ||
                !["ADMIN", "CLIENT"].includes(verified.role)
            ) {
                throw new Error("Invalid token payload.");
            }

            decoded = verified as TokenPayload;
        } catch {
            throw new UnauthorizedError("Invalid or expired token.");
        }

        const user = await User.findOne({
            where: {
                id: decoded.id,
                role: decoded.role,
                isActive: true
            },
            attributes: ["id", "role"]
        });

        if (!user) {
            throw new UnauthorizedError(
                "Your account is inactive or no longer exists. Please contact Admin."
            );
        }

        req.user = {
            id: user.id,
            role: user.role
        };

        next();
    }
);

export default authMiddleware;