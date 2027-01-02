import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import companyService from "../../services/company.service";
import employeeService from "../../services/employee.service";
import { env } from "../../config/env";

import type { ClientCompany } from "../../types/company.types";
import type { Employee } from "../../types/employee.types";

const ClientDashboard = () => {
    const [companies, setCompanies] = useState<ClientCompany[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);

    const [loading, setLoading] = useState(true);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            const [companyResponse, employeeResponse] = await Promise.all([
                companyService.getClientCompanies(),
                employeeService.getClientEmployees(1, 5, ""),
            ]);

            setCompanies(companyResponse);
            setEmployees(employeeResponse.employees);

        } catch (error) {
            console.error("Dashboard data fetch failed:", error);

            toast.error("Unable to load dashboard data.", {
                toastId: "client-dashboard-error",
            });

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

const getImageUrl = (image: string) => {
    if (!image) return "";

    // Already complete URL
    if (image.startsWith("http")) return image;

    const backendUrl = new URL(env.API_BASE_URL).origin;

    // Remove starting slashes
    const imagePath = image.replace(/^\/+/, "");

    // Avoid duplicate uploads folder
    if (imagePath.startsWith("uploads/")) {
        return `${backendUrl}/${imagePath}`;
    }

    

    return `${backendUrl}/uploads/companies/${imagePath}`;
};


    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    return (
        <div className="client-dashboard">

            {/* Header */}
            <div className="page-header">
                <h2>Dashboard</h2>
                <p>Welcome to your ID Card Management Panel.</p>
            </div>

            {/* Statistics */}
            <div className="dashboard-stats">

                <div className="dashboard-stat-card">
                    <h3>Total Companies</h3>
                    <p>{companies.length}</p>
                </div>

                <div className="dashboard-stat-card">
                    <h3>Total Employees</h3>
                    <p>{employees.length}</p>
                </div>

            </div>

            {/* Companies */}
            <div className="dashboard-section">

                <h3>Your Companies</h3>

                {companies.length > 0 ? (

                    <div className="dashboard-company-list">

                        {companies.map((company) => (

                            <div
                                className="dashboard-company-card"
                                key={company.id}
                            >

                                {company.logo ? (
                                    <img
                                        src={getImageUrl(company.logo)}
                                        alt={company.companyName}
                                    />
                                ) : (
                                    <div className="company-logo-placeholder">
                                        {company.companyName.charAt(0)}
                                    </div>
                                )}

                                <div>
                                    <h4>{company.companyName}</h4>
                                    <p>{company.address || "No address available"}</p>
                                </div>

                            </div>

                        ))}

                    </div>

                ) : (
                    <p>No companies assigned yet.</p>
                )}

            </div>

            {/* Recent Employees */}
            <div className="dashboard-section">

                <h3>Recent Employees</h3>

                {employees.length > 0 ? (

                    <div className="table-container">

                        <table>

                            <thead>
                                <tr>
                                    <th>Photo</th>
                                    <th>Name</th>
                                    <th>Designation</th>
                                    <th>Mobile</th>
                                </tr>
                            </thead>

                            <tbody>

                                {employees.map((employee) => (

                                    <tr key={employee.id}>

                                        <td>
                                            <img
                                                src={getImageUrl(employee.photo)}
                                                alt={employee.employeeName}
                                                className="employee-table-photo"
                                            />
                                        </td>

                                        <td>{employee.employeeName}</td>

                                        <td>{employee.designation}</td>

                                        <td>{employee.mobileNumber}</td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                ) : (
                    <p>No employees registered yet.</p>
                )}

            </div>

        </div>
    );
};

export default ClientDashboard;