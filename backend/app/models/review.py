from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime, timezone
import uuid
from app.core.database import Base

class ReviewModel(Base):
    __tablename__ = "reviews"

    id = Column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    reviewer_name = Column(String(100), default="Job Seeker")
    rating = Column(Integer, nullable=False, default=5)
    feedback = Column(Text, nullable=True, default="")
    tags = Column(String(255), nullable=True, default="") # Comma-separated tags e.g. "Fast Export, Clean Design"
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
