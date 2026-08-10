from neo4j import Driver, GraphDatabase

from app.core.config import get_settings, require_cognodb_settings


_db: "CognoDB | None" = None


class CognoDB:
    def __init__(self) -> None:
        uri, username, password = require_cognodb_settings(get_settings())

        self._driver: Driver = GraphDatabase.driver(
            uri,
            auth=(
                username,
                password,
            ),
        )

    def verify_connectivity(self) -> None:
        self._driver.verify_connectivity()

    def close(self) -> None:
        self._driver.close()

    @property
    def driver(self) -> Driver:
        return self._driver


def get_db() -> CognoDB:
    global _db

    if _db is None:
        _db = CognoDB()

    return _db


def close_db() -> None:
    global _db

    if _db is not None:
        _db.close()
        _db = None
