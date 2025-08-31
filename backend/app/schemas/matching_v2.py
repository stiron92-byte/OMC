from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

class MatchingStatus(str, Enum):
    SEARCHING = "searching"
    WAITING_RESPONSE = "waiting_response"
    MATCHED = "matched"
    COMPLETED = "completed"
    FAILED = "failed"
    NO_CANDIDATES = "no_candidates"

class CandidateResponse(str, Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"

class PlaceType(str, Enum):
    NAVER_PLACE = "naver_place"
    USER_PREFERENCE = "user_preference"

class PlaceStatus(str, Enum):
    PROPOSED = "proposed"
    SELECTED = "selected"
    CONFIRMED = "confirmed"

# 매칭 시작 요청
class MatchingStartRequest(BaseModel):
    max_candidates: int = Field(default=5, ge=1, le=10, description="최대 후보자 수")
    min_score: float = Field(default=0.3, ge=0.0, le=1.0, description="최소 매칭 점수")

# 매칭 시작 응답
class MatchingStartResponse(BaseModel):
    success: bool
    matching_id: Optional[str] = None
    candidates_count: Optional[int] = None
    message: str
    expires_in_hours: int = 72

# 매칭 응답 요청
class MatchingResponseRequest(BaseModel):
    matching_id: str = Field(..., description="매칭 ID")
    response: CandidateResponse = Field(..., description="응답: accepted 또는 rejected")
    rejection_reason: Optional[str] = Field(None, description="거절 이유 (선택사항)")

# 매칭 응답 응답
class MatchingResponseResponse(BaseModel):
    success: bool
    message: str
    next_status: Optional[str] = None

# 매칭 상태 조회 응답
class MatchingStatusResponse(BaseModel):
    success: bool
    matching_id: str
    status: MatchingStatus
    requester_code: str
    matched_user_code: Optional[str] = None
    candidates: Optional[List[Dict[str, Any]]] = None
    expires_at: datetime
    created_at: datetime
    updated_at: datetime

# 매칭된 상대방 프로필 응답
class MatchedUserProfile(BaseModel):
    user_code: str
    name: str
    age: int
    gender: str
    location: str
    has_profile_image: bool
    profile_image_url: Optional[str] = None

# 매칭된 상대방 조회 응답
class MatchedUserResponse(BaseModel):
    success: bool
    matched_user: Optional[MatchedUserProfile] = None
    message: str

# 장소 정보
class PlaceInfo(BaseModel):
    place_name: str
    place_address: str
    place_type: PlaceType
    place_id_naver: Optional[str] = None
    place_phone: Optional[str] = None
    place_url: Optional[str] = None
    latitude: Optional[str] = None
    longitude: Optional[str] = None

# 장소 제안 요청
class PlaceProposalRequest(BaseModel):
    matching_id: str
    places: List[PlaceInfo] = Field(..., min_items=1, max_items=4, description="제안할 장소들 (최대 4개)")
    available_dates: List[str] = Field(..., min_items=1, description="가능한 날짜들 (YYYY-MM-DD 형식)")

# 장소 제안 응답
class PlaceProposalResponse(BaseModel):
    success: bool
    message: str
    places_count: int

# 장소 조회 응답
class PlaceInfoResponse(BaseModel):
    success: bool
    places: List[PlaceInfo]
    available_dates: List[str]
    message: str

# 장소 선택 요청
class PlaceSelectionRequest(BaseModel):
    matching_id: str
    place_id: int
    selected_date: str = Field(..., description="선택한 날짜 (YYYY-MM-DD)")
    selected_time: str = Field(..., description="선택한 시간 (HH:MM)")

# 장소 선택 응답
class PlaceSelectionResponse(BaseModel):
    success: bool
    message: str

# 매칭 완료 요청
class MatchingCompleteRequest(BaseModel):
    matching_id: str
    final_place_id: Optional[int] = None
    final_date: Optional[str] = None
    final_time: Optional[str] = None
    coordination_message: Optional[str] = None

# 매칭 완료 응답
class MatchingCompleteResponse(BaseModel):
    success: bool
    message: str

# 사용자별 매칭 목록 조회 응답
class UserMatchingListResponse(BaseModel):
    success: bool
    matchings: List[Dict[str, Any]]
    message: str

# 에러 응답
class ErrorResponse(BaseModel):
    success: bool = False
    error: str
    detail: Optional[str] = None
