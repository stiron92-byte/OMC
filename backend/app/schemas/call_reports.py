from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class CallReportsBase(BaseModel):
    call_id: int
    reporter_id: int
    reported_user_id: int
    report_type: str  # 예: 'abuse', 'spam', 'inappropriate', ...
    description: Optional[str] = None
    status: str = "pending"  # 'pending', 'reviewed', 'resolved', ...
    admin_notes: Optional[str] = None


class CallReportsCreate(CallReportsBase):
    pass


class CallReportsUpdate(BaseModel):
    report_type: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    admin_notes: Optional[str] = None


class CallReports(CallReportsBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True 