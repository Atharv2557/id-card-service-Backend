import { BadRequestError } from "../utils/APIError";

interface EmployeeData {
    employeeName: string;
    fatherName: string;
    designation: string;
    gender: string;
    beltNumber?: string;
    dateOfBirth: string;
    dateOfJoining: string;
    mobileNumber: string;
}

const validateEmployeeData = (data: EmployeeData) => {
    const requiredFields = [
        "employeeName",
        "fatherName",
        "designation",
        "gender",
        "dateOfBirth",
        "dateOfJoining",
        "mobileNumber"
    ] as const;

    for (const field of requiredFields) {
        if (
            typeof data[field] !== "string" ||
            !data[field].trim()
        ) {
            throw new BadRequestError(`${field} is required.`);
        }
    }

    const mobileRegex = /^[0-9]{10}$/;

    if (!mobileRegex.test(data.mobileNumber)) {
        throw new BadRequestError(
            "Please enter a valid 10-digit mobile number."
        );
    }

    const validDate = (date: string) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return false;
        }

        const parsedDate = new Date(`${date}T00:00:00.000Z`);

        return (
            !Number.isNaN(parsedDate.getTime()) &&
            parsedDate.toISOString().slice(0, 10) === date
        );
    };

    if (!validDate(data.dateOfBirth)) {
        throw new BadRequestError("Invalid date of birth.");
    }

    if (!validDate(data.dateOfJoining)) {
        throw new BadRequestError("Invalid date of joining.");
    }

    if (data.beltNumber !== undefined) {
        data.beltNumber = data.beltNumber.trim();
    }
};

export default validateEmployeeData;