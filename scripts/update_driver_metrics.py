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


DRIVERS = [
    {
        "id": "driver-arjun",
        "rating": 4.9,
        "acceptance_rate": 0.96,
        "completed_rides": 1840,
    },
    {
        "id": "driver-rahul",
        "rating": 4.7,
        "acceptance_rate": 0.91,
        "completed_rides": 1260,
    },
    {
        "id": "driver-sameer",
        "rating": 4.8,
        "acceptance_rate": 0.88,
        "completed_rides": 940,
    },
    {
        "id": "driver-vivek",
        "rating": 4.6,
        "acceptance_rate": 0.94,
        "completed_rides": 1510,
    },
    {
        "id": "driver-faizal",
        "rating": 4.9,
        "acceptance_rate": 0.97,
        "completed_rides": 2100,
    },
]


QUERY = """
MATCH (d:Driver {id: $id})
SET d.rating = $rating,
    d.acceptance_rate = $acceptance_rate,
    d.completed_rides = $completed_rides
RETURN d.id AS driver_id
"""


def main():
    print("Updating driver metrics...")

    with driver.session() as session:
        for data in DRIVERS:
            result = session.run(QUERY, **data)

            # Force consumption of the result.
            record = result.single()

            print(
                f"Updated: {record['driver_id']}"
            )

    driver.close()

    print("Driver metrics updated successfully.")


if __name__ == "__main__":
    main()