# LiveCV Pro - Full-Stack Architecture

This repository is strictly partitioned into two independent software applications:

```
d:\Antigravity\1st Project\
├── backend/       # Isolated Python + FastAPI Backend Server
│   ├── app/
│   │   ├── api/v1/          # Endpoints (Resumes, ATS checker, Suggestions, AI enhancer)
│   │   ├── core/            # Database and config
│   │   ├── models/          # SQLAlchemy models
│   │   ├── schemas/         # Pydantic schemas
│   │   └── services/        # ATS scoring engine and pre-written suggestions database
│   ├── venv/                # Dedicated Python virtual environment
│   ├── requirements.txt
│   └── run_server.py
│
└── frontend/      # Isolated React + Vite + TypeScript + Tailwind CSS Frontend Client
    ├── src/
    │   ├── components/
    │   │   ├── editor/      # Form sections (Personal, Summary, Experience, Education, Skills, Projects)
    │   │   ├── preview/     # Live A4 Canvas preview (Modern, Classic, Minimal)
    │   │   ├── ats/         # ATS analysis & scoring modal
    │   │   └── navbar/      # Brand, template & color selectors, print & ATS triggers
    │   ├── services/        # API client for backend communication
    │   ├── store/           # Zustand reactive state store with localStorage persistence
    │   └── types/           # Strict TypeScript interfaces
    ├── package.json
    └── vite.config.ts
```

---

## Quick Start Guide

### ১. ব্যাকএন্ড সার্ভার চালু করা (Terminal 1)
```powershell
cd backend
.\venv\Scripts\activate
python run_server.py
```
- API সার্ভার: `http://127.0.0.1:8000`
- ইন্টারেক্টিভ Swagger ডক্যুমেন্টেশন: `http://127.0.0.1:8000/docs`

### ২. ফ্রন্টএন্ড ক্লায়েন্ট চালু করা (Terminal 2)
```powershell
cd frontend
npm run dev
```
- ওয়েব অ্যাপ্লিকেশন: `http://localhost:5173`
