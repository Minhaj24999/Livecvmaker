from sqlalchemy import Column, Integer, String, Text, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.core.database import Base

class ResumeModel(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    title = Column(String(255), default="Untitled Resume")
    template_id = Column(String(50), default="modern")
    accent_color = Column(String(20), default="#2563eb") # Tailwind blue-600
    font_family = Column(String(50), default="Inter")
    
    # Store complete structured resume JSON
    data = Column(JSON, nullable=False, default={})
    
    # ATS analysis cached score
    ats_score = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    user = relationship("UserModel", back_populates="resumes")
