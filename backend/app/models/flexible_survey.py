from sqlalchemy import Column, Integer, String, Text, Boolean, Float, DateTime, ForeignKey, UniqueConstraint, CheckConstraint, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
from datetime import datetime

# ============================================================================
# Survey Categories Model
# ============================================================================

class SurveyCategory(Base):
    __tablename__ = "survey_categories"
    
    category_id = Column(Integer, primary_key=True, index=True)
    category_name = Column(String(50), unique=True, nullable=False, index=True)
    description = Column(Text)
    weight = Column(Float, default=1.0, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    questions = relationship("SurveyQuestion", back_populates="category")
    
    def __repr__(self):
        return f"<SurveyCategory(category_id={self.category_id}, name='{self.category_name}')>"

# ============================================================================
# Survey Questions Model
# ============================================================================

class SurveyQuestion(Base):
    __tablename__ = "survey_questions"
    
    question_id = Column(Integer, primary_key=True, index=True)
    content = Column(Text, nullable=False)
    category_id = Column(Integer, ForeignKey("survey_categories.category_id"), nullable=False)
    question_type = Column(String(10), nullable=False)  # 'self' or 'other'
    question_order = Column(Integer, nullable=False)
    matching_rule = Column(String(20), nullable=False)  # 'similarity', 'complementarity', 'balance', 'lifestyle'
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Constraints
    __table_args__ = (
        CheckConstraint(question_type.in_(['self', 'other']), name='valid_question_type'),
        CheckConstraint(matching_rule.in_(['similarity', 'complementarity', 'balance', 'lifestyle']), name='valid_matching_rule'),
        Index('idx_category_id', 'category_id'),
        Index('idx_is_active', 'is_active'),
        Index('idx_question_order', 'question_order'),
        Index('idx_matching_rule', 'matching_rule'),
        Index('idx_survey_questions_category_active', 'category_id', 'is_active'),
    )
    
    # Relationships
    category = relationship("SurveyCategory", back_populates="questions")
    options = relationship("SurveyOption", back_populates="question")
    user_answers = relationship("UserSurveyAnswer", back_populates="question")
    
    def __repr__(self):
        return f"<SurveyQuestion(question_id={self.question_id}, content='{self.content[:50]}...')>"

# ============================================================================
# Survey Options Model (3-choice)
# ============================================================================

class SurveyOption(Base):
    __tablename__ = "survey_options"
    
    option_id = Column(Integer, primary_key=True, index=True)
    question_id = Column(Integer, ForeignKey("survey_questions.question_id"), nullable=False)
    content = Column(Text, nullable=False)
    score = Column(Integer, nullable=False)  # 1, 2, or 3
    option_order = Column(Integer, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Constraints
    __table_args__ = (
        CheckConstraint('score >= 1 AND score <= 3', name='valid_score_range'),
        Index('idx_question_id', 'question_id'),
        Index('idx_is_active', 'is_active'),
        Index('idx_option_order', 'option_order'),
        Index('idx_survey_options_question_active', 'question_id', 'is_active'),
    )
    
    # Relationships
    question = relationship("SurveyQuestion", back_populates="options")
    user_answers = relationship("UserSurveyAnswer", back_populates="option")
    
    def __repr__(self):
        return f"<SurveyOption(option_id={self.option_id}, content='{self.content[:30]}...', score={self.score})>"

# ============================================================================
# User Survey Answers Model
# ============================================================================

class UserSurveyAnswer(Base):
    __tablename__ = "user_survey_answers"
    
    answer_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    question_id = Column(Integer, ForeignKey("survey_questions.question_id"), nullable=False)
    option_id = Column(Integer, ForeignKey("survey_options.option_id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Constraints
    __table_args__ = (
        UniqueConstraint('user_code', 'question_id', name='unique_user_question'),
        Index('idx_user_code', 'user_code'),
        Index('idx_question_id', 'question_id'),
        Index('idx_option_id', 'option_id'),
        Index('idx_user_survey_answers_user_question', 'user_code', 'question_id'),
    )
    
    # Relationships
    user = relationship("User", back_populates="survey_answers")
    question = relationship("SurveyQuestion", back_populates="user_answers")
    option = relationship("SurveyOption", back_populates="user_answers")
    
    def __repr__(self):
        return f"<UserSurveyAnswer(answer_id={self.answer_id}, user_code='{self.user_code}', question_id={self.question_id})>"

# ============================================================================
# User Psychological Vector Model (20차원 벡터)
# ============================================================================

class UserPsychologicalVector(Base):
    __tablename__ = "user_psychological_vectors"
    
    vector_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(8), ForeignKey("users.user_code"), unique=True, nullable=False)
    
    # 20차원 벡터 (JSON 형태로 저장)
    similarity_vector = Column(Text, nullable=False)      # 질문 1-6 (유사성)
    complementarity_vector = Column(Text, nullable=False) # 질문 7-10 (상보성)
    balance_vector = Column(Text, nullable=False)         # 질문 11-14 (중간선호)
    lifestyle_vector = Column(Text, nullable=False)       # 질문 15-20 (라이프스타일)
    
    # 전체 20차원 벡터 (캐싱용)
    full_vector = Column(Text, nullable=False)
    
    vector_version = Column(Integer, default=1, nullable=False)
    last_updated = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Constraints
    __table_args__ = (
        Index('idx_user_code', 'user_code'),
        Index('idx_vector_version', 'vector_version'),
    )
    
    # Relationships
    user = relationship("User", back_populates="psychological_vector")
    
    def __repr__(self):
        return f"<UserPsychologicalVector(vector_id={self.vector_id}, user_code='{self.user_code}')>"

# ============================================================================
# Matching Rule Configuration Model
# ============================================================================

class MatchingRuleConfig(Base):
    __tablename__ = "matching_rule_configs"
    
    config_id = Column(Integer, primary_key=True, index=True)
    rule_name = Column(String(20), unique=True, nullable=False)  # 'similarity', 'complementarity', 'balance', 'lifestyle'
    
    # 가중치 설정
    weight = Column(Float, default=1.0, nullable=False)
    
    # 규칙별 특수 설정
    min_score = Column(Float, default=0.0, nullable=False)
    max_score = Column(Float, default=1.0, nullable=False)
    
    # 중간선호 규칙용 설정
    balance_target = Column(Float, nullable=True)  # 목표 합계 (예: 10)
    balance_tolerance = Column(Float, nullable=True)  # 허용 오차 (예: 2)
    
    # 상보성 규칙용 설정
    complementarity_factor = Column(Float, default=1.0, nullable=False)  # 상보성 강화 계수
    
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Constraints
    __table_args__ = (
        CheckConstraint(rule_name.in_(['similarity', 'complementarity', 'balance', 'lifestyle']), name='valid_rule_name'),
        CheckConstraint('weight >= 0 AND weight <= 1', name='valid_weight_range'),
        Index('idx_rule_name', 'rule_name'),
        Index('idx_is_active', 'is_active'),
    )
    
    def __repr__(self):
        return f"<MatchingRuleConfig(config_id={self.config_id}, rule_name='{self.rule_name}', weight={self.weight})>"

# ============================================================================
# Comprehensive Matching Score Model
# ============================================================================

class ComprehensiveMatchingScore(Base):
    __tablename__ = "comprehensive_matching_scores"
    
    score_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    candidate_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    
    # 개별 매칭 점수
    similarity_score = Column(Float, nullable=False)      # 유사성 점수
    complementarity_score = Column(Float, nullable=False) # 상보성 점수
    balance_score = Column(Float, nullable=False)         # 중간선호 점수
    lifestyle_score = Column(Float, nullable=False)       # 라이프스타일 점수
    
    # 종합 점수
    total_score = Column(Float, nullable=False)
    
    # 세부 분석 데이터 (JSON)
    similarity_breakdown = Column(Text, nullable=True)    # 질문별 유사성 분석
    complementarity_breakdown = Column(Text, nullable=True) # 질문별 상보성 분석
    balance_breakdown = Column(Text, nullable=True)       # 질문별 중간선호 분석
    lifestyle_breakdown = Column(Text, nullable=True)     # 질문별 라이프스타일 분석
    
    # 매칭 통계
    was_matched = Column(Boolean, default=False, nullable=False)
    call_duration = Column(Integer, default=0, nullable=False)
    user_rating = Column(Integer, default=0, nullable=False)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Constraints
    __table_args__ = (
        UniqueConstraint('user_code', 'candidate_code', name='unique_user_candidate'),
        CheckConstraint('similarity_score >= 0 AND similarity_score <= 1', name='valid_similarity_score'),
        CheckConstraint('complementarity_score >= 0 AND complementarity_score <= 1', name='valid_complementarity_score'),
        CheckConstraint('balance_score >= 0 AND balance_score <= 1', name='valid_balance_score'),
        CheckConstraint('lifestyle_score >= 0 AND lifestyle_score <= 1', name='valid_lifestyle_score'),
        CheckConstraint('total_score >= 0 AND total_score <= 1', name='valid_total_score'),
        Index('idx_user_code', 'user_code'),
        Index('idx_candidate_code', 'candidate_code'),
        Index('idx_total_score', 'total_score DESC'),
        Index('idx_was_matched', 'was_matched'),
        Index('idx_created_at', 'created_at'),
    )
    
    # Relationships
    user = relationship("User", foreign_keys=[user_code])
    candidate = relationship("User", foreign_keys=[candidate_code])
    
    def __repr__(self):
        return f"<ComprehensiveMatchingScore(score_id={self.score_id}, user_code='{self.user_code}', candidate_code='{self.candidate_code}', total_score={self.total_score})>"

# ============================================================================
# User Recommendation Cache Model
# ============================================================================

class UserRecommendationCache(Base):
    __tablename__ = "user_recommendation_cache"
    
    cache_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    
    # 추천 결과 (JSON 형태로 저장)
    recommendations = Column(Text, nullable=False)  # 상위 5명 추천 리스트
    
    # 캐시 메타데이터
    calculated_at = Column(DateTime(timezone=True), server_default=func.now())
    expires_at = Column(DateTime(timezone=True), nullable=False)
    
    # Constraints
    __table_args__ = (
        Index('idx_user_code', 'user_code'),
        Index('idx_expires_at', 'expires_at'),
    )
    
    # Relationships
    user = relationship("User")
    
    def __repr__(self):
        return f"<UserRecommendationCache(cache_id={self.cache_id}, user_code='{self.user_code}')>"

# ============================================================================
# Import User model to establish relationships
# ============================================================================

from app.models.users import Users

# Add relationships to Users model
Users.survey_answers = relationship("UserSurveyAnswer", back_populates="user")
Users.psychological_vector = relationship("UserPsychologicalVector", back_populates="user", uselist=False) 