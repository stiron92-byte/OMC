from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class RandomCallsBase(BaseModel):
    caller_id: int
    receiver_id: int
    call_status: str  # 'pending', 'accepted', 'rejected', 'completed', 'missed' 등
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    duration_seconds: Optional[int] = None
    call_type: Optional[str] = None  # 예: 'video', 'audio'
    notes: Optional[str] = None


class RandomCallsCreate(RandomCallsBase):
    pass


class RandomCallsUpdate(BaseModel):
    call_status: Optional[str] = None
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    duration_seconds: Optional[int] = None
    call_type: Optional[str] = None
    notes: Optional[str] = None


class RandomCalls(RandomCallsBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True 