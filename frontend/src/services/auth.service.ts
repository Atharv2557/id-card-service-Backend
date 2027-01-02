import api from "./api";

import type {
    LoginCredentials,
    LoginResponse,
    ApiResponse,
} from "../types/auth.types";

const login = async (
    credentials: LoginCredentials
): Promise<LoginResponse> => {
    const response = await api.post<ApiResponse<LoginResponse>>(
        "/auth/login",
        credentials
    );

    return response.data.data;
};

const authService = {
    login,
};

export default authService;