from fastapi import APIRouter
from app.schemas.resume import ATSCheckRequest, ATSCheckResponse
from app.services.ats_service import analyze_resume_ats

router = APIRouter(prefix="/ats", tags=["ATS Checker"])

@router.post("/score", response_model=ATSCheckResponse)
def evaluate_ats_score(payload: ATSCheckRequest):
    return analyze_resume_ats(payload.resume_data, payload.target_job_description or "")
