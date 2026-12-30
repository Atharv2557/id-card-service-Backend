import { Router } from "express";

import AdminController from "../controllers/admin.controller";

import authMiddleware from "../middlewares/auth.middleware";
import authorizeRoles from "../middlewares/role.middleware";
import upload from "../config/multer";
import CompanyController from "../controllers/company.controller";
import companyUpload from "../middlewares/companyUpload.middleware";
import IdCardController from "../controllers/id.card.controller";


const router = Router();

// Authentication
router.use(authMiddleware);

// Only Admin can access these routes
router.use(authorizeRoles("ADMIN"));

// Client Management
router.post("/clients", AdminController.createClient);

router.post("/clients/get", AdminController.getAllClients);

router.post("/clients/details", AdminController.getSingleClient);  

router.post("/clients/update", AdminController.updateClient);

router.post("/clients/status", AdminController.updateClientStatus);

router.post( "/employees",  AdminController.getAllEmployees);

router.post(
    "/employees/details",
    AdminController.getSingleEmployee
);

router.post(
    "/employees/update",
    upload.single("photo"),
    AdminController.updateEmployee
);

router.post(
    "/employees/delete",
    AdminController.deleteEmployee
);

router.post(
    "/employees/by-client",
    AdminController.getEmployeesByClient
);

// Company Management
router.post("/companies", CompanyController.createCompany);

router.get("/companies", CompanyController.getAllCompanies);

router.post("/companies/details", CompanyController.getCompanyById);

router.post(  "/companies/update",
    companyUpload.fields([
        { name: "logo", maxCount: 1 },
        { name: "signature", maxCount: 1 }
    ]),
    CompanyController.updateCompany);

router.post("/companies/status", CompanyController.updateCompanyStatus);


// ID Card Management
router.post(
    "/id-cards/generate",
    IdCardController.generateIdCard
);

router.post(
    "/id-cards/download/:fileName",
    IdCardController.downloadIdCard
);

export default router;