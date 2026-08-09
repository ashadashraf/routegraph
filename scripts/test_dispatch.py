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

query = (
    ROOT / "cypher" / "dispatch_recommendation.cypher"
).read_text(encoding="utf-8")


def main():
    try:
        result = driver.execute_query(
            query,
            pickup_location_id="loc-kasaragod-center",
            dropoff_location_id="loc-mangalore-center",
        )

        print("\n--- DISPATCH RESULTS ---")

        for record in result.records:
            print(record.data())

        print("------------------------\n")

    except Exception as exc:
        print("\n--- ACTUAL ERROR ---")
        print(type(exc).__name__)
        print(exc)
        print("--------------------\n")
        raise

    finally:
        driver.close()


if __name__ == "__main__":
    main()