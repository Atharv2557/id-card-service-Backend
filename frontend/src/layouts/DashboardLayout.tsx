import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Menu, X, LogOut } from "lucide-react";

import { useAuth } from "../context/AuthContext";

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const dashboardPath =
        user?.role === "ADMIN" ? "/admin" : "/client";

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    const closeSidebar = () => {
        setSidebarOpen(false);
    };

    return (
        <div className="dashboard-layout">

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={closeSidebar}
                />
            )}

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

                <div className="sidebar-brand">
                    <h2>ID Card System</h2>

                    <button
                        className="sidebar-close"
                        onClick={closeSidebar}
                        aria-label="Close sidebar"
                    >
                        <X size={22} />
                    </button>
                </div>

                <nav className="sidebar-nav">

                    <NavLink
                        to={dashboardPath}
                        end
                        onClick={closeSidebar}
                        className={({ isActive }) =>
                            isActive ? "nav-link active" : "nav-link"
                        }
                    >
                        Dashboard
                    </NavLink>

                    {user?.role === "ADMIN" && (
                        <>
                            <NavLink
                                to="/admin/clients"
                                onClick={closeSidebar}
                                className={({ isActive }) =>
                                    isActive ? "nav-link active" : "nav-link"
                                }
                            >
                                Clients
                            </NavLink>

                            <NavLink
                                to="/admin/companies"
                                onClick={closeSidebar}
                                className={({ isActive }) =>
                                    isActive ? "nav-link active" : "nav-link"
                                }
                            >
                                Companies
                            </NavLink>

                            <NavLink
                                to="/admin/employees"
                                onClick={closeSidebar}
                                className={({ isActive }) =>
                                    isActive ? "nav-link active" : "nav-link"
                                }
                            >
                                Employees
                            </NavLink>
                        </>
                    )}

                    {user?.role === "CLIENT" && (
                        <>
                            <NavLink
                                to="/client/companies"
                                onClick={closeSidebar}
                                className={({ isActive }) =>
                                    isActive ? "nav-link active" : "nav-link"
                                }
                            >
                                Companies
                            </NavLink>

                            <NavLink
                                to="/client/employees"
                                onClick={closeSidebar}
                                className={({ isActive }) =>
                                    isActive ? "nav-link active" : "nav-link"
                                }
                            >
                                Employees
                            </NavLink>
                        </>
                    )}

                </nav>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    <LogOut size={17} />
                    Logout
                </button>

            </aside>

            {/* Main Content */}
            <div className="dashboard-main">

                <header className="dashboard-header">

                    <div className="header-left">

                        <button
                            className="mobile-menu-button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open sidebar"
                        >
                            <Menu size={24} />
                        </button>

                        <h3>
                            {user?.role === "ADMIN"
                                ? "Admin Panel"
                                : "Client Panel"}
                        </h3>

                    </div>

                    <div className="user-info">
                        <span>{user?.name}</span>
                        <span className="user-role">
                            {user?.role}
                        </span>
                    </div>

                </header>

                <main className="dashboard-content">
                    <Outlet />
                </main>

            </div>

        </div>
    );
};

export default DashboardLayout;