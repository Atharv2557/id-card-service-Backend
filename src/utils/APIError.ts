import HttpConstant from "../constants/http.constant";
import { MessageConstant } from "../constants/message.constant";

export class APIError extends Error {
    constructor(
        public statusCode: number,
        public code: string,
        message: string,
    ) {
        super(message);

        this.name = this.constructor.name;

        Object.setPrototypeOf(this, new.target.prototype);
    }
}

export class BadRequestError extends APIError {
    constructor(message = MessageConstant.ERROR.BAD_REQUEST) {
        super(
            HttpConstant.HTTP_STATUS_CODES.BAD_REQUEST,
            "BadRequest",
            message,
        );
    }
}

export class UnauthorizedError extends APIError {
    constructor(message = MessageConstant.ERROR.UNAUTHORIZED) {
        super(
            HttpConstant.HTTP_STATUS_CODES.UNAUTHORIZED,
            "Unauthorized",
            message,
        );
    }
}

export class ForbiddenError extends APIError {
    constructor(message = MessageConstant.ERROR.FORBIDDEN) {
        super(
            HttpConstant.HTTP_STATUS_CODES.FORBIDDEN,
            "Forbidden",
            message,
        );
    }
}

export class NotFoundError extends APIError {
    constructor(message = MessageConstant.ERROR.NOT_FOUND) {
        super(
            HttpConstant.HTTP_STATUS_CODES.NOT_FOUND,
            "NotFound",
            message,
        );
    }
}

export class ConflictError extends APIError {
    constructor(message = MessageConstant.ERROR.ALREADY_EXISTS) {
        super(
            HttpConstant.HTTP_STATUS_CODES.CONFLICT,
            "Conflict",
            message,
        );
    }
}

export class ValidationRequestError extends APIError {
    constructor(
        public errors: Record<string, string[]>,
    ) {
        super(
            HttpConstant.HTTP_STATUS_CODES.UNPROCESSABLE_ENTITY,
            "ValidationError",
            MessageConstant.ERROR.VALIDATION,
        );
    }
}

export class InternalServerError extends APIError {
    constructor(message = MessageConstant.ERROR.INTERNAL_SERVER) {
        super(
            HttpConstant.HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
            "InternalServerError",
            message,
        );
    }
}