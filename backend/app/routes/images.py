from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse

router = APIRouter(prefix="/api", tags=["images"])


@router.get("/images/{outfit_id}")
def image(outfit_id: str, request: Request):
    engine = getattr(request.app.state, "engine", None)
    if engine is None:
        raise HTTPException(status_code=503, detail="The image dataset is initializing.")
    path = engine.image_path(outfit_id)
    if path is None or not path.is_file():
        raise HTTPException(status_code=404, detail="No usable image is available for this outfit.")
    return FileResponse(path, media_type="image/jpeg", filename=f"outfit-{outfit_id}.jpg", headers={"Cache-Control": "public, max-age=31536000, immutable"})
