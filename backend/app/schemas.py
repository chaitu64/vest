from typing import Any, Literal
from pydantic import BaseModel, ConfigDict, Field

FEATURES = ["gender", "age_group", "skin_tone", "undertone", "style_preference", "hair_color", "eye_color"]


class Preferences(BaseModel):
    model_config = ConfigDict(extra="forbid")
    gender: str = Field(min_length=1)
    age_group: str = Field(min_length=1)
    skin_tone: str = Field(min_length=1)
    undertone: str = Field(min_length=1)
    style_preference: str = Field(min_length=1)
    hair_color: str = Field(min_length=1)
    eye_color: str = Field(min_length=1)


class OutfitRecommendation(BaseModel):
    outfit_id: str
    rank: int
    profile_similarity: float
    image_url: str
    image_available: bool
    style_preference: str | None = None
    topwear: str | None = None
    bottomwear: str | None = None
    footwear: str | None = None
    accessories: str | None = None
    recommended_colors: str | None = None
    primary_color: str | None = None
    secondary_color: str | None = None
    description: str | None = None
    matched_attributes: list[str]
    unmatched_attributes: list[str]
    attributes: dict[str, str | None] = Field(default_factory=dict)


class RecommendationResponse(BaseModel):
    preferences: Preferences
    count: int
    recommendations: list[OutfitRecommendation]


class OptionsResponse(BaseModel):
    fields: dict[str, list[str]]


class HealthResponse(BaseModel):
    status: Literal["initializing", "ready", "error"]
    dataset_initialized: bool
    available_record_count: int
    recommendation_engine_ready: bool
    message: str | None = None


class OutfitDetails(OutfitRecommendation):
    quality: str | None = None
    quality_reason: str | None = None
    attributes: dict[str, Any]
