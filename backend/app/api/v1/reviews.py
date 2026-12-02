from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.review import ReviewModel
from app.schemas.review import ReviewCreateSchema, ReviewResponseSchema

router = APIRouter(prefix="/reviews", tags=["Reviews"])

@router.post("/", response_model=ReviewResponseSchema, status_code=status.HTTP_201_CREATED)
def submit_review(payload: ReviewCreateSchema, db: Session = Depends(get_db)):
    review = ReviewModel(
        reviewer_name=(payload.reviewer_name or "Job Seeker").strip() or "Job Seeker",
        rating=payload.rating,
        feedback=(payload.feedback or "").strip(),
        tags=(payload.tags or "").strip(),
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return review

@router.get("/", response_model=List[ReviewResponseSchema])
def list_reviews(limit: int = 20, db: Session = Depends(get_db)):
    return db.query(ReviewModel).order_by(ReviewModel.created_at.desc()).limit(limit).all()
