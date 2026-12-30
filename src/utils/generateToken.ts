import jwt from "jsonwebtoken";

interface TokenPayload {
    id: number;
    role: "ADMIN" | "CLIENT";
}

const generateToken = (user: TokenPayload): string => {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET is not configured");
    }

    return jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        secret,
        {
            expiresIn: "1d"
        }
    );
};

export default generateToken;