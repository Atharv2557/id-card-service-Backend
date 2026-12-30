import { Request, Response } from "express";

import EmployeeService from "../services/employee.service";
import asyncHandler from "../utils/asyncHadler";
import SuccessResponseHandler from "../utils/successResponseHandler";
import { MessageConstant } from "../constants/message.constant";
import HttpConstant from "../constants/http.constant";

class EmployeeController {

    createEmployee = asyncHandler(async (req: Request, res: Response) => {

        const {
            employeeName,
            fatherName,
            designation,
            gender,
            beltNumber,
            dateOfBirth,
            dateOfJoining,
            mobileNumber
        } = req.body;

     const result = await EmployeeService.createEmployee({
    clientId: req.user!.id,
    companyId: Number(req.body.companyId),

    employeeName: req.body.employeeName,
    fatherName: req.body.fatherName,
    designation: req.body.designation,
    gender: req.body.gender,
    beltNumber: req.body.beltNumber,
    dateOfBirth: req.body.dateOfBirth,
    dateOfJoining: req.body.dateOfJoining,
    mobileNumber: req.body.mobileNumber,
    photo: req.file!
});

        res.status(HttpConstant.HTTP_STATUS_CODES.CREATED).json(
            SuccessResponseHandler({
                message: MessageConstant.SUCCESS.CREATE,
                data: result,
                statusCode: HttpConstant.HTTP_STATUS_CODES.CREATED
            })
        );

    });

   getClientEmployees = asyncHandler(async (req: Request, res: Response) => {

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search as string | undefined;

    const result = await EmployeeService.getClientEmployees({
        clientId: req.user!.id,
        page,
        limit,
        search
    });

    res.status(HttpConstant.HTTP_STATUS_CODES.OK).json(
        SuccessResponseHandler({
            message: MessageConstant.SUCCESS.FETCH,
            data: result,
            statusCode: HttpConstant.HTTP_STATUS_CODES.OK
        })
    );

});


getSingleEmployee = asyncHandler(async (req: Request, res: Response) => {

    const employeeId = Number(req.body.employeeId);

    const result = await EmployeeService.getSingleClientEmployee(
        req.user!.id,
        employeeId
    );

    res.status(HttpConstant.HTTP_STATUS_CODES.OK).json(
        SuccessResponseHandler({
            message: MessageConstant.SUCCESS.FETCH,
            data: result,
            statusCode: HttpConstant.HTTP_STATUS_CODES.OK
        })
    );

});

updateEmployee = asyncHandler(async (req: Request, res: Response) => {
    const {
        employeeId,
        employeeName,
        fatherName,
        designation,
        gender,
        beltNumber,
        dateOfBirth,
        dateOfJoining,
        mobileNumber
    } = req.body;

    const result = await EmployeeService.updateEmployee({
        employeeId: Number(employeeId),
        clientId: req.user!.id,
        employeeName,
        fatherName,
        designation,
        gender,
        beltNumber,
        dateOfBirth,
        dateOfJoining,
        mobileNumber,
        photo: req.file
    });

    res.status(HttpConstant.HTTP_STATUS_CODES.OK).json(
        SuccessResponseHandler({
            message: MessageConstant.SUCCESS.UPDATE,
            data: result,
            statusCode: HttpConstant.HTTP_STATUS_CODES.OK
        })
    );
});


deleteEmployee = asyncHandler(async (req: Request, res: Response) => {
    const { employeeId } = req.body;

    const result = await EmployeeService.deleteEmployee({
        employeeId: Number(employeeId),
        clientId: req.user!.id
    });

    res.status(HttpConstant.HTTP_STATUS_CODES.OK).json(
        SuccessResponseHandler({
            message: MessageConstant.SUCCESS.DELETE,
            data: result,
            statusCode: HttpConstant.HTTP_STATUS_CODES.OK
        })
    );
});

}

export default new EmployeeController();