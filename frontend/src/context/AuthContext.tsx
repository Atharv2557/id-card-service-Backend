import {
    createContext,
    useContext,
    useState,
    type ReactNode,
} from "react";

import authService from "../services/auth.service";

import type {
    AuthUser,
    LoginCredentials,
} from "../types/auth.types";

interface AuthContextType {
    user: AuthUser | null;
    isAuthenticated: boolean;
login: (credentials: LoginCredentials) => Promise<AuthUser>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {

    const [user, setUser] = useState<AuthUser | null>(() => {
        const storedUser = localStorage.getItem("authUser");

        if (!storedUser) return null;

        try {
            return JSON.parse(storedUser) as AuthUser;
        } catch {
            localStorage.removeItem("authUser");
            localStorage.removeItem("accessToken");
            return null;
        }
    });

const login = async (credentials: LoginCredentials): Promise<AuthUser> => {
    const response = await authService.login(credentials);

    localStorage.setItem("accessToken", response.token);
    localStorage.setItem("authUser", JSON.stringify(response.user));

    setUser(response.user);

    return response.user;
};

    const logout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("authUser");

        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: Boolean(user),
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
};