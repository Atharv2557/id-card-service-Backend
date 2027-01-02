import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import employeeService from "../../services/employee.service";
import companyService from "../../services/company.service";
import PhotoCropper from "../../components/PhotoCropper";
import IconButton from "../../components/IconButton";

import {
    UserPlus,
    X,
    ChevronLeft,
    ChevronRight,
    Pencil,
    Eye,
    Trash2,
} from "lucide-react";

import { env } from "../../config/env";

import type {
    Employee,
    Gender,
    CreateEmployeeData,
    UpdateEmployeeData,
} from "../../types/employee.types";

import type { ClientCompany } from "../../types/company.types";

const Employees = () => {

    // Employee Data
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [companies, setCompanies] = useState<ClientCompany[]>([]);

    // Loading and Search
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const [viewEmployee, setViewEmployee] = useState<Employee | null>(null);
const [viewLoading, setViewLoading] = useState(false);
const [deletingEmployeeId, setDeletingEmployeeId] = useState<number | null>(null);

    // Pagination
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalEmployees, setTotalEmployees] = useState(0);

    // Form
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Edit Employee
    const [editingEmployeeId, setEditingEmployeeId] = useState<number | null>(
        null
    );

    // Photo
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [showCropper, setShowCropper] = useState(false);
    const [croppedPhoto, setCroppedPhoto] = useState<File | null>(null);

    const limit = 10;

    // Employee Form State
    const [form, setForm] = useState({
        companyId: "",
        employeeName: "",
        fatherName: "",
        designation: "",
        gender: "Male" as Gender,
        beltNumber: "",
        dateOfBirth: "",
        dateOfJoining: "",
        mobileNumber: "",
    });

    // =====================================
    // FETCH EMPLOYEES
    // =====================================

    const fetchEmployees = async () => {
        try {
            setLoading(true);

            const response = await employeeService.getClientEmployees(
                page,
                limit,
                search
            );

            setEmployees(response.employees);
            setTotalPages(response.pagination.totalPages || 1);
            setTotalEmployees(response.pagination.totalEmployees || 0);

        } catch (error) {
            console.error(error);

            toast.error("Unable to load employees.", {
                toastId: "client-employees-error",
            });

        } finally {
            setLoading(false);
        }
    };

    // =====================================
    // FETCH COMPANIES
    // =====================================

    const fetchCompanies = async () => {
        try {
            const response = await companyService.getClientCompanies();

            setCompanies(response);

            if (response.length === 0) {
                toast.warning("No companies assigned to your account.");
            }

        } catch (error) {
            console.error("Companies fetch failed:", error);

            toast.error("Unable to load companies.", {
                toastId: "client-employee-companies-error",
            });
        }
    };

    // =====================================
    // USE EFFECT
    // =====================================

    useEffect(() => {
        fetchEmployees();
    }, [page, search]);

    useEffect(() => {
        fetchCompanies();
    }, []);

    // =====================================
    // INPUT CHANGE
    // =====================================

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // =====================================
    // PHOTO SELECT
    // =====================================

    const handlePhotoSelect = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5MB.");
            e.target.value = "";
            return;
        }

        setSelectedImage(file);
        setShowCropper(true);

        e.target.value = "";
    };

    // =====================================
    // PHOTO CROP COMPLETE
    // =====================================

    const handleCropComplete = (file: File) => {
        setCroppedPhoto(file);
        setShowCropper(false);
        setSelectedImage(null);

        toast.success("Photo adjusted successfully.");
    };

    // =====================================
    // RESET FORM
    // =====================================

    const resetForm = () => {

        setForm({
            companyId: "",
            employeeName: "",
            fatherName: "",
            designation: "",
            gender: "Male",
            beltNumber: "",
            dateOfBirth: "",
            dateOfJoining: "",
            mobileNumber: "",
        });

        setCroppedPhoto(null);
        setSelectedImage(null);
        setEditingEmployeeId(null);
    };

    // =====================================
    // OPEN EDIT FORM
    // =====================================

    const handleEditEmployee = async (employeeId: number) => {

        try {

            const employee = await employeeService.getEmployeeById(
                employeeId,
                "CLIENT"
            );

            setForm({
                companyId: String(employee.companyId),
                employeeName: employee.employeeName,
                fatherName: employee.fatherName,
                designation: employee.designation,
                gender: employee.gender,
                beltNumber: employee.beltNumber || "",
                dateOfBirth: employee.dateOfBirth.slice(0, 10),
                dateOfJoining: employee.dateOfJoining.slice(0, 10),
                mobileNumber: employee.mobileNumber,
            });

            setEditingEmployeeId(employee.id);

            // Existing photo will remain unchanged
            // unless user uploads a new photo.

            setCroppedPhoto(null);
            setSelectedImage(null);

            setShowForm(true);

        } catch (error) {

            console.error("Employee details fetch failed:", error);

            toast.error("Unable to load employee details.");
        }
    };


    const handleViewEmployee = async (employeeId: number) => {
    try {
        setViewLoading(true);

        const employee = await employeeService.getEmployeeById(
            employeeId,
            "CLIENT"
        );

        setViewEmployee(employee);

    } catch (error) {
        console.error("Employee details fetch failed:", error);
        toast.error("Unable to load employee details.");
    } finally {
        setViewLoading(false);
    }
};


const handleDeleteEmployee = async (employeeId: number) => {

    const confirmed = window.confirm(
        "Are you sure you want to delete this employee? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
        setDeletingEmployeeId(employeeId);

        await employeeService.clientDeleteEmployee(employeeId);

        toast.success("Employee deleted successfully!");

        // Agar current page par sirf ek employee tha
        // aur page 1 se aage hai, toh previous page par jao.
        if (employees.length === 1 && page > 1) {
            setPage((prev) => prev - 1);
        } else {
            await fetchEmployees();
        }

    } catch (error) {
        console.error("Employee deletion failed:", error);
        toast.error("Unable to delete employee.");
    } finally {
        setDeletingEmployeeId(null);
    }
};

    // =====================================
    // CREATE / UPDATE EMPLOYEE
    // =====================================

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {

        e.preventDefault();

        // Photo required only during registration
        if (!editingEmployeeId && !croppedPhoto) {
            toast.error("Please upload and adjust employee photo.");
            return;
        }

        try {

            setSubmitting(true);

            if (editingEmployeeId) {

                // UPDATE EMPLOYEE

                const employeeData: UpdateEmployeeData = {
                    employeeId: editingEmployeeId,

                    employeeName: form.employeeName.trim(),
                    fatherName: form.fatherName.trim(),
                    designation: form.designation.trim(),
                    gender: form.gender,

                    beltNumber: form.beltNumber.trim() || null,

                    dateOfBirth: form.dateOfBirth,
                    dateOfJoining: form.dateOfJoining,
                    mobileNumber: form.mobileNumber.trim(),

                    ...(croppedPhoto && {
                        photo: croppedPhoto,
                    }),
                };

                await employeeService.clientUpdateEmployee(employeeData);

                toast.success("Employee updated successfully!");

            } else {

                // CREATE EMPLOYEE

                const employeeData: CreateEmployeeData = {

                    companyId: Number(form.companyId),

                    employeeName: form.employeeName.trim(),
                    fatherName: form.fatherName.trim(),
                    designation: form.designation.trim(),
                    gender: form.gender,

                    beltNumber: form.beltNumber.trim() || undefined,

                    dateOfBirth: form.dateOfBirth,
                    dateOfJoining: form.dateOfJoining,
                    mobileNumber: form.mobileNumber.trim(),

                    photo: croppedPhoto!,
                };

                await employeeService.createEmployee(employeeData);

                toast.success("Employee registered successfully!");
            }

            setShowForm(false);
            resetForm();

            // Refresh current page, or return to page 1.
            if (page !== 1) {
                setPage(1);
            } else {
                await fetchEmployees();
            }

        } catch (error) {

            console.error("Employee operation failed:", error);

            toast.error(
                editingEmployeeId
                    ? "Unable to update employee."
                    : "Unable to register employee."
            );

        } finally {

            setSubmitting(false);
        }
    };

    // =====================================
    // IMAGE URL
    // =====================================

    const getImageUrl = (photo: string) => {

        if (!photo) return "";

        if (photo.startsWith("http")) return photo;

        const backendUrl = new URL(env.API_BASE_URL).origin;

        return `${backendUrl}/${photo.replace(/^\/+/, "")}`;
    };

    // =====================================
    // COMPONENT UI
    // =====================================

    return (

        <div className="client-employees-page">

            {/* PAGE HEADER */}

            <div className="page-header">

                <div>
                    <h2>Employees</h2>
                    <p>Manage and view your registered employees.</p>
                </div>

                <button
                    type="button"
                    className="primary-btn"
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                >
                    <UserPlus size={18} />
                    <span>Add Employee</span>
                </button>

            </div>

            {/* EMPLOYEE LIST HEADER */}

            <div className="employee-list-header">

                <div>
                    <h3>All Employees</h3>
                    <p>Total Employees: {totalEmployees}</p>
                </div>

                <input
                    type="text"
                    placeholder="Search employees..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                />

            </div>

            {/* EMPLOYEE TABLE */}

            {loading ? (

                <p>Loading employees...</p>

            ) : employees.length === 0 ? (

                <div className="empty-state">
                    <h3>No Employees Found</h3>
                    <p>There are no employees matching your search.</p>
                </div>

            ) : (

                <>

                    <div className="table-container">

                        <table>

                            <thead>
                                <tr>
                                    <th>Photo</th>
                                    <th>Employee Name</th>
                                    <th>Designation</th>
                                    <th>Mobile Number</th>
                                    <th>Belt Number</th>
                                    <th>Company ID</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {employees.map((employee) => (

                                    <tr key={employee.id}>

                                        <td>
                                            {employee.photo ? (

                                                <img
                                                    src={getImageUrl(employee.photo)}
                                                    alt={employee.employeeName}
                                                    className="employee-table-photo"
                                                />

                                            ) : "N/A"}
                                        </td>

                                        <td>{employee.employeeName}</td>

                                        <td>{employee.designation}</td>

                                        <td>{employee.mobileNumber}</td>

                                        <td>{employee.beltNumber || "N/A"}</td>

                                        <td>{employee.companyId}</td>

                                        {/* ACTIONS */}

                                  <td>
    <div className="table-actions">

        {/* VIEW */}
        <IconButton
            icon={<Eye size={17} />}
            tooltip="View Employee"
            variant="view"
            onClick={() => handleViewEmployee(employee.id)}
        />

        {/* EDIT */}
        <IconButton
            icon={<Pencil size={17} />}
            tooltip="Edit Employee"
            variant="edit"
            onClick={() => handleEditEmployee(employee.id)}
        />

        {/* DELETE */}
        <IconButton
            icon={<Trash2 size={17} />}
            tooltip="Delete Employee"
            variant="delete"
            disabled={deletingEmployeeId === employee.id}
            onClick={() => handleDeleteEmployee(employee.id)}
        />

    </div>
</td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                    {/* PAGINATION */}

                    <div className="employee-pagination">

                        <IconButton
                            icon={<ChevronLeft size={20} />}
                            tooltip="Previous Page"
                            variant="default"
                            disabled={page <= 1}
                            onClick={() =>
                                setPage((prev) => prev - 1)
                            }
                        />

                        <span>
                            Page {page} of {totalPages}
                        </span>

                        <IconButton
                            icon={<ChevronRight size={20} />}
                            tooltip="Next Page"
                            variant="default"
                            disabled={page >= totalPages}
                            onClick={() =>
                                setPage((prev) => prev + 1)
                            }
                        />

                    </div>

                </>

            )}



            {/* EMPLOYEE REGISTRATION / UPDATE MODAL */}

            {showForm && (

                <div className="employee-form-overlay">

                    <div className="employee-form-modal">

                        {/* MODAL HEADER */}

                        <div className="employee-form-header">

                            <div>

                                <h3>
                                    {editingEmployeeId
                                        ? "Update Employee Details"
                                        : "Register New Employee"}
                                </h3>

                                <p>
                                    {editingEmployeeId
                                        ? "Update employee information below."
                                        : "Enter employee details below."}
                                </p>

                            </div>

                            <IconButton
                                icon={<X size={20} />}
                                tooltip="Close Form"
                                variant="delete"
                                onClick={() => {
                                    setShowForm(false);
                                    resetForm();
                                }}
                            />

                        </div>

                        {/* FORM */}

                        <form onSubmit={handleSubmit}>

                            <div className="employee-form-grid">

                                {/* COMPANY */}

                                {!editingEmployeeId && (

                                    <div className="form-group">

                                        <label>Company *</label>

                                        <select
                                            name="companyId"
                                            value={form.companyId}
                                            onChange={handleInputChange}
                                            required
                                        >

                                            <option value="">
                                                Select Company
                                            </option>

                                            {companies.map((company) => (

                                                <option
                                                    key={company.id}
                                                    value={company.id}
                                                >
                                                    {company.companyName}
                                                </option>

                                            ))}

                                        </select>

                                    </div>

                                )}

                                {/* EMPLOYEE NAME */}

                                <div className="form-group">

                                    <label>Employee Name *</label>

                                    <input
                                        type="text"
                                        name="employeeName"
                                        value={form.employeeName}
                                        onChange={handleInputChange}
                                        required
                                    />

                                </div>

                                {/* FATHER NAME */}

                                <div className="form-group">

                                    <label>Father Name *</label>

                                    <input
                                        type="text"
                                        name="fatherName"
                                        value={form.fatherName}
                                        onChange={handleInputChange}
                                        required
                                    />

                                </div>

                                {/* DESIGNATION */}

                                <div className="form-group">

                                    <label>Designation *</label>

                                    <input
                                        type="text"
                                        name="designation"
                                        value={form.designation}
                                        onChange={handleInputChange}
                                        required
                                    />

                                </div>

                                {/* GENDER */}

                                <div className="form-group">

                                    <label>Gender *</label>

                                    <select
                                        name="gender"
                                        value={form.gender}
                                        onChange={handleInputChange}
                                    >

                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>

                                    </select>

                                </div>

                                {/* BELT NUMBER */}

                                <div className="form-group">

                                    <label>Belt Number</label>

                                    <input
                                        type="text"
                                        name="beltNumber"
                                        value={form.beltNumber}
                                        onChange={handleInputChange}
                                        placeholder="Optional"
                                    />

                                </div>

                                {/* DATE OF BIRTH */}

                                <div className="form-group">

                                    <label>Date of Birth *</label>

                                    <input
                                        type="date"
                                        name="dateOfBirth"
                                        value={form.dateOfBirth}
                                        onChange={handleInputChange}
                                        required
                                    />

                                </div>

                                {/* DATE OF JOINING */}

                                <div className="form-group">

                                    <label>Date of Joining *</label>

                                    <input
                                        type="date"
                                        name="dateOfJoining"
                                        value={form.dateOfJoining}
                                        onChange={handleInputChange}
                                        required
                                    />

                                </div>

                                {/* MOBILE NUMBER */}

                                <div className="form-group">

                                    <label>Mobile Number *</label>

                                    <input
                                        type="tel"
                                        name="mobileNumber"
                                        value={form.mobileNumber}
                                        onChange={handleInputChange}
                                        pattern="[0-9]{10}"
                                        maxLength={10}
                                        placeholder="10 digit mobile number"
                                        required
                                    />

                                </div>

                            </div>

                            {/* PHOTO UPLOAD */}

                            <div className="form-group employee-photo-upload">

                                <label>Employee Photo *</label>

                                <label className="photo-upload-box">

                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handlePhotoSelect}
                                    />

                                    <span>

                                        {croppedPhoto
                                            ? `✓ ${croppedPhoto.name}`
                                            : editingEmployeeId
                                                ? "Click to change employee photo (Optional)"
                                                : "Click to upload employee photo"}

                                    </span>

                                </label>

                                <small>
                                    JPG, PNG or other image formats. Maximum 5MB.
                                </small>

                                {editingEmployeeId && !croppedPhoto && (

                                    <small>
                                        Leave empty to keep the existing employee photo.
                                    </small>

                                )}

                            </div>

                            {/* FORM ACTIONS */}

                            <div className="employee-form-actions">

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        resetForm();
                                    }}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        submitting ||
                                        (!editingEmployeeId && companies.length === 0)
                                    }
                                >

                                    {submitting
                                        ? editingEmployeeId
                                            ? "Updating..."
                                            : "Registering..."
                                        : editingEmployeeId
                                            ? "Update Employee"
                                            : "Register Employee"}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}



{/* VIEW EMPLOYEE MODAL */}

{viewEmployee && (
    <div className="employee-form-overlay">

        <div className="employee-form-modal">

            <div className="employee-form-header">

                <div>
                    <h3>Employee Details</h3>
                    <p>Complete employee information.</p>
                </div>

                <IconButton
                    icon={<X size={20} />}
                    tooltip="Close Details"
                    variant="delete"
                    onClick={() => setViewEmployee(null)}
                />

            </div>

            {viewLoading ? (

                <p>Loading employee details...</p>

            ) : (

                <div className="employee-view-details">

                    {viewEmployee.photo && (
                        <div className="employee-view-photo">
                            <img
                                src={getImageUrl(viewEmployee.photo)}
                                alt={viewEmployee.employeeName}
                                className="employee-table-photo"
                            />
                        </div>
                    )}

                    <div className="employee-form-grid">

                        <div className="form-group">
                            <label>Employee Name</label>
                            <p>{viewEmployee.employeeName}</p>
                        </div>

                        <div className="form-group">
                            <label>Father Name</label>
                            <p>{viewEmployee.fatherName}</p>
                        </div>

                        <div className="form-group">
                            <label>Designation</label>
                            <p>{viewEmployee.designation}</p>
                        </div>

                        <div className="form-group">
                            <label>Gender</label>
                            <p>{viewEmployee.gender}</p>
                        </div>

                        <div className="form-group">
                            <label>Belt Number</label>
                            <p>{viewEmployee.beltNumber || "N/A"}</p>
                        </div>

                        <div className="form-group">
                            <label>Date of Birth</label>
                            <p>{viewEmployee.dateOfBirth.slice(0, 10)}</p>
                        </div>

                        <div className="form-group">
                            <label>Date of Joining</label>
                            <p>{viewEmployee.dateOfJoining.slice(0, 10)}</p>
                        </div>

                        <div className="form-group">
                            <label>Mobile Number</label>
                            <p>{viewEmployee.mobileNumber}</p>
                        </div>

                        <div className="form-group">
                            <label>Company ID</label>
                            <p>{viewEmployee.companyId}</p>
                        </div>

                    </div>

                    <div className="employee-form-actions">

                        <button
                            type="button"
                            onClick={() => setViewEmployee(null)}
                        >
                            Close
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                const employeeId = viewEmployee.id;
                                setViewEmployee(null);
                                handleEditEmployee(employeeId);
                            }}
                        >
                            Edit Employee
                        </button>

                    </div>

                </div>

            )}

        </div>

    </div>
)}

            {/* PHOTO CROPPER */}

            {showCropper && selectedImage && (

                <PhotoCropper
                    image={selectedImage}
                    onCrop={handleCropComplete}
                    onCancel={() => {
                        setShowCropper(false);
                        setSelectedImage(null);
                    }}
                />

            )}

        </div>

    );
};

export default Employees;