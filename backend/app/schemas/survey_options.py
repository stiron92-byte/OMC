from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class SurveyOptionBase(BaseModel):
    question_id: int = Field(..., description="질문 ID")
    option_text: str = Field(..., description="옵션 텍스트")
    option_value: str = Field(..., description="옵션 값")
    order_number: int = Field(..., description="옵션 순서")
    score: Optional[int] = Field(None, description="옵션 점수")
    is_correct: Optional[bool] = Field(None, description="정답 여부")
    is_active: bool = Field(True, description="활성 상태")


class SurveyOptionCreate(SurveyOptionBase):
    pass


class SurveyOptionUpdate(BaseModel):
    option_text: Optional[str] = Field(None, description="옵션 텍스트")
    option_value: Optional[str] = Field(None, description="옵션 값")
    order_number: Optional[int] = Field(None, description="옵션 순서")
    score: Optional[int] = Field(None, description="옵션 점수")
    is_correct: Optional[bool] = Field(None, description="정답 여부")
    is_active: Optional[bool] = Field(None, description="활성 상태")


class SurveyOptionInDB(SurveyOptionBase):
    id: int = Field(..., description="옵션 ID")
    created_at: datetime = Field(..., description="생성 시간")
    updated_at: datetime = Field(..., description="수정 시간")

    class Config:
        from_attributes = True


class SurveyOption(SurveyOptionInDB):
    pass 