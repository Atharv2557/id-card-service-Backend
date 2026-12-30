import { Request, Response, NextFunction } from "express";
import { ForbiddenError, UnauthorizedError } from "../utils/APIError";

const authorizeRoles = (...allowedRoles: ("ADMIN" | "CLIENT")[]) => {

    return (req: Request, res: Response, next: NextFunction) => {

        // Check authentication
        if (!req.user) {
            return next(
                new UnauthorizedError("Please login first.")
            );
        }

        // Check user role
        if (!allowedRoles.includes(req.user.role)) {
            return next(
                new ForbiddenError(
                    "You do not have permission to perform this action."
                )
            );
        }

        next();
    };
};

export default authorizeRoles;