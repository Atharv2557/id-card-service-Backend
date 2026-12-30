import { Request, Response } from "express";
import path from "path";

import IdCardService from "../services/idCard.service";
import asyncHandler from "../utils/asyncHadler";
import { BadRequestError, NotFoundError } from "../utils/APIError";

// Generate ID Card
const generateIdCard = asyncHandler(async (req: Request, res: Response) => {

    const employeeId = Number(req.body.employeeId);

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
        throw new BadRequestError("Valid employee ID is required.");
    }

    const result = await IdCardService.generateIdCard(employeeId);

    res.status(201).json({
        success: true,
        message: "ID Card generated successfully.",
        data: {
            fileName: result.fileName,
            downloadUrl: `/api/admin/id-cards/download/${result.fileName}`
        }
    });
});


// Download ID Card
const downloadIdCard = asyncHandler(async (req: Request, res: Response) => {

const fileName = Array.isArray(req.params.fileName)
    ? req.params.fileName[0]
    : req.params.fileName;

    if (
        !fileName ||
        path.basename(fileName) !== fileName ||
        !fileName.endsWith(".pdf")
    ) {
        throw new BadRequestError("Invalid file name.");
    }

    const filePath = path.join(
        process.cwd(),
        "src/uploads/id-cards",
        fileName
    );

    res.download(filePath, fileName, (error) => {
        if (error && !res.headersSent) {
            res.status(404).json({
                success: false,
                message: "ID Card PDF not found."
            });
        }
    });
});

export default {
    generateIdCard,
    downloadIdCard
};