from pydantic import BaseModel, Field
from typing import Optional

class UserProfileBase(BaseModel):
    height: Optional[int] = Field(None, description="키")
    weight: Optional[int] = Field(None, description="몸무게")
    family_status: Optional[str] = Field(None, description="가족 상태")
    has_children: Optional[bool] = Field(None, description="자녀 유무")
    religion: Optional[str] = Field(None, description="종교")
    drinking: Optional[str] = Field(None, description="음주 여부")
    smoking: Optional[str] = Field(None, description="흡연 여부")
    marital_status: Optional[str] = Field(None, description="결혼 상태")

class UserProfileCreate(UserProfileBase):
    user_id: int = Field(..., description="사용자 ID")

class UserProfileUpdate(UserProfileBase):
    pass

class UserProfileInDB(UserProfileBase):
    id: int = Field(..., description="프로필 ID")
    user_id: int = Field(..., description="사용자 ID")

    class Config:
        from_attributes = True

class UserProfile(UserProfileInDB):
    pass 