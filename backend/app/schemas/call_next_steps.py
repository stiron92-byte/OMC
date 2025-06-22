from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class CallNextStepsBase(BaseModel):
    call_id: int
    user_id: int
    next_step: str  # 예: 'request_meeting', 'end', 'report', ...
    status: str = "pending"  # 'pending', 'completed', ...
    notes: Optional[str] = None


class CallNextStepsCreate(CallNextStepsBase):
    pass


class CallNextStepsUpdate(BaseModel):
    next_step: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None


class CallNextSteps(CallNextStepsBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True 