import Company from "../models/Company";
import User from "../models/User";
import { Op } from "sequelize";
import { BadRequestError, NotFoundError } from "../utils/APIError";

interface CreateCompanyData {
    clientId: number;
    companyName: string;
    address?: string;
    contactNumber?: string;
    email?: string;
    authorityName?: string;
    authorityDesignation?: string;
}

const createCompany = async (data: CreateCompanyData) => {

    const {
        clientId,
        companyName,
        address,
        contactNumber,
        email,
        authorityName,
        authorityDesignation
    } = data;

    if (!Number.isInteger(clientId) || clientId <= 0) {
        throw new BadRequestError("Valid client ID is required.");
    }

    if (!companyName?.trim()) {
        throw new BadRequestError("Company name is required.");
    }

    // Check whether Client exists
    const client = await User.findOne({
        where: {
            id: clientId,
            role: "CLIENT",
            isActive: true
        }
    });

    if (!client) {
        throw new NotFoundError("Client not found or inactive.");
    }

    // Check duplicate company
    const existingCompany = await Company.findOne({
        where: {
            companyName: companyName.trim()
        }
    });

    if (existingCompany) {
        throw new BadRequestError("Company already exists.");
    }

    // Create Company
    const company = await Company.create({
        clientId,
        companyName: companyName.trim(),
        address: address?.trim() || null,
        contactNumber: contactNumber?.trim() || null,
        email: email?.trim() || null,
        authorityName: authorityName?.trim() || null,
        authorityDesignation: authorityDesignation?.trim() || null
    });

    return company;
};


// Get all companies (Admin)
const getAllCompanies = async (page: number, limit: number, search?: string) => {
    const offset = (page - 1) * limit;

    const whereCondition = search?.trim()
        ? {
            companyName: {
                [Op.like]: `%${search.trim()}%`
            }
        }
        : {};

    const result = await Company.findAndCountAll({
        where: whereCondition,
        include: [
            {
                model: User,
                as: "client",
                attributes: ["id", "name", "email"]
            }
        ],
        limit,
        offset,
        order: [["createdAt", "DESC"]]
    });

    return {
        companies: result.rows,
        totalCompanies: result.count,
        currentPage: page,
        totalPages: Math.ceil(result.count / limit)
    };
};


// Get single company (Admin)
const getCompanyById = async (companyId: number) => {
    const company = await Company.findByPk(companyId, {
        include: [
            {
                model: User,
                as: "client",
                attributes: ["id", "name", "email"]
            }
        ]
    });

    if (!company) {
        throw new NotFoundError("Company not found.");
    }

    return company;
};


// Update company (Admin)
interface UpdateCompanyData {
    companyId: number;
    clientId?: number;
    companyName?: string;
    address?: string;
    contactNumber?: string;
    email?: string;
    logo?: string;
    signature?: string;
    authorityName?: string;
    authorityDesignation?: string;
}

const updateCompany = async (data: UpdateCompanyData) => {
    const { companyId, ...updateData } = data;

    if (!Number.isInteger(companyId) || companyId <= 0) {
        throw new BadRequestError("Valid company ID is required.");
    }

   const company = await Company.findByPk(companyId);

if (!company) {
    throw new NotFoundError("Company not found.");
}

// Validate and assign client
if (updateData.clientId !== undefined) {
    if (
        !Number.isInteger(updateData.clientId) ||
        updateData.clientId <= 0
    ) {
        throw new BadRequestError("Valid client ID is required.");
    }

    const client = await User.findOne({
        where: {
            id: updateData.clientId,
            role: "CLIENT",
            isActive: true
        }
    });

    if (!client) {
        throw new NotFoundError("Client not found or inactive.");
    }

    company.clientId = updateData.clientId;
}

    if (!company) {
        throw new NotFoundError("Company not found.");
    }

    if (
        updateData.companyName !== undefined &&
        !updateData.companyName.trim()
    ) {
        throw new BadRequestError("Company name cannot be empty.");
    }

    if (updateData.companyName !== undefined) {
        const existingCompany = await Company.findOne({
            where: {
                companyName: updateData.companyName.trim()
            }
        });

        if (existingCompany && existingCompany.id !== companyId) {
            throw new BadRequestError("Company name already exists.");
        }

        company.companyName = updateData.companyName.trim();
    }

    if (updateData.address !== undefined) {
        company.address = updateData.address.trim() || null;
    }

    if (updateData.contactNumber !== undefined) {
        company.contactNumber = updateData.contactNumber.trim() || null;
    }

    if (updateData.email !== undefined) {
        company.email = updateData.email.trim() || null;
    }

    if (updateData.authorityName !== undefined) {
        company.authorityName = updateData.authorityName.trim() || null;
    }

    if (updateData.authorityDesignation !== undefined) {
        company.authorityDesignation =
            updateData.authorityDesignation.trim() || null;
    }


    if (updateData.logo !== undefined) {
    company.logo = updateData.logo;
}

if (updateData.signature !== undefined) {
    company.signature = updateData.signature;
}


    await company.save();

    return company;
};


// Activate / Deactivate company (Admin)
const updateCompanyStatus = async (
    companyId: number,
    isActive: boolean
) => {
    if (!Number.isInteger(companyId) || companyId <= 0) {
        throw new BadRequestError("Valid company ID is required.");
    }

    if (typeof isActive !== "boolean") {
        throw new BadRequestError("Valid company status is required.");
    }

    const company = await Company.findByPk(companyId);

    if (!company) {
        throw new NotFoundError("Company not found.");
    }

    company.isActive = isActive;

    await company.save();

    return company;
};


// Get companies assigned to logged-in client
const getClientCompanies = async (clientId: number) => {
    const companies = await Company.findAll({
        where: {
            clientId,
            isActive: true
        },
        attributes: [
            "id",
            "companyName",
            "logo",
            "address",
            "contactNumber"
        ],
        order: [["companyName", "ASC"]]
    });

    return companies;
};

export default {
    createCompany,
    getAllCompanies,
    getCompanyById,
    updateCompany,
    updateCompanyStatus,
    getClientCompanies
};