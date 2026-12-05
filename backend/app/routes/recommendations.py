from fastapi import APIRouter, HTTPException, Request
from app.schemas import HealthResponse, OutfitDetails, Preferences, RecommendationResponse

router = APIRouter(prefix="/api", tags=["recommendations"])


@router.get("/health", response_model=HealthResponse)
def health(request: Request):
    engine = getattr(request.app.state, "engine", None)
    error = getattr(request.app.state, "startup_error", None)
    return HealthResponse(status="ready" if engine else ("error" if error else "initializing"), dataset_initialized=engine is not None, available_record_count=len(engine.frame) if engine else 0, recommendation_engine_ready=engine is not None, message=str(error) if error else None)


@router.post("/recommend", response_model=RecommendationResponse)
def recommend(preferences: Preferences, request: Request):
    engine = getattr(request.app.state, "engine", None)
    if engine is None:
        raise HTTPException(status_code=503, detail="The recommendation dataset is still initializing. Please try again shortly.")
    try:
        results = engine.recommend(preferences)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return RecommendationResponse(preferences=preferences, count=len(results), recommendations=results)


@router.get("/outfits/{outfit_id}", response_model=OutfitDetails)
def outfit_details(outfit_id: str, request: Request):
    engine = getattr(request.app.state, "engine", None)
    if engine is None:
        raise HTTPException(status_code=503, detail="The recommendation dataset is initializing.")
    result = engine.details(outfit_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Outfit not found.")
    return result
