from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime

class UserRegisterSchema(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=150)
    password: str = Field(..., min_length=6, max_length=100)

class UserLoginSchema(BaseModel):
    email: str = Field(..., min_length=5, max_length=150)
    password: str

class OAuthLoginSchema(BaseModel):
    provider: Literal["google", "facebook"]
    email: str = Field(..., min_length=5, max_length=150)
    name: str
    provider_id: Optional[str] = None
    avatar_url: Optional[str] = None

class UserProfileUpdateSchema(BaseModel):
    name: Optional[str] = None
    avatar_url: Optional[str] = None

class UserResponseSchema(BaseModel):
    id: int
    name: str
    email: str
    provider: str
    avatar_url: Optional[str] = None
    created_at: datetime
    resumes_count: Optional[int] = 0

    class Config:
        from_attributes = True

class AuthResponseSchema(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponseSchema
