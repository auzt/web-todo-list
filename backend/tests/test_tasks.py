from sqlalchemy import Enum

from app.models import Task
from app.schemas import TaskCategory, TaskPriority, TaskStatus


def create_task(client, headers, **overrides):
    payload = {
        "title": "Review backend",
        "description": "Pastikan API sesuai kontrak",
        "category": "work",
        "priority": "high",
        "dueDate": "2026-04-25",
    }
    payload.update(overrides)
    return client.post("/api/v1/tasks", json=payload, headers=headers)


def test_task_enum_columns_match_postgresql_types():
    enum_columns = {
        "category": ("task_category", TaskCategory, ["work", "personal", "shopping", "other"]),
        "priority": ("task_priority", TaskPriority, ["low", "medium", "high"]),
        "status": ("task_status", TaskStatus, ["todo", "done"]),
    }

    for column_name, (type_name, enum_class, values) in enum_columns.items():
        column_type = Task.__table__.c[column_name].type

        assert isinstance(column_type, Enum)
        assert column_type.native_enum is True
        assert column_type.name == type_name
        assert column_type.enum_class is enum_class
        assert column_type.enums == values


def test_task_crud_flow(client, auth_headers):
    created = create_task(client, auth_headers, priority="medium")
    assert created.status_code == 201
    task = created.json()
    assert task["status"] == "todo"
    assert task["priority"] == "medium"

    listed = client.get("/api/v1/tasks", headers=auth_headers)
    assert listed.status_code == 200
    assert listed.json()["total"] == 1

    updated = client.put(
        f"/api/v1/tasks/{task['id']}",
        json={
            "title": "Review backend final",
            "description": "Sudah dites",
            "category": "personal",
            "priority": "low",
            "dueDate": None,
            "status": "done",
        },
        headers=auth_headers,
    )
    assert updated.status_code == 200
    assert updated.json()["status"] == "done"
    assert updated.json()["description"] == "Sudah dites"

    patched = client.patch(f"/api/v1/tasks/{task['id']}/status", json={"status": "todo"}, headers=auth_headers)
    assert patched.status_code == 200
    assert patched.json()["status"] == "todo"

    deleted = client.delete(f"/api/v1/tasks/{task['id']}", headers=auth_headers)
    assert deleted.status_code == 204

    missing = client.delete(f"/api/v1/tasks/{task['id']}", headers=auth_headers)
    assert missing.status_code == 404
    assert missing.json()["code"] == "TASK_NOT_FOUND"


def test_create_defaults_priority_and_trims_description(client, auth_headers):
    response = client.post(
        "/api/v1/tasks",
        json={"title": "  Belanja  ", "description": "   ", "category": "shopping", "dueDate": None},
        headers=auth_headers,
    )

    assert response.status_code == 201
    body = response.json()
    assert body["title"] == "Belanja"
    assert body["description"] is None
    assert body["priority"] == "medium"
    assert body["status"] == "todo"


def test_filters_and_search(client, auth_headers):
    create_task(client, auth_headers, title="Alpha docs", description="contains needle", category="work", priority="high", dueDate="2026-04-25")
    create_task(client, auth_headers, title="Beta groceries", description=None, category="shopping", priority="low", dueDate=None)

    response = client.get("/api/v1/tasks?search=needle&category=work&priority=high&deadline=today", headers=auth_headers)

    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 1
    assert body["items"][0]["title"] == "Alpha docs"


def test_validation_and_invalid_filter_errors(client, auth_headers):
    invalid_task = client.post("/api/v1/tasks", json={"title": "   ", "category": "work"}, headers=auth_headers)
    assert invalid_task.status_code == 400
    assert invalid_task.json()["code"] == "VALIDATION_ERROR"

    create_with_status = client.post(
        "/api/v1/tasks",
        json={
            "title": "Tidak boleh kirim status",
            "description": None,
            "category": "work",
            "priority": "medium",
            "dueDate": None,
            "status": "done",
        },
        headers=auth_headers,
    )
    assert create_with_status.status_code == 400
    assert create_with_status.json()["code"] == "VALIDATION_ERROR"

    invalid_filter = client.get("/api/v1/tasks?status=blocked", headers=auth_headers)
    assert invalid_filter.status_code == 400
    assert invalid_filter.json()["code"] == "INVALID_FILTER"


def test_user_isolation_returns_404(client, auth_headers, other_auth_headers):
    created = create_task(client, other_auth_headers)
    task_id = created.json()["id"]

    listed = client.get("/api/v1/tasks", headers=auth_headers)
    assert listed.json()["total"] == 0

    update = client.put(
        f"/api/v1/tasks/{task_id}",
        json={
            "title": "Cannot edit",
            "description": None,
            "category": "work",
            "priority": "high",
            "dueDate": None,
            "status": "todo",
        },
        headers=auth_headers,
    )
    assert update.status_code == 404
    assert update.json()["code"] == "TASK_NOT_FOUND"

    patch = client.patch(f"/api/v1/tasks/{task_id}/status", json={"status": "done"}, headers=auth_headers)
    assert patch.status_code == 404

    delete = client.delete(f"/api/v1/tasks/{task_id}", headers=auth_headers)
    assert delete.status_code == 404
