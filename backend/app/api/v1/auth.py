from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.core.database import get_db
from app.core.security import hash_password, verify_password, create_access_token
from app.core.deps import get_current_user
from app.models.user import UserModel
from app.models.resume import ResumeModel
from app.schemas.auth import (
    UserRegisterSchema,
    UserLoginSchema,
    OAuthLoginSchema,
    UserResponseSchema,
    AuthResponseSchema,
    UserProfileUpdateSchema
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

def _format_user_response(user: UserModel, db: Session) -> UserResponseSchema:
    count = db.query(ResumeModel).filter(ResumeModel.user_id == user.id).count()
    return UserResponseSchema(
        id=user.id,
        name=user.name,
        email=user.email,
        provider=user.provider,
        avatar_url=user.avatar_url,
        created_at=user.created_at,
        resumes_count=count
    )

@router.post("/register", response_model=AuthResponseSchema, status_code=status.HTTP_201_CREATED)
def register_user(payload: UserRegisterSchema, db: Session = Depends(get_db)):
    email_clean = payload.email.strip().lower()
    
    existing = db.query(UserModel).filter(UserModel.email == email_clean).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists. Please log in."
        )
    
    hashed = hash_password(payload.password)
    user = UserModel(
        name=payload.name.strip(),
        email=email_clean,
        hashed_password=hashed,
        provider="email"
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id)
    return AuthResponseSchema(
        access_token=token,
        user=_format_user_response(user, db)
    )

@router.post("/login", response_model=AuthResponseSchema)
def login_user(payload: UserLoginSchema, db: Session = Depends(get_db)):
    email_clean = payload.email.strip().lower()
    user = db.query(UserModel).filter(UserModel.email == email_clean).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )
    
    if not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"This account was registered using {user.provider.capitalize()}. Please sign in with {user.provider.capitalize()}."
        )
    
    if not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )
    
    token = create_access_token(user.id)
    return AuthResponseSchema(
        access_token=token,
        user=_format_user_response(user, db)
    )

@router.post("/oauth", response_model=AuthResponseSchema)
def oauth_login(payload: OAuthLoginSchema, db: Session = Depends(get_db)):
    """
    Seamless social sign-in for Google and Facebook accounts.
    Authenticates existing users or provisions a new profile instantly.
    """
    email_clean = payload.email.strip().lower()
    user = db.query(UserModel).filter(UserModel.email == email_clean).first()
    
    if user:
        # Existing user - update avatar or OAuth details if provided
        if payload.avatar_url and not user.avatar_url:
            user.avatar_url = payload.avatar_url
        if payload.provider_id and not user.provider_id:
            user.provider_id = payload.provider_id
        db.commit()
        db.refresh(user)
    else:
        # New social user
        user = UserModel(
            name=payload.name.strip(),
            email=email_clean,
            provider=payload.provider,
            provider_id=payload.provider_id,
            avatar_url=payload.avatar_url
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    
    token = create_access_token(user.id)
    return AuthResponseSchema(
        access_token=token,
        user=_format_user_response(user, db)
    )

@router.get("/me", response_model=UserResponseSchema)
def get_current_user_profile(
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return _format_user_response(current_user, db)

@router.put("/profile", response_model=UserResponseSchema)
def update_profile(
    payload: UserProfileUpdateSchema,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if payload.name:
        current_user.name = payload.name.strip()
    if payload.avatar_url is not None:
        current_user.avatar_url = payload.avatar_url
    db.commit()
    db.refresh(current_user)
    return _format_user_response(current_user, db)
