from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class TicketStatus(str, Enum):
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"
    CLOSED = "closed"
    CANCELLED = "cancelled"


class TicketPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


class TicketCategory(str, Enum):
    TECHNICAL = "technical"
    BILLING = "billing"
    ACCOUNT = "account"
    FEATURE_REQUEST = "feature_request"
    BUG_REPORT = "bug_report"
    GENERAL = "general"


class SupportTicketBase(BaseModel):
    user_id: int = Field(..., description="사용자 ID")
    title: str = Field(..., description="티켓 제목")
    description: str = Field(..., description="티켓 설명")
    category: TicketCategory = Field(..., description="티켓 카테고리")
    priority: TicketPriority = Field(TicketPriority.MEDIUM, description="우선순위")
    status: TicketStatus = Field(TicketStatus.OPEN, description="티켓 상태")
    assigned_to: Optional[int] = Field(None, description="담당자 ID")
    resolution: Optional[str] = Field(None, description="해결 방법")
    is_active: bool = Field(True, description="활성 상태")


class SupportTicketCreate(SupportTicketBase):
    pass


class SupportTicketUpdate(BaseModel):
    title: Optional[str] = Field(None, description="티켓 제목")
    description: Optional[str] = Field(None, description="티켓 설명")
    category: Optional[TicketCategory] = Field(None, description="티켓 카테고리")
    priority: Optional[TicketPriority] = Field(None, description="우선순위")
    status: Optional[TicketStatus] = Field(None, description="티켓 상태")
    assigned_to: Optional[int] = Field(None, description="담당자 ID")
    resolution: Optional[str] = Field(None, description="해결 방법")
    is_active: Optional[bool] = Field(None, description="활성 상태")


class SupportTicketInDB(SupportTicketBase):
    id: int = Field(..., description="티켓 ID")
    created_at: datetime = Field(..., description="생성 시간")
    updated_at: datetime = Field(..., description="수정 시간")

    class Config:
        from_attributes = True


class SupportTicket(SupportTicketInDB):
    pass 