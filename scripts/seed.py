from pathlib import Path
import sys

from neo4j import GraphDatabase


# Allow importing backend.app when running from the repository root.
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


def seed(tx):
    # Clear existing demo data.
    tx.run("MATCH (n) DETACH DELETE n")

    # ------------------------------------------------------------------
    # Vehicle classes
    # ------------------------------------------------------------------

    tx.run("""
        UNWIND [
            {id: 'sedan', name: 'Sedan'},
            {id: 'suv', name: 'SUV'},
            {id: 'auto', name: 'Auto Rickshaw'}
        ] AS data

        CREATE (vc:VehicleClass)
        SET vc.id = data.id,
            vc.name = data.name

        RETURN count(vc) AS created
    """)

    # ------------------------------------------------------------------
    # Regions
    # ------------------------------------------------------------------

    tx.run("""
        UNWIND [
            {id: 'kerala', name: 'Kerala', type: 'state'},
            {id: 'karnataka', name: 'Karnataka', type: 'state'},
            {id: 'kasaragod', name: 'Kasaragod', type: 'district'},
            {id: 'kannur', name: 'Kannur', type: 'district'},
            {id: 'mangalore', name: 'Mangalore', type: 'city'},
            {id: 'udupi', name: 'Udupi', type: 'district'}
        ] AS data

        CREATE (r:Region)
        SET r.id = data.id,
            r.name = data.name,
            r.type = data.type

        RETURN count(r) AS created
    """)

    tx.run("""
        MATCH
            (kasaragod:Region {id: 'kasaragod'}),
            (kerala:Region {id: 'kerala'}),
            (kannur:Region {id: 'kannur'}),
            (karnataka:Region {id: 'karnataka'}),
            (mangalore:Region {id: 'mangalore'}),
            (udupi:Region {id: 'udupi'})

        CREATE
            (kasaragod)-[:PART_OF]->(kerala),
            (kannur)-[:PART_OF]->(kerala),
            (mangalore)-[:PART_OF]->(karnataka),
            (udupi)-[:PART_OF]->(karnataka),

            (kasaragod)-[:CONNECTS_TO]->(kannur),
            (kannur)-[:CONNECTS_TO]->(mangalore),
            (mangalore)-[:CONNECTS_TO]->(udupi)
        RETURN 1 AS created
    """)

    # ------------------------------------------------------------------
    # Locations
    # ------------------------------------------------------------------

    tx.run("""
        MATCH
            (kasaragod:Region {id: 'kasaragod'}),
            (kannur:Region {id: 'kannur'}),
            (mangalore:Region {id: 'mangalore'}),
            (udupi:Region {id: 'udupi'})

        CREATE
            (kasaragod_center:Location {
                id: 'loc-kasaragod-center',
                name: 'Kasaragod Central'
            })-[:LOCATED_IN]->(kasaragod),

            (kannur_center:Location {
                id: 'loc-kannur-center',
                name: 'Kannur Central'
            })-[:LOCATED_IN]->(kannur),

            (mangalore_center:Location {
                id: 'loc-mangalore-center',
                name: 'Mangalore Central'
            })-[:LOCATED_IN]->(mangalore),

            (udupi_center:Location {
                id: 'loc-udupi-center',
                name: 'Udupi Central'
            })-[:LOCATED_IN]->(udupi)
        RETURN 1 AS created
    """)

    # ------------------------------------------------------------------
    # Operators
    # ------------------------------------------------------------------

    tx.run("""
        UNWIND [
            {id: 'operator-northstar', name: 'NorthStar Mobility'},
            {id: 'operator-coastline', name: 'Coastline Cabs'},
            {id: 'operator-localride', name: 'LocalRide'}
        ] AS data

        CREATE (o:Operator)
        SET o.id = data.id,
            o.name = data.name

        RETURN count(o) AS created
    """)

    # ------------------------------------------------------------------
    # Permits
    # ------------------------------------------------------------------

    tx.run("""
        UNWIND [
            {
                id: 'permit-kerala-local',
                type: 'LOCAL_TAXI',
                name: 'Kerala Local Taxi Permit'
            },
            {
                id: 'permit-interstate',
                type: 'INTERSTATE_TAXI',
                name: 'Interstate Taxi Permit'
            },
            {
                id: 'permit-karnataka-local',
                type: 'KARNATAKA_LOCAL',
                name: 'Karnataka Local Taxi Permit'
            }
        ] AS data

        CREATE (p:Permit)
        SET p.id = data.id,
            p.type = data.type,
            p.name = data.name

        RETURN count(p) AS created
    """)

    tx.run("""
        MATCH
            (kerala_local:Permit {id: 'permit-kerala-local'}),
            (interstate:Permit {id: 'permit-interstate'}),
            (karnataka_local:Permit {id: 'permit-karnataka-local'}),

            (kerala:Region {id: 'kerala'}),
            (karnataka:Region {id: 'karnataka'}),

            (sedan:VehicleClass {id: 'sedan'}),
            (suv:VehicleClass {id: 'suv'}),

            (northstar:Operator {id: 'operator-northstar'}),
            (coastline:Operator {id: 'operator-coastline'}),
            (localride:Operator {id: 'operator-localride'})

        CREATE
            (kerala_local)-[:VALID_IN]->(kerala),
            (kerala_local)-[:ALLOWS]->(sedan),
            (kerala_local)-[:ALLOWS]->(suv),

            (interstate)-[:VALID_IN]->(kerala),
            (interstate)-[:VALID_IN]->(karnataka),
            (interstate)-[:ALLOWS]->(sedan),
            (interstate)-[:ALLOWS]->(suv),

            (karnataka_local)-[:VALID_IN]->(karnataka),
            (karnataka_local)-[:ALLOWS]->(sedan),

            (northstar)-[:HOLDS]->(kerala_local),
            (northstar)-[:HOLDS]->(interstate),

            (coastline)-[:HOLDS]->(interstate),

            (localride)-[:HOLDS]->(kerala_local)
        RETURN 1 AS created
    """)

    # ------------------------------------------------------------------
    # Drivers
    # ------------------------------------------------------------------

    tx.run("""
        UNWIND [
            {
                id: 'driver-arjun',
                name: 'Arjun Nair',
                status: 'available',
                rating: 4.9,
                acceptance_rate: 0.96,
                completed_rides: 1840
            },
            {
                id: 'driver-rahul',
                name: 'Rahul Menon',
                status: 'available',
                rating: 4.7,
                acceptance_rate: 0.91,
                completed_rides: 1260
            },
            {
                id: 'driver-sameer',
                name: 'Sameer Khan',
                status: 'available',
                rating: 4.8,
                acceptance_rate: 0.88,
                completed_rides: 940
            },
            {
                id: 'driver-vivek',
                name: 'Vivek Raj',
                status: 'available',
                rating: 4.6,
                acceptance_rate: 0.94,
                completed_rides: 1510
            },
            {
                id: 'driver-faizal',
                name: 'Faizal P',
                status: 'offline',
                rating: 4.9,
                acceptance_rate: 0.97,
                completed_rides: 2100
            }
        ] AS data

        CREATE (d:Driver)
        SET d.id = data.id,
            d.name = data.name,
            d.status = data.status,
            d.rating = data.rating,
            d.acceptance_rate = data.acceptance_rate,
            d.completed_rides = data.completed_rides

        RETURN count(d) AS created
    """)

    # ------------------------------------------------------------------
    # Vehicles
    # ------------------------------------------------------------------

    tx.run("""
        UNWIND [
            {id: 'vehicle-1', registration: 'KL-14-A-1001', model: 'Toyota Etios'},
            {id: 'vehicle-2', registration: 'KL-14-B-2002', model: 'Maruti Ertiga'},
            {id: 'vehicle-3', registration: 'KL-14-C-3003', model: 'Hyundai Aura'},
            {id: 'vehicle-4', registration: 'KA-19-D-4004', model: 'Honda City'},
            {id: 'vehicle-5', registration: 'KL-14-E-5005', model: 'Maruti Swift'}
        ] AS data

        CREATE (v:Vehicle)
        SET v.id = data.id,
            v.registration = data.registration,
            v.model = data.model

        RETURN count(v) AS created
    """)

    tx.run("""
        MATCH
            (arjun:Driver {id: 'driver-arjun'}),
            (rahul:Driver {id: 'driver-rahul'}),
            (sameer:Driver {id: 'driver-sameer'}),
            (vivek:Driver {id: 'driver-vivek'}),
            (faizal:Driver {id: 'driver-faizal'}),

            (vehicle1:Vehicle {id: 'vehicle-1'}),
            (vehicle2:Vehicle {id: 'vehicle-2'}),
            (vehicle3:Vehicle {id: 'vehicle-3'}),
            (vehicle4:Vehicle {id: 'vehicle-4'}),
            (vehicle5:Vehicle {id: 'vehicle-5'}),

            (sedan:VehicleClass {id: 'sedan'}),
            (suv:VehicleClass {id: 'suv'}),

            (northstar:Operator {id: 'operator-northstar'}),
            (coastline:Operator {id: 'operator-coastline'}),
            (localride:Operator {id: 'operator-localride'})

        CREATE
            (arjun)-[:DRIVES]->(vehicle1),
            (rahul)-[:DRIVES]->(vehicle2),
            (sameer)-[:DRIVES]->(vehicle3),
            (vivek)-[:DRIVES]->(vehicle4),
            (faizal)-[:DRIVES]->(vehicle5),

            (vehicle1)-[:HAS_CLASS]->(sedan),
            (vehicle2)-[:HAS_CLASS]->(suv),
            (vehicle3)-[:HAS_CLASS]->(sedan),
            (vehicle4)-[:HAS_CLASS]->(sedan),
            (vehicle5)-[:HAS_CLASS]->(sedan),

            (arjun)-[:WORKS_FOR]->(northstar),
            (rahul)-[:WORKS_FOR]->(northstar),
            (sameer)-[:WORKS_FOR]->(localride),
            (vivek)-[:WORKS_FOR]->(coastline),
            (faizal)-[:WORKS_FOR]->(localride)
        RETURN 1 AS created
    """)

    # ------------------------------------------------------------------
    # Rules
    # ------------------------------------------------------------------

    tx.run("""
        UNWIND [
            {
                id: 'rule-interstate-permit',
                name: 'Interstate travel requires interstate permit',
                type: 'PERMIT_REQUIRED'
            },
            {
                id: 'rule-sedan',
                name: 'Vehicle class must be permitted',
                type: 'VEHICLE_CLASS_REQUIRED'
            }
        ] AS data

        CREATE (r:Rule)
        SET r.id = data.id,
            r.name = data.name,
            r.type = data.type

        RETURN count(r) AS created
    """)

    tx.run("""
        MATCH
            (interstate_rule:Rule {id: 'rule-interstate-permit'}),
            (sedan_rule:Rule {id: 'rule-sedan'}),
            (karnataka:Region {id: 'karnataka'}),
            (kerala:Region {id: 'kerala'})

        CREATE
            (karnataka)-[:HAS_RULE]->(interstate_rule),
            (kerala)-[:HAS_RULE]->(sedan_rule)
        RETURN 1 AS created
    """)


def main():
    print("Connecting to CognoDB...")

    with driver.session() as session:
        session.execute_write(seed)

    driver.verify_connectivity()

    print("Seed completed successfully.")

    driver.close()


if __name__ == "__main__":
    main()
