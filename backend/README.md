# RouteGraph Backend

FastAPI backend for RouteGraph's graph-based mobility eligibility and dispatch engine.

## Local Setup

Run these commands from this `backend` directory.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

Create a local `.env` from `.env.example` and set:

```text
COGNODB_URI=bolt+s://your-instance-id.databases.cognodb.cloud
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=your-password
CORS_ALLOW_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Start the API:

```powershell
python -m uvicorn app.main:app --reload
```

Useful local URLs:

```text
http://127.0.0.1:8000/health
http://127.0.0.1:8000/health/database
http://127.0.0.1:8000/docs
```

## Scripts

All scripts are designed to be run from this `backend` directory.

Seed the demonstration graph:

```powershell
python scripts/seed.py
```

Run graph-backed checks after seeding:

```powershell
python scripts/test_eligibility.py
python scripts/test_driver_eligibility.py
python scripts/test_dispatch.py
python scripts/test_business_scenarios.py
```

Run the API smoke test while the backend is running:

```powershell
python scripts/test_api.py
```

To test a deployed API instead:

```powershell
$env:ROUTEGRAPH_API_URL = "https://your-backend.vercel.app"
python scripts/test_api.py
```

## Deploying To Vercel

Import this repository as a Vercel project and set the project root directory to `backend`.

Set these environment variables in the backend Vercel project:

```text
COGNODB_URI
COGNODB_USERNAME
COGNODB_PASSWORD
CORS_ALLOW_ORIGINS=https://your-frontend.vercel.app
```

The checked-in `vercel.json` points Vercel at `index.py`, which exports the FastAPI app from `app.main`.

After deployment, seed CognoDB from a trusted local machine, then test the deployed API:

```powershell
$env:ROUTEGRAPH_API_URL = "https://your-backend.vercel.app"
python scripts/test_api.py
```
