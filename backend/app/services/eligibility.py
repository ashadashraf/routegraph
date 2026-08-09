from pathlib import Path

from neo4j import Driver


ROOT = Path(__file__).resolve().parents[3]

ELIGIBILITY_QUERY = (
    ROOT / "cypher" / "eligible_drivers.cypher"
).read_text(encoding="utf-8")

DRIVER_ELIGIBILITY_QUERY = (
    ROOT / "cypher" / "driver_eligibility.cypher"
).read_text(encoding="utf-8")

DISPATCH_QUERY = (
    ROOT / "cypher" / "dispatch_recommendation.cypher"
).read_text(encoding="utf-8")


class EligibilityService:
    def __init__(self, driver: Driver):
        self.driver = driver

    def find_eligible_drivers(
        self,
        pickup_location_id: str,
        dropoff_location_id: str,
    ) -> list[dict]:
        result = self.driver.execute_query(
            ELIGIBILITY_QUERY,
            pickup_location_id=pickup_location_id,
            dropoff_location_id=dropoff_location_id,
        )

        return [record.data() for record in result.records]

    def check_driver(
        self,
        driver_id: str,
        pickup_location_id: str,
        dropoff_location_id: str,
    ) -> dict | None:
        result = self.driver.execute_query(
            DRIVER_ELIGIBILITY_QUERY,
            driver_id=driver_id,
            pickup_location_id=pickup_location_id,
            dropoff_location_id=dropoff_location_id,
        )

        if not result.records:
            return None

        return result.records[0].data()

    def recommend_drivers(
        self,
        pickup_location_id: str,
        dropoff_location_id: str,
    ) -> list[dict]:
        result = self.driver.execute_query(
            DISPATCH_QUERY,
            pickup_location_id=pickup_location_id,
            dropoff_location_id=dropoff_location_id,
        )

        return [record.data() for record in result.records]