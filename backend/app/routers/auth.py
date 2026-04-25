from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..errors import ApiError
from ..mappers import user_response
from ..models import User
from ..schemas import LoginRequest, LoginResponse, UserResponse
from ..security import create_access_token, get_current_user, verify_password


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> LoginResponse:
    user = db.scalar(select(User).where(User.identifier == payload.identifier, User.is_active.is_(True)))
    if user is None or not verify_password(payload.password, user.password_hash):
        raise ApiError(401, "Kredensial tidak valid", "INVALID_CREDENTIALS")
    return LoginResponse(
        accessToken=create_access_token(user.id),
        expiresIn=get_settings().access_token_expires_seconds,
        user=user_response(user),
    )


@router.get("/me", response_model=UserResponse)
def me(current_user: User = Depends(get_current_user)) -> UserResponse:
    return user_response(current_user)
