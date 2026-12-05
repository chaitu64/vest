import unittest
from unittest.mock import patch

import pandas as pd

from app.services.dataset import DATASET_ID, REQUIRED_COLUMNS, load_training_data
from app.schemas import FEATURES


class FakeDataset:
    def __init__(self, frame):
        self.frame = frame
        self.column_names = list(frame.columns)
        self.selected = None
    def select_columns(self, names):
        self.selected = names
        return self
    def to_pandas(self):
        return self.frame[self.selected].copy()


class DatasetTests(unittest.TestCase):
    def make_frame(self):
        values = {"id": [0], **{field: ["sample"] for field in FEATURES}, "image_quality": ["good"], "image_quality_reason": [""], "primary_color": ["olive"], "secondary_color": ["cream"], "outfit_top": ["top"], "outfit_bottom": ["bottom"], "outfit_shoes": ["shoes"], "outfit_accessory": ["accessory"], "recommended_colors": ["olive, cream"], "outfit_description": ["A real record description"], "image_improved": [None]}
        return pd.DataFrame(values)

    def test_loads_train_and_validates_schema(self):
        data = FakeDataset(self.make_frame())
        with patch("app.services.dataset.load_dataset", return_value=data) as loader:
            loaded, frame = load_training_data()
        loader.assert_called_once_with(DATASET_ID, split="train")
        self.assertIs(loaded, data)
        self.assertEqual(list(frame.columns), ["id", *FEATURES, "image_quality", "image_quality_reason", "primary_color", "secondary_color"])
        self.assertFalse(frame[FEATURES].isna().any().any())
        self.assertTrue(REQUIRED_COLUMNS.issubset(data.column_names))

    def test_missing_required_dataset_column_fails_early(self):
        data = FakeDataset(self.make_frame().drop(columns=["outfit_description"]))
        with patch("app.services.dataset.load_dataset", return_value=data):
            with self.assertRaisesRegex(RuntimeError, "outfit_description"):
                load_training_data()


if __name__ == "__main__":
    unittest.main()
