from _bootstrap import create_driver, read_cypher


def run_query(driver, query, **params):
    result = driver.execute_query(query, **params)
    return [record.data() for record in result.records]


def check_interstate_dispatch(driver):
    query = read_cypher("dispatch_recommendation.cypher")

    records = run_query(
        driver,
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


def check_restricted_driver(driver):
    query = read_cypher("driver_eligibility.cypher")

    records = run_query(
        driver,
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


def check_offline_driver_excluded(driver):
    query = read_cypher("dispatch_recommendation.cypher")

    records = run_query(
        driver,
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
    driver = create_driver()

    try:
        print("\nRunning RouteGraph business scenarios...\n")

        check_interstate_dispatch(driver)
        check_restricted_driver(driver)
        check_offline_driver_excluded(driver)

        print("\nAll business scenario tests passed.\n")

    finally:
        driver.close()


if __name__ == "__main__":
    main()
