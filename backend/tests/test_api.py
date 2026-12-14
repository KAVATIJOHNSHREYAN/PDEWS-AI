from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def get_auth_headers():
    res = client.post(
        "/api/v1/auth/login",
        json={"username": "admin", "password": "Admin@123"},
    )
    assert res.status_code == 200
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_and_root():
    r1 = client.get("/health")
    assert r1.status_code == 200
    assert r1.json()["status"] == "healthy"
    r2 = client.get("/")
    assert r2.status_code == 200


def test_auth_protection_and_me():
    unauth = client.get("/api/v1/auth/me")
    assert unauth.status_code == 401

    headers = get_auth_headers()
    me = client.get("/api/v1/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["role"] == "Admin"


def test_dashboard_and_modules():
    headers = get_auth_headers()
    for endpoint in [
        "/api/v1/dashboard/summary",
        "/api/v1/machines",
        "/api/v1/production",
        "/api/v1/maintenance",
        "/api/v1/inventory",
        "/api/v1/quality",
        "/api/v1/predictions",
        "/api/v1/predictions/model-info",
        "/api/v1/alerts",
        "/api/v1/reports",
    ]:
        r = client.get(endpoint, headers=headers)
        assert r.status_code == 200, f"Failed {endpoint}: {r.text}"


def test_ai_prediction_and_report_export():
    headers = get_auth_headers()
    pred = client.post(
        "/api/v1/predictions/run",
        headers=headers,
        json={
            "machine_id": 1,
            "temperature": 96.0,
            "pressure": 140.0,
            "vibration": 5.8,
        },
    )
    assert pred.status_code == 200
    data = pred.json()
    assert data["risk_level"] in ("Low", "Medium", "High", "Critical")
    assert 0.0 <= data["failure_probability"] <= 1.0

    csv_res = client.get("/api/v1/reports/export/csv", headers=headers)
    assert csv_res.status_code == 200
    assert "Report Code" in csv_res.text
