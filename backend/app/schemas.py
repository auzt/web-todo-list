import re
from datetime import date, datetime, timezone
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator


IDENTIFIER_RE = re.compile(r"^[A-Za-z0-9._-]+$")
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


class TaskCategory(StrEnum):
    work = "work"
    personal = "personal"
    shopping = "shopping"
    other = "other"


class TaskPriority(StrEnum):
    low = "low"
    medium = "medium"
    high = "high"


class TaskStatus(StrEnum):
    todo = "todo"
    done = "done"


class DeadlineFilter(StrEnum):
    today = "today"
    upcoming = "upcoming"
    overdue = "overdue"
    no_due_date = "no_due_date"


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


def trim_optional(value: str | None) -> str | None:
    if value is None:
        return None
    value = value.strip()
    return value or None


def iso_utc(dt: datetime) -> str:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


class LoginRequest(StrictModel):
    identifier: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("identifier", mode="before")
    @classmethod
    def trim_identifier(cls, value: str) -> str:
        if not isinstance(value, str):
            raise ValueError("invalid identifier")
        return value.strip()

    @field_validator("identifier")
    @classmethod
    def validate_identifier(cls, value: str) -> str:
        if not (EMAIL_RE.match(value) or IDENTIFIER_RE.match(value)):
            raise ValueError("invalid identifier")
        return value.lower() if "@" in value else value

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("invalid password")
        return value


class UserResponse(BaseModel):
    id: str
    name: str
    identifier: str
    createdAt: datetime

    @field_serializer("createdAt")
    def serialize_created_at(self, value: datetime) -> str:
        return iso_utc(value)


class LoginResponse(BaseModel):
    accessToken: str
    tokenType: str = "Bearer"
    expiresIn: int
    user: UserResponse


class TaskBase(StrictModel):
    title: str = Field(min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=500)
    category: TaskCategory
    priority: TaskPriority = TaskPriority.medium
    dueDate: date | None = None

    @field_validator("title", mode="before")
    @classmethod
    def trim_title(cls, value: str) -> str:
        if not isinstance(value, str):
            raise ValueError("invalid title")
        return value.strip()

    @field_validator("description", mode="before")
    @classmethod
    def trim_description(cls, value: str | None) -> str | None:
        if value is None:
            return None
        if not isinstance(value, str):
            raise ValueError("invalid description")
        return trim_optional(value)


class TaskCreate(TaskBase):
    pass


class TaskUpdate(TaskBase):
    priority: TaskPriority
    status: TaskStatus


class TaskStatusPatch(StrictModel):
    status: TaskStatus


class TaskResponse(BaseModel):
    id: str
    userId: str
    title: str
    description: str | None
    category: TaskCategory
    priority: TaskPriority
    dueDate: date | None
    status: TaskStatus
    createdAt: datetime
    updatedAt: datetime

    @field_serializer("createdAt", "updatedAt")
    def serialize_datetime(self, value: datetime) -> str:
        return iso_utc(value)


class TaskListResponse(BaseModel):
    items: list[TaskResponse]
    page: int
    limit: int
    total: int


class TaskStatusResponse(BaseModel):
    id: str
    status: TaskStatus
    updatedAt: datetime

    @field_serializer("updatedAt")
    def serialize_updated_at(self, value: datetime) -> str:
        return iso_utc(value)

