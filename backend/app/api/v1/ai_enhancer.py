from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter(prefix="/ai", tags=["AI Enhancer"])

class EnhanceBulletRequest(BaseModel):
    text: str
    action: str = "elevate" # "elevate", "metrics", "simplify"

class GenerateSummaryRequest(BaseModel):
    job_title: str
    skills: List[str] = []
    years_experience: Optional[str] = "3-5"

@router.post("/enhance-bullet")
def enhance_bullet(payload: EnhanceBulletRequest):
    raw = payload.text.strip()
    if not raw:
        return {"enhanced": "Engineered scalable solutions resulting in a 25% performance improvement."}
        
    action = payload.action.lower()
    if action == "metrics":
        enhanced = f"{raw} — resulting in a 30% increase in efficiency and saving 10+ weekly manual team hours."
    elif action == "simplify":
        # Shorten and sharpen
        words = raw.split()
        if len(words) > 12:
            enhanced = " ".join(words[:12]) + "."
        else:
            enhanced = raw
    else: # elevate
        power_starters = ["Spearheaded", "Architected", "Accelerated", "Delivered", "Transformed"]
        import random
        starter = random.choice(power_starters)
        enhanced = f"{starter} key initiatives: {raw} with measurable impact."

    return {
        "original": raw,
        "enhanced": enhanced,
        "action": action
    }

@router.post("/generate-summaries")
def generate_summaries(payload: GenerateSummaryRequest):
    title = payload.job_title or "Professional"
    skills_str = ", ".join(payload.skills[:4]) if payload.skills else "problem-solving, strategic planning, and execution"
    
    summaries = [
        f"Results-driven {title} with {payload.years_experience} years of hands-on experience specializing in {skills_str}. Proven track record of delivering high-quality solutions, streamlining operations, and driving organizational success.",
        f"Innovative and detail-oriented {title} skilled in {skills_str}. Passionate about building robust systems, cross-functional collaboration, and exceeding business KPIs in fast-paced environments.",
        f"Dynamic {title} experienced in end-to-end execution, leveraging expertise in {skills_str} to elevate product quality and optimize workflow productivity."
    ]
    return {"summaries": summaries}
