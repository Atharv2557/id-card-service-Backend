
import axios from "axios";
import { env } from "../config/env";

const api = axios.create({
    baseURL: env.API_BASE_URL,
    timeout: 15000,
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("accessToken");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // FormData requests: let Axios/browser set multipart boundary.
        if (config.data instanceof FormData) {
            config.headers.delete("Content-Type");
        } else {
            config.headers.set("Content-Type", "application/json");
        }

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("accessToken");
        }

        return Promise.reject(error);
    }
);

export default api;
