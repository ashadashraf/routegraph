MATCH (pickup:Location {id: $pickup_location_id})-[:LOCATED_IN]->(pickup_region:Region)
MATCH (dropoff:Location {id: $dropoff_location_id})-[:LOCATED_IN]->(dropoff_region:Region)

MATCH (pickup_region)-[:PART_OF*0..]->(pickup_state:Region)
WHERE pickup_state.type = 'state'

MATCH (dropoff_region)-[:PART_OF*0..]->(dropoff_state:Region)
WHERE dropoff_state.type = 'state'

WITH
    pickup,
    dropoff,
    pickup_region,
    dropoff_region,
    pickup_state,
    dropoff_state,
    pickup_state.id <> dropoff_state.id AS is_interstate

MATCH (driver:Driver)
WHERE driver.status = 'available'

MATCH (driver)-[:DRIVES]->(vehicle:Vehicle)-[:HAS_CLASS]->(vehicle_class:VehicleClass)
MATCH (driver)-[:WORKS_FOR]->(operator:Operator)

OPTIONAL MATCH (operator)-[:HOLDS]->(permit:Permit)
OPTIONAL MATCH (permit)-[:VALID_IN]->(permit_region:Region)
OPTIONAL MATCH (permit)-[:ALLOWS]->(allowed_class:VehicleClass)

WITH
    driver,
    vehicle,
    vehicle_class,
    operator,
    pickup_state,
    dropoff_state,
    is_interstate,
    collect(DISTINCT permit_region.id) AS permit_region_ids,
    collect(DISTINCT allowed_class.id) AS allowed_class_ids

WITH
    driver,
    vehicle,
    vehicle_class,
    operator,
    pickup_state,
    dropoff_state,
    is_interstate,
    permit_region_ids,
    allowed_class_ids,

    pickup_state.id IN permit_region_ids AS pickup_permitted,

    dropoff_state.id IN permit_region_ids AS dropoff_permitted,

    vehicle_class.id IN allowed_class_ids AS vehicle_permitted

WITH
    driver,
    vehicle,
    vehicle_class,
    operator,
    pickup_state,
    dropoff_state,
    is_interstate,
    pickup_permitted,
    dropoff_permitted,
    vehicle_permitted,

    CASE
        WHEN is_interstate
        THEN pickup_permitted AND dropoff_permitted
        ELSE pickup_permitted
    END AS route_permitted

WITH
    driver,
    vehicle,
    vehicle_class,
    operator,
    pickup_state,
    dropoff_state,
    is_interstate,
    route_permitted,
    vehicle_permitted,

    route_permitted AND vehicle_permitted AS eligible

RETURN
    driver.id AS driver_id,
    driver.name AS driver_name,
    driver.status AS driver_status,

    vehicle.id AS vehicle_id,
    vehicle.registration AS vehicle_registration,
    vehicle.model AS vehicle_model,

    vehicle_class.id AS vehicle_class_id,
    vehicle_class.name AS vehicle_class,

    operator.id AS operator_id,
    operator.name AS operator_name,

    is_interstate,
    pickup_state.name AS pickup_state,
    dropoff_state.name AS dropoff_state,

    route_permitted,
    vehicle_permitted,
    eligible,

    CASE
        WHEN eligible THEN []
        ELSE
            [reason IN [
                CASE
                    WHEN NOT route_permitted
                    THEN 'Required permit does not cover the route'
                    ELSE NULL
                END,
                CASE
                    WHEN NOT vehicle_permitted
                    THEN 'Vehicle class is not covered by the operator permit'
                    ELSE NULL
                END
            ] WHERE reason IS NOT NULL]
    END AS reasons

ORDER BY eligible DESC, driver.name