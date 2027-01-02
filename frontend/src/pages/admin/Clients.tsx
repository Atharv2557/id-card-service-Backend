import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Eye, Pencil, Power, Plus, X } from "lucide-react";

import clientService from "../../services/client.service";
import IconButton from "../../components/IconButton";

import type {
    Client,
    CreateClientData,
    UpdateClientData,
} from "../../types/client.types";

const Clients = () => {
    const [clients, setClients] = useState<Client[]>([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [showForm, setShowForm] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);

    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [showDetails, setShowDetails] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [statusLoading, setStatusLoading] = useState<number | null>(null);

    const [formData, setFormData] = useState<CreateClientData>({
        name: "",
        email: "",
        password: "",
    });

    // Fetch Clients
    const fetchClients = async () => {
        try {
            setLoading(true);

            const data = await clientService.getAllClients();
            setClients(data);

        } catch (error) {
            console.error("Failed to fetch clients:", error);

            toast.error("Unable to load clients.", {
                toastId: "clients-fetch-error",
            });

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClients();
    }, []);

    // Handle Input Changes
    const handleChange = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Reset Form
    const resetForm = () => {
        setShowForm(false);
        setEditingClient(null);

        setFormData({
            name: "",
            email: "",
            password: "",
        });
    };

    // Open Add Form
    const handleAdd = () => {
        resetForm();
        setShowForm(true);
    };

    // Open Edit Form
    const handleEdit = async (clientId: number) => {
        try {
            const client = await clientService.getClientById(clientId);

            setEditingClient(client);

            setFormData({
                name: client.name,
                email: client.email,
                password: "",
            });

            setShowDetails(false);
            setShowForm(true);

        } catch (error) {
            console.error("Failed to fetch client:", error);

            toast.error("Unable to load client details.");
        }
    };

    // View Client Details
    const handleView = async (clientId: number) => {
        try {
            setDetailsLoading(true);
            setShowDetails(true);
            setSelectedClient(null);

            const client = await clientService.getClientById(clientId);

            setSelectedClient(client);

        } catch (error) {
            console.error("Failed to fetch client details:", error);

            toast.error("Unable to load client details.");
            setShowDetails(false);

        } finally {
            setDetailsLoading(false);
        }
    };

    // Create or Update Client
    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        try {
            setSubmitting(true);

            if (editingClient) {
                const updateData: UpdateClientData = {
                    clientId: editingClient.id,
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                };

                if (formData.password.trim()) {
                    updateData.password = formData.password;
                }

                await clientService.updateClient(updateData);

                toast.success("Client updated successfully!");

            } else {
                await clientService.createClient({
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    password: formData.password,
                });

                toast.success("Client created successfully!");
            }

            resetForm();
            await fetchClients();

        } catch (error) {
            console.error("Client operation failed:", error);

            toast.error("Operation failed. Please check the details.", {
                toastId: "clients-submit-error",
            });

        } finally {
            setSubmitting(false);
        }
    };

    // Activate / Deactivate Client
    const handleStatusChange = async (client: Client) => {
        const newStatus = !client.isActive;

        const confirmed = window.confirm(
            `Are you sure you want to ${
                newStatus ? "activate" : "deactivate"
            } ${client.name}?`
        );

        if (!confirmed) return;

        try {
            setStatusLoading(client.id);

            await clientService.updateClientStatus({
                clientId: client.id,
                isActive: newStatus,
            });

            toast.success(
                `Client ${
                    newStatus ? "activated" : "deactivated"
                } successfully!`
            );

            await fetchClients();

        } catch (error) {
            console.error("Client status update failed:", error);

            toast.error("Unable to update client status.");

        } finally {
            setStatusLoading(null);
        }
    };

    return (
        <div className="page-container">

            {/* Page Header */}
            <div className="page-header">

                <div>
                    <h1>Clients</h1>
                    <p>Manage all registered clients.</p>
                </div>

                <button
                    type="button"
                    className="btn-primary"
                    onClick={showForm ? resetForm : handleAdd}
                >
                    {showForm ? "Cancel" : (
                        <>
                            <Plus size={17} />
                            Add Client
                        </>
                    )}
                </button>

            </div>

            {/* Client Form */}
            {showForm && (

                <div className="form-card">

                    <h3>
                        {editingClient ? "Edit Client" : "Add New Client"}
                    </h3>

                    <form onSubmit={handleSubmit}>

                        <div className="form-group">

                            <label htmlFor="name">Client Name</label>

                            <input
                                id="name"
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter client name"
                                required
                            />

                        </div>

                        <div className="form-group">

                            <label htmlFor="email">Email Address</label>

                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter email address"
                                required
                            />

                        </div>

                        <div className="form-group">

                            <label htmlFor="password">
                                Password {editingClient && "(Optional)"}
                            </label>

                            <input
                                id="password"
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder={
                                    editingClient
                                        ? "Leave blank to keep current password"
                                        : "Create password"
                                }
                                required={!editingClient}
                                minLength={8}
                            />

                        </div>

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
                                    : editingClient
                                        ? "Update Client"
                                        : "Create Client"}
                            </button>

                        </div>

                    </form>

                </div>

            )}

            {/* Clients Table */}
            <div className="table-container">

                {loading ? (

                    <p>Loading clients...</p>

                ) : (

                    <table>

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {clients.length === 0 ? (

                                <tr>
                                    <td colSpan={5}>
                                        No clients found.
                                    </td>
                                </tr>

                            ) : (

                                clients.map((client) => (

                                    <tr key={client.id}>

                                        <td>{client.id}</td>

                                        <td>{client.name}</td>

                                        <td>{client.email}</td>

                                        <td>
                                            <span
                                                className={
                                                    client.isActive
                                                        ? "status-active"
                                                        : "status-inactive"
                                                }
                                            >
                                                {client.isActive
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>
                                        </td>

                                        <td>

                                            <div className="table-actions">

                                                <IconButton
                                                    icon={<Eye size={17} />}
                                                    tooltip="View Client"
                                                    variant="view"
                                                    onClick={() =>
                                                        handleView(client.id)
                                                    }
                                                />

                                                <IconButton
                                                    icon={<Pencil size={17} />}
                                                    tooltip="Edit Client"
                                                    variant="edit"
                                                    onClick={() =>
                                                        handleEdit(client.id)
                                                    }
                                                />

                                                <IconButton
                                                    icon={<Power size={17} />}
                                                    tooltip={
                                                        client.isActive
                                                            ? "Deactivate Client"
                                                            : "Activate Client"
                                                    }
                                                    variant="default"
                                                    disabled={
                                                        statusLoading === client.id
                                                    }
                                                    onClick={() =>
                                                        handleStatusChange(client)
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

            {/* Client Details Modal */}
            {showDetails && (

                <div className="modal-overlay">

                    <div className="modal-content">

                        <div className="modal-header">

                            <h2>Client Details</h2>

                            <IconButton
                                icon={<X size={18} />}
                                tooltip="Close"
                                onClick={() => {
                                    setShowDetails(false);
                                    setSelectedClient(null);
                                }}
                            />

                        </div>

                        {detailsLoading ? (

                            <p>Loading client details...</p>

                        ) : selectedClient ? (

                            <div className="employee-details">

                                <p>
                                    <strong>Client ID:</strong>{" "}
                                    {selectedClient.id}
                                </p>

                                <p>
                                    <strong>Name:</strong>{" "}
                                    {selectedClient.name}
                                </p>

                                <p>
                                    <strong>Email:</strong>{" "}
                                    {selectedClient.email}
                                </p>

                                <p>
                                    <strong>Status:</strong>{" "}
                                    {selectedClient.isActive
                                        ? "Active"
                                        : "Inactive"}
                                </p>

                                <button
                                    type="button"
                                    className="btn-primary"
                                    onClick={() =>
                                        handleEdit(selectedClient.id)
                                    }
                                >
                                    Edit Client
                                </button>

                            </div>

                        ) : null}

                    </div>

                </div>

            )}

        </div>
    );
};

export default Clients;