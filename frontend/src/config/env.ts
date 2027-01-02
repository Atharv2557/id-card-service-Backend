const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

if (!apiBaseUrl) {
    throw new Error(
        "VITE_API_BASE_URL is missing. Please configure it in your .env file."
    );
}

export const env = {
    API_BASE_URL: apiBaseUrl.replace(/\/+$/, ""),
};