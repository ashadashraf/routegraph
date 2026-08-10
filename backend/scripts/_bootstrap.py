from pathlib import Path
import sys

from neo4j import GraphDatabase


BACKEND_DIR = Path(__file__).resolve().parents[1]
CYPHER_DIR = BACKEND_DIR / "cypher"

if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import get_settings, require_cognodb_settings


def create_driver():
    uri, username, password = require_cognodb_settings(get_settings())

    return GraphDatabase.driver(
        uri,
        auth=(
            username,
            password,
        ),
    )


def read_cypher(filename: str) -> str:
    return (CYPHER_DIR / filename).read_text(encoding="utf-8")
