from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class UserIdealPreferencesBase(BaseModel):
    user_id: int = Field(..., description="사용자 ID")
    age_min: Optional[int] = Field(None, description="최소 나이")
    age_max: Optional[int] = Field(None, description="최대 나이")
    height_min: Optional[int] = Field(None, description="최소 키")
    height_max: Optional[int] = Field(None, description="최대 키")
    location: Optional[str] = Field(None, description="선호 지역")
    education: Optional[str] = Field(None, description="선호 학력")
    job: Optional[str] = Field(None, description="선호 직업")
    personality_type: Optional[str] = Field(None, description="선호 성격 유형")
    interests: Optional[str] = Field(None, description="선호 관심사")
    is_active: bool = Field(True, description="활성 상태")

class UserIdealPreferencesCreate(UserIdealPreferencesBase):
    pass

class UserIdealPreferencesUpdate(BaseModel):
    age_min: Optional[int] = Field(None, description="최소 나이")
    age_max: Optional[int] = Field(None, description="최대 나이")
    height_min: Optional[int] = Field(None, description="최소 키")
    height_max: Optional[int] = Field(None, description="최대 키")
    location: Optional[str] = Field(None, description="선호 지역")
    education: Optional[str] = Field(None, description="선호 학력")
    job: Optional[str] = Field(None, description="선호 직업")
    personality_type: Optional[str] = Field(None, description="선호 성격 유형")
    interests: Optional[str] = Field(None, description="선호 관심사")
    is_active: Optional[bool] = Field(None, description="활성 상태")

class UserIdealPreferencesInDB(UserIdealPreferencesBase):
    id: int = Field(..., description="이상형 선호도 ID")
    created_at: datetime = Field(..., description="생성 시간")
    updated_at: datetime = Field(..., description="수정 시간")

    class Config:
        from_attributes = True

class UserIdealPreferences(UserIdealPreferencesInDB):
    pass 