from pydantic import BaseModel
from typing import Dict, Any, List, Optional
from datetime import datetime

class MatchRequest(BaseModel):
    limit: int = 10
    min_match_score: float = 0.5

class MatchResponse(BaseModel):
    user_id: int
    match_score: float
    compatibility: Dict[str, float]

# 향상된 매칭 시스템용 스키마들
class MatchingRequestSchema(BaseModel):
    """매칭 요청 스키마"""
    max_candidates: Optional[int] = 5
    min_score: Optional[float] = 0.3

class MatchingResponseSchema(BaseModel):
    """매칭 응답 스키마"""
    matching_id: str
    response: str  # "accept" or "reject"

class RequesterDecisionSchema(BaseModel):
    """요청자 결정 스키마"""
    matching_id: str
    candidate_code: str
    decision: str  # "accept" or "reject"

class EnhancedMatchingStartResponse(BaseModel):
    """향상된 매칭 시작 응답"""
    success: bool
    matching_id: str
    candidates_count: int
    message: str
    expires_in_hours: int

class SessionStatusResponse(BaseModel):
    """세션 상태 응답"""
    matching_id: str
    status: str
    round: int
    total_candidates: int
    responded_count: int
    accepted_count: int
    current_match_candidate: Optional[str]
    created_at: str
    expires_at: str
    candidate_responses: Dict[str, Any]
    accepted_queue: List[Dict[str, Any]]

class CandidateInfo(BaseModel):
    """후보자 정보"""
    candidate_code: str
    name: str
    age: int
    gender: str
    location: str
    match_score: float

class MatchingCandidatesResponse(BaseModel):
    """매칭 후보자 목록 응답"""
    user_code: str
    candidates: List[CandidateInfo]
    total_candidates: int
    search_timestamp: str

class MatchedProfileResponse(BaseModel):
    """매칭 성사 시 상대방 프로필 응답"""
    success: bool
    matching_id: str
    partner_profile: Dict[str, Any]
    matched_at: Optional[str] = None 