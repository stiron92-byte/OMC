from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class UserSurveyAnswersBase(BaseModel):
    user_id: int
    question_id: int
    answer_text: Optional[str] = None
    option_id: Optional[int] = None
    value: Optional[str] = None


class UserSurveyAnswersCreate(UserSurveyAnswersBase):
    pass


class UserSurveyAnswersUpdate(BaseModel):
    answer_text: Optional[str] = None
    option_id: Optional[int] = None
    value: Optional[str] = None


class UserSurveyAnswers(UserSurveyAnswersBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True 