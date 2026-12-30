import { ErrorRequestHandler } from "express";

import {
    UniqueConstraintError,
    ValidationError,
    ForeignKeyConstraintError
} from "sequelize";

import HttpConstant from "../constants/http.constant";
import { APIError, ValidationRequestError } from "../utils/APIError";

const isDevelopment = process.env.NODE_ENV === "development";

export const errorHandler: ErrorRequestHandler = (
    err,
    req,
    res,
    next
) => {

    console.error("GLOBAL ERROR:", err);
    
    if (err instanceof ValidationRequestError) {
        return res.status(err.statusCode).json({
            success: false,
            code: err.code,
            message: err.message,
            errors: err.errors
        });
    }

    if (err instanceof APIError) {
        return res.status(err.statusCode).json({
            success: false,
            code: err.code,
            message: err.message
        });
    }

    /*
     * 2. Sequelize Duplicate Entry Error
     */
    if (err instanceof UniqueConstraintError) {

        const errors: Record<string, string[]> = {};

        err.errors.forEach((error) => {
            const field = error.path || "field";

            errors[field] = [
                ...(errors[field] || []),
                `${field} already exists.`
            ];
        });

        return res.status(
            HttpConstant.HTTP_STATUS_CODES.CONFLICT
        ).json({
            success: false,
            code: "Conflict",
            message: "Resource already exists.",
            errors
        });
    }

    /*
     * 3. Sequelize Validation Error
     */
    if (err instanceof ValidationError) {

        const errors: Record<string, string[]> = {};

        err.errors.forEach((error) => {
            const field = error.path || "field";

            errors[field] = [
                ...(errors[field] || []),
                error.message
            ];
        });

        return res.status(
            HttpConstant.HTTP_STATUS_CODES.UNPROCESSABLE_ENTITY
        ).json({
            success: false,
            code: "ValidationError",
            message: "Validation failed.",
            errors
        });
    }

    /*
     * 4. Sequelize Foreign Key Error
     */
    if (err instanceof ForeignKeyConstraintError) {

            console.error("FOREIGN KEY ERROR DETAILS:");
    console.error("Message:", err.message);
    console.error("Table:", err.table);
    console.error("Fields:", err.fields);
    console.error("Original Error:", err.original);

    
        return res.status(
            HttpConstant.HTTP_STATUS_CODES.CONFLICT
        ).json({
            success: false,
            code: "ForeignKeyConstraintError",
            message: "This operation cannot be completed because related records exist."
        });


        
    }

    

    /*
     * 5. Invalid JSON Request Body
     */
    if (
        err instanceof SyntaxError &&
        "body" in err
    ) {
        return res.status(
            HttpConstant.HTTP_STATUS_CODES.BAD_REQUEST
        ).json({
            success: false,
            code: "InvalidJSON",
            message: "Invalid JSON request body."
        });
    }

    /*
     * 6. Unexpected Errors
     */
    return res.status(
        HttpConstant.HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR
    ).json({
        success: false,
        code: "InternalServerError",

        message: isDevelopment && err instanceof Error
            ? err.message
            : HttpConstant.HTTP_RESPONSE_MESSAGES.ERROR.INTERNAL_SERVER_ERROR,

        ...(isDevelopment && err instanceof Error && {
            stack: err.stack
        })
    });
};

export default errorHandler;