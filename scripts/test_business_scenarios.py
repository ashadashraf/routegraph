from pathlib import Path
import sys

from neo4j import GraphDatabase


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.core.config import get_settings


settings = get_settings()

driver = GraphDatabase.driver(
    settings.cognodb_uri,
    auth=(
        settings.cognodb_username,
        settings.cognodb_password,
    ),
)


def run_query(query, **params):
    result = driver.execute_query(query, **params)
    return [record.data() for record in result.records]


def test_interstate_dispatch():
    query = (
        ROOT / "cypher" / "dispatch_recommendation.cypher"
    ).read_text(encoding="utf-8")

    records = run_query(
        query,
        pickup_location_id="loc-kasaragod-center",
        dropoff_location_id="loc-mangalore-center",
    )

    assert len(records) == 4

    eligible = [
        record for record in records
        if record["eligible"]
    ]

    assert len(eligible) == 3
    assert records[0]["driver_id"] == "driver-arjun"

    print("PASS: interstate dispatch")


def test_restricted_driver():
    query = (
        ROOT / "cypher" / "driver_eligibility.cypher"
    ).read_text(encoding="utf-8")

    records = run_query(
        query,
        driver_id="driver-sameer",
        pickup_location_id="loc-kasaragod-center",
        dropoff_location_id="loc-mangalore-center",
    )

    assert len(records) == 1

    result = records[0]

    assert result["eligible"] is False
    assert result["route_permitted"] is False
    assert result["vehicle_permitted"] is True

    print("PASS: restricted interstate driver")


def test_offline_driver_excluded():
    query = (
        ROOT / "cypher" / "dispatch_recommendation.cypher"
    ).read_text(encoding="utf-8")

    records = run_query(
        query,
        pickup_location_id="loc-kasaragod-center",
        dropoff_location_id="loc-mangalore-center",
    )

    driver_ids = {
        record["driver_id"]
        for record in records
    }

    assert "driver-faizal" not in driver_ids

    print("PASS: offline driver excluded")


def main():
    try:
        print("\nRunning RouteGraph business scenarios...\n")

        test_interstate_dispatch()
        test_restricted_driver()
        test_offline_driver_excluded()

        print("\nAll business scenario tests passed.\n")

    finally:
        driver.close()


if __name__ == "__main__":
    main()