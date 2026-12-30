import { Router } from "express";

import EmployeeController from "../controllers/employee.controller";
import authMiddleware from "../middlewares/auth.middleware";
import authorizeRoles from "../middlewares/role.middleware";
import upload from "../config/multer";
import CompanyController from "../controllers/company.controller";

const router = Router();

// Authentication required
router.use(authMiddleware);

// Only Client can register employees
router.use(authorizeRoles("CLIENT"));

// Employee Registration
router.post(
    "/employees",
    upload.single("photo"),
    EmployeeController.createEmployee
);

router.post(
    "/employees/get",
    EmployeeController.getClientEmployees
);

router.post(
    "/employees/details",
    EmployeeController.getSingleEmployee
);

router.post(
    "/employees/update",
    upload.single("photo"),
    EmployeeController.updateEmployee
);

router.post(
    "/employees/delete",
    EmployeeController.deleteEmployee
);


// Get assigned companies
router.post("/companies", CompanyController.getClientCompanies);


export default router;