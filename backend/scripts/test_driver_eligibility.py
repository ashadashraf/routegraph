from _bootstrap import create_driver, read_cypher


def main():
    driver = create_driver()
    query = read_cypher("driver_eligibility.cypher")

    try:
        result = driver.execute_query(
            query,
            driver_id="driver-sameer",
            pickup_location_id="loc-kasaragod-center",
            dropoff_location_id="loc-mangalore-center",
        )

        for record in result.records:
            print(dict(record))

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
