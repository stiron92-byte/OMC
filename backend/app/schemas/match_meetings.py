from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MatchMeetingsBase(BaseModel):
    user_id: int
    matched_user_id: int
    meeting_status: str  # 예: 'pending', 'confirmed', 'cancelled', 'completed', ...
    scheduled_at: Optional[datetime] = None
    location: Optional[str] = None
    notes: Optional[str] = None


class MatchMeetingsCreate(MatchMeetingsBase):
    pass


class MatchMeetingsUpdate(BaseModel):
    meeting_status: Optional[str] = None
    scheduled_at: Optional[datetime] = None
    location: Optional[str] = None
    notes: Optional[str] = None


class MatchMeetings(MatchMeetingsBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True 