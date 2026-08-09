from neo4j import Driver, GraphDatabase

from app.core.config import get_settings


class CognoDB:
    def __init__(self) -> None:
        settings = get_settings()

        self._driver: Driver = GraphDatabase.driver(
            settings.cognodb_uri,
            auth=(
                settings.cognodb_username,
                settings.cognodb_password,
            ),
        )

    def verify_connectivity(self) -> None:
        self._driver.verify_connectivity()

    def close(self) -> None:
        self._driver.close()

    @property
    def driver(self) -> Driver:
        return self._driver
