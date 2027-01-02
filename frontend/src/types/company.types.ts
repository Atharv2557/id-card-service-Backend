export interface CompanyClient {
    id: number;
    name: string;
    email: string;
}

export interface Company {
    id: number;
    clientId: number;
    companyName: string;
    logo: string | null;
    address: string | null;
    contactNumber: string | null;
    email: string | null;
    authorityName: string | null;
    authorityDesignation: string | null;
    signature: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    client?: CompanyClient;
}

export interface CreateCompanyData {
    clientId: number;
    companyName: string;
    address?: string;
    contactNumber?: string;
    email?: string;
    authorityName?: string;
    authorityDesignation?: string;
}

export interface UpdateCompanyData {
    companyId: number;
    companyName?: string;
        clientId?: number;
    address?: string;
    contactNumber?: string;
    email?: string;
    authorityName?: string;
    authorityDesignation?: string;
    logo?: File;
    signature?: File;
}

export interface UpdateCompanyStatusData {
    companyId: number;
    isActive: boolean;
}

export interface CompanyListResponse {
    companies: Company[];
    totalCompanies: number;
    currentPage: number;
    totalPages: number;
}

export interface ClientCompany {
    id: number;
    companyName: string;
    logo: string | null;
    address: string | null;
    contactNumber: string | null;
}