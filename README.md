# Atelier — Fashion Recommendations

A full stack, local recommendation website backed by the **training split** of [`lihicarmeli/fashion-stylist-multimodal-v2`](https://huggingface.co/datasets/lihicarmeli/fashion-stylist-multimodal-v2). The backend fits a scikit-learn one-hot encoder and cosine KNN once at startup; the React client requests supported dropdown values and outfit records from that backend.

## Dataset schema and use

The Hugging Face dataset page was inspected before implementation. Its `train` split has about 1,000 records and includes the seven profile features (`gender`, `age_group`, `skin_tone`, `undertone`, `style_preference`, `hair_color`, `eye_color`), outfit fields (`outfit_top`, `outfit_bottom`, `outfit_shoes`, `outfit_accessory`), color fields (`recommended_colors`, `primary_color`, `secondary_color`), `outfit_description`, `image_improved`, and image quality metadata (`image_quality`, `image_quality_reason`). The loader validates every required column against the live dataset schema at startup rather than relying on an embedded copy. `GET /api/options` builds each dropdown from unique values in those actual training records.

Records marked `image_quality != good` are skipped when recommending. To maintain an optional manual exclusion list, copy `backend/data/excluded_images.example.txt` to `backend/data/excluded_images.txt` and add one outfit ID per line; the live file is git-ignored. Original `image_improved` content is cached by its dataset ID under `data/image-cache`; no unrelated fashion imagery is substituted. Images that cannot be decoded are reported unavailable and omitted from the image endpoint.

The dataset contains **synthetic recommendations and generated images**. Profile Similarity is `(1 - cosine distance) × 100`, clipped to 0–100. Since the features are one-hot categorical values, this indicates overlap across the seven submitted attributes. It is not model accuracy, confidence, or scientifically validated outfit suitability.

## Requirements

- Windows 10/11
- Python 3.10 or newer
- Node.js 20 or newer and npm
- Internet access for the first Hugging Face dataset download and npm dependency install

No database, sign-in, external AI API, GPU, or pretrained neural network weights are used. Dataset files are cached by Hugging Face under its standard local cache; extracted recommendation images are cached by this project.

## Run locally (PowerShell)

From the repository root, open two PowerShell windows.

### 1. Backend

```powershell
cd backend
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

On first startup, `datasets.load_dataset(..., split="train")` downloads the dataset and may take a few minutes. Check `http://localhost:8000/api/health`; wait until `status` is `ready`. API documentation is at `http://localhost:8000/docs`.

### 2. Frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173`. To point the frontend at a different backend, set `VITE_API_BASE_URL` in `frontend/.env`. For a different browser origin, configure the comma-separated `FASHION_CORS_ORIGINS` in `backend/.env`.

## API

- `GET /api/health` — initialization state and usable training record count.
- `GET /api/options` — dataset-derived options for all seven required profile fields.
- `POST /api/recommend` — validates all fields, transforms one row with the fitted encoder, and returns up to five unique outfit combinations with rank, Profile Similarity, dataset image URL, components, colors, description, and matched/unmatched attributes.
- `GET /api/outfits/{outfit_id}` — complete record details from the dataset.
- `GET /api/images/{outfit_id}` — cached original `image_improved` record image.

## Tests and production build

```powershell
cd backend
python -m unittest discover -s tests -v
```

The default backend suite uses controlled in-memory rows to test retrieval, validation, deduplication, ranking, caching, and the HTTP endpoints. To run the additional smoke test against actual Hugging Face records after the dataset has downloaded, set `$env:FASHION_REAL_DATASET_TESTS = "1"` before running the suite. That test is opt-in so the offline test suite can still run when Hugging Face is unreachable.

```powershell
cd frontend
npm run typecheck
npm run build
npm run preview
```

Production static files are written to `frontend/dist`. Run the backend as an ASGI service with Uvicorn and serve the static build behind your preferred web server. The frontend's `VITE_API_BASE_URL` must point to the deployed FastAPI origin.

## Project layout

```text
frontend/    React + TypeScript + Vite, Tailwind CSS, Radix UI primitives
backend/     FastAPI routes, validated schemas, dataset loader, KNN service
data/        Local image cache location (created as needed)
```
