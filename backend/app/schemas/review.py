from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class ReviewCreateSchema(BaseModel):
    reviewer_name: Optional[str] = "Job Seeker"
    rating: int = Field(..., ge=1, le=5)
    feedback: Optional[str] = ""
    tags: Optional[str] = ""

class ReviewResponseSchema(BaseModel):
    id: str
    reviewer_name: str
    rating: int
    feedback: Optional[str] = ""
    tags: Optional[str] = ""
    created_at: datetime

    class Config:
        from_attributes = True
