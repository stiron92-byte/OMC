"""
1:1 매칭 API - 우선순위 → 기본정보 → 성격 매칭
"""
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import logging

from app.database import get_db
from app.services.oneonone_matching_service import OneOnOneMatchingService
from app.schemas.flexible_survey import (
    MatchingRequest, MatchingCandidatesResponse, MatchingResultResponse,
    SuccessResponse, ErrorResponse
)
from app.services.auth_service import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/oneonone-matching", tags=["OneOnOne Matching"])

@router.post("/find-matches", response_model=MatchingCandidatesResponse)
def find_oneonone_matches(matching_request: MatchingRequest, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """1:1 매칭 후보자 찾기"""
    try:
        # 1:1 매칭 서비스 초기화
        matching_service = OneOnOneMatchingService(db)
        
        # 매칭 후보자 찾기
        matches = matching_service.find_matches(
            user_code=matching_request.user_code,
            limit=matching_request.max_candidates,
            min_score=matching_request.min_score
        )
        
        # 응답 형식으로 변환
        candidates = []
        for match in matches:
            candidates.append(MatchingResultResponse(
                candidate_code=match['candidate_code'],
                total_score=match['total_score'],
                preference_score=match.get('priority_bonus', 0.0),
                personality_score=match.get('personality_score', 0.0),
                category_breakdown=match.get('category_breakdown', {})
            ))
        
        return MatchingCandidatesResponse(
            user_code=matching_request.user_code,
            candidates=candidates,
            total_count=len(candidates)
        )
        
    except Exception as e:
        logger.error(f"1:1 매칭 실패: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"매칭 처리 중 오류가 발생했습니다: {str(e)}"
        )

@router.get("/statistics", response_model=dict)
def get_oneonone_matching_statistics(db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """1:1 매칭 통계 조회"""
    try:
        matching_service = OneOnOneMatchingService(db)
        return matching_service.get_matching_statistics()
        
    except Exception as e:
        logger.error(f"매칭 통계 조회 실패: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"통계 조회 중 오류가 발생했습니다: {str(e)}"
        )

@router.get("/health", response_model=SuccessResponse)
def health_check(current_user: str = Depends(get_current_user)):
    """1:1 매칭 API 헬스 체크"""
    return SuccessResponse(message="OneOnOne Matching API is running") 