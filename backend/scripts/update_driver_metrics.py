from _bootstrap import create_driver


DRIVERS = [
    {
        "id": "driver-arjun",
        "rating": 4.9,
        "acceptance_rate": 0.96,
        "completed_rides": 1840,
    },
    {
        "id": "driver-rahul",
        "rating": 4.7,
        "acceptance_rate": 0.91,
        "completed_rides": 1260,
    },
    {
        "id": "driver-sameer",
        "rating": 4.8,
        "acceptance_rate": 0.88,
        "completed_rides": 940,
    },
    {
        "id": "driver-vivek",
        "rating": 4.6,
        "acceptance_rate": 0.94,
        "completed_rides": 1510,
    },
    {
        "id": "driver-faizal",
        "rating": 4.9,
        "acceptance_rate": 0.97,
        "completed_rides": 2100,
    },
]


QUERY = """
MATCH (d:Driver {id: $id})
SET d.rating = $rating,
    d.acceptance_rate = $acceptance_rate,
    d.completed_rides = $completed_rides
RETURN d.id AS driver_id
"""


def main():
    print("Updating driver metrics...")

    driver = create_driver()

    try:
        with driver.session() as session:
            for data in DRIVERS:
                result = session.run(QUERY, **data)

                # Force consumption of the result.
                record = result.single()

                print(
                    f"Updated: {record['driver_id']}"
                )

    finally:
        driver.close()

    print("Driver metrics updated successfully.")


if __name__ == "__main__":
    main()
