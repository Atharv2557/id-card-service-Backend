import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Eye, Pencil, Power, Plus, X } from "lucide-react";

import companyService from "../../services/company.service";
import clientService from "../../services/client.service";

import IconButton from "../../components/IconButton";

import type {
    Company,
    CreateCompanyData,
    UpdateCompanyData,
} from "../../types/company.types";

import type { Client } from "../../types/client.types";

const initialFormData: CreateCompanyData = {
    clientId: 0,
    companyName: "",
    address: "",
    contactNumber: "",
    email: "",
    authorityName: "",
    authorityDesignation: "",
};

const Companies = () => {
    const [companies, setCompanies] = useState<Company[]>([]);
    const [clients, setClients] = useState<Client[]>([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [showForm, setShowForm] = useState(false);
    const [editingCompany, setEditingCompany] =
        useState<Company | null>(null);

    const [selectedCompany, setSelectedCompany] =
        useState<Company | null>(null);

    const [showDetails, setShowDetails] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [statusLoading, setStatusLoading] =
        useState<number | null>(null);

    const [formData, setFormData] =
        useState<CreateCompanyData>(initialFormData);

    const [logo, setLogo] = useState<File | undefined>();
    const [signature, setSignature] = useState<File | undefined>();

    // Fetch Companies and Clients
    const fetchData = async () => {
        try {
            setLoading(true);

            const [companyResponse, clientResponse] = await Promise.all([
                companyService.getAllCompanies(),
                clientService.getAllClients(),
            ]);

            setCompanies(companyResponse.companies);
            setClients(clientResponse);

        } catch (error) {
            console.error("Failed to fetch data:", error);

            toast.error("Unable to load companies or clients.", {
                toastId: "companies-fetch-error",
            });

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Handle Input Changes
    const handleChange = (
        event: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
    ) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: name === "clientId" ? Number(value) : value,
        }));
    };

    // Reset Form
    const resetForm = () => {
        setFormData(initialFormData);
        setEditingCompany(null);
        setLogo(undefined);
        setSignature(undefined);
        setShowForm(false);
    };

    // Open Add Form
    const handleAdd = () => {
        resetForm();
        setShowForm(true);
    };

    // Open Edit Form
    const handleEdit = async (companyId: number) => {
        try {
            const company = await companyService.getCompanyById(companyId);

            setEditingCompany(company);

            setFormData({
                clientId: company.clientId,
                companyName: company.companyName,
                address: company.address || "",
                contactNumber: company.contactNumber || "",
                email: company.email || "",
                authorityName: company.authorityName || "",
                authorityDesignation: company.authorityDesignation || "",
            });

            setLogo(undefined);
            setSignature(undefined);

            setShowDetails(false);
            setShowForm(true);

        } catch (error) {
            console.error("Failed to fetch company:", error);
            toast.error("Unable to load company details.");
        }
    };

    // View Company Details
    const handleView = async (companyId: number) => {
        try {
            setDetailsLoading(true);
            setShowDetails(true);
            setSelectedCompany(null);

            const company = await companyService.getCompanyById(companyId);

            setSelectedCompany(company);

        } catch (error) {
            console.error("Failed to fetch company details:", error);

            toast.error("Unable to load company details.");
            setShowDetails(false);

        } finally {
            setDetailsLoading(false);
        }
    };

    // Create or Update Company
    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        try {
            setSubmitting(true);

            if (editingCompany) {
                const updateData: UpdateCompanyData = {
                    companyId: editingCompany.id,
                    clientId: formData.clientId,
                    companyName: formData.companyName.trim(),
                    address: formData.address,
                    contactNumber: formData.contactNumber,
                    email: formData.email,
                    authorityName: formData.authorityName,
                    authorityDesignation: formData.authorityDesignation,
                };

                if (logo) updateData.logo = logo;
                if (signature) updateData.signature = signature;

                await companyService.updateCompany(updateData);

                toast.success("Company updated successfully!");

            } else {
                await companyService.createCompany({
                    ...formData,
                    companyName: formData.companyName.trim(),
                });

                toast.success("Company created successfully!");
            }

            resetForm();
            await fetchData();

        } catch (error) {
            console.error("Company operation failed:", error);

            toast.error("Unable to save company details.");

        } finally {
            setSubmitting(false);
        }
    };

    // Activate / Deactivate Company
    const handleStatusChange = async (company: Company) => {
        const newStatus = !company.isActive;

        const confirmed = window.confirm(
            `Are you sure you want to ${
                newStatus ? "activate" : "deactivate"
            } ${company.companyName}?`
        );

        if (!confirmed) return;

        try {
            setStatusLoading(company.id);

            await companyService.updateCompanyStatus({
                companyId: company.id,
                isActive: newStatus,
            });

            toast.success(
                `Company ${newStatus ? "activated" : "deactivated"} successfully!`
            );

            await fetchData();

        } catch (error) {
            console.error("Status update failed:", error);
            toast.error("Unable to update company status.");

        } finally {
            setStatusLoading(null);
        }
    };

    return (
        <div className="page-container">

            {/* Header */}
            <div className="page-header">

                <div>
                    <h1>Companies</h1>
                    <p>Manage all registered companies.</p>
                </div>

                <button
                    type="button"
                    className="btn-primary"
                    onClick={showForm ? resetForm : handleAdd}
                >
                    {showForm ? "Cancel" : (
                        <>
                            <Plus size={17} />
                            Add Company
                        </>
                    )}
                </button>

            </div>

            {/* Company Form */}
            {showForm && (

                <div className="form-card">

                    <h3>
                        {editingCompany ? "Edit Company" : "Add New Company"}
                    </h3>

                    <form onSubmit={handleSubmit}>

                        <div className="form-group">

                            <label htmlFor="clientId">Assign Client</label>

                            <select
                                id="clientId"
                                name="clientId"
                                value={formData.clientId}
                                onChange={handleChange}
                                required
                            >
                                <option value={0} disabled>
                                    Select Client
                                </option>

                                {clients
                                    .filter(
                                        (client) =>
                                            client.isActive ||
                                            client.id === formData.clientId
                                    )
                                    .map((client) => (
                                        <option
                                            key={client.id}
                                            value={client.id}
                                        >
                                            {client.name} ({client.email})
                                            {!client.isActive ? " (Inactive)" : ""}
                                        </option>
                                    ))}
                            </select>

                        </div>

                        <div className="form-group">
                            <label htmlFor="companyName">Company Name</label>

                            <input
                                id="companyName"
                                name="companyName"
                                value={formData.companyName}
                                onChange={handleChange}
                                placeholder="Enter company name"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="address">Address</label>

                            <textarea
                                id="address"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="Enter company address"
                                rows={3}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="contactNumber">Contact Number</label>

                            <input
                                id="contactNumber"
                                name="contactNumber"
                                type="tel"
                                value={formData.contactNumber}
                                onChange={handleChange}
                                placeholder="Enter contact number"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Company Email</label>

                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter company email"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="authorityName">Authority Name</label>

                            <input
                                id="authorityName"
                                name="authorityName"
                                value={formData.authorityName}
                                onChange={handleChange}
                                placeholder="Enter authority name"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="authorityDesignation">
                                Authority Designation
                            </label>

                            <input
                                id="authorityDesignation"
                                name="authorityDesignation"
                                value={formData.authorityDesignation}
                                onChange={handleChange}
                                placeholder="Enter authority designation"
                            />
                        </div>

                        {editingCompany && (
                            <>
                                <div className="form-group">
                                    <label htmlFor="logo">Company Logo</label>

                                    <input
                                        id="logo"
                                        type="file"
                                        accept="image/*"
                                        onChange={(event) =>
                                            setLogo(event.target.files?.[0])
                                        }
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="signature">
                                        Authority Signature
                                    </label>

                                    <input
                                        id="signature"
                                        type="file"
                                        accept="image/*"
                                        onChange={(event) =>
                                            setSignature(event.target.files?.[0])
                                        }
                                    />
                                </div>
                            </>
                        )}

                        <div className="form-actions">

                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={resetForm}
                                disabled={submitting}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={submitting}
                            >
                                {submitting
                                    ? "Saving..."
                                    : editingCompany
                                        ? "Update Company"
                                        : "Create Company"}
                            </button>

                        </div>

                    </form>

                </div>
            )}

            {/* Companies Table */}
            <div className="table-container">

                {loading ? (
                    <p>Loading companies...</p>
                ) : (

                    <table>

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Company</th>
                                <th>Contact</th>
                                <th>Email</th>
                                <th>Client</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {companies.length === 0 ? (

                                <tr>
                                    <td colSpan={7}>
                                        No companies found.
                                    </td>
                                </tr>

                            ) : (

                                companies.map((company) => (

                                    <tr key={company.id}>

                                        <td>{company.id}</td>

                                        <td>{company.companyName}</td>

                                        <td>{company.contactNumber || "-"}</td>

                                        <td>{company.email || "-"}</td>

                                        <td>{company.client?.name || "-"}</td>

                                        <td>
                                            <span
                                                className={
                                                    company.isActive
                                                        ? "status-active"
                                                        : "status-inactive"
                                                }
                                            >
                                                {company.isActive
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="table-actions">

                                                <IconButton
                                                    icon={<Eye size={17} />}
                                                    tooltip="View Company"
                                                    variant="view"
                                                    onClick={() =>
                                                        handleView(company.id)
                                                    }
                                                />

                                                <IconButton
                                                    icon={<Pencil size={17} />}
                                                    tooltip="Edit Company"
                                                    variant="edit"
                                                    onClick={() =>
                                                        handleEdit(company.id)
                                                    }
                                                />

                                                <IconButton
                                                    icon={<Power size={17} />}
                                                    tooltip={
                                                        company.isActive
                                                            ? "Deactivate Company"
                                                            : "Activate Company"
                                                    }
                                                    variant="default"
                                                    disabled={
                                                        statusLoading === company.id
                                                    }
                                                    onClick={() =>
                                                        handleStatusChange(company)
                                                    }
                                                />

                                            </div>
                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                )}

            </div>

            {/* Company Details Modal */}
            {showDetails && (

                <div className="modal-overlay">

                    <div className="modal-content">

                        <div className="modal-header">

                            <h2>Company Details</h2>

                            <IconButton
                                icon={<X size={18} />}
                                tooltip="Close"
                                onClick={() => {
                                    setShowDetails(false);
                                    setSelectedCompany(null);
                                }}
                            />

                        </div>

                        {detailsLoading ? (
                            <p>Loading company details...</p>
                        ) : selectedCompany ? (

                            <div className="employee-details">

                                <p><strong>Company:</strong> {selectedCompany.companyName}</p>
                                <p><strong>Address:</strong> {selectedCompany.address || "N/A"}</p>
                                <p><strong>Contact:</strong> {selectedCompany.contactNumber || "N/A"}</p>
                                <p><strong>Email:</strong> {selectedCompany.email || "N/A"}</p>
                                <p><strong>Authority:</strong> {selectedCompany.authorityName || "N/A"}</p>
                                <p><strong>Designation:</strong> {selectedCompany.authorityDesignation || "N/A"}</p>
                                <p><strong>Client:</strong> {selectedCompany.client?.name || "N/A"}</p>
                                <p>
                                    <strong>Status:</strong>{" "}
                                    {selectedCompany.isActive ? "Active" : "Inactive"}
                                </p>

                                <button
                                    type="button"
                                    className="btn-primary"
                                    onClick={() =>
                                        handleEdit(selectedCompany.id)
                                    }
                                >
                                    Edit Company
                                </button>

                            </div>

                        ) : null}

                    </div>

                </div>

            )}

        </div>
    );
};

export default Companies;