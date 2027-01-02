export type Gender = "Male" | "Female" | "Other";

export interface EmployeeClient {
    id: number;
    name: string;
    email: string;
}

export interface Employee {
    id: number;
    clientId: number;
    companyId: number;
    employeeName: string;
    fatherName: string;
    designation: string;
    gender: Gender;
    beltNumber: string | null;
    dateOfBirth: string;
    dateOfJoining: string;
    mobileNumber: string;
    photo: string;
    createdAt: string;
    updatedAt: string;
    client?: EmployeeClient;
}

export interface CreateEmployeeData {
    companyId: number;
    employeeName: string;
    fatherName: string;
    designation: string;
    gender: Gender;
    beltNumber?: string;
    dateOfBirth: string;
    dateOfJoining: string;
    mobileNumber: string;
    photo: File;
}

export interface UpdateEmployeeData {
    employeeId: number;
    employeeName?: string;
    fatherName?: string;
    designation?: string;
    gender?: Gender;
    beltNumber?: string | null;
    dateOfBirth?: string;
    dateOfJoining?: string;
    mobileNumber?: string;
    photo?: File;
}

export interface DeleteEmployeeData {
    employeeId: number;
}

export interface EmployeePagination {
    totalEmployees: number;
    currentPage: number;
    totalPages: number;
    limit: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface EmployeeListResponse {
    employees: Employee[];
    pagination: EmployeePagination;
}

export interface EmployeesByClientResponse {
    client: EmployeeClient;
    employees: Employee[];
}

export interface Employee {
    id: number;
    clientId: number;
    companyId: number;
    employeeName: string;
    fatherName: string;
    designation: string;
    gender: Gender;
    beltNumber: string | null;
    dateOfBirth: string;
    dateOfJoining: string;
    mobileNumber: string;
    photo: string;

    // ID Card Details
    idCardFileName: string | null;
    idCardGeneratedAt: string | null;

    createdAt: string;
    updatedAt: string;
    client?: EmployeeClient;
}