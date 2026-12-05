from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import pandas as pd
from fastapi.testclient import TestClient

from app.main import app
from app.schemas import FEATURES
from app.services.recommender import FashionRecommender
from tests.test_recommender import Records, row


class ApiTests(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        records = Records([row(i, style=style, marker=20 + i) for i, style in enumerate(["minimalist", "casual", "boho", "elegant", "romantic", "sporty"])])
        frame = pd.DataFrame([{key: record[key] for key in ("id", *FEATURES, "image_quality", "image_quality_reason", "primary_color", "secondary_color")} for record in records])
        self.engine = FashionRecommender(records, frame, Path(self.temp.name) / "cache", Path(self.temp.name) / "exclude.txt")
        self.client_context = patch("app.main.FashionRecommender", return_value=self.engine)
        self.client_context.start()
        self.addCleanup(self.client_context.stop)
        self.client = TestClient(app)
        self.client.__enter__()
        self.addCleanup(self.client.__exit__, None, None, None)
        self.body = {"gender": "woman", "age_group": "adult", "skin_tone": "tan", "undertone": "neutral", "style_preference": "minimalist", "hair_color": "Black", "eye_color": "Brown"}

    def test_health_and_options(self):
        health = self.client.get("/api/health").json()
        self.assertEqual(health["status"], "ready")
        self.assertTrue(health["recommendation_engine_ready"])
        options = self.client.get("/api/options").json()["fields"]
        self.assertEqual(list(options), FEATURES)
        self.assertEqual(options["style_preference"], ["boho", "casual", "elegant", "minimalist", "romantic", "sporty"])

    def test_valid_and_invalid_requests(self):
        response = self.client.post("/api/recommend", json=self.body)
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["count"], 5)
        self.assertEqual(payload["recommendations"][0]["outfit_id"], "0")
        self.assertEqual(payload["recommendations"][0]["image_url"], "/api/images/0")
        invalid = {**self.body, "style_preference": "occasion"}
        self.assertEqual(self.client.post("/api/recommend", json=invalid).status_code, 422)
        missing = dict(self.body)
        missing.pop("eye_color")
        self.assertEqual(self.client.post("/api/recommend", json=missing).status_code, 422)

    def test_cors_preflight_for_production_and_local_origins(self):
        for origin in ("https://vest-sooty-two.vercel.app", "http://localhost:5173", "http://127.0.0.1:5173"):
            for method in ("GET", "POST"):
                response = self.client.options("/api/recommend", headers={
                    "Origin": origin,
                    "Access-Control-Request-Method": method,
                    "Access-Control-Request-Headers": "content-type",
                })
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.headers["access-control-allow-origin"], origin)
                self.assertIn(method, response.headers["access-control-allow-methods"])

    def test_outfit_and_corresponding_image(self):
        detail = self.client.get("/api/outfits/0")
        self.assertEqual(detail.status_code, 200)
        self.assertEqual(detail.json()["description"], "Record 0 description")
        image = self.client.get("/api/images/0")
        self.assertEqual(image.status_code, 200)
        self.assertEqual(image.headers["content-type"], "image/jpeg")
        self.assertEqual(self.client.get("/api/outfits/missing").status_code, 404)
        self.assertEqual(self.client.get("/api/images/missing").status_code, 404)


if __name__ == "__main__":
    unittest.main()
