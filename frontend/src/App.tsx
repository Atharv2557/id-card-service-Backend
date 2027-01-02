import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

import Login from "./pages/Login";

// Admin Pages
import Clients from "./pages/admin/Clients";
import Companies from "./pages/admin/Companies";
import Employees from "./pages/admin/Employees";
import AdminDashboard from "./pages/admin/AdminDashboard";

// Client Pages
import ClientDashboard from "./pages/client/ClientDashboard";
import ClientCompanies from "./pages/client/Companies";
import ClientEmployees from "./pages/client/Employees";

const App = () => {
    const { user, isAuthenticated } = useAuth();

    const dashboardPath =
        user?.role === "ADMIN" ? "/admin" : "/client";

    return (
        <BrowserRouter>
            <Routes>

                {/* Default Route */}
                <Route
                    path="/"
                    element={
                        <Navigate
                            to={isAuthenticated ? dashboardPath : "/login"}
                            replace
                        />
                    }
                />

                {/* Login */}
                <Route
                    path="/login"
                    element={
                        isAuthenticated
                            ? <Navigate to={dashboardPath} replace />
                            : <Login />
                    }
                />

                {/* Admin Routes */}
                <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
                    <Route element={<DashboardLayout />}>
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/admin/clients" element={<Clients />} />
                        <Route path="/admin/companies" element={<Companies />} />
                        <Route path="/admin/employees" element={<Employees />} />
                    </Route>
                </Route>

                {/* Client Routes */}
                <Route element={<ProtectedRoute allowedRoles={["CLIENT"]} />}>
                    <Route element={<DashboardLayout />}>
                        <Route path="/client" element={<ClientDashboard />} />
                        <Route path="/client/companies" element={<ClientCompanies />} />
                        <Route path="/client/employees" element={<ClientEmployees />} />
                    </Route>
                </Route>

                {/* Not Found */}
                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
};

export default App;