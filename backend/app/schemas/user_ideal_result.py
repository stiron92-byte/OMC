from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class UserIdealResultBase(BaseModel):
    user_id: int = Field(..., description="사용자 ID")
    ideal_type: str = Field(..., description="이상형 타입")
    ideal_score: float = Field(..., description="이상형 점수")
    ideal_description: Optional[str] = Field(None, description="이상형 설명")
    is_active: bool = Field(True, description="활성 상태")


class UserIdealResultCreate(UserIdealResultBase):
    pass


class UserIdealResultUpdate(BaseModel):
    ideal_type: Optional[str] = Field(None, description="이상형 타입")
    ideal_score: Optional[float] = Field(None, description="이상형 점수")
    ideal_description: Optional[str] = Field(None, description="이상형 설명")
    is_active: Optional[bool] = Field(None, description="활성 상태")


class UserIdealResultInDB(UserIdealResultBase):
    id: int = Field(..., description="이상형 결과 ID")
    created_at: datetime = Field(..., description="생성 시간")
    updated_at: datetime = Field(..., description="수정 시간")

    class Config:
        from_attributes = True


class UserIdealResult(UserIdealResultInDB):
    pass 