from fastapi import APIRouter, HTTPException, Request
from app.schemas import OptionsResponse

router = APIRouter(prefix="/api", tags=["options"])


@router.get("/options", response_model=OptionsResponse)
def options(request: Request):
    engine = getattr(request.app.state, "engine", None)
    if engine is None:
        raise HTTPException(status_code=503, detail="Dataset options are unavailable until initialization completes.")
    return OptionsResponse(fields=engine.options)
