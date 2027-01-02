export type UserRole = "ADMIN" | "CLIENT";

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface LoginResponse {
    token: string;
    user: AuthUser;
}

export interface ApiResponse<T> {
    success: boolean;
    status_code: number;
    message: string;
    data: T;
}

export interface ApiErrorResponse {
    success: false;
    code: string;
    message: string;
    errors?: Record<string, string[]>;
}