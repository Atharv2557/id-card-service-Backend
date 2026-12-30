import { Request, Response } from "express";

import loginUser from "../services/authService";
import asyncHandler from "../utils/asyncHadler";
import SuccessResponseHandler from "../utils/successResponseHandler";

import { MessageConstant } from "../constants/message.constant";
import HttpConstant from "../constants/http.constant";

class AuthController {

    // Login Controller
    login = asyncHandler(async (req: Request, res: Response) => {

        const { email, password } = req.body;

        // Call Auth Service
        const result = await loginUser({
            email,
            password
        });

        // Send Success Response
        res.status(HttpConstant.HTTP_STATUS_CODES.OK).json(
            SuccessResponseHandler({
                message: MessageConstant.SUCCESS.LOGIN,
                data: result,
                statusCode: HttpConstant.HTTP_STATUS_CODES.OK
            })
        );
    });
}

export default new AuthController();