import User from "../models/User";
import bcrypt from "bcryptjs";

import generateToken from "../utils/generateToken";
import { UnauthorizedError } from "../utils/APIError";

interface LoginData {
    email: string;
    password: string;
}

const loginUser = async (data: LoginData) => {

    // Find user by email
    const user = await User.findOne({
        where: {
            email: data.email
        }
    });

    // Check user existence and account status
    if (!user) {
        throw new UnauthorizedError("Invalid email or password.");
    }

       if (!user.isActive) {
        throw new UnauthorizedError("User Account is Deactivated.");
    }

    // Verify password
    const isPasswordCorrect = await bcrypt.compare(
        data.password,
        user.password
    );

    if (!isPasswordCorrect) {
        throw new UnauthorizedError("Invalid email or password.");
    }

    // Generate JWT token
    const token = generateToken({
        id: user.id,
        role: user.role
    });

    return {
        token,

        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    };
};

export default loginUser;