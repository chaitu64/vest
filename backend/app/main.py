from contextlib import asynccontextmanager
import asyncio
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
    async def initialize_engine():
        try:
            engine = await asyncio.to_thread(FashionRecommender, cache_dir=settings.image_cache_dir, exclusions_file=settings.exclusions_file)
            app.state.engine = engine
            logger.info("Fashion dataset and recommendation model initialized with %d training rows", len(engine.frame))
        except Exception as exc:
            app.state.startup_error = exc
            logger.exception("Fashion dataset or recommendation model initialization failed")

    initialization_task = asyncio.create_task(initialize_engine())
    yield
    if not initialization_task.done():
        initialization_task.cancel()


app = FastAPI(title="Vest — Fashion Recommendations", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.allowed_origins, allow_credentials=False, allow_methods=["GET", "POST", "OPTIONS"], allow_headers=["Accept", "Content-Type"])
app.include_router(recommendations.router)
app.include_router(options.router)
app.include_router(images.router)
