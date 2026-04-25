from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import ValidationError

from .config import get_settings
from .errors import ApiError, api_error_handler, http_error_handler, internal_error_handler, pydantic_error_handler, validation_error_handler
from .routers import auth, tasks


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title="Web Todo List API", version="0.1.0")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.add_exception_handler(ApiError, api_error_handler)
    app.add_exception_handler(HTTPException, http_error_handler)
    app.add_exception_handler(RequestValidationError, validation_error_handler)
    app.add_exception_handler(ValidationError, pydantic_error_handler)
    app.add_exception_handler(Exception, internal_error_handler)
    app.include_router(auth.router, prefix="/api/v1")
    app.include_router(tasks.router, prefix="/api/v1")
    root = Path(__file__).resolve()
    candidates = [
        root.parents[1] / "frontend" / "dist",
        root.parents[2] / "frontend" / "dist",
    ]
    frontend_dist = next((path for path in candidates if path.exists()), None)
    if frontend_dist is not None:
        assets_dir = frontend_dist / "assets"
        if assets_dir.exists():
            app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

        @app.get("/{full_path:path}", include_in_schema=False)
        def serve_frontend(full_path: str):
            path = frontend_dist / full_path
            if full_path and path.is_file():
                return FileResponse(path)
            return FileResponse(frontend_dist / "index.html")

    return app


app = create_app()
