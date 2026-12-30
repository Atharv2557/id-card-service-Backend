import rateLimit from "express-rate-limit";

import HttpConstant from "../constants/http.constant";

// General API Rate Limiter
export const generalRateLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    max: 100,

    standardHeaders: true,

    legacyHeaders: false,

    handler: (req, res) => {
        res.status(HttpConstant.HTTP_STATUS_CODES.TOO_MANY_REQUESTS).json({
            success: false,
            status_code: HttpConstant.HTTP_STATUS_CODES.TOO_MANY_REQUESTS,
            code: "TooManyRequests",
            message: HttpConstant.HTTP_RESPONSE_MESSAGES.ERROR.TOO_MANY_REQUESTS,
            data: null
        });
    }

});


// Login API Rate Limiter
export const loginRateLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    max: 5,

    skipSuccessfulRequests: true,

    standardHeaders: true,

    legacyHeaders: false,

    handler: (req, res) => {
        res.status(HttpConstant.HTTP_STATUS_CODES.TOO_MANY_REQUESTS).json({
            success: false,
            status_code: HttpConstant.HTTP_STATUS_CODES.TOO_MANY_REQUESTS,
            code: "TooManyLoginAttempts",
            message: "Too many failed login attempts. Please try again after 15 minutes.",
            data: null
        });
    }

});