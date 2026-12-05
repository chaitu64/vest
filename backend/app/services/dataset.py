from __future__ import annotations

from datasets import Dataset, load_dataset
import pandas as pd

from app.schemas import FEATURES

DATASET_ID = "lihicarmeli/fashion-stylist-multimodal-v2"
REQUIRED_COLUMNS = set(FEATURES) | {
    "id", "outfit_top", "outfit_bottom", "outfit_shoes", "outfit_accessory",
    "recommended_colors", "outfit_description", "image_improved",
}


def load_training_data() -> tuple[Dataset, pd.DataFrame]:
    """Load and validate the original Hugging Face training split once."""
    dataset = load_dataset(DATASET_ID, split="train")
    missing = REQUIRED_COLUMNS - set(dataset.column_names)
    if missing:
        raise RuntimeError(f"Dataset schema is missing required columns: {', '.join(sorted(missing))}")
    # Keep images in the HF Dataset; the feature frame preserves identical row order.
    optional_columns = [name for name in ("image_quality", "image_quality_reason", "primary_color", "secondary_color") if name in dataset.column_names]
    frame = dataset.select_columns(["id", *FEATURES, *optional_columns]).to_pandas()
    if frame.empty:
        raise RuntimeError("The training split contains no records")
    if frame[FEATURES].isna().any().any():
        raise RuntimeError("One or more required recommendation features contain null values")
    frame = frame.reset_index(drop=True)
    return dataset, frame


def get_options(frame: pd.DataFrame) -> dict[str, list[str]]:
    return {field: sorted(frame[field].dropna().astype(str).unique().tolist(), key=str.casefold) for field in FEATURES}
