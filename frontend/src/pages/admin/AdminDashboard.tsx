import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Users,
    Building2,
    UserRound,
    CreditCard,
    CheckCircle,
    Clock,
    ArrowRight,
    RefreshCw,
    BriefcaseBusiness,
} from "lucide-react";

import clientService from "../../services/client.service";
import companyService from "../../services/company.service";
import employeeService from "../../services/employee.service";

import type { Client } from "../../types/client.types";
import type { Company } from "../../types/company.types";
import type { Employee } from "../../types/employee.types";

import { env } from "../../config/env";

interface DashboardStats {
    totalClients: number;
    activeClients: number;
    totalCompanies: number;
    activeCompanies: number;
    totalEmployees: number;
    generatedCards: number;
    pendingCards: number;
}

const AdminDashboard = () => {

    const [stats, setStats] = useState<DashboardStats>({
        totalClients: 0,
        activeClients: 0,
        totalCompanies: 0,
        activeCompanies: 0,
        totalEmployees: 0,
        generatedCards: 0,
        pendingCards: 0,
    });

    const [recentEmployees, setRecentEmployees] = useState<Employee[]>([]);
    const [recentCompanies, setRecentCompanies] = useState<Company[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboardData = async () => {

        try {

            setLoading(true);
            setError("");

            const [
                clients,
                companiesResponse,
                employeesResponse,
            ] = await Promise.all([
                clientService.getAllClients(),

                companyService.getAllCompanies(1, 5),

                employeeService.getAllEmployees({
                    page: 1,
                    limit: 5,
                }),
            ]);

            const companies = companiesResponse.companies;
            const employees = employeesResponse.employees;

            // Count generated ID cards from fetched records only
            // Total generated cards will be calculated from the
            // employee list when backend provides a dedicated count.

            const generatedCards = employees.filter(
                (employee) => employee.idCardFileName
            ).length;

            setStats({
                totalClients: clients.length,

                activeClients: clients.filter(
                    (client: Client) => client.isActive
                ).length,

                totalCompanies: companiesResponse.totalCompanies,

                activeCompanies: companies.filter(
                    (company: Company) => company.isActive
                ).length,

                totalEmployees:
                    employeesResponse.pagination.totalEmployees,

                generatedCards,

                pendingCards:
                    employeesResponse.pagination.totalEmployees -
                    generatedCards,
            });

            setRecentEmployees(employees);
            setRecentCompanies(companies);

        } catch (err) {

            console.error("Dashboard error:", err);

            setError("Unable to load dashboard data.");

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const statCards = [
        {
            title: "Total Clients",
            value: stats.totalClients,
            icon: <Users size={23} />,
            color: "blue",
            link: "/admin/clients",
        },
        {
            title: "Active Clients",
            value: stats.activeClients,
            icon: <CheckCircle size={23} />,
            color: "green",
            link: "/admin/clients",
        },
        {
            title: "Total Companies",
            value: stats.totalCompanies,
            icon: <Building2 size={23} />,
            color: "purple",
            link: "/admin/companies",
        },
        {
            title: "Active Companies",
            value: stats.activeCompanies,
            icon: <BriefcaseBusiness size={23} />,
            color: "orange",
            link: "/admin/companies",
        },
        {
            title: "Total Employees",
            value: stats.totalEmployees,
            icon: <UserRound size={23} />,
            color: "indigo",
            link: "/admin/employees",
        },
        {
            title: "Generated ID Cards",
            value: stats.generatedCards,
            icon: <CreditCard size={23} />,
            color: "teal",
            link: "/admin/employees",
        },
    ];

    if (loading) {
        return (
            <div className="dashboard-loading">
                <RefreshCw size={24} className="loading-icon" />
                <p>Loading dashboard...</p>
            </div>
        );
    }

    const getImageUrl = (photo: string) => {
        if (!photo) return "";

        if (photo.startsWith("http")) return photo;

        const backendUrl = new URL(env.API_BASE_URL).origin;

        const imagePath = photo.startsWith("/")
            ? photo
            : `/${photo}`;

        return `${backendUrl}${imagePath}`;
    };


    return (

        <div className="admin-dashboard">

            {/* Page Header */}

            <div className="admin-dashboard-header">

                <div>
                    <h1>Dashboard Overview</h1>
                    <p>Welcome to your ID Card Management System.</p>
                </div>

                <button
                    className="dashboard-refresh-btn"
                    onClick={fetchDashboardData}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>

            </div>

            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}

            {/* Statistics */}

            <div className="admin-stats-grid">

                {statCards.map((card) => (

                    <Link
                        to={card.link}
                        className="admin-stat-card"
                        key={card.title}
                    >

                        <div className={`admin-stat-icon ${card.color}`}>
                            {card.icon}
                        </div>

                        <div className="admin-stat-info">
                            <p>{card.title}</p>
                            <h2>{card.value}</h2>
                        </div>

                        <ArrowRight
                            size={18}
                            className="admin-stat-arrow"
                        />

                    </Link>

                ))}

            </div>

            {/* Quick Actions */}

            <div className="admin-dashboard-section">

                <h2>Quick Actions</h2>

                <div className="admin-quick-actions">

                    <Link to="/admin/clients">
                        <Users size={20} />
                        <span>
                            Manage Clients
                        </span>
                        <ArrowRight size={17} />
                    </Link>

                    <Link to="/admin/companies">
                        <Building2 size={20} />
                        <span>
                            Manage Companies
                        </span>
                        <ArrowRight size={17} />
                    </Link>

                    <Link to="/admin/employees">
                        <UserRound size={20} />
                        <span>
                            Manage Employees
                        </span>
                        <ArrowRight size={17} />
                    </Link>

                </div>

            </div>

            {/* Recent Data */}

            <div className="admin-dashboard-bottom">

                {/* Recent Employees */}

                <div className="admin-dashboard-panel">

                    <div className="admin-panel-header">

                        <h2>Recent Employees</h2>

                        <Link to="/admin/employees">
                            View All <ArrowRight size={15} />
                        </Link>

                    </div>

                    {recentEmployees.length === 0 ? (

                        <div className="dashboard-empty">
                            No employees found.
                        </div>

                    ) : (

                        <div className="dashboard-recent-list">

                            {recentEmployees.map((employee) => (

                                <div
                                    className="dashboard-recent-item"
                                    key={employee.id}
                                >

                                     <div className="employee-info">

                                                    <img
                                                        src={getImageUrl(employee.photo)}
                                                        alt={employee.employeeName}
                                                        className="employee-table-photo"
                                                    />


                                                </div>

                                    <div className="dashboard-recent-info">

                                        <h4>{employee.employeeName}</h4>

                                        <p>{employee.designation}</p>

                                    </div>

                                    <span
                                        className={
                                            employee.idCardFileName
                                                ? "dashboard-badge generated"
                                                : "dashboard-badge pending"
                                        }
                                    >
                                        {employee.idCardFileName
                                            ? "Generated"
                                            : "Pending"}
                                    </span>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

                {/* Recent Companies */}

                <div className="admin-dashboard-panel">

                    <div className="admin-panel-header">

                        <h2>Recent Companies</h2>

                        <Link to="/admin/companies">
                            View All <ArrowRight size={15} />
                        </Link>

                    </div>

                    {recentCompanies.length === 0 ? (

                        <div className="dashboard-empty">
                            No companies found.
                        </div>

                    ) : (

                        <div className="dashboard-recent-list">

                            {recentCompanies.map((company) => (

                                <div
                                    className="dashboard-recent-item"
                                    key={company.id}
                                >

                                    <div className="dashboard-company-icon">
                                        <Building2 size={21} />
                                    </div>

                                    <div className="dashboard-recent-info">

                                        <h4>{company.companyName}</h4>

                                        <p>
                                            {company.client?.name || "No Client"}
                                        </p>

                                    </div>

                                    <span
                                        className={
                                            company.isActive
                                                ? "dashboard-badge generated"
                                                : "dashboard-badge pending"
                                        }
                                    >
                                        {company.isActive
                                            ? "Active"
                                            : "Inactive"}
                                    </span>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
};

export default AdminDashboard;