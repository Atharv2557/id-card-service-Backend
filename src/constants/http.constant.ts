const HttpConstant = {
    HTTP_STATUS_CODES: {
        OK: 200,
        CREATED: 201,
        NO_CONTENT: 204,

        BAD_REQUEST: 400,
        UNAUTHORIZED: 401,
        FORBIDDEN: 403,
        NOT_FOUND: 404,
        METHOD_NOT_ALLOWED: 405,
        CONFLICT: 409,
        TOO_MANY_REQUESTS: 429,
        UNPROCESSABLE_ENTITY: 422,

        INTERNAL_SERVER_ERROR: 500,
    },

    HTTP_SUCCESS: {
        SUCCESS: true,
        FAILURE: false,
    },

    HTTP_RESPONSE_MESSAGES: {
        SUCCESS: {
            OK: "The request was successful.",
            CREATED: "The resource was successfully created.",
            NO_CONTENT: "Request processed successfully.",
        },

        ERROR: {
            BAD_REQUEST: "Bad Request.",
            UNAUTHORIZED: "Unauthorized access.",
            FORBIDDEN: "You do not have permission to access this resource.",
            NOT_FOUND: "The requested resource was not found.",
            CONFLICT: "Resource conflict.",
            INTERNAL_SERVER_ERROR: "Something went wrong on the server.",
            TOO_MANY_REQUESTS: "Too many requests. Please try again later.",
        },
    },
};

export default HttpConstant;