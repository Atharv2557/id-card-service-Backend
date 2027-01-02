import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
    Eye,
    Pencil,
    Trash2,
    IdCard,
    Download,
    X,
} from "lucide-react";

import employeeService from "../../services/employee.service";
import clientService from "../../services/client.service";
import IconButton from "../../components/IconButton";

import { env } from "../../config/env";

import type {
    Employee,
    UpdateEmployeeData,
    Gender,
} from "../../types/employee.types";

import type { Client } from "../../types/client.types";

const Employees = () => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [clients, setClients] = useState<Client[]>([]);

    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [selectedClient, setSelectedClient] = useState("");

    // View Details
    const [selectedEmployee, setSelectedEmployee] =
        useState<Employee | null>(null);

    const [showDetails, setShowDetails] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);

    // Edit Employee
    const [showEditForm, setShowEditForm] = useState(false);
    const [editingEmployeeId, setEditingEmployeeId] =
        useState<number | null>(null);

    const [updating, setUpdating] = useState(false);

    const [formData, setFormData] = useState({
        employeeName: "",
        fatherName: "",
        designation: "",
        gender: "" as Gender | "",
        beltNumber: "",
        dateOfBirth: "",
        dateOfJoining: "",
        mobileNumber: "",
    });

    const [photo, setPhoto] = useState<File | null>(null);

    // Loading States
    const [generatingIds, setGeneratingIds] = useState<number[]>([]);
    const [downloadingIds, setDownloadingIds] = useState<number[]>([]);
    const [deletingIds, setDeletingIds] = useState<number[]>([]);

    // Fetch Employees and Clients
    const fetchData = async () => {
        try {
            setLoading(true);

            const [employeeResponse, clientResponse] = await Promise.all([
                employeeService.getAllEmployees({
                    page: 1,
                    limit: 10,
                    search,
                    clientId: selectedClient
                        ? Number(selectedClient)
                        : undefined,
                }),

                clientService.getAllClients(),
            ]);

            setEmployees(employeeResponse.employees);
            setClients(clientResponse);

        } catch (error) {
            console.error("Failed to fetch employees:", error);

            toast.error("Unable to load employees.", {
                toastId: "employees-fetch-error",
            });

        } finally {
            setLoading(false);
        }
    };

    // Employee Photo URL
    const getImageUrl = (photo: string) => {
        if (!photo) return "";

        if (photo.startsWith("http")) return photo;

        const backendUrl = new URL(env.API_BASE_URL).origin;

        const imagePath = photo.startsWith("/")
            ? photo
            : `/${photo}`;

        return `${backendUrl}${imagePath}`;
    };

    // Format date for input[type=date]
    const formatDateForInput = (date: string) => {
        if (!date) return "";

        return date.slice(0, 10);
    };

    // View Employee Details
    const handleViewEmployee = async (employeeId: number) => {
        try {
            setDetailsLoading(true);
            setShowDetails(true);
            setSelectedEmployee(null);

            const employee = await employeeService.getEmployeeById(
                employeeId,
                "ADMIN"
            );

            setSelectedEmployee(employee);

        } catch (error) {
            console.error("Failed to fetch employee details:", error);

            toast.error("Unable to load employee details.");

            setShowDetails(false);

        } finally {
            setDetailsLoading(false);
        }
    };

    // Open Edit Form
    const handleEditEmployee = async (employeeId: number) => {
        try {
            const employee = await employeeService.getEmployeeById(
                employeeId,
                "ADMIN"
            );

            setEditingEmployeeId(employee.id);

            setFormData({
                employeeName: employee.employeeName || "",
                fatherName: employee.fatherName || "",
                designation: employee.designation || "",
                gender: employee.gender,
                beltNumber: employee.beltNumber || "",
                dateOfBirth: formatDateForInput(employee.dateOfBirth),
                dateOfJoining: formatDateForInput(employee.dateOfJoining),
                mobileNumber: employee.mobileNumber || "",
            });

            setPhoto(null);
            setShowDetails(false);
            setShowEditForm(true);

        } catch (error) {
            console.error("Failed to fetch employee:", error);

            toast.error("Unable to load employee for editing.");
        }
    };

    // Handle Form Input
    const handleInputChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement
        >
    ) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Reset Edit Form
    const resetEditForm = () => {
        setShowEditForm(false);
        setEditingEmployeeId(null);
        setPhoto(null);

        setFormData({
            employeeName: "",
            fatherName: "",
            designation: "",
            gender: "" as Gender | "",
            beltNumber: "",
            dateOfBirth: "",
            dateOfJoining: "",
            mobileNumber: "",
        });
    };

    // Update Employee
    const handleUpdateEmployee = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (!editingEmployeeId) return;

        try {
            setUpdating(true);

            const updateData: UpdateEmployeeData = {
                employeeId: editingEmployeeId,
                employeeName: formData.employeeName,
                fatherName: formData.fatherName,
                designation: formData.designation,
                gender: formData.gender as Gender,
                beltNumber: formData.beltNumber || null,
                dateOfBirth: formData.dateOfBirth,
                dateOfJoining: formData.dateOfJoining,
                mobileNumber: formData.mobileNumber,
                ...(photo ? { photo } : {}),
            };

            await employeeService.adminUpdateEmployee(updateData);

            toast.success("Employee updated successfully!");

            resetEditForm();

            await fetchData();

        } catch (error) {
            console.error("Employee update failed:", error);

            toast.error("Unable to update employee.");

        } finally {
            setUpdating(false);
        }
    };

    // Delete Employee
    const handleDeleteEmployee = async (employeeId: number) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this employee? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            setDeletingIds((prev) => [...prev, employeeId]);

            await employeeService.adminDeleteEmployee(employeeId);

            toast.success("Employee deleted successfully!");

            await fetchData();

        } catch (error) {
            console.error("Employee deletion failed:", error);

            toast.error("Unable to delete employee.");

        } finally {
            setDeletingIds((prev) =>
                prev.filter((id) => id !== employeeId)
            );
        }
    };

    // Generate ID Card
    const handleGenerateIdCard = async (employeeId: number) => {
        try {
            setGeneratingIds((prev) => [...prev, employeeId]);

            await employeeService.generateIdCard(employeeId);

            toast.success("ID Card generated successfully!");

            await fetchData();

        } catch (error) {
            console.error("ID Card generation failed:", error);

            toast.error("ID Card could not be generated.");

        } finally {
            setGeneratingIds((prev) =>
                prev.filter((id) => id !== employeeId)
            );
        }
    };

    // Download Existing ID Card
    const handleDownloadIdCard = async (
        employeeId: number,
        fileName: string
    ) => {
        try {
            setDownloadingIds((prev) => [...prev, employeeId]);

            await employeeService.downloadIdCard(fileName);

            toast.success("ID Card downloaded successfully!");

        } catch (error) {
            console.error("ID Card download failed:", error);

            toast.error("ID Card could not be downloaded.");

        } finally {
            setDownloadingIds((prev) =>
                prev.filter((id) => id !== employeeId)
            );
        }
    };

    useEffect(() => {
        fetchData();
    }, [search, selectedClient]);

    return (
        <div className="page-container">

            <div className="page-header">
                <h1>Employee Management</h1>
                <p>Manage all registered employees.</p>
            </div>

            {/* Search and Filter */}
            <div className="form-card">

                <div className="form-group">
                    <label>Search Employee</label>

                    <input
                        type="text"
                        placeholder="Search by employee name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="form-group">
                    <label>Filter by Client</label>

                    <select
                        value={selectedClient}
                        onChange={(e) => setSelectedClient(e.target.value)}
                    >
                        <option value="">All Clients</option>

                        {clients.map((client) => (
                            <option key={client.id} value={client.id}>
                                {client.name}
                            </option>
                        ))}
                    </select>
                </div>

            </div>

            {/* Employees Table */}
            <div className="table-container">

                {loading ? (
                    <p>Loading employees...</p>
                ) : (

                    <table>

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Employee</th>
                                <th>Designation</th>
                                <th>Mobile</th>
                                <th>Client</th>
                                <th>ID Card Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {employees.length === 0 ? (

                                <tr>
                                    <td colSpan={7}>
                                        No employees found.
                                    </td>
                                </tr>

                            ) : (

                                employees.map((employee) => {

                                    const isGenerated = Boolean(
                                        employee.idCardFileName
                                    );

                                    const isGenerating =
                                        generatingIds.includes(employee.id);

                                    const isDownloading =
                                        downloadingIds.includes(employee.id);

                                    const isDeleting =
                                        deletingIds.includes(employee.id);

                                    return (

                                        <tr key={employee.id}>

                                            <td>{employee.id}</td>

                                            <td>
                                                <div className="employee-info">

                                                    <img
                                                        src={getImageUrl(employee.photo)}
                                                        alt={employee.employeeName}
                                                        className="employee-table-photo"
                                                    />

                                                    <span>
                                                        {employee.employeeName}
                                                    </span>

                                                </div>
                                            </td>

                                            <td>{employee.designation}</td>

                                            <td>{employee.mobileNumber}</td>

                                            <td>
                                                {employee.client?.name || "N/A"}
                                            </td>

                                            <td>

                                                {isGenerated ? (

                                                    <span className="id-card-status generated">
                                                        Generated
                                                    </span>

                                                ) : (

                                                    <span className="id-card-status pending">
                                                        Pending
                                                    </span>

                                                )}

                                            </td>

                                            <td>

                                                <div className="table-actions">

                                                    <IconButton
                                                        icon={<Eye size={17} />}
                                                        tooltip="View Employee"
                                                        variant="view"
                                                        onClick={() =>
                                                            handleViewEmployee(employee.id)
                                                        }
                                                    />

                                                    <IconButton
                                                        icon={<Pencil size={17} />}
                                                        tooltip="Edit Employee"
                                                        variant="edit"
                                                        onClick={() =>
                                                            handleEditEmployee(employee.id)
                                                        }
                                                    />

                                                    <IconButton
                                                        icon={<Trash2 size={17} />}
                                                        tooltip="Delete Employee"
                                                        variant="delete"
                                                        disabled={isDeleting}
                                                        onClick={() =>
                                                            handleDeleteEmployee(employee.id)
                                                        }
                                                    />

                                                    <IconButton
                                                        icon={<IdCard size={17} />}
                                                        tooltip={
                                                            isGenerating
                                                                ? "Generating ID Card"
                                                                : isGenerated
                                                                    ? "Regenerate ID Card"
                                                                    : "Generate ID Card"
                                                        }
                                                        variant="primary"
                                                        disabled={isGenerating}
                                                        onClick={() =>
                                                            handleGenerateIdCard(employee.id)
                                                        }
                                                    />

                                                    <IconButton
                                                        icon={<Download size={17} />}
                                                        tooltip="Download ID Card"
                                                        variant="download"
                                                        disabled={
                                                            !isGenerated ||
                                                            isDownloading
                                                        }
                                                        onClick={() =>
                                                            handleDownloadIdCard(
                                                                employee.id,
                                                                employee.idCardFileName!
                                                            )
                                                        }
                                                    />

                                                </div>

                                            </td>

                                        </tr>

                                    );

                                })

                            )}

                        </tbody>

                    </table>

                )}

            </div>

            {/* Employee Details Modal */}
            {showDetails && (

                <div className="modal-overlay">

                    <div className="modal-content">

                        <div className="modal-header">

                            <h2>Employee Details</h2>

                            <IconButton
                                icon={<X size={18} />}
                                tooltip="Close"
                                onClick={() => {
                                    setShowDetails(false);
                                    setSelectedEmployee(null);
                                }}
                            />

                        </div>

                        {detailsLoading ? (

                            <p>Loading employee details...</p>

                        ) : selectedEmployee ? (

                            <div className="employee-details">

                                <img
                                    src={getImageUrl(selectedEmployee.photo)}
                                    alt={selectedEmployee.employeeName}
                                    className="employee-photo"
                                />

                                <p>
                                    <strong>Name:</strong>{" "}
                                    {selectedEmployee.employeeName}
                                </p>

                                <p>
                                    <strong>Father Name:</strong>{" "}
                                    {selectedEmployee.fatherName}
                                </p>

                                <p>
                                    <strong>Designation:</strong>{" "}
                                    {selectedEmployee.designation}
                                </p>

                                <p>
                                    <strong>Gender:</strong>{" "}
                                    {selectedEmployee.gender}
                                </p>

                                <p>
                                    <strong>Belt Number:</strong>{" "}
                                    {selectedEmployee.beltNumber || "N/A"}
                                </p>

                                <p>
                                    <strong>Date of Birth:</strong>{" "}
                                    {formatDateForInput(selectedEmployee.dateOfBirth)}
                                </p>

                                <p>
                                    <strong>Date of Joining:</strong>{" "}
                                    {formatDateForInput(selectedEmployee.dateOfJoining)}
                                </p>

                                <p>
                                    <strong>Mobile:</strong>{" "}
                                    {selectedEmployee.mobileNumber}
                                </p>

                                <p>
                                    <strong>Client:</strong>{" "}
                                    {selectedEmployee.client?.name || "N/A"}
                                </p>

                                <p>
                                    <strong>ID Card Status:</strong>{" "}
                                    {selectedEmployee.idCardFileName
                                        ? "Generated"
                                        : "Pending"}
                                </p>

                                <button
                                    type="button"
                                    className="btn-primary"
                                    onClick={() => {
                                        handleEditEmployee(selectedEmployee.id);
                                    }}
                                >
                                    Edit Employee
                                </button>

                            </div>

                        ) : null}

                    </div>

                </div>

            )}

            {/* Edit Employee Modal */}
            {showEditForm && (

                <div className="modal-overlay">

                    <div className="modal-content">

                        <div className="modal-header">

                            <h2>Edit Employee</h2>

                            <IconButton
                                icon={<X size={18} />}
                                tooltip="Close"
                                onClick={resetEditForm}
                            />

                        </div>

                        <form onSubmit={handleUpdateEmployee}>

                            <div className="form-group">
                                <label>Employee Name</label>

                                <input
                                    type="text"
                                    name="employeeName"
                                    value={formData.employeeName}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Father Name</label>

                                <input
                                    type="text"
                                    name="fatherName"
                                    value={formData.fatherName}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Designation</label>

                                <input
                                    type="text"
                                    name="designation"
                                    value={formData.designation}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Gender</label>

                                <select
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleInputChange}
                                    required
                                >
                                    <option value="">Select Gender</option>
                                    <option value="MALE">Male</option>
                                    <option value="FEMALE">Female</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Belt Number (Optional)</label>

                                <input
                                    type="text"
                                    name="beltNumber"
                                    value={formData.beltNumber}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div className="form-group">
                                <label>Date of Birth</label>

                                <input
                                    type="date"
                                    name="dateOfBirth"
                                    value={formData.dateOfBirth}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Date of Joining</label>

                                <input
                                    type="date"
                                    name="dateOfJoining"
                                    value={formData.dateOfJoining}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Mobile Number</label>

                                <input
                                    type="tel"
                                    name="mobileNumber"
                                    value={formData.mobileNumber}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Replace Employee Photo (Optional)</label>

                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                        setPhoto(e.target.files?.[0] || null)
                                    }
                                />

                                <small>
                                    Leave empty to keep the existing photo.
                                </small>
                            </div>

                            <div className="form-actions">

                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={resetEditForm}
                                    disabled={updating}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={updating}
                                >
                                    {updating
                                        ? "Updating..."
                                        : "Update Employee"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
};

export default Employees;