import api from "./api";

import type {
    Company,
    CreateCompanyData,
    UpdateCompanyData,
    UpdateCompanyStatusData,
    CompanyListResponse,
    ClientCompany,
} from "../types/company.types";

interface ApiResponse<T> {
    data: T;
}

const createCompany = async (
    companyData: CreateCompanyData
): Promise<Company> => {
    const response = await api.post<ApiResponse<Company>>(
        "/admin/companies",
        companyData
    );

    return response.data.data;
};

const getAllCompanies = async (
    page = 1,
    limit = 10,
    search = ""
): Promise<CompanyListResponse> => {
    const response = await api.get<ApiResponse<CompanyListResponse>>(
        "/admin/companies",
        {
            params: { page, limit, search },
        }
    );

    return response.data.data;
};

const getCompanyById = async (companyId: number): Promise<Company> => {
    const response = await api.post<ApiResponse<Company>>(
        "/admin/companies/details",
        { companyId }
    );

    return response.data.data;
};

const updateCompany = async (
    companyData: UpdateCompanyData
): Promise<Company> => {
    const formData = new FormData();

    Object.entries(companyData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            formData.append(key, value);
        }
    });

    const response = await api.post<ApiResponse<Company>>(
        "/admin/companies/update",
        formData
    );

    return response.data.data;
};

const updateCompanyStatus = async (
    statusData: UpdateCompanyStatusData
): Promise<Company> => {
    const response = await api.post<ApiResponse<Company>>(
        "/admin/companies/status",
        statusData
    );

    return response.data.data;
};

const getClientCompanies = async (): Promise<ClientCompany[]> => {
    const response = await api.post<ApiResponse<ClientCompany[]>>(
        "/client/companies"
    );

    return response.data.data;
};

const companyService = {
    createCompany,
    getAllCompanies,
    getCompanyById,
    updateCompany,
    updateCompanyStatus,
    getClientCompanies,
};

export default companyService;