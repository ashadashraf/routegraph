import json
import os
import urllib.request


BASE_URL = os.getenv("ROUTEGRAPH_API_URL", "http://127.0.0.1:8000").rstrip("/")


def post(path, payload):
    request = urllib.request.Request(
        f"{BASE_URL}{path}",
        data=json.dumps(payload).encode(),
        headers={
            "Content-Type": "application/json",
        },
        method="POST",
    )

    with urllib.request.urlopen(request) as response:
        return json.loads(response.read())


def main():
    result = post(
        "/api/v1/eligibility/dispatch",
        {
            "pickup_location_id": "loc-kasaragod-center",
            "dropoff_location_id": "loc-mangalore-center",
        },
    )

    assert result["available_candidates"] == 4
    assert result["eligible_candidates"] == 3
    assert result["recommended_driver"]["driver_id"] == "driver-arjun"

    print("API smoke test: PASS")
    print(
        f"Recommended driver: "
        f"{result['recommended_driver']['driver_name']}"
    )


if __name__ == "__main__":
    main()
