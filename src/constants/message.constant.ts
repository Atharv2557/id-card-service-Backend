export const MessageConstant = {
    SUCCESS: {
        CREATE: "Created successfully.",
        UPDATE: "Updated successfully.",
        DELETE: "Deleted successfully.",
        FETCH: "Fetched successfully.",

        LOGIN: "Logged in successfully!",
        LOGOUT: "Logout successful.",

        REGISTER: "Registration successful.",
        PASSWORD_RESET: "Password reset successful.",

        GET_PROFILE: "Profile fetched successfully.",
        UPDATE_PROFILE: "Profile updated successfully.",
    },

    ERROR: {
        INTERNAL_SERVER: "Internal server error.",
        NOT_FOUND: "Resource not found.",
        NOT_REGISTERED: "User is not registered.",

        BAD_REQUEST: "Bad request. Please check your input.",
        UNAUTHORIZED: "Unauthorized access.",
        FORBIDDEN: "Forbidden access.",

        VALIDATION: "Validation failed.",
        ALREADY_EXISTS: "The resource already exists.",

        INVALID_CREDENTIALS: "Invalid email or password.",
        ACCOUNT_INACTIVE: "Your account is inactive.",
    },

    VALIDATION: {
        EMAIL_REQUIRED: "Email is required.",
        EMAIL_INVALID: "Please enter a valid email address.",

        PASSWORD_REQUIRED: "Password is required.",
        PASSWORD_MIN: "Password must be at least 8 characters long.",
        PASSWORD_MAX: "Password must not exceed 128 characters.",
    },
};