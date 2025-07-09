from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

# ============================================================================
# Enums
# ============================================================================

class QuestionType(str, Enum):
    SELF = "self"
    OTHER = "other"

class MatchingType(str, Enum):
    PREFERENCE = "preference"
    PERSONALITY = "personality"
    BOTH = "both"

class MatchType(str, Enum):
    SCHEDULED = "scheduled"
    RANDOM = "random"
    PREFERENCE = "preference"

# ============================================================================
# Base Models
# ============================================================================

class SurveyCategoryBase(BaseModel):
    category_name: str = Field(..., description="카테고리명")
    description: Optional[str] = Field(None, description="카테고리 설명")
    weight: float = Field(1.0, ge=0.0, le=5.0, description="카테고리 가중치")
    is_active: bool = Field(True, description="활성화 여부")

class SurveyQuestionBase(BaseModel):
    content: str = Field(..., description="질문 내용")
    category_id: int = Field(..., description="카테고리 ID")
    question_type: QuestionType = Field(..., description="질문 타입 (self/other)")
    question_order: int = Field(..., description="질문 순서")
    is_active: bool = Field(True, description="활성화 여부")

class SurveyOptionBase(BaseModel):
    content: str = Field(..., description="선택지 내용")
    score: int = Field(..., ge=1, le=3, description="선택지 점수 (1-3)")
    option_order: int = Field(..., description="선택지 순서")
    is_active: bool = Field(True, description="활성화 여부")

class SurveyQuestionWeightBase(BaseModel):
    weight: float = Field(1.0, ge=0.0, le=5.0, description="질문 가중치")
    matching_type: MatchingType = Field(MatchingType.BOTH, description="매칭 타입")

class ChoiceCompatibilityBase(BaseModel):
    choice_a: str = Field(..., description="선택지 A")
    choice_b: str = Field(..., description="선택지 B")
    compatibility_score: float = Field(..., ge=0.0, le=1.0, description="호환성 점수")

class UserSurveyAnswerBase(BaseModel):
    question_id: int = Field(..., description="질문 ID")
    option_id: int = Field(..., description="선택지 ID")

class MatchingScoreBase(BaseModel):
    user_code: str = Field(..., description="사용자 코드")
    candidate_code: str = Field(..., description="후보자 코드")
    preference_score: float = Field(..., ge=0.0, le=1.0, description="선호도 점수")
    personality_score: float = Field(..., ge=0.0, le=1.0, description="성격 점수")
    total_score: float = Field(..., ge=0.0, le=1.0, description="총점")
    score_breakdown: Optional[Dict[str, Any]] = Field(None, description="점수 세부 내역")

class MatchingAnalyticsBase(BaseModel):
    user_code: str = Field(..., description="사용자 코드")
    candidate_code: str = Field(..., description="후보자 코드")
    match_type: MatchType = Field(..., description="매칭 타입")
    preference_score: float = Field(..., ge=0.0, le=1.0, description="선호도 점수")
    personality_score: float = Field(..., ge=0.0, le=1.0, description="성격 점수")
    total_score: float = Field(..., ge=0.0, le=1.0, description="총점")
    was_matched: bool = Field(False, description="실제 매칭 성공 여부")
    call_duration: int = Field(0, ge=0, description="통화 시간 (초)")
    user_rating: int = Field(0, ge=0, le=5, description="사용자 평가 (1-5)")
    match_success_reason: Optional[str] = Field(None, description="매칭 성공 이유")

# ============================================================================
# Create Models
# ============================================================================

class SurveyCategoryCreate(SurveyCategoryBase):
    pass

class SurveyQuestionCreate(SurveyQuestionBase):
    pass

class SurveyOptionCreate(SurveyOptionBase):
    pass

class SurveyQuestionWeightCreate(SurveyQuestionWeightBase):
    question_id: int = Field(..., description="질문 ID")

class ChoiceCompatibilityCreate(BaseModel):
    question_id: int = Field(..., description="질문 ID")
    compatibility_matrix: List[ChoiceCompatibilityBase] = Field(..., description="호환성 매트릭스")

class UserSurveyAnswerCreate(BaseModel):
    user_code: str = Field(..., description="사용자 코드")
    answers: List[UserSurveyAnswerBase] = Field(..., description="답변 목록")

class MatchingScoreCreate(MatchingScoreBase):
    expires_at: datetime = Field(..., description="캐시 만료 시간")

class MatchingAnalyticsCreate(MatchingAnalyticsBase):
    pass

# ============================================================================
# Update Models
# ============================================================================

class SurveyCategoryUpdate(BaseModel):
    category_name: Optional[str] = Field(None, description="카테고리명")
    description: Optional[str] = Field(None, description="카테고리 설명")
    weight: Optional[float] = Field(None, ge=0.0, le=5.0, description="카테고리 가중치")
    is_active: Optional[bool] = Field(None, description="활성화 여부")

class SurveyQuestionUpdate(BaseModel):
    content: Optional[str] = Field(None, description="질문 내용")
    category_id: Optional[int] = Field(None, description="카테고리 ID")
    question_type: Optional[QuestionType] = Field(None, description="질문 타입")
    question_order: Optional[int] = Field(None, description="질문 순서")
    is_active: Optional[bool] = Field(None, description="활성화 여부")

class SurveyOptionUpdate(BaseModel):
    content: Optional[str] = Field(None, description="선택지 내용")
    score: Optional[int] = Field(None, ge=1, le=3, description="선택지 점수")
    option_order: Optional[int] = Field(None, description="선택지 순서")
    is_active: Optional[bool] = Field(None, description="활성화 여부")

class SurveyQuestionWeightUpdate(BaseModel):
    weight: Optional[float] = Field(None, ge=0.0, le=5.0, description="질문 가중치")
    matching_type: Optional[MatchingType] = Field(None, description="매칭 타입")

class ChoiceCompatibilityUpdate(BaseModel):
    compatibility_score: float = Field(..., ge=0.0, le=1.0, description="호환성 점수")

# ============================================================================
# Response Models
# ============================================================================

class SurveyCategoryResponse(SurveyCategoryBase):
    category_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class SurveyOptionResponse(SurveyOptionBase):
    option_id: int
    question_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class SurveyQuestionResponse(SurveyQuestionBase):
    question_id: int
    options: List[SurveyOptionResponse] = Field(default_factory=list, description="질문의 선택지 목록")
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class SurveyQuestionWeightResponse(SurveyQuestionWeightBase):
    weight_id: int
    question_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ChoiceCompatibilityResponse(ChoiceCompatibilityBase):
    compatibility_id: int
    question_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class UserSurveyAnswerResponse(UserSurveyAnswerBase):
    answer_id: int
    user_code: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class MatchingScoreResponse(MatchingScoreBase):
    cache_id: int
    calculated_at: datetime
    expires_at: datetime

    class Config:
        from_attributes = True

class MatchingAnalyticsResponse(MatchingAnalyticsBase):
    analytics_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# ============================================================================
# Special Response Models
# ============================================================================

class SurveyWithOptionsResponse(BaseModel):
    question: SurveyQuestionResponse
    options: List[SurveyOptionResponse]

class SurveyCategoryWithQuestionsResponse(BaseModel):
    category: SurveyCategoryResponse
    questions: List[SurveyWithOptionsResponse]

class CompleteSurveyResponse(BaseModel):
    categories: List[SurveyCategoryWithQuestionsResponse]

class UserPersonalityVectorResponse(BaseModel):
    user_code: str
    personality_vector: Dict[str, float]
    vector_version: int
    last_updated: datetime

    class Config:
        from_attributes = True

class MatchingResultResponse(BaseModel):
    candidate_code: str
    total_score: float
    preference_score: float
    personality_score: float
    category_breakdown: Dict[str, float]

class MatchingCandidatesResponse(BaseModel):
    user_code: str
    candidates: List[MatchingResultResponse]
    total_count: int

class SurveyStatisticsResponse(BaseModel):
    total_categories: int
    total_questions: int
    total_users_with_answers: int
    average_completion_rate: float
    category_performance: Dict[str, float]

class QuestionAnalyticsResponse(BaseModel):
    question_id: int
    total_answers: int
    answer_distribution: Dict[str, int]
    matching_impact: float

# ============================================================================
# Request Models for API
# ============================================================================

class SurveyAnswerRequest(BaseModel):
    user_code: str = Field(..., description="사용자 코드")
    answers: List[UserSurveyAnswerBase] = Field(..., description="답변 목록 (20개 질문)")

class MatchingRequest(BaseModel):
    user_code: str = Field(..., description="사용자 코드")
    min_score: float = Field(0.5, ge=0.0, le=1.0, description="최소 매칭 점수")
    max_candidates: int = Field(10, ge=1, le=50, description="최대 후보자 수")

class CompatibilityMatrixRequest(BaseModel):
    question_id: int = Field(..., description="질문 ID")
    compatibility_matrix: List[ChoiceCompatibilityBase] = Field(..., description="호환성 매트릭스")

class WeightUpdateRequest(BaseModel):
    weight: float = Field(..., ge=0.0, le=5.0, description="새로운 가중치")
    matching_type: Optional[MatchingType] = Field(None, description="매칭 타입")

class CategoryWeightUpdateRequest(BaseModel):
    weight: float = Field(..., ge=0.0, le=5.0, description="새로운 카테고리 가중치")

# ============================================================================
# Configuration Models
# ============================================================================

class SurveyConfigExport(BaseModel):
    categories: List[SurveyCategoryResponse]
    questions: List[SurveyQuestionResponse]
    options: List[SurveyOptionResponse]
    weights: List[SurveyQuestionWeightResponse]
    compatibility_matrix: List[ChoiceCompatibilityResponse]
    export_date: datetime
    version: str

class SurveyConfigImport(BaseModel):
    config_data: SurveyConfigExport
    overwrite_existing: bool = Field(False, description="기존 데이터 덮어쓰기 여부")
    validate_only: bool = Field(False, description="검증만 수행하고 실제 적용하지 않음")

class ConfigValidationResult(BaseModel):
    is_valid: bool
    errors: List[str] = Field(default_factory=list)
    warnings: List[str] = Field(default_factory=list)
    summary: Dict[str, Any] = Field(default_factory=dict)

# ============================================================================
# Utility Models
# ============================================================================

class PaginationParams(BaseModel):
    page: int = Field(1, ge=1, description="페이지 번호")
    size: int = Field(10, ge=1, le=100, description="페이지 크기")

class PaginatedResponse(BaseModel):
    items: List[Any]
    total: int
    page: int
    size: int
    pages: int

class SuccessResponse(BaseModel):
    success: bool = True
    message: str
    data: Optional[Any] = None

class ErrorResponse(BaseModel):
    success: bool = False
    error: str
    details: Optional[Any] = None 