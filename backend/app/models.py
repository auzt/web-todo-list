import uuid
from datetime import date, datetime, timezone

from sqlalchemy import Boolean, Date, DateTime, Enum, ForeignKey, Index, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base
from .schemas import TaskCategory, TaskPriority, TaskStatus


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def enum_values(enum_class):
    return [item.value for item in enum_class]


task_category_enum = Enum(
    TaskCategory,
    name="task_category",
    native_enum=True,
    values_callable=enum_values,
    validate_strings=True,
)
task_priority_enum = Enum(
    TaskPriority,
    name="task_priority",
    native_enum=True,
    values_callable=enum_values,
    validate_strings=True,
)
task_status_enum = Enum(
    TaskStatus,
    name="task_status",
    native_enum=True,
    values_callable=enum_values,
    validate_strings=True,
)


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    identifier: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())

    tasks: Mapped[list["Task"]] = relationship(back_populates="user", cascade="all, delete-orphan")


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[str | None] = mapped_column(String(500), nullable=True)
    category: Mapped[TaskCategory] = mapped_column(task_category_enum, nullable=False)
    priority: Mapped[TaskPriority] = mapped_column(task_priority_enum, nullable=False, default=TaskPriority.medium)
    due_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    status: Mapped[TaskStatus] = mapped_column(task_status_enum, nullable=False, default=TaskStatus.todo)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow, server_default=func.now()
    )

    user: Mapped[User] = relationship(back_populates="tasks")


Index("idx_tasks_user_updated_at", Task.user_id, Task.updated_at.desc())
Index("idx_tasks_user_status", Task.user_id, Task.status)
Index("idx_tasks_user_category", Task.user_id, Task.category)
Index("idx_tasks_user_priority", Task.user_id, Task.priority)
Index("idx_tasks_user_due_date", Task.user_id, Task.due_date)
