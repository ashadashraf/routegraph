from _bootstrap import create_driver, read_cypher


def main():
    driver = create_driver()
    query = read_cypher("eligible_drivers.cypher")

    try:
        result = driver.execute_query(
            query,
            pickup_location_id="loc-kasaragod-center",
            dropoff_location_id="loc-mangalore-center",
        )

        for record in result.records:
            print(record.data())

    finally:
        driver.close()


if __name__ == "__main__":
    main()
