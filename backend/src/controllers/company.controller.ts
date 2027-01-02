import { Request, Response } from "express";
import CompanyService from "../services/company.service";
import asyncHandler from "../utils/asyncHadler";

const createCompany = asyncHandler(
    async (req: Request, res: Response) => {

        const result = await CompanyService.createCompany({
            clientId: Number(req.body.clientId),
            companyName: req.body.companyName,
            address: req.body.address,
            contactNumber: req.body.contactNumber,
            email: req.body.email,
            authorityName: req.body.authorityName,
            authorityDesignation: req.body.authorityDesignation
        });

        res.status(201).json({
            success: true,
            message: "Company created successfully.",
            data: result
        });
    }
);


// Admin: Get all companies
const getAllCompanies = asyncHandler(async (req: Request, res: Response) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const search = req.query.search as string | undefined;

    const result = await CompanyService.getAllCompanies(
        page,
        limit,
        search
    );

    res.status(200).json({
        success: true,
        message: "Companies fetched successfully.",
        data: result
    });
});


// Admin: Get single company
const getCompanyById = asyncHandler(async (req: Request, res: Response) => {
    const companyId = Number(req.body.companyId);

    const result = await CompanyService.getCompanyById(companyId);

    res.status(200).json({
        success: true,
        message: "Company details fetched successfully.",
        data: result
    });
});


// Admin: Update company
const updateCompany = asyncHandler(async (req: Request, res: Response) => {

    const files = req.files as {
        logo?: Express.Multer.File[];
        signature?: Express.Multer.File[];
    };

    const result = await CompanyService.updateCompany({
        companyId: Number(req.body.companyId),
        clientId:
    req.body.clientId !== undefined
        ? Number(req.body.clientId)
        : undefined,
        companyName: req.body.companyName,
        address: req.body.address,
        contactNumber: req.body.contactNumber,
        email: req.body.email,
        authorityName: req.body.authorityName,
        authorityDesignation: req.body.authorityDesignation,

        logo: files?.logo?.[0]?.filename,
        signature: files?.signature?.[0]?.filename
    });

    res.status(200).json({
        success: true,
        message: "Company updated successfully.",
        data: result
    });
});


// Admin: Update company status
const updateCompanyStatus = asyncHandler(async (req: Request, res: Response) => {
    const result = await CompanyService.updateCompanyStatus(
        Number(req.body.companyId),
        req.body.isActive
    );

    res.status(200).json({
        success: true,
        message: "Company status updated successfully.",
        data: result
    });
});


// Client: Get assigned companies
const getClientCompanies = asyncHandler(async (req: Request, res: Response) => {
    const result = await CompanyService.getClientCompanies(req.user!.id);

    res.status(200).json({
        success: true,
        message: "Your companies fetched successfully.",
        data: result
    });
});

export default {
    createCompany,
    getAllCompanies,
    getCompanyById,
    updateCompany,
    updateCompanyStatus,
    getClientCompanies
};