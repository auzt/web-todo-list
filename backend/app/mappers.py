from .models import Task, User
from .schemas import TaskResponse, TaskStatusResponse, UserResponse


def user_response(user: User) -> UserResponse:
    return UserResponse(id=str(user.id), name=user.name, identifier=user.identifier, createdAt=user.created_at)


def task_response(task: Task) -> TaskResponse:
    return TaskResponse(
        id=str(task.id),
        userId=str(task.user_id),
        title=task.title,
        description=task.description,
        category=task.category,
        priority=task.priority,
        dueDate=task.due_date,
        status=task.status,
        createdAt=task.created_at,
        updatedAt=task.updated_at,
    )


def task_status_response(task: Task) -> TaskStatusResponse:
    return TaskStatusResponse(id=str(task.id), status=task.status, updatedAt=task.updated_at)
