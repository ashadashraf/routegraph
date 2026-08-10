from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.db.cognodb import get_db
from app.services.eligibility import EligibilityService


router = APIRouter(prefix="/api/v1/eligibility", tags=["Eligibility"])


class EligibilityRequest(BaseModel):
    pickup_location_id: str
    dropoff_location_id: str


class DriverEligibilityRequest(BaseModel):
    driver_id: str
    pickup_location_id: str
    dropoff_location_id: str


def get_eligibility_service() -> EligibilityService:
    return EligibilityService(get_db().driver)


@router.post("/drivers")
def find_eligible_drivers(
    request: EligibilityRequest,
    service: EligibilityService = Depends(get_eligibility_service),
):
    try:
        drivers = service.find_eligible_drivers(
            pickup_location_id=request.pickup_location_id,
            dropoff_location_id=request.dropoff_location_id,
        )

        return {
            "pickup_location_id": request.pickup_location_id,
            "dropoff_location_id": request.dropoff_location_id,
            "drivers": drivers,
        }

    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail="Eligibility engine is temporarily unavailable.",
        ) from exc


@router.post("/driver")
def check_driver(
    request: DriverEligibilityRequest,
    service: EligibilityService = Depends(get_eligibility_service),
):
    try:
        result = service.check_driver(
            driver_id=request.driver_id,
            pickup_location_id=request.pickup_location_id,
            dropoff_location_id=request.dropoff_location_id,
        )

        if result is None:
            raise HTTPException(
                status_code=404,
                detail="Driver not found.",
            )

        return result

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail="Eligibility engine is temporarily unavailable.",
        ) from exc


@router.post("/dispatch")
def recommend_drivers(
    request: EligibilityRequest,
    service: EligibilityService = Depends(get_eligibility_service),
):
    try:
        drivers = service.recommend_drivers(
            pickup_location_id=request.pickup_location_id,
            dropoff_location_id=request.dropoff_location_id,
        )

        eligible_drivers = [
            driver for driver in drivers
            if driver["eligible"]
        ]

        recommendation = (
            eligible_drivers[0]
            if eligible_drivers
            else None
        )

        return {
            "pickup_location_id": request.pickup_location_id,
            "dropoff_location_id": request.dropoff_location_id,
            "available_candidates": len(drivers),
            "eligible_candidates": len(eligible_drivers),
            "recommended_driver": recommendation,
            "candidates": drivers,
        }

    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail="Dispatch engine is temporarily unavailable.",
        ) from exc
