import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import companyService from "../../services/company.service";
import { env } from "../../config/env";
import type { ClientCompany } from "../../types/company.types";

const ClientCompanies = () => {
    const [companies, setCompanies] = useState<ClientCompany[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchCompanies = async () => {
        try {
            setLoading(true);

            const response = await companyService.getClientCompanies();

            setCompanies(response);
        } catch (error) {
            console.error("Companies fetch failed:", error);

            toast.error("Unable to load companies.", {
                toastId: "client-companies-error",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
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
        return <p>Loading companies...</p>;
    }

    return (
        <div className="client-companies-page">
            <div className="page-header">
                <div>
                    <h2>My Companies</h2>
                    <p>View your assigned companies and their details.</p>
                </div>
            </div>

            {companies.length === 0 ? (
                <div className="empty-state">
                    <h3>No Companies Found</h3>
                    <p>No companies have been assigned to your account yet.</p>
                </div>
            ) : (
                <div className="client-companies-grid">
                    {companies.map((company) => (
                        
                        <div className="client-company-card" key={company.id}>
                            <div className="client-company-logo">
                                {company.logo ? (
                                    <img
                                        src={getImageUrl(company.logo)}
                                        alt={company.companyName}
                                    />
                                ) : (
                                    <span>
                                        {company.companyName.charAt(0).toUpperCase()}
                                    </span>
                                )}
                            </div>

                            <div className="client-company-details">
                                <h3>{company.companyName}</h3>

                                <p>
                                    <strong>Address:</strong>{" "}
                                    {company.address || "Not available"}
                                </p>

                                <p>
                                    <strong>Contact:</strong>{" "}
                                    {company.contactNumber || "Not available"}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ClientCompanies;