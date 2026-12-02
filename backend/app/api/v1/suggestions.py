from fastapi import APIRouter, Query
from app.services.suggestion_service import get_suggestions_for_role, POWER_ACTION_VERBS

router = APIRouter(prefix="/suggestions", tags=["Suggestions"])

@router.get("/")
def get_role_suggestions(role: str = Query("Software Engineer", description="Job title or role")):
    data = get_suggestions_for_role(role)
    return {
        "role": role,
        "skills": data.get("skills", []),
        "bullets": data.get("bullets", []),
        "power_verbs": POWER_ACTION_VERBS[:10]
    }

@router.get("/power-verbs")
def get_action_verbs():
    return {"verbs": POWER_ACTION_VERBS}
