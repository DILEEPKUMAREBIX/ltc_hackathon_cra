def test_login_success(public_client):
    response = public_client.post(
        "/api/auth/login",
        json={"username": "admin", "password": "Password123!"},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["token_type"] == "bearer"
    assert data["access_token"]
    assert data["user"]["username"] == "admin"


def test_login_invalid_credentials(public_client):
    response = public_client.post(
        "/api/auth/login",
        json={"username": "admin", "password": "wrong-password"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid credentials"


def test_protected_route_requires_auth(public_client):
    response = public_client.get("/api/customers")

    assert response.status_code == 401


def test_logout_requires_and_accepts_auth(public_client, client):
    unauthorized_response = public_client.post("/api/auth/logout")
    assert unauthorized_response.status_code == 401

    authorized_response = client.post("/api/auth/logout")
    assert authorized_response.status_code == 200
    assert authorized_response.json()["message"] == "Logged out successfully"