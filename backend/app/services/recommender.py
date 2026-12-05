from __future__ import annotations

from pathlib import Path
from threading import RLock
from typing import Any

import numpy as np
import pandas as pd
from PIL import Image
from sklearn.neighbors import NearestNeighbors
from sklearn.preprocessing import OneHotEncoder

from app.schemas import FEATURES, OutfitDetails, OutfitRecommendation, Preferences
from app.services.dataset import get_options, load_training_data

OUTFIT_FIELDS = {
    "topwear": "outfit_top", "bottomwear": "outfit_bottom", "footwear": "outfit_shoes",
    "accessories": "outfit_accessory", "recommended_colors": "recommended_colors",
    "description": "outfit_description", "primary_color": "primary_color",
    "secondary_color": "secondary_color", "style_preference": "style_preference",
}


class FashionRecommender:
    def __init__(self, dataset=None, frame: pd.DataFrame | None = None, cache_dir: Path | None = None, exclusions_file: Path | None = None):
        if dataset is None or frame is None:
            dataset, frame = load_training_data()
        self.dataset = dataset
        self.frame = frame.reset_index(drop=True)
        self.options = get_options(self.frame)
        self.cache_dir = cache_dir or Path(__file__).resolve().parents[2] / "data" / "image-cache"
        self.exclusions_file = exclusions_file or Path(__file__).resolve().parents[2] / "data" / "excluded_images.txt"
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self._image_lock = RLock()
        self.excluded_ids = self._load_exclusions()

        self.encoder = OneHotEncoder(handle_unknown="ignore")
        self.X = self.encoder.fit_transform(self.frame[FEATURES])
        self.model = NearestNeighbors(n_neighbors=5, metric="cosine", algorithm="brute")
        self.model.fit(self.X)

    def _load_exclusions(self) -> set[str]:
        if not self.exclusions_file.exists():
            return set()
        return {line.strip() for line in self.exclusions_file.read_text(encoding="utf-8").splitlines() if line.strip() and not line.lstrip().startswith("#")}

    @staticmethod
    def _value(value: Any) -> str | None:
        if value is None or pd.isna(value):
            return None
        return str(value)

    def _image_path(self, idx: int) -> Path | None:
        """Extract a dataset image once, keeping it keyed by the row's actual outfit ID."""
        row = self.frame.iloc[idx]
        outfit_id = str(row["id"])
        path = self.cache_dir / f"{outfit_id}.jpg"
        if path.exists():
            return path
        try:
            raw = self.dataset[idx]["image_improved"]
            if isinstance(raw, dict):
                raw = raw.get("bytes") or raw.get("path")
            if isinstance(raw, (str, Path)):
                image = Image.open(raw)
            elif isinstance(raw, Image.Image):
                image = raw
            elif raw:
                from io import BytesIO
                image = Image.open(BytesIO(raw))
            else:
                return None
            with self._image_lock:
                if not path.exists():
                    image.convert("RGB").save(path, format="JPEG", quality=92, optimize=True)
            return path
        except (OSError, ValueError, TypeError, KeyError):
            return None

    def validate(self, preferences: Preferences) -> None:
        for feature in FEATURES:
            if getattr(preferences, feature) not in self.options[feature]:
                raise ValueError(f"Unsupported {feature}: choose one of the values returned by /api/options")

    @staticmethod
    def _similarity(distance: float) -> float:
        return round(max(0, min(100, (1 - float(distance)) * 100)), 2)

    def _recommendation(self, idx: int, distance: float, rank: int, preferences: Preferences) -> OutfitRecommendation:
        row = self.frame.iloc[idx]
        matched = [feature for feature in FEATURES if str(row[feature]) == getattr(preferences, feature)]
        unmatched = [feature for feature in FEATURES if feature not in matched]
        outfit_id = str(row["id"])
        values = {name: self._value(self.dataset[idx].get(column)) for name, column in OUTFIT_FIELDS.items()}
        image_path = self._image_path(idx)
        return OutfitRecommendation(
            outfit_id=outfit_id, rank=rank, profile_similarity=self._similarity(distance),
            image_url=f"/api/images/{outfit_id}", image_available=image_path is not None,
            matched_attributes=matched, unmatched_attributes=unmatched,
            attributes={feature: self._value(row[feature]) for feature in FEATURES}, **values,
        )

    def recommend(self, preferences: Preferences, limit: int = 5) -> list[OutfitRecommendation]:
        self.validate(preferences)
        query = pd.DataFrame([{field: getattr(preferences, field) for field in FEATURES}], columns=FEATURES)
        encoded = self.encoder.transform(query)
        total = len(self.frame)
        distances, indices = self.model.kneighbors(encoded, n_neighbors=total)
        seen: set[tuple[str, ...]] = set()
        results: list[OutfitRecommendation] = []
        for distance, idx in zip(distances[0], indices[0]):
            row = self.frame.iloc[int(idx)]
            outfit_id = str(row["id"])
            if outfit_id in self.excluded_ids:
                continue
            quality = self._value(self.dataset[int(idx)].get("image_quality"))
            if quality is not None and quality.casefold() != "good":
                continue
            combo = tuple((self._value(self.dataset[int(idx)].get(field)) or "").casefold() for field in ("outfit_top", "outfit_bottom", "outfit_shoes", "outfit_accessory"))
            if not any(combo):
                combo = (outfit_id,)
            if combo in seen:
                continue
            seen.add(combo)
            results.append(self._recommendation(int(idx), float(distance), len(results) + 1, preferences))
            if len(results) == limit:
                break
        return results

    def details(self, outfit_id: str, preferences: Preferences | None = None) -> OutfitDetails | None:
        matches = self.frame.index[self.frame["id"].astype(str) == str(outfit_id)].tolist()
        if not matches:
            return None
        idx = matches[0]
        row = self.frame.iloc[idx]
        chosen = preferences or Preferences(**{f: str(row[f]) for f in FEATURES})
        self.validate(chosen)
        query = self.encoder.transform(pd.DataFrame([{f: getattr(chosen, f) for f in FEATURES}], columns=FEATURES))
        distances, indices = self.model.kneighbors(query, n_neighbors=len(self.frame))
        match_position = int(np.flatnonzero(indices[0] == idx)[0])
        distance = float(distances[0][match_position])
        rec = self._recommendation(idx, distance, 0, chosen).model_dump()
        rec["rank"] = 0
        return OutfitDetails(**rec, quality=self._value(self.dataset[idx].get("image_quality")), quality_reason=self._value(self.dataset[idx].get("image_quality_reason")))

    def image_path(self, outfit_id: str) -> Path | None:
        matches = self.frame.index[self.frame["id"].astype(str) == str(outfit_id)].tolist()
        return self._image_path(matches[0]) if matches else None
