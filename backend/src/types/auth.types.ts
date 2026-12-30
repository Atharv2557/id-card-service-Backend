export interface AuthUser {
    id: number;
    role: "ADMIN" | "CLIENT";
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}