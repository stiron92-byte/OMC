from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum

class CallStatusEnum(str, Enum):
    SCHEDULED = "scheduled"
    COMPLETED = "completed"
    ENDED_BY_USER = "ended_by_user"

class NextActionEnum(str, Enum):
    PENDING = "pending"
    MATCH_REQUESTED = "match_requested"
    REVIEW_WRITTEN = "review_written"
    SKIPPED = "skipped"

class RandomCallsBase(BaseModel):
    user1_code: str
    user2_code: str
    scheduled_time: datetime
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    ended_by_user_code: Optional[str] = None
    call_status: CallStatusEnum = CallStatusEnum.SCHEDULED
    next_action: NextActionEnum = NextActionEnum.PENDING

class RandomCallsCreate(RandomCallsBase):
    call_id: str

class RandomCallsUpdate(BaseModel):
    scheduled_time: Optional[datetime] = None
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    ended_by_user_code: Optional[str] = None
    call_status: Optional[CallStatusEnum] = None
    next_action: Optional[NextActionEnum] = None

class RandomCalls(RandomCallsBase):
    call_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# 랜덤 매칭 요청 스키마
class RandomMatchingRequest(BaseModel):
    max_wait_minutes: Optional[int] = 5
    preferred_age_range: Optional[dict] = None
    preferred_location: Optional[str] = None

class RandomMatchingResponse(BaseModel):
    success: bool
    message: str
    call_id: Optional[str] = None
    partner_info: Optional[dict] = None
    estimated_wait_time: Optional[int] = None
    # WebRTC 연결 정보
    janus_session_id: Optional[str] = None
    room_id: Optional[int] = None
    websocket_url: Optional[str] = None

# 통화 상태 업데이트 스키마
class CallStatusUpdate(BaseModel):
    call_id: str
    status: CallStatusEnum
    ended_by_user_code: Optional[str] = None 