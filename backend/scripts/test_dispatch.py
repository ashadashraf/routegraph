from _bootstrap import create_driver, read_cypher


def main():
    driver = create_driver()
    query = read_cypher("dispatch_recommendation.cypher")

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
