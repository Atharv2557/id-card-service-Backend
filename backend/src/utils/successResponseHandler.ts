import HttpConstant from "../constants/http.constant";
import type { SuccessResponseParams } from "../types/common.types";

export const SuccessResponseHandler = ({
    message = HttpConstant.HTTP_RESPONSE_MESSAGES.SUCCESS.OK,
    data = null,
    statusCode = HttpConstant.HTTP_STATUS_CODES.OK,
}: SuccessResponseParams) => ({
    success: HttpConstant.HTTP_SUCCESS.SUCCESS,
    status_code: statusCode,
    message,
    data,
});

export default SuccessResponseHandler;