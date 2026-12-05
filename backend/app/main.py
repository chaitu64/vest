from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routes import images, options, recommendations
from app.services.recommender import FashionRecommender

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("fashion")


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.engine = None
    app.state.startup_error = None
    try:
        app.state.engine = FashionRecommender(cache_dir=settings.image_cache_dir, exclusions_file=settings.exclusions_file)
        logger.info("Fashion dataset initialized with %d training rows", len(app.state.engine.frame))
    except Exception as exc:
        app.state.startup_error = exc
        logger.exception("Fashion dataset initialization failed")
    yield


app = FastAPI(title="Atelier — Fashion Recommendations", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.allowed_origins, allow_credentials=False, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])
app.include_router(recommendations.router)
app.include_router(options.router)
app.include_router(images.router)
