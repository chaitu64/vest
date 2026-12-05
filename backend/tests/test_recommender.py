from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

import pandas as pd
from PIL import Image
from sklearn.neighbors import NearestNeighbors
from sklearn.preprocessing import OneHotEncoder

from app.schemas import FEATURES, Preferences
from app.services.recommender import FashionRecommender


def row(identifier, *, style="minimalist", tone="tan", quality="good", top=None, marker=0):
    return {
        "id": identifier, "gender": "woman", "age_group": "adult", "skin_tone": tone,
        "undertone": "neutral", "style_preference": style, "hair_color": "Black", "eye_color": "Brown",
        "outfit_top": top or f"{style} top", "outfit_bottom": f"bottom {identifier // 2}",
        "outfit_shoes": f"shoes {identifier}", "outfit_accessory": f"accessory {identifier}",
        "recommended_colors": "olive, cream, warm brown", "primary_color": "olive", "secondary_color": "cream",
        "outfit_description": f"Record {identifier} description", "image_quality": quality,
        "image_quality_reason": "" if quality == "good" else "bad image",
        "image_improved": Image.new("RGB", (8, 8), (marker, 20, 40)),
    }


class Records(list):
    column_names = ["id", *FEATURES, "outfit_top", "outfit_bottom", "outfit_shoes", "outfit_accessory", "recommended_colors", "primary_color", "secondary_color", "outfit_description", "image_quality", "image_quality_reason", "image_improved"]


class RecommenderTests(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        rows = [row(0, marker=10), row(1, marker=20), row(2, style="boho", marker=30), row(3, style="casual", marker=40), row(4, tone="deep", marker=50), row(5, style="boho", quality="bad", marker=60), row(6, tone="fair", marker=70), row(7, style="elegant", marker=80)]
        # IDs 0 and 1 deliberately share a full outfit combination; only one may be returned.
        rows[1].update(outfit_top=rows[0]["outfit_top"], outfit_bottom=rows[0]["outfit_bottom"], outfit_shoes=rows[0]["outfit_shoes"], outfit_accessory=rows[0]["outfit_accessory"])
        self.records = Records(rows)
        self.frame = pd.DataFrame([{key: record[key] for key in ("id", *FEATURES, "image_quality", "image_quality_reason", "primary_color", "secondary_color")} for record in rows])
        self.engine = FashionRecommender(self.records, self.frame, Path(self.temp.name) / "cache", Path(self.temp.name) / "excluded.txt")
        self.preferences = Preferences(gender="woman", age_group="adult", skin_tone="tan", undertone="neutral", style_preference="minimalist", hair_color="Black", eye_color="Brown")

    def test_feature_order_and_knn_configuration(self):
        self.assertEqual(FEATURES, ["gender", "age_group", "skin_tone", "undertone", "style_preference", "hair_color", "eye_color"])
        self.assertIsInstance(self.engine.encoder, OneHotEncoder)
        self.assertIsInstance(self.engine.model, NearestNeighbors)
        self.assertEqual(self.engine.model.n_neighbors, 5)
        self.assertEqual(self.engine.model.metric, "cosine")
        self.assertEqual(self.engine.model.algorithm, "brute")

    def test_options_are_dataset_derived(self):
        self.assertEqual(self.engine.options["style_preference"], ["boho", "casual", "elegant", "minimalist"])
        self.assertEqual(self.engine.options["skin_tone"], ["deep", "fair", "tan"])

    def test_retrieval_scores_order_uniqueness_and_quality_filter(self):
        results = self.engine.recommend(self.preferences)
        self.assertEqual(len(results), 5)
        self.assertEqual([result.rank for result in results], [1, 2, 3, 4, 5])
        self.assertEqual(results[0].outfit_id, "0")
        self.assertEqual(results[0].profile_similarity, 100.0)
        self.assertEqual(len({result.outfit_id for result in results}), 5)
        combos = [(result.topwear, result.bottomwear, result.footwear, result.accessories) for result in results]
        self.assertEqual(len(set(combos)), len(combos))
        self.assertNotIn("5", {result.outfit_id for result in results})
        self.assertTrue(all(0 <= result.profile_similarity <= 100 for result in results))
        self.assertEqual([result.profile_similarity for result in results], sorted((result.profile_similarity for result in results), reverse=True))
        self.assertEqual(results[1].profile_similarity, 85.71)
        self.assertEqual(results[0].matched_attributes, FEATURES)
        self.assertEqual(results[0].attributes["skin_tone"], "tan")

    def test_similarity_formula_clamps_to_range(self):
        self.assertEqual(self.engine._similarity(0), 100)
        self.assertEqual(self.engine._similarity(1), 0)
        self.assertEqual(self.engine._similarity(2), 0)
        self.assertEqual(self.engine._similarity(-1), 100)

    def test_missing_image_is_graceful(self):
        self.records[7]["image_improved"] = None
        self.assertIsNone(self.engine.image_path("7"))

    def test_invalid_option_rejected(self):
        bad = self.preferences.model_copy(update={"skin_tone": "unsupported"})
        with self.assertRaisesRegex(ValueError, "Unsupported skin_tone"):
            self.engine.recommend(bad)

    def test_manual_exclusion_is_applied(self):
        exclusion = Path(self.temp.name) / "excluded.txt"
        exclusion.write_text("0\n", encoding="utf-8")
        self.engine.exclusions_file = exclusion
        self.engine.excluded_ids = self.engine._load_exclusions()
        results = self.engine.recommend(self.preferences)
        self.assertNotIn("0", {result.outfit_id for result in results})

    def test_image_is_cached_from_matching_record(self):
        result = self.engine.recommend(self.preferences)[0]
        self.assertTrue(result.image_available)
        image_path = self.engine.image_path(result.outfit_id)
        self.assertEqual(image_path, Path(self.temp.name) / "cache" / "0.jpg")
        with Image.open(image_path) as image:
            self.assertEqual(image.size, (8, 8))
            pixel = image.getpixel((0, 0))
            self.assertTrue(all(abs(actual - expected) <= 2 for actual, expected in zip(pixel, (10, 20, 40))))


if __name__ == "__main__":
    unittest.main()
