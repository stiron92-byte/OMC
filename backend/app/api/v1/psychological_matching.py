"""
심리학적 매칭 API - 유사성, 상보성, 중간선호, 라이프스타일 매칭
"""
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime
import logging

from app.database import get_db
from app.services.psychological_matching_service import PsychologicalMatchingService
from app.schemas.psychological_matching import (
    RecommendationRequest, RecommendationResponse, CandidateRecommendation,
    MatchingStatisticsResponse, SuccessResponse, ErrorResponse
)
from app.services.auth_service import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/psychological-matching", tags=["Psychological Matching"])

@router.post("/recommendations", response_model=RecommendationResponse)
def get_top_recommendations(request: RecommendationRequest, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """사용자별 상위 5명 추천"""
    try:
        # 심리학적 매칭 서비스 초기화
        matching_service = PsychologicalMatchingService(db)
        
        # 상위 추천 후보자 찾기
        recommendations = matching_service.find_top_recommendations(
            user_code=request.user_code,
            limit=request.limit,
            min_score=request.min_score
        )
        
        # 응답 형식으로 변환
        candidates = []
        for rec in recommendations:
            candidates.append(CandidateRecommendation(
                candidate_code=rec['candidate_code'],
                candidate_name=rec['candidate_name'],
                total_score=rec['total_score'],
                similarity_score=rec['similarity_score'],
                complementarity_score=rec['complementarity_score'],
                balance_score=rec['balance_score'],
                lifestyle_score=rec['lifestyle_score'],
                breakdown=rec['breakdown']
            ))
        
        return RecommendationResponse(
            user_code=request.user_code,
            candidates=candidates,
            total_count=len(candidates),
            calculated_at=datetime.now()
        )
        
    except Exception as e:
        logger.error(f"심리학적 매칭 실패: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"매칭 처리 중 오류가 발생했습니다: {str(e)}"
        )

@router.get("/statistics", response_model=MatchingStatisticsResponse)
def get_psychological_matching_statistics(db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """심리학적 매칭 통계 조회"""
    try:
        matching_service = PsychologicalMatchingService(db)
        stats = matching_service.get_matching_statistics()
        
        return MatchingStatisticsResponse(
            total_matches=stats.get("total_matches", 0),
            successful_matches=stats.get("successful_matches", 0),
            success_rate=stats.get("success_rate", 0.0),
            average_scores=stats.get("average_scores", {}),
            calculated_at=datetime.now()
        )
        
    except Exception as e:
        logger.error(f"매칭 통계 조회 실패: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"통계 조회 중 오류가 발생했습니다: {str(e)}"
        )

@router.get("/health", response_model=SuccessResponse)
def health_check(current_user: str = Depends(get_current_user)):
    """심리학적 매칭 API 헬스 체크"""
    return SuccessResponse(message="Psychological Matching API is running")

@router.get("/weights", response_model=Dict[str, float])
def get_matching_weights(db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """현재 매칭 가중치 조회"""
    try:
        matching_service = PsychologicalMatchingService(db)
        weights = matching_service._get_matching_weights()
        
        return {
            "similarity": weights.get("similarity", 0.4),
            "complementarity": weights.get("complementarity", 0.3),
            "balance": weights.get("balance", 0.2),
            "lifestyle": weights.get("lifestyle", 0.1)
        }
        
    except Exception as e:
        logger.error(f"가중치 조회 실패: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"가중치 조회 중 오류가 발생했습니다: {str(e)}"
        ) 