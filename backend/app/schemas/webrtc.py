from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime

class WebRTCMessage(BaseModel):
    type: str
    session_id: Optional[str] = None
    user_id: Optional[int] = None
    data: Optional[Dict[str, Any]] = None

class IncomingCallMessage(BaseModel):
    type: str = "incoming_call"
    session_id: str
    partner_user_code: str
    partner_name: str
    partner_avatar: Optional[str] = None

class OfferMessage(BaseModel):
    type: str = "offer"
    session_id: str
    sdp: str
    user_code: str

class AnswerMessage(BaseModel):
    type: str = "answer"
    session_id: str
    sdp: str
    user_code: str

class ICECandidateMessage(BaseModel):
    type: str = "ice_candidate"
    session_id: str
    candidate: Dict[str, Any]
    user_code: str

class CallEndMessage(BaseModel):
    type: str = "call_end"
    session_id: str
    reason: str = "user_ended"

class CallSessionResponse(BaseModel):
    id: int
    session_id: str
    user_man: str
    user_woman: str
    status: str
    start_time: datetime
    end_time: Optional[datetime] = None
    duration_seconds: Optional[int] = None
    recording_url: Optional[str] = None
    stt_text: Optional[str] = None
    
    class Config:
        from_attributes = True

class CallLogResponse(BaseModel):
    id: int
    call_session_id: int
    user_code: str
    event_type: str
    event_data: Optional[str] = None
    timestamp: datetime
    
    class Config:
        from_attributes = True 