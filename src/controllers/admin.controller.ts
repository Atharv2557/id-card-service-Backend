import { Request, Response } from "express";

import AdminService from "../services/admin.service";

import asyncHandler from "../utils/asyncHadler";
import SuccessResponseHandler from "../utils/successResponseHandler";

import HttpConstant from "../constants/http.constant";
import { MessageConstant } from "../constants/message.constant";
import EmployeeService from "../services/employee.service";

class AdminController {

    createClient = asyncHandler(async (req: Request, res: Response) => {

        const { name, email, password } = req.body;

        const client = await AdminService.createClient({
            name,
            email,
            password
        });

        res.status(HttpConstant.HTTP_STATUS_CODES.CREATED).json(
            SuccessResponseHandler({
                message: MessageConstant.SUCCESS.CREATE,
                data: client,
                statusCode: HttpConstant.HTTP_STATUS_CODES.CREATED
            })
        );
    });


    getAllClients = asyncHandler(async (req: Request, res: Response) => {

    const clients = await AdminService.getAllClients();

    res.status(HttpConstant.HTTP_STATUS_CODES.OK).json(
        SuccessResponseHandler({
            message: MessageConstant.SUCCESS.FETCH,
            data: clients,
            statusCode: HttpConstant.HTTP_STATUS_CODES.OK
        })
    );
});

getSingleClient = asyncHandler(async (req: Request, res: Response) => {

    const clientId = Number(req.body.clientId);

    const client = await AdminService.getSingleClient(clientId);

    res.status(HttpConstant.HTTP_STATUS_CODES.OK).json(
        SuccessResponseHandler({
            message: MessageConstant.SUCCESS.FETCH,
            data: client,
            statusCode: HttpConstant.HTTP_STATUS_CODES.OK
        })
    );
});


updateClient = asyncHandler(async (req: Request, res: Response) => {

    const { clientId, name, email, password } = req.body;

    const client = await AdminService.updateClient({
        clientId: Number(clientId),
        name,
        email,
        password
    });

    res.status(HttpConstant.HTTP_STATUS_CODES.OK).json(
        SuccessResponseHandler({
            message: MessageConstant.SUCCESS.UPDATE,
            data: client,
            statusCode: HttpConstant.HTTP_STATUS_CODES.OK
        })
    );
});


updateClientStatus = asyncHandler(async (req: Request, res: Response) => {
    const { clientId, isActive } = req.body;

    const result = await AdminService.updateClientStatus({
        clientId: Number(clientId),
        isActive
    });

    res.status(HttpConstant.HTTP_STATUS_CODES.OK).json(
        SuccessResponseHandler({
            message: MessageConstant.SUCCESS.UPDATE,
            data: result,
            statusCode: HttpConstant.HTTP_STATUS_CODES.OK
        })
    );
});


getAllEmployees = asyncHandler(async (req: Request, res: Response) => {

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const search = req.query.search as string | undefined;

    const clientId = req.query.clientId !== undefined
        ? Number(req.query.clientId)
        : undefined;

    const result = await EmployeeService.getAllEmployees({
        page,
        limit,
        search,
        clientId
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

    const result = await EmployeeService.getSingleEmployee(employeeId);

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
        employeeId: Number(employeeId)
    });

    res.status(HttpConstant.HTTP_STATUS_CODES.OK).json(
        SuccessResponseHandler({
            message: MessageConstant.SUCCESS.DELETE,
            data: result,
            statusCode: HttpConstant.HTTP_STATUS_CODES.OK
        })
    );
});


getEmployeesByClient = asyncHandler(async (req: Request, res: Response) => {

    const clientId = Number(req.body.clientId);

    const result = await EmployeeService.getEmployeesByClient(clientId);

    res.status(HttpConstant.HTTP_STATUS_CODES.OK).json(
        SuccessResponseHandler({
            message: MessageConstant.SUCCESS.FETCH,
            data: result,
            statusCode: HttpConstant.HTTP_STATUS_CODES.OK
        })
    );

});

}



export default new AdminController();