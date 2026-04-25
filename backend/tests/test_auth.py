def test_login_success_and_me(client):
    login = client.post("/api/v1/auth/login", json={"identifier": "demo@example.com", "password": "password123"})

    assert login.status_code == 200
    body = login.json()
    assert body["tokenType"] == "Bearer"
    assert body["expiresIn"] == 3600
    assert body["user"]["identifier"] == "demo@example.com"
    assert "password" not in body["user"]

    me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {body['accessToken']}"})
    assert me.status_code == 200
    assert me.json()["identifier"] == "demo@example.com"


def test_login_invalid_credentials(client):
    response = client.post("/api/v1/auth/login", json={"identifier": "demo@example.com", "password": "wrongpass"})

    assert response.status_code == 401
    assert response.json() == {"error": "Kredensial tidak valid", "code": "INVALID_CREDENTIALS"}


def test_protected_endpoint_requires_token(client):
    response = client.get("/api/v1/tasks")

    assert response.status_code == 401
    assert response.json()["code"] == "UNAUTHORIZED"
