# LiveCV - Backend API (Python & FastAPI)

This is the completely isolated backend service for the LiveCV platform.

## Features
- **FastAPI**: Asynchronous, high-performance API with automatic Swagger docs (`/docs`).
- **ATS Checker Engine**: Evaluates resumes against ATS compliance standards (score 0–100, missing keywords, metric density).
- **Suggestions Engine**: Pre-written high-impact action bullets & skills database by job role.
- **AI Enhancer API**: Tools to elevate impact, add metrics, and simplify resume bullets.
- **SQLAlchemy & SQLite**: Clean database for saving and retrieving resume versions.

## How to Run Backend:
1. Open terminal inside `backend/`
2. Activate virtual environment:
   ```powershell
   .\venv\Scripts\activate
   ```
3. Start the server:
   ```powershell
   python run_server.py
   ```
4. API runs at: `http://127.0.0.1:8000`
5. Interactive Documentation: `http://127.0.0.1:8000/docs`
