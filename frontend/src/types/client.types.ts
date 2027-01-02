export interface Client {
    id: number;
    name: string;
    email: string;
    role: "CLIENT";
    isActive: boolean;
    createdAt: string;
    updatedAt?: string;
}

export interface CreateClientData {
    name: string;
    email: string;
    password: string;
}

export interface UpdateClientData {
    clientId: number;
    name?: string;
    email?: string;
    password?: string;
}

export interface UpdateClientStatusData {
    clientId: number;
    isActive: boolean;
}