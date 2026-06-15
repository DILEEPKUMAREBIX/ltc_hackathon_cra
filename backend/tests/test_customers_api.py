"""
API test cases for Customer Risk Assessment CRUD endpoints.
Run with: pytest tests/test_customers_api.py -v
"""


def sample_customer(**overrides):
    data = {
        "customer_name": "John Doe",
        "country": "India",
        "individual_type": "Individual",
        "product_portfolio": "Savings",
        "occupation": "Software Engineer",
        "red_flags": False,
        "pep": False,
        "sanction": False,
        "annual_income": 500000,
    }
    data.update(overrides)
    return data


def test_root(client):
    response = client.get("/")
    assert response.status_code == 200
    assert "message" in response.json()


def test_create_customer(client):
    response = client.post("/api/customers", json=sample_customer())
    assert response.status_code == 201
    data = response.json()
    assert data["customer_name"] == "John Doe"
    assert "id" in data
    assert "risk_score" in data
    assert "risk_level" in data


def test_create_customer_missing_field(client):
    payload = sample_customer()
    del payload["country"]
    response = client.post("/api/customers", json=payload)
    assert response.status_code == 422


def test_get_all_customers_empty(client):
    response = client.get("/api/customers")
    assert response.status_code == 200
    assert response.json() == []


def test_get_all_customers_after_create(client):
    client.post("/api/customers", json=sample_customer())
    client.post("/api/customers", json=sample_customer(customer_name="Jane Smith"))
    response = client.get("/api/customers")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    names = {c["customer_name"] for c in data}
    assert names == {"John Doe", "Jane Smith"}


def test_get_customer_by_id(client):
    created = client.post("/api/customers", json=sample_customer()).json()
    response = client.get(f"/api/customers/{created['id']}")
    assert response.status_code == 200
    assert response.json()["id"] == created["id"]


def test_get_customer_not_found(client):
    response = client.get("/api/customers/9999")
    assert response.status_code == 404


def test_update_customer(client):
    created = client.post("/api/customers", json=sample_customer()).json()
    updated_payload = sample_customer(customer_name="John Updated", country="Russia")
    response = client.put(f"/api/customers/{created['id']}", json=updated_payload)
    assert response.status_code == 200
    data = response.json()
    assert data["customer_name"] == "John Updated"
    assert data["country"] == "Russia"
    # Risk score should be recalculated for medium-risk country
    assert data["risk_score"] > created["risk_score"]


def test_update_customer_not_found(client):
    response = client.put("/api/customers/9999", json=sample_customer())
    assert response.status_code == 404


def test_delete_customer(client):
    created = client.post("/api/customers", json=sample_customer()).json()
    response = client.delete(f"/api/customers/{created['id']}")
    assert response.status_code == 204

    # Confirm it's gone
    get_response = client.get(f"/api/customers/{created['id']}")
    assert get_response.status_code == 404


def test_delete_customer_not_found(client):
    response = client.delete("/api/customers/9999")
    assert response.status_code == 404


def test_risk_reference_endpoint(client):
    response = client.get("/api/risk-reference")
    assert response.status_code == 200
    data = response.json()
    assert "high_risk_countries" in data
    assert "individual_types" in data
    assert "Individual" in data["individual_types"]
