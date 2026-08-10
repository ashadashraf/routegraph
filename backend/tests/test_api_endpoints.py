from fastapi.testclient import TestClient
import pytest

from app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_health_check(client):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data == {"status": "ok", "service": "routegraph"}


def test_database_health_check(client):
    response = client.get("/health/database")
    assert response.status_code == 200
    data = response.json()
    assert data == {"status": "ok", "database": "cognodb"}


def test_find_eligible_drivers(client):
    payload = {
        "pickup_location_id": "loc-kasaragod-center",
        "dropoff_location_id": "loc-mangalore-center",
    }
    response = client.post("/api/v1/eligibility/drivers", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["pickup_location_id"] == "loc-kasaragod-center"
    assert data["dropoff_location_id"] == "loc-mangalore-center"
    assert isinstance(data["drivers"], list)
    assert len(data["drivers"]) > 0


def test_check_driver_eligibility(client):
    payload = {
        "driver_id": "driver-sameer",
        "pickup_location_id": "loc-kasaragod-center",
        "dropoff_location_id": "loc-mangalore-center",
    }
    response = client.post("/api/v1/eligibility/driver", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["driver_id"] == "driver-sameer"
    assert data["eligible"] is False
    assert data["route_permitted"] is False


def test_check_nonexistent_driver(client):
    payload = {
        "driver_id": "driver-nonexistent-999",
        "pickup_location_id": "loc-kasaragod-center",
        "dropoff_location_id": "loc-mangalore-center",
    }
    response = client.post("/api/v1/eligibility/driver", json=payload)
    assert response.status_code == 404
    data = response.json()
    assert data["detail"] == "Driver not found."


def test_recommend_drivers_dispatch(client):
    payload = {
        "pickup_location_id": "loc-kasaragod-center",
        "dropoff_location_id": "loc-mangalore-center",
    }
    response = client.post("/api/v1/eligibility/dispatch", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["available_candidates"] == 4
    assert data["eligible_candidates"] == 3
    assert data["recommended_driver"]["driver_id"] == "driver-arjun"
    assert len(data["candidates"]) == 4
