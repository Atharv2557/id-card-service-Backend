import api from "./api";

import type {
    Client,
    CreateClientData,
    UpdateClientData,
    UpdateClientStatusData,
} from "../types/client.types";

interface ApiResponse<T> {
    data: T;
}

const createClient = async (clientData: CreateClientData): Promise<Client> => {
    const response = await api.post<ApiResponse<Client>>(
        "/admin/clients",
        clientData
    );

    return response.data.data;
};

const getAllClients = async (): Promise<Client[]> => {
    const response = await api.post<ApiResponse<Client[]>>(
        "/admin/clients/get"
    );

    return response.data.data;
};

const getClientById = async (clientId: number): Promise<Client> => {
    const response = await api.post<ApiResponse<Client>>(
        "/admin/clients/details",
        { clientId }
    );

    return response.data.data;
};

const updateClient = async (clientData: UpdateClientData): Promise<Client> => {
    const response = await api.post<ApiResponse<Client>>(
        "/admin/clients/update",
        clientData
    );

    return response.data.data;
};

const updateClientStatus = async (
    statusData: UpdateClientStatusData
): Promise<Client> => {
    const response = await api.post<ApiResponse<Client>>(
        "/admin/clients/status",
        statusData
    );

    return response.data.data;
};

const clientService = {
    createClient,
    getAllClients,
    getClientById,
    updateClient,
    updateClientStatus,
};

export default clientService;