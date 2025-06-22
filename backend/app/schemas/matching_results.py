from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MatchingResultsBase(BaseModel):
    user_id: int
    matched_user_id: int
    match_score: float
    match_status: str  # 예: 'pending', 'accepted', 'rejected', 'expired', ...
    matched_at: Optional[datetime] = None
    notes: Optional[str] = None


class MatchingResultsCreate(MatchingResultsBase):
    pass


class MatchingResultsUpdate(BaseModel):
    match_score: Optional[float] = None
    match_status: Optional[str] = None
    matched_at: Optional[datetime] = None
    notes: Optional[str] = None


class MatchingResults(MatchingResultsBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True 