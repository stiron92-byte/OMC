from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class QuestionType(str, Enum):
    MULTIPLE_CHOICE = "multiple_choice"
    SINGLE_CHOICE = "single_choice"
    TEXT = "text"
    RATING = "rating"
    SCALE = "scale"


class SurveyCategory(str, Enum):
    PERSONALITY = "personality"
    PREFERENCES = "preferences"
    LIFESTYLE = "lifestyle"
    VALUES = "values"
    RELATIONSHIP = "relationship"


class SurveyQuestionBase(BaseModel):
    question_text: str = Field(..., description="질문 텍스트")
    question_type: QuestionType = Field(..., description="질문 타입")
    category: SurveyCategory = Field(..., description="설문 카테고리")
    order_number: int = Field(..., description="질문 순서")
    is_required: bool = Field(True, description="필수 여부")
    description: Optional[str] = Field(None, description="질문 설명")
    min_value: Optional[int] = Field(None, description="최소값")
    max_value: Optional[int] = Field(None, description="최대값")
    is_active: bool = Field(True, description="활성 상태")


class SurveyQuestionCreate(SurveyQuestionBase):
    pass


class SurveyQuestionUpdate(BaseModel):
    question_text: Optional[str] = Field(None, description="질문 텍스트")
    question_type: Optional[QuestionType] = Field(None, description="질문 타입")
    category: Optional[SurveyCategory] = Field(None, description="설문 카테고리")
    order_number: Optional[int] = Field(None, description="질문 순서")
    is_required: Optional[bool] = Field(None, description="필수 여부")
    description: Optional[str] = Field(None, description="질문 설명")
    min_value: Optional[int] = Field(None, description="최소값")
    max_value: Optional[int] = Field(None, description="최대값")
    is_active: Optional[bool] = Field(None, description="활성 상태")


class SurveyQuestionInDB(SurveyQuestionBase):
    id: int = Field(..., description="질문 ID")
    created_at: datetime = Field(..., description="생성 시간")
    updated_at: datetime = Field(..., description="수정 시간")

    class Config:
        from_attributes = True


class SurveyQuestion(SurveyQuestionInDB):
    pass 