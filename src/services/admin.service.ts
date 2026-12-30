import User from "../models/User";
import bcrypt from "bcryptjs";

import {
    BadRequestError,
    ConflictError,
    NotFoundError,
} from "../utils/APIError";

interface CreateClientData {
    name: string;
    email: string;
    password: string;
}

const createClient = async (data: CreateClientData) => {

    if (!data.name || !data.email || !data.password) {
        throw new BadRequestError("Name, email and password are required.");
    }

    const email = data.email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        throw new BadRequestError("Please enter a valid email address.");
    }

    if (data.password.length < 8 || data.password.length > 128) {
        throw new BadRequestError(
            "Password must be between 8 and 128 characters."
        );
    }

    const existingUser = await User.findOne({
        where: { email }
    });

    if (existingUser) {
        throw new ConflictError("Email is already registered.");
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const client = await User.create({
        name: data.name.trim(),
        email,
        password: hashedPassword,
        role: "CLIENT",
        isActive: true
    });

    return {
        id: client.id,
        name: client.name,
        email: client.email,
        role: client.role,
        isActive: client.isActive,
        createdAt: client.createdAt
    };
};


const getAllClients = async () => {

    const clients = await User.findAll({
        where: {
            role: "CLIENT"
        },

        attributes: {
            exclude: ["password"]
        },

        order: [["createdAt", "DESC"]]
    });

    return clients;
};


const getSingleClient = async (id: number) => {

    if (!Number.isInteger(id) || id <= 0) {
        throw new BadRequestError("Invalid client ID.");
    }

    const client = await User.findOne({
        where: {
            id,
            role: "CLIENT"
        },
        attributes: {
            exclude: ["password"]
        }
    });

    if (!client) {
        throw new NotFoundError("Client not found.");
    }

    return client;
};



interface UpdateClientData {
    clientId: number;
    name?: string;
    email?: string;
    password?: string;
}

const updateClient = async (data: UpdateClientData) => {

    const { clientId, name, email, password } = data;

    if (!Number.isInteger(clientId) || clientId <= 0) {
        throw new BadRequestError("Invalid client ID.");
    }

    const client = await User.findOne({
        where: {
            id: clientId,
            role: "CLIENT"
        }
    });

    if (!client) {
        throw new NotFoundError("Client not found.");
    }

    // Update name
    if (name !== undefined) {
        if (!name.trim()) {
            throw new BadRequestError("Name cannot be empty.");
        }

        client.name = name.trim();
    }

    // Update email
    if (email !== undefined) {
        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            throw new BadRequestError("Invalid email address.");
        }

        const existingUser = await User.findOne({
            where: {
                email: normalizedEmail
            }
        });

        if (existingUser && existingUser.id !== client.id) {
            throw new ConflictError("Email is already registered.");
        }

        client.email = normalizedEmail;
    }

    // Update password
    if (password !== undefined) {
        if (password.length < 8 || password.length > 128) {
            throw new BadRequestError(
                "Password must be between 8 and 128 characters."
            );
        }

        client.password = await bcrypt.hash(password, 12);
    }

    await client.save();

    return {
        id: client.id,
        name: client.name,
        email: client.email,
        role: client.role,
        isActive: client.isActive,
        updatedAt: client.updatedAt
    };
};


interface UpdateClientStatusData {
    clientId: number;
    isActive: boolean;
}

const updateClientStatus = async (data: UpdateClientStatusData) => {
    const { clientId, isActive } = data;

    if (!Number.isInteger(clientId) || clientId <= 0) {
        throw new BadRequestError("Invalid client ID.");
    }

    if (typeof isActive !== "boolean") {
        throw new BadRequestError("isActive must be true or false.");
    }

    const client = await User.findOne({
        where: {
            id: clientId,
            role: "CLIENT"
        }
    });

    if (!client) {
        throw new NotFoundError("Client not found.");
    }

    client.isActive = isActive;

    await client.save();

    return {
        id: client.id,
        name: client.name,
        email: client.email,
        role: client.role,
        isActive: client.isActive,
        updatedAt: client.updatedAt
    };
};


export default {
    createClient,
      getAllClients,
      getSingleClient,
    updateClient,
    updateClientStatus
};


