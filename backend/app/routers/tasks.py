import uuid
from datetime import datetime
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..errors import ApiError
from ..mappers import task_response, task_status_response
from ..models import Task, User, utcnow
from ..schemas import (
    DeadlineFilter,
    TaskCategory,
    TaskCreate,
    TaskListResponse,
    TaskPriority,
    TaskResponse,
    TaskStatus,
    TaskStatusPatch,
    TaskStatusResponse,
    TaskUpdate,
)
from ..security import get_current_user


router = APIRouter(prefix="/tasks", tags=["tasks"])


def task_not_found() -> ApiError:
    return ApiError(404, "Task tidak ditemukan", "TASK_NOT_FOUND")


def get_owned_task(task_id: uuid.UUID, user_id: uuid.UUID, db: Session) -> Task:
    task = db.scalar(select(Task).where(Task.id == task_id, Task.user_id == user_id))
    if task is None:
        raise task_not_found()
    return task


def local_today():
    return datetime.now(ZoneInfo(get_settings().app_timezone)).date()


@router.get("", response_model=TaskListResponse)
def list_tasks(
    search: str | None = Query(default=None, max_length=120),
    status: TaskStatus | None = None,
    category: TaskCategory | None = None,
    priority: TaskPriority | None = None,
    deadline: DeadlineFilter | None = None,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TaskListResponse:
    conditions = [Task.user_id == current_user.id]
    search_value = search.strip() if search else ""
    if search_value:
        pattern = f"%{search_value.lower()}%"
        conditions.append(or_(func.lower(Task.title).like(pattern), func.lower(func.coalesce(Task.description, "")).like(pattern)))
    if status is not None:
        conditions.append(Task.status == status)
    if category is not None:
        conditions.append(Task.category == category)
    if priority is not None:
        conditions.append(Task.priority == priority)
    if deadline is not None:
        today = local_today()
        if deadline == DeadlineFilter.today:
            conditions.append(Task.due_date == today)
        elif deadline == DeadlineFilter.upcoming:
            conditions.append(Task.due_date > today)
        elif deadline == DeadlineFilter.overdue:
            conditions.extend([Task.due_date < today, Task.status == TaskStatus.todo])
        elif deadline == DeadlineFilter.no_due_date:
            conditions.append(Task.due_date.is_(None))

    total = db.scalar(select(func.count()).select_from(Task).where(*conditions)) or 0
    rows = db.scalars(
        select(Task)
        .where(*conditions)
        .order_by(Task.updated_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
    ).all()
    return TaskListResponse(items=[task_response(task) for task in rows], page=page, limit=limit, total=total)


@router.post("", response_model=TaskResponse, status_code=201)
def create_task(payload: TaskCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> TaskResponse:
    now = utcnow()
    task = Task(
        user_id=current_user.id,
        title=payload.title,
        description=payload.description,
        category=payload.category,
        priority=payload.priority,
        due_date=payload.dueDate,
        status=TaskStatus.todo,
        created_at=now,
        updated_at=now,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task_response(task)


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: uuid.UUID,
    payload: TaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TaskResponse:
    task = get_owned_task(task_id, current_user.id, db)
    task.title = payload.title
    task.description = payload.description
    task.category = payload.category
    task.priority = payload.priority
    task.due_date = payload.dueDate
    task.status = payload.status
    task.updated_at = utcnow()
    db.commit()
    db.refresh(task)
    return task_response(task)


@router.patch("/{task_id}/status", response_model=TaskStatusResponse)
def patch_status(
    task_id: uuid.UUID,
    payload: TaskStatusPatch,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TaskStatusResponse:
    task = get_owned_task(task_id, current_user.id, db)
    task.status = payload.status
    task.updated_at = utcnow()
    db.commit()
    db.refresh(task)
    return task_status_response(task)


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> None:
    task = get_owned_task(task_id, current_user.id, db)
    db.delete(task)
    db.commit()
