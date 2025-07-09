from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# ============================================================================
# Request Models
# ============================================================================

class RecommendationRequest(BaseModel):
    user_code: str = Field(..., description="사용자 코드")
    limit: int = Field(5, ge=1, le=20, description="추천 후보자 수 (기본값: 5)")
    min_score: float = Field(0.3, ge=0.0, le=1.0, description="최소 매칭 점수 (기본값: 0.3)")

# ============================================================================
# Response Models
# ============================================================================

class CandidateRecommendation(BaseModel):
    candidate_code: str = Field(..., description="후보자 코드")
    candidate_name: str = Field(..., description="후보자 이름")
    total_score: float = Field(..., description="종합 매칭 점수")
    similarity_score: float = Field(..., description="유사성 점수")
    complementarity_score: float = Field(..., description="상보성 점수")
    balance_score: float = Field(..., description="중간선호 점수")
    lifestyle_score: float = Field(..., description="라이프스타일 점수")
    breakdown: Dict[str, Any] = Field(..., description="세부 분석 데이터")

class RecommendationResponse(BaseModel):
    user_code: str = Field(..., description="사용자 코드")
    candidates: List[CandidateRecommendation] = Field(..., description="추천 후보자 목록")
    total_count: int = Field(..., description="총 추천 후보자 수")
    calculated_at: datetime = Field(..., description="계산 시간")

class MatchingStatisticsResponse(BaseModel):
    total_matches: int = Field(..., description="총 매칭 수")
    successful_matches: int = Field(..., description="성공한 매칭 수")
    success_rate: float = Field(..., description="매칭 성공률 (%)")
    average_scores: Dict[str, float] = Field(..., description="평균 점수")
    calculated_at: datetime = Field(..., description="계산 시간")

class SuccessResponse(BaseModel):
    message: str = Field(..., description="성공 메시지")

class ErrorResponse(BaseModel):
    detail: str = Field(..., description="오류 상세 내용")

# ============================================================================
# Detailed Analysis Models
# ============================================================================

class SimilarityBreakdown(BaseModel):
    q1: float = Field(..., description="질문 1 유사성")
    q2: float = Field(..., description="질문 2 유사성")
    q3: float = Field(..., description="질문 3 유사성")
    q4: float = Field(..., description="질문 4 유사성")
    q5: float = Field(..., description="질문 5 유사성")
    q6: float = Field(..., description="질문 6 유사성")

class ComplementarityBreakdown(BaseModel):
    q7: float = Field(..., description="질문 7 상보성")
    q8: float = Field(..., description="질문 8 상보성")
    q9: float = Field(..., description="질문 9 상보성")
    q10: float = Field(..., description="질문 10 상보성")

class BalanceBreakdownItem(BaseModel):
    sum: float = Field(..., description="두 사용자 점수 합계")
    score: float = Field(..., description="중간선호 점수")

class BalanceBreakdown(BaseModel):
    q11: BalanceBreakdownItem = Field(..., description="질문 11 중간선호")
    q12: BalanceBreakdownItem = Field(..., description="질문 12 중간선호")
    q13: BalanceBreakdownItem = Field(..., description="질문 13 중간선호")
    q14: BalanceBreakdownItem = Field(..., description="질문 14 중간선호")

class LifestyleBreakdown(BaseModel):
    q15: float = Field(..., description="질문 15 라이프스타일")
    q16: float = Field(..., description="질문 16 라이프스타일")
    q17: float = Field(..., description="질문 17 라이프스타일")
    q18: float = Field(..., description="질문 18 라이프스타일")
    q19: float = Field(..., description="질문 19 라이프스타일")
    q20: float = Field(..., description="질문 20 라이프스타일")

class DetailedBreakdown(BaseModel):
    similarity: SimilarityBreakdown = Field(..., description="유사성 세부 분석")
    complementarity: ComplementarityBreakdown = Field(..., description="상보성 세부 분석")
    balance: BalanceBreakdown = Field(..., description="중간선호 세부 분석")
    lifestyle: LifestyleBreakdown = Field(..., description="라이프스타일 세부 분석")

class DetailedCandidateRecommendation(BaseModel):
    candidate_code: str = Field(..., description="후보자 코드")
    candidate_name: str = Field(..., description="후보자 이름")
    total_score: float = Field(..., description="종합 매칭 점수")
    similarity_score: float = Field(..., description="유사성 점수")
    complementarity_score: float = Field(..., description="상보성 점수")
    balance_score: float = Field(..., description="중간선호 점수")
    lifestyle_score: float = Field(..., description="라이프스타일 점수")
    breakdown: DetailedBreakdown = Field(..., description="세부 분석 데이터")

# ============================================================================
# Configuration Models
# ============================================================================

class MatchingWeightsConfig(BaseModel):
    similarity: float = Field(0.4, ge=0.0, le=1.0, description="유사성 가중치")
    complementarity: float = Field(0.3, ge=0.0, le=1.0, description="상보성 가중치")
    balance: float = Field(0.2, ge=0.0, le=1.0, description="중간선호 가중치")
    lifestyle: float = Field(0.1, ge=0.0, le=1.0, description="라이프스타일 가중치")

class BalanceConfig(BaseModel):
    target: float = Field(10.0, description="목표 합계")
    tolerance: float = Field(2.0, description="허용 오차")

class PsychologicalMatchingConfig(BaseModel):
    weights: MatchingWeightsConfig = Field(..., description="매칭 가중치")
    balance: BalanceConfig = Field(..., description="중간선호 설정")
    cache_ttl: int = Field(3600, description="캐시 TTL (초)")

# ============================================================================
# Utility Models
# ============================================================================

class VectorAnalysis(BaseModel):
    user_vector: List[float] = Field(..., description="사용자 벡터")
    candidate_vector: List[float] = Field(..., description="후보자 벡터")
    similarity: float = Field(..., description="유사도")
    complementarity: float = Field(..., description="상보성")
    balance: float = Field(..., description="중간선호")
    lifestyle: float = Field(..., description="라이프스타일")

class MatchingComparison(BaseModel):
    user_code: str = Field(..., description="사용자 코드")
    candidate_code: str = Field(..., description="후보자 코드")
    analysis: VectorAnalysis = Field(..., description="벡터 분석")
    total_score: float = Field(..., description="종합 점수")
    rank: int = Field(..., description="순위") 