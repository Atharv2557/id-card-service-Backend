import dotenv from "dotenv";
dotenv.config();

import bcrypt from "bcryptjs";
import sequelize from "../config/database";
import User from "../models/User";

const seedAdmin = async () => {
    try {
        // Step 1: Read credentials from environment
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error("Admin credentials are missing in .env");
        }

        if (password.length < 12) {
            throw new Error("Admin password must be at least 12 characters");
        }

        // Step 2: Connect to database
        await sequelize.authenticate();

        console.log("Database connected successfully!");

        // Step 3: Check if admin already exists
        const existingAdmin = await User.findOne({
            where: { email }
        });

        if (existingAdmin) {
            console.log("Admin already exists. No changes made.");
            return;
        }

        // Step 4: Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Step 5: Create admin
        await User.create({
            name,
            email,
            password: hashedPassword,
            role: "ADMIN",
            isActive: true
        });

        console.log("Admin created successfully!");

    } catch (error) {
        console.error("Admin Seeder Failed:", error);
        process.exitCode = 1;

    } finally {
        await sequelize.close();
    }
};

seedAdmin();