import api from "./api";

import type {
    Employee,
    CreateEmployeeData,
    UpdateEmployeeData,
    EmployeeListResponse,
    EmployeesByClientResponse,
} from "../types/employee.types";

interface ApiResponse<T> {
    data: T;
}

// Convert employee details into FormData
const createEmployeeFormData = (
    employeeData: CreateEmployeeData | UpdateEmployeeData
): FormData => {
    const formData = new FormData();

    Object.entries(employeeData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            formData.append(key, value);
        }
    });

    return formData;
};

// CLIENT: Create employee
const createEmployee = async (
    employeeData: CreateEmployeeData
): Promise<Employee> => {
    const formData = createEmployeeFormData(employeeData);

    const response = await api.post<ApiResponse<Employee>>(
        "/client/employees",
        formData
    );

    return response.data.data;
};

// CLIENT: Get own employees
const getClientEmployees = async (
    page = 1,
    limit = 10,
    search = ""
): Promise<EmployeeListResponse> => {
    const response = await api.post<ApiResponse<EmployeeListResponse>>(
        "/client/employees/get",
        {},
        {
            params: { page, limit, search },
        }
    );

    return response.data.data;
};

// ADMIN: Get all employees
interface GetAllEmployeesParams {
    page?: number;
    limit?: number;
    search?: string;
    clientId?: number;
}

const getAllEmployees = async ({
  page = 1,
  limit = 10,
  search = "",
  clientId,
}: GetAllEmployeesParams = {}): Promise<EmployeeListResponse> => {
  const response = await api.post<ApiResponse<EmployeeListResponse>>(
    "/admin/employees",
    {},
    {
      params: { page, limit, search, clientId },
    }
  );

  return response.data.data;
};

// ADMIN / CLIENT: Get single employee
const getEmployeeById = async (
    employeeId: number,
    role: "ADMIN" | "CLIENT"
): Promise<Employee> => {
    const endpoint =
        role === "ADMIN"
            ? "/admin/employees/details"
            : "/client/employees/details";

    const response = await api.post<ApiResponse<Employee>>(
        endpoint,
        { employeeId }
    );

    return response.data.data;
};

// ADMIN: Update employee
const adminUpdateEmployee = async (
    employeeData: UpdateEmployeeData
): Promise<Employee> => {
    const formData = createEmployeeFormData(employeeData);

    const response = await api.post<ApiResponse<Employee>>(
        "/admin/employees/update",
        formData
    );

    return response.data.data;
};

// CLIENT: Update employee
const clientUpdateEmployee = async (
    employeeData: UpdateEmployeeData
): Promise<Employee> => {
    const formData = createEmployeeFormData(employeeData);

    const response = await api.post<ApiResponse<Employee>>(
        "/client/employees/update",
        formData
    );

    return response.data.data;
};

// ADMIN: Delete employee
const adminDeleteEmployee = async (employeeId: number): Promise<void> => {
    await api.post("/admin/employees/delete", { employeeId });
};

// CLIENT: Delete employee
const clientDeleteEmployee = async (employeeId: number): Promise<void> => {
    await api.post("/client/employees/delete", { employeeId });
};

// ADMIN: Get employees of a particular client
const getEmployeesByClient = async (
    clientId: number
): Promise<EmployeesByClientResponse> => {
    const response = await api.post<ApiResponse<EmployeesByClientResponse>>(
        "/admin/employees/by-client",
        { clientId }
    );

    return response.data.data;
};


interface GenerateIdCardResponse {
  fileName: string;
  downloadUrl: string;
}

const generateIdCard = async (
  employeeId: number
): Promise<GenerateIdCardResponse> => {
  const response = await api.post<{
    data: GenerateIdCardResponse;
  }>("/admin/id-cards/generate", { employeeId });

  return response.data.data;
};

const downloadIdCard = async (fileName: string): Promise<void> => {
  const response = await api.post(
    `/admin/id-cards/download/${fileName}`,
    {},
    {
      responseType: "blob",
    }
  );

  const blob = new Blob([response.data], {
    type: "application/pdf",
  });

  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;

  document.body.appendChild(link);
  link.click();

  link.remove();

  window.URL.revokeObjectURL(url);
};



const employeeService = {
    createEmployee,
    getClientEmployees,
    getAllEmployees,
    getEmployeeById,
    adminUpdateEmployee,
    clientUpdateEmployee,
    adminDeleteEmployee,
    clientDeleteEmployee,
    getEmployeesByClient,
    generateIdCard,
downloadIdCard,
};

export default employeeService;