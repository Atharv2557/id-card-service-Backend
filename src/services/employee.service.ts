import Employee from "../models/Employee";
import { BadRequestError, NotFoundError } from "../utils/APIError";
import validateEmployeeData from "../validations/employee.validation";
import User from "../models/User";
import fs from "fs/promises";
import path from "path";
import { Op, WhereOptions } from "sequelize";
import Company from "../models/Company";

interface CreateEmployeeData {
    clientId: number;
    companyId: number;
    employeeName: string;
    fatherName: string;
    designation: string;
    gender: string;
    beltNumber?: string;
    dateOfBirth: string;
    dateOfJoining: string;
    mobileNumber: string;
    photo: Express.Multer.File;
}





const createEmployee = async (data: CreateEmployeeData) => {

    const {
        clientId,
        companyId,
        employeeName,
        fatherName,
        designation,
        gender,
        beltNumber,
        dateOfBirth,
        dateOfJoining,
        mobileNumber,
        photo
    } = data;

    if (!Number.isInteger(clientId) || clientId <= 0) {
        throw new BadRequestError("Invalid client ID.");
    }

    if (!photo) {
        throw new BadRequestError("Employee photo is required.");
    }

    // Validate employee details
    validateEmployeeData({
        employeeName,
        fatherName,
        designation,
        gender,
        beltNumber,
        dateOfBirth,
        dateOfJoining,
        mobileNumber
    });

console.log("Employee Create Debug:", {
    companyId,
    clientId,
    companyIdType: typeof companyId,
    clientIdType: typeof clientId
});

    const company = await Company.findOne({
    where: {
        id: companyId,
        clientId,
        isActive: true
    }
});

if (!company) {
    throw new NotFoundError(
        "Company not found or you are not authorized to use this company."
    );
}

    // Save employee in database
    const employee = await Employee.create({
        clientId,
         companyId, 
        employeeName: employeeName.trim(),
        fatherName: fatherName.trim(),
        designation: designation.trim(),
        gender: gender.trim(),
        beltNumber: beltNumber?.trim() || null,
        dateOfBirth,
        dateOfJoining,
        mobileNumber,
        photo: `/uploads/employees/${photo.filename}`
    });

    return employee;
};



interface EmployeeQuery {
    clientId: number;
    page?: number;
    limit?: number;
    search?: string;
}

const getClientEmployees = async (data: EmployeeQuery) => {
    const {
        clientId,
        page = 1,
        limit = 10,
        search
    } = data;

    if (!Number.isInteger(clientId) || clientId <= 0) {
        throw new BadRequestError("Invalid client ID.");
    }

    if (!Number.isInteger(page) || page < 1) {
        throw new BadRequestError("Invalid page number.");
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        throw new BadRequestError("Limit must be between 1 and 100.");
    }

    const whereCondition: any = {
        clientId
    };

    if (search?.trim()) {
        whereCondition[Op.or] = [
            {
                employeeName: {
                    [Op.like]: `%${search.trim()}%`
                }
            },
            {
                designation: {
                    [Op.like]: `%${search.trim()}%`
                }
            },
            {
                mobileNumber: {
                    [Op.like]: `%${search.trim()}%`
                }
            }
        ];
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await Employee.findAndCountAll({
        where: whereCondition,
        limit,
        offset,
        order: [["createdAt", "DESC"]]
    });

    return {
        employees: rows,
        pagination: {
            totalEmployees: count,
            currentPage: page,
            totalPages: Math.ceil(count / limit),
            limit,
            hasNextPage: page < Math.ceil(count / limit),
            hasPreviousPage: page > 1
        }
    };
};



interface AdminEmployeeQuery {
    page?: number;
    limit?: number;
    search?: string;
    clientId?: number;
}

const getAllEmployees = async (data: AdminEmployeeQuery) => {
    const {
        page = 1,
        limit = 10,
        search,
        clientId
    } = data;

    if (!Number.isInteger(page) || page < 1) {
        throw new BadRequestError("Invalid page number.");
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        throw new BadRequestError("Limit must be between 1 and 100.");

        
    }

   const whereCondition: WhereOptions = {
    ...(clientId !== undefined && { clientId }),
    ...(search?.trim() && {
        [Op.or]: [
            {
                employeeName: {
                    [Op.like]: `%${search.trim()}%`
                }
            },
            {
                designation: {
                    [Op.like]: `%${search.trim()}%`
                }
            },
            {
                mobileNumber: {
                    [Op.like]: `%${search.trim()}%`
                }
            }
        ]
    })
};

    // Client-wise filtering
    if (clientId !== undefined) {
        if (!Number.isInteger(clientId) || clientId <= 0) {
            throw new BadRequestError("Invalid client ID.");
        }

        const client = await User.findOne({
            where: {
                id: clientId,
                role: "CLIENT"
            }
        });

        if (!client) {
            throw new NotFoundError("Client not found.");
        }
    }


    const offset = (page - 1) * limit;

    const { count, rows } = await Employee.findAndCountAll({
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
        employees: rows,
        pagination: {
            totalEmployees: count,
            currentPage: page,
            totalPages: Math.ceil(count / limit),
            limit,
            hasNextPage: page < Math.ceil(count / limit),
            hasPreviousPage: page > 1
        }
    };
};


const getSingleClientEmployee = async (
    clientId: number,
    employeeId: number
) => {

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
        throw new BadRequestError("Invalid employee ID.");
    }

    const employee = await Employee.findOne({
        where: {
            id: employeeId,
            clientId
        }
    });

    if (!employee) {
        throw new NotFoundError("Employee not found.");
    }

    return employee;
};

const getSingleEmployee = async (employeeId: number) => {

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
        throw new BadRequestError("Invalid employee ID.");
    }

    const employee = await Employee.findByPk(employeeId, {
        include: [
            {
                model: User,
                as: "client",
                attributes: ["id", "name", "email"]
            }
        ]
    });

    if (!employee) {
        throw new NotFoundError("Employee not found.");
    }

    return employee;
};



interface UpdateEmployeeData {
    employeeId: number;
    clientId?: number;
    employeeName?: string;
    fatherName?: string;
    designation?: string;
    gender?: string;
    beltNumber?: string | null;
    dateOfBirth?: string;
    dateOfJoining?: string;
    mobileNumber?: string;
    photo?: Express.Multer.File;
}

const updateEmployee = async (data: UpdateEmployeeData) => {
    const { employeeId, clientId, photo, ...updates } = data;

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
        throw new BadRequestError("Invalid employee ID.");
    }

    const employee = await Employee.findOne({
        where: {
            id: employeeId,
            ...(clientId !== undefined && { clientId })
        }
    });

    if (!employee) {
        throw new NotFoundError("Employee not found.");
    }

    const allowedFields = [
        "employeeName",
        "fatherName",
        "designation",
        "gender",
        "beltNumber",
        "dateOfBirth",
        "dateOfJoining",
        "mobileNumber"
    ];

    const hasUpdates = allowedFields.some(
        (field) => Object.prototype.hasOwnProperty.call(updates, field)
    );

    if (!hasUpdates && !photo) {
        throw new BadRequestError("At least one field is required for update.");
    }

    if (updates.employeeName !== undefined) {
        if (typeof updates.employeeName !== "string" || !updates.employeeName.trim()) {
            throw new BadRequestError("Employee name cannot be empty.");
        }
        employee.employeeName = updates.employeeName.trim();
    }

    if (updates.fatherName !== undefined) {
        if (typeof updates.fatherName !== "string" || !updates.fatherName.trim()) {
            throw new BadRequestError("Father name cannot be empty.");
        }
        employee.fatherName = updates.fatherName.trim();
    }

    if (updates.designation !== undefined) {
        if (typeof updates.designation !== "string" || !updates.designation.trim()) {
            throw new BadRequestError("Designation cannot be empty.");
        }
        employee.designation = updates.designation.trim();
    }

    if (updates.gender !== undefined) {
        if (!["Male", "Female", "Other"].includes(updates.gender)) {
            throw new BadRequestError("Invalid gender.");
        }
        employee.gender = updates.gender;
    }

    if (updates.beltNumber !== undefined) {
        if (updates.beltNumber !== null && typeof updates.beltNumber !== "string") {
            throw new BadRequestError("Invalid belt number.");
        }
        employee.beltNumber = updates.beltNumber?.trim() || null;
    }

    if (updates.dateOfBirth !== undefined) {
        employee.dateOfBirth = updates.dateOfBirth;
    }

    if (updates.dateOfJoining !== undefined) {
        employee.dateOfJoining = updates.dateOfJoining;
    }

    if (updates.mobileNumber !== undefined) {
        if (!/^[0-9]{10}$/.test(updates.mobileNumber)) {
            throw new BadRequestError("Invalid mobile number.");
        }
        employee.mobileNumber = updates.mobileNumber;
    }

    if (photo) {
        employee.photo = `/uploads/employees/${photo.filename}`;
    }

    await employee.save();

    return employee;
};


interface DeleteEmployeeData {
    employeeId: number;
    clientId?: number;
}

const deleteEmployee = async (data: DeleteEmployeeData) => {
    const { employeeId, clientId } = data;

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
        throw new BadRequestError("Invalid employee ID.");
    }

    const employee = await Employee.findOne({
        where: {
            id: employeeId,
            ...(clientId !== undefined && { clientId })
        }
    });

    if (!employee) {
        throw new NotFoundError("Employee not found.");
    }

    const photoPath = employee.photo;

    await employee.destroy();

    if (photoPath) {
        const fileName = path.basename(photoPath);

        const fullPath = path.join(
            process.cwd(),
            "src",
            "uploads",
            "employees",
            fileName
        );

        try {
            await fs.unlink(fullPath);
        } catch (error) {
            // File missing hone par database deletion reverse nahi hogi.
            console.error("Employee photo deletion failed:", error);
        }
    }

    return {
        id: employeeId,
        message: "Employee deleted successfully."
    };
};


const getEmployeesByClient = async (clientId: number) => {

    if (!Number.isInteger(clientId) || clientId <= 0) {
        throw new BadRequestError("Invalid client ID.");
    }

    const client = await User.findOne({
        where: {
            id: clientId,
            role: "CLIENT"
        },
        attributes: ["id", "name", "email"]
    });

    if (!client) {
        throw new NotFoundError("Client not found.");
    }

    const employees = await Employee.findAll({
        where: {
            clientId
        },
        order: [["createdAt", "DESC"]]
    });

    return {
        client,
        employees
    };
};






export default {
    createEmployee,
    getClientEmployees,
    getAllEmployees,
    getSingleClientEmployee,
        getSingleEmployee,
           updateEmployee,
           deleteEmployee,
            getEmployeesByClient

};