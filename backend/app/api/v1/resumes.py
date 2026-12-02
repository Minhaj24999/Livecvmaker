from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timezone

from app.core.database import get_db
from app.core.deps import get_optional_current_user, get_current_user
from app.models.user import UserModel
from app.models.resume import ResumeModel
from app.schemas.resume import (
    ResumeCreateSchema, 
    ResumeUpdateSchema, 
    ResumeResponseSchema,
    ResumeDataSchema
)
from app.services.parser_service import (
    extract_text_from_pdf, 
    extract_text_from_docx, 
    parse_resume_content
)

router = APIRouter(prefix="/resumes", tags=["Resumes"])

@router.post("/parse-upload", response_model=ResumeDataSchema)
async def parse_uploaded_resume(file: UploadFile = File(...)):
    filename = file.filename.lower() if file.filename else ""
    contents = await file.read()
    
    if filename.endswith(".pdf"):
        try:
            raw_text = extract_text_from_pdf(contents)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to read PDF file: {str(e)}")
    elif filename.endswith(".docx") or filename.endswith(".doc"):
        try:
            raw_text = extract_text_from_docx(contents)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to read Word document: {str(e)}")
    elif filename.endswith(".txt"):
        raw_text = contents.decode("utf-8", errors="ignore")
    else:
        raise HTTPException(
            status_code=400, 
            detail="Unsupported file format. Please upload a PDF, DOCX, or TXT file."
        )

    if not raw_text.strip():
        raise HTTPException(status_code=400, detail="The uploaded file appears to be empty or unscannable.")

    parsed_data = parse_resume_content(raw_text)
    return parsed_data

@router.post("/", response_model=ResumeResponseSchema, status_code=status.HTTP_201_CREATED)
def create_resume(
    payload: ResumeCreateSchema, 
    db: Session = Depends(get_db),
    current_user: Optional[UserModel] = Depends(get_optional_current_user)
):
    db_resume = ResumeModel(
        user_id=current_user.id if current_user else None,
        title=payload.title or "My Professional Resume",
        template_id=payload.template_id,
        accent_color=payload.accent_color,
        font_family=payload.font_family,
        data=payload.data.model_dump(),
        ats_score=0
    )
    db.add(db_resume)
    db.commit()
    db.refresh(db_resume)
    return db_resume

@router.get("/", response_model=List[ResumeResponseSchema])
def list_resumes(
    db: Session = Depends(get_db),
    current_user: Optional[UserModel] = Depends(get_optional_current_user)
):
    query = db.query(ResumeModel)
    if current_user:
        # Return all resumes created by this user
        return query.filter(ResumeModel.user_id == current_user.id).order_by(ResumeModel.updated_at.desc()).all()
    else:
        # Return guest/anonymous resumes
        return query.filter(ResumeModel.user_id == None).order_by(ResumeModel.updated_at.desc()).limit(10).all()

@router.get("/{resume_id}", response_model=ResumeResponseSchema)
def get_resume(resume_id: int, db: Session = Depends(get_db)):
    resume = db.query(ResumeModel).filter(ResumeModel.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return resume

@router.put("/{resume_id}", response_model=ResumeResponseSchema)
def update_resume(
    resume_id: int, 
    payload: ResumeUpdateSchema, 
    db: Session = Depends(get_db),
    current_user: Optional[UserModel] = Depends(get_optional_current_user)
):
    resume = db.query(ResumeModel).filter(ResumeModel.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
        
    # Verify ownership if resume belongs to a registered user
    if resume.user_id and (not current_user or resume.user_id != current_user.id):
        raise HTTPException(status_code=403, detail="You do not have permission to modify this resume.")

    # Associate with user if authenticated and not yet claimed
    if current_user and resume.user_id is None:
        resume.user_id = current_user.id

    if payload.title is not None:
        resume.title = payload.title
    if payload.template_id is not None:
        resume.template_id = payload.template_id
    if payload.accent_color is not None:
        resume.accent_color = payload.accent_color
    if payload.font_family is not None:
        resume.font_family = payload.font_family
    if payload.data is not None:
        resume.data = payload.data.model_dump()
    if payload.ats_score is not None:
        resume.ats_score = payload.ats_score
    
    resume.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(resume)
    return resume

@router.post("/{resume_id}/duplicate", response_model=ResumeResponseSchema, status_code=status.HTTP_201_CREATED)
def duplicate_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[UserModel] = Depends(get_optional_current_user)
):
    original = db.query(ResumeModel).filter(ResumeModel.id == resume_id).first()
    if not original:
        raise HTTPException(status_code=404, detail="Original resume not found")

    clone = ResumeModel(
        user_id=current_user.id if current_user else original.user_id,
        title=f"{original.title} (Copy)",
        template_id=original.template_id,
        accent_color=original.accent_color,
        font_family=original.font_family,
        data=original.data,
        ats_score=original.ats_score
    )
    db.add(clone)
    db.commit()
    db.refresh(clone)
    return clone

@router.post("/{resume_id}/claim", response_model=ResumeResponseSchema)
def claim_resume_for_user(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    resume = db.query(ResumeModel).filter(ResumeModel.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    resume.user_id = current_user.id
    db.commit()
    db.refresh(resume)
    return resume

@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resume(
    resume_id: int, 
    db: Session = Depends(get_db),
    current_user: Optional[UserModel] = Depends(get_optional_current_user)
):
    resume = db.query(ResumeModel).filter(ResumeModel.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    # If owned by user, verify ownership
    if resume.user_id and (not current_user or resume.user_id != current_user.id):
        raise HTTPException(status_code=403, detail="You do not have permission to delete this resume.")

    db.delete(resume)
    db.commit()
    return None
