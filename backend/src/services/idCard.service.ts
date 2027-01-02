import path from "path";
import fs from "fs";

import Employee from "../models/Employee";
import Company from "../models/Company";
import idCardTemplate from "../templates/idCard.template";

const idCardFolder = path.join(
    process.cwd(),
    "src/uploads/id-cards"
);

if (!fs.existsSync(idCardFolder)) {
    fs.mkdirSync(idCardFolder, { recursive: true });
}

const generateIdCard = async (employeeId: number) => {

    const employee = await Employee.findByPk(employeeId);

    if (!employee) {
        throw new Error("Employee not found.");
    }

    const company = await Company.findByPk(employee.companyId);

    if (!company) {
        throw new Error("Company not found.");
    }

    const employeePhoto = path.join(
        process.cwd(),
        "src/uploads/employees",
        path.basename(employee.photo)
    );

    const companyLogo = company.logo
        ? path.join(process.cwd(), "src/uploads/companies", company.logo)
        : "";

    const authoritySignature = company.signature
        ? path.join(process.cwd(), "src/uploads/companies", company.signature)
        : "";

    if (!fs.existsSync(employeePhoto)) {
        throw new Error("Employee photo not found.");
    }

    if (companyLogo && !fs.existsSync(companyLogo)) {
        throw new Error("Company logo not found.");
    }

    if (authoritySignature && !fs.existsSync(authoritySignature)) {
        throw new Error("Authority signature not found.");
    }

    const imageToBase64 = (filePath: string) => {
        if (!filePath) return "";

        const extension = path.extname(filePath).toLowerCase();

        const mimeTypes: Record<string, string> = {
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".png": "image/png",
            ".webp": "image/webp"
        };

        const mimeType = mimeTypes[extension];

        if (!mimeType) {
            throw new Error("Unsupported image format.");
        }

        const image = fs.readFileSync(filePath).toString("base64");

        return `data:${mimeType};base64,${image}`;
    };

    const html = idCardTemplate({
        employeeName: employee.employeeName,
        fatherName: employee.fatherName,
        designation: employee.designation,
        gender: employee.gender,
        beltNumber: employee.beltNumber,
        dateOfBirth: String(employee.dateOfBirth),
        dateOfJoining: String(employee.dateOfJoining),
        mobileNumber: employee.mobileNumber,

        employeePhoto: imageToBase64(employeePhoto),
        companyLogo: imageToBase64(companyLogo),
        companyAddress: company.address || "",
        companyContact: company.contactNumber || "",
        companyName: company.companyName,

        authorityName: company.authorityName || "",
        authorityDesignation: company.authorityDesignation || "",
        authoritySignature: imageToBase64(authoritySignature)
    });

    const { default: puppeteer } = await import("puppeteer");

    const browser = await puppeteer.launch({
        headless: true,

        executablePath:
            "C:\\Users\\R\\.cache\\puppeteer\\chrome\\win64-146.0.7680.31\\chrome-win64\\chrome.exe",

        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox"
        ],

        timeout: 60000,
        protocolTimeout: 120000
    });

    let filePath = "";

    try {

        const page = await browser.newPage();

        page.setDefaultTimeout(120000);
        page.setDefaultNavigationTimeout(120000);

        await page.setContent(html, {
            waitUntil: "load"
        });

        const fileName = `id-card-${employee.id}-${Date.now()}.pdf`;

        filePath = path.join(idCardFolder, fileName);

        await page.pdf({
            path: filePath,
            width: "53.98mm",
            height: "85.60mm",
            printBackground: true,
            preferCSSPageSize: true,
            margin: {
                top: "0mm",
                bottom: "0mm",
                left: "0mm",
                right: "0mm"
            }
        });

        // Save generated PDF details in database
        try {
            await employee.update({
                idCardFileName: fileName,
                idCardGeneratedAt: new Date()
            });
        } catch (error) {
            // Remove PDF if database update fails
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }

            throw error;
        }

        return {
            fileName,
            filePath
        };

    } finally {
        await browser.close();
    }
};

export default {
    generateIdCard
};