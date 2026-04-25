from fastapi import HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import ValidationError


class ApiError(HTTPException):
    def __init__(self, status_code: int, error: str, code: str):
        super().__init__(status_code=status_code, detail={"error": error, "code": code})


def error_response(status_code: int, error: str, code: str) -> JSONResponse:
    return JSONResponse(status_code=status_code, content={"error": error, "code": code})


async def api_error_handler(_: Request, exc: ApiError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content=exc.detail)


async def http_error_handler(_: Request, exc: HTTPException) -> JSONResponse:
    if isinstance(exc.detail, dict) and "error" in exc.detail and "code" in exc.detail:
        return JSONResponse(status_code=exc.status_code, content=exc.detail)
    return error_response(exc.status_code, "Request tidak valid", "VALIDATION_ERROR")


async def validation_error_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    path = request.url.path
    if path.endswith("/status"):
        return error_response(400, "Status tidak valid", "VALIDATION_ERROR")
    if path.startswith("/api/v1/tasks") and request.method == "GET":
        return error_response(400, "Parameter filter tidak valid", "INVALID_FILTER")
    if path.startswith("/api/v1/tasks"):
        return error_response(400, "Data task tidak valid", "VALIDATION_ERROR")
    if path.endswith("/auth/login"):
        return error_response(400, "Identifier dan password wajib diisi", "VALIDATION_ERROR")
    return error_response(400, "Request tidak valid", "VALIDATION_ERROR")


async def pydantic_error_handler(_: Request, __: ValidationError) -> JSONResponse:
    return error_response(400, "Request tidak valid", "VALIDATION_ERROR")


async def internal_error_handler(_: Request, __: Exception) -> JSONResponse:
    return error_response(500, "Terjadi kesalahan server", "INTERNAL_ERROR")
