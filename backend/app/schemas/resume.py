from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime

class ContactSchema(BaseModel):
    full_name: str = ""
    job_title: str = ""
    email: str = ""
    phone: str = ""
    address: str = ""
    city: str = ""
    country: str = ""
    postal_code: str = ""
    linkedin: Optional[str] = ""
    website: Optional[str] = ""
    github: Optional[str] = ""

class ExperienceItemSchema(BaseModel):
    id: str
    company: str = ""
    position: str = ""
    city: str = ""
    country: str = ""
    start_date: str = ""
    end_date: str = ""
    is_current: bool = False
    description: str = "" # Rich-text or bullet lines

class EducationItemSchema(BaseModel):
    id: str
    institution: str = ""
    degree: str = ""
    field_of_study: str = ""
    graduation_date: str = ""
    gpa: Optional[str] = ""

class SkillItemSchema(BaseModel):
    id: str
    name: str
    level: Optional[str] = "Intermediate" # Beginner, Intermediate, Advanced, Expert

class ProjectItemSchema(BaseModel):
    id: str
    title: str = ""
    link: Optional[str] = ""
    description: str = ""

class ResumeDataSchema(BaseModel):
    contact: ContactSchema = Field(default_factory=ContactSchema)
    summary: str = ""
    experience: List[ExperienceItemSchema] = []
    education: List[EducationItemSchema] = []
    skills: List[SkillItemSchema] = []
    projects: List[ProjectItemSchema] = []
    languages: List[str] = []
    certifications: List[str] = []

class ResumeCreateSchema(BaseModel):
    title: str = "My Professional Resume"
    template_id: str = "modern"
    accent_color: str = "#2563eb"
    font_family: str = "Inter"
    data: ResumeDataSchema = Field(default_factory=ResumeDataSchema)

class ResumeUpdateSchema(BaseModel):
    title: Optional[str] = None
    template_id: Optional[str] = None
    accent_color: Optional[str] = None
    font_family: Optional[str] = None
    data: Optional[ResumeDataSchema] = None
    ats_score: Optional[int] = None

class ResumeResponseSchema(BaseModel):
    id: int
    user_id: Optional[int] = None
    title: str
    template_id: str
    accent_color: str
    font_family: str
    data: ResumeDataSchema
    ats_score: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ATSCheckRequest(BaseModel):
    resume_data: ResumeDataSchema
    target_job_description: Optional[str] = ""

class ATSCheckResponse(BaseModel):
    score: int
    status: str # "Needs Work", "Good", "Excellent"
    strengths: List[str]
    improvements: List[str]
    missing_keywords: List[str]
    word_count: int
    metrics_count: int
