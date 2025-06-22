from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class DecisionType(str, Enum):
    ACCEPT = "accept"
    REJECT = "reject"
    PENDING = "pending"


class UserDecisionBase(BaseModel):
    user_id: int = Field(..., description="사용자 ID")
    target_user_id: int = Field(..., description="대상 사용자 ID")
    decision_type: DecisionType = Field(..., description="결정 타입 (accept/reject/pending)")
    decision_reason: Optional[str] = Field(None, description="결정 이유")
    is_active: bool = Field(True, description="활성 상태")


class UserDecisionCreate(UserDecisionBase):
    pass


class UserDecisionUpdate(BaseModel):
    decision_type: Optional[DecisionType] = Field(None, description="결정 타입")
    decision_reason: Optional[str] = Field(None, description="결정 이유")
    is_active: Optional[bool] = Field(None, description="활성 상태")


class UserDecisionInDB(UserDecisionBase):
    id: int = Field(..., description="결정 ID")
    created_at: datetime = Field(..., description="생성 시간")
    updated_at: datetime = Field(..., description="수정 시간")

    class Config:
        from_attributes = True


class UserDecision(UserDecisionInDB):
    pass 