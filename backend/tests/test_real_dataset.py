"""Opt-in smoke test against the actual Hub training split.

Run with FASHION_REAL_DATASET_TESTS=1 after the first dataset download (or when
Hugging Face is reachable). The default test suite remains usable offline.
"""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from app.schemas import FEATURES, Preferences
from app.services.dataset import load_training_data
from app.services.recommender import FashionRecommender


@unittest.skipUnless(os.getenv("FASHION_REAL_DATASET_TESTS") == "1", "set FASHION_REAL_DATASET_TESTS=1 to load the Hugging Face training split")
class RealDatasetSmokeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.dataset, cls.frame = load_training_data()
        cls.temp = TemporaryDirectory()
        cls.engine = FashionRecommender(cls.dataset, cls.frame, Path(cls.temp.name) / "images", Path(cls.temp.name) / "none.txt")

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def test_real_options_and_five_record_retrieval(self):
        values = self.frame.iloc[0]
        preferences = Preferences(**{feature: str(values[feature]) for feature in FEATURES})
        for feature in FEATURES:
            self.assertIn(preferences.model_dump()[feature], self.engine.options[feature])
        results = self.engine.recommend(preferences)
        self.assertGreaterEqual(len(results), 1)
        self.assertLessEqual(len(results), 5)
        self.assertEqual(results[0].outfit_id, str(values["id"]))
        for result in results:
            row_index = self.frame.index[self.frame["id"].astype(str) == result.outfit_id][0]
            row = self.dataset[int(row_index)]
            self.assertEqual(result.description, row["outfit_description"])
            self.assertEqual(result.topwear, row["outfit_top"])
            self.assertEqual(result.image_url, f"/api/images/{result.outfit_id}")


if __name__ == "__main__":
    unittest.main()
