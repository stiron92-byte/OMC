from sqlalchemy.orm import Session, joinedload
from sqlalchemy import and_, or_, func, desc, asc
from typing import List, Optional, Dict, Any, Tuple
from datetime import datetime, timedelta
import json
from app.models.flexible_survey import (
    SurveyCategory, SurveyQuestion, SurveyOption,
    UserSurveyAnswer, UserPsychologicalVector,
    MatchingRuleConfig, ComprehensiveMatchingScore,
    UserRecommendationCache
)
from app.schemas.flexible_survey import (
    SurveyCategoryCreate, SurveyQuestionCreate, SurveyOptionCreate,
    UserSurveyAnswerCreate
)

# ============================================================================
# Survey Categories CRUD
# ============================================================================

def create_survey_category(db: Session, category: SurveyCategoryCreate) -> SurveyCategory:
    """새로운 설문 카테고리 생성"""
    db_category = SurveyCategory(**category.dict())
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category

def get_survey_category(db: Session, category_id: int) -> Optional[SurveyCategory]:
    """카테고리 ID로 카테고리 조회"""
    return db.query(SurveyCategory).filter(SurveyCategory.category_id == category_id).first()

def get_survey_categories(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[SurveyCategory]:
    """모든 카테고리 조회"""
    query = db.query(SurveyCategory)
    if active_only:
        query = query.filter(SurveyCategory.is_active == True)
    return query.offset(skip).limit(limit).all()

def update_survey_category(db: Session, category_id: int, category_update: Dict[str, Any]) -> Optional[SurveyCategory]:
    """카테고리 업데이트"""
    db_category = get_survey_category(db, category_id)
    if db_category:
        for field, value in category_update.items():
            if hasattr(db_category, field):
                setattr(db_category, field, value)
        db_category.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(db_category)
    return db_category

def delete_survey_category(db: Session, category_id: int) -> bool:
    """카테고리 삭제 (실제 삭제 대신 비활성화)"""
    db_category = get_survey_category(db, category_id)
    if db_category:
        db_category.is_active = False
        db_category.updated_at = datetime.utcnow()
        db.commit()
        return True
    return False

# ============================================================================
# Survey Questions CRUD
# ============================================================================

def create_survey_question(db: Session, question: SurveyQuestionCreate) -> SurveyQuestion:
    """새로운 설문 질문 생성"""
    db_question = SurveyQuestion(**question.dict())
    db.add(db_question)
    db.commit()
    db.refresh(db_question)
    return db_question

def get_survey_question(db: Session, question_id: int) -> Optional[SurveyQuestion]:
    """질문 ID로 질문 조회"""
    return db.query(SurveyQuestion).filter(SurveyQuestion.question_id == question_id).first()

def get_survey_questions(db: Session, skip: int = 0, limit: int = 100, 
                        category_id: Optional[int] = None, 
                        question_type: Optional[str] = None,
                        active_only: bool = True) -> List[SurveyQuestion]:
    """질문 목록 조회"""
    query = db.query(SurveyQuestion)
    
    if active_only:
        query = query.filter(SurveyQuestion.is_active == True)
    if category_id:
        query = query.filter(SurveyQuestion.category_id == category_id)
    if question_type:
        query = query.filter(SurveyQuestion.question_type == question_type)
    
    return query.order_by(SurveyQuestion.question_order).offset(skip).limit(limit).all()

def get_questions_by_category(db: Session, category_id: int) -> List[SurveyQuestion]:
    """카테고리별 질문 조회"""
    return db.query(SurveyQuestion).filter(
        SurveyQuestion.category_id == category_id,
        SurveyQuestion.is_active == True
    ).order_by(SurveyQuestion.question_order).all()

def update_survey_question(db: Session, question_id: int, question_update: Dict[str, Any]) -> Optional[SurveyQuestion]:
    """질문 업데이트"""
    db_question = get_survey_question(db, question_id)
    if db_question:
        for field, value in question_update.items():
            if hasattr(db_question, field):
                setattr(db_question, field, value)
        db_question.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(db_question)
    return db_question

def delete_survey_question(db: Session, question_id: int) -> bool:
    """질문 삭제 (실제 삭제 대신 비활성화)"""
    db_question = get_survey_question(db, question_id)
    if db_question:
        db_question.is_active = False
        db_question.updated_at = datetime.utcnow()
        db.commit()
        return True
    return False

# ============================================================================
# Survey Options CRUD
# ============================================================================

def create_survey_option(db: Session, option: SurveyOptionCreate, question_id: int) -> SurveyOption:
    """새로운 설문 선택지 생성"""
    db_option = SurveyOption(**option.dict(), question_id=question_id)
    db.add(db_option)
    db.commit()
    db.refresh(db_option)
    return db_option

def get_survey_option(db: Session, option_id: int) -> Optional[SurveyOption]:
    """선택지 ID로 선택지 조회"""
    return db.query(SurveyOption).filter(SurveyOption.option_id == option_id).first()

def get_survey_options(db: Session, question_id: int, active_only: bool = True) -> List[SurveyOption]:
    """질문별 선택지 조회"""
    query = db.query(SurveyOption).filter(SurveyOption.question_id == question_id)
    if active_only:
        query = query.filter(SurveyOption.is_active == True)
    return query.order_by(SurveyOption.option_order).all()

def update_survey_option(db: Session, option_id: int, option_update: Dict[str, Any]) -> Optional[SurveyOption]:
    """선택지 업데이트"""
    db_option = get_survey_option(db, option_id)
    if db_option:
        for field, value in option_update.items():
            if hasattr(db_option, field):
                setattr(db_option, field, value)
        db_option.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(db_option)
    return db_option

def delete_survey_option(db: Session, option_id: int) -> bool:
    """선택지 삭제 (실제 삭제 대신 비활성화)"""
    db_option = get_survey_option(db, option_id)
    if db_option:
        db_option.is_active = False
        db_option.updated_at = datetime.utcnow()
        db.commit()
        return True
    return False

# ============================================================================
# Matching Rule Configuration CRUD
# ============================================================================

def create_matching_rule_config(db: Session, rule_name: str, weight: float = 1.0, 
                               balance_target: float = None, balance_tolerance: float = None,
                               complementarity_factor: float = 1.0) -> MatchingRuleConfig:
    """매칭 규칙 설정 생성"""
    db_config = MatchingRuleConfig(
        rule_name=rule_name,
        weight=weight,
        balance_target=balance_target,
        balance_tolerance=balance_tolerance,
        complementarity_factor=complementarity_factor
    )
    db.add(db_config)
    db.commit()
    db.refresh(db_config)
    return db_config

def get_matching_rule_config(db: Session, rule_name: str) -> Optional[MatchingRuleConfig]:
    """매칭 규칙 설정 조회"""
    return db.query(MatchingRuleConfig).filter(
        MatchingRuleConfig.rule_name == rule_name,
        MatchingRuleConfig.is_active == True
    ).first()

def update_matching_rule_config(db: Session, rule_name: str, config_update: Dict[str, Any]) -> Optional[MatchingRuleConfig]:
    """매칭 규칙 설정 업데이트"""
    db_config = get_matching_rule_config(db, rule_name)
    if db_config:
        for field, value in config_update.items():
            if hasattr(db_config, field):
                setattr(db_config, field, value)
        db_config.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(db_config)
    return db_config

def get_all_matching_rule_configs(db: Session) -> List[MatchingRuleConfig]:
    """모든 매칭 규칙 설정 조회"""
    return db.query(MatchingRuleConfig).filter(MatchingRuleConfig.is_active == True).all()

# ============================================================================
# User Survey Answers CRUD
# ============================================================================

def create_user_survey_answers(db: Session, user_code: str, answers: List[UserSurveyAnswerCreate]) -> List[UserSurveyAnswer]:
    """사용자 설문 답변 저장 (POST용 - 새로운 질문에 대해서만 insert)"""
    objs = []
    
    for answer in answers:
        # 해당 질문에 이미 답변이 있는지 확인
        existing_answer = db.query(UserSurveyAnswer).filter(
            UserSurveyAnswer.user_code == user_code,
            UserSurveyAnswer.question_id == answer.question_id
        ).first()
        
        if existing_answer:
            raise Exception(f"질문 {answer.question_id}번에 이미 답변이 존재합니다. PUT을 사용하세요.")
        
        # 새로운 답변 생성
        obj = UserSurveyAnswer(
            user_code=user_code,
            question_id=answer.question_id,
            option_id=answer.option_id
        )
        objs.append(obj)
        db.add(obj)
    
    db.commit()
    for answer in objs:
        db.refresh(answer)
    return objs

def get_user_survey_answers(db: Session, user_code: str) -> List[UserSurveyAnswer]:
    """사용자별 설문 답변 조회"""
    return db.query(UserSurveyAnswer).filter(UserSurveyAnswer.user_code == user_code).all()

def get_user_answer_by_question(db: Session, user_code: str, question_id: int) -> Optional[UserSurveyAnswer]:
    """사용자의 특정 질문 답변 조회"""
    return db.query(UserSurveyAnswer).filter(
        UserSurveyAnswer.user_code == user_code,
        UserSurveyAnswer.question_id == question_id
    ).first()

def has_completed_survey(db: Session, user_code: str) -> bool:
    """사용자가 설문을 완료했는지 확인"""
    total_questions = db.query(SurveyQuestion).filter(SurveyQuestion.is_active == True).count()
    user_answers = db.query(UserSurveyAnswer).filter(UserSurveyAnswer.user_code == user_code).count()
    return user_answers >= total_questions

def get_users_with_answers(db: Session, skip: int = 0, limit: int = 100) -> List[str]:
    """답변을 완료한 사용자 목록 조회"""
    return [row[0] for row in db.query(UserSurveyAnswer.user_code).distinct().offset(skip).limit(limit).all()]

def get_all_survey_questions(db):
    """20문 20답 전체 질문 조회 (옵션 포함)"""
    return db.query(SurveyQuestion).options(
        joinedload(SurveyQuestion.options)
    ).filter(SurveyQuestion.is_active == True).all()

def update_user_survey_answers(db, user_code, answers):
    """20문 20답 답변 수정 (PUT용 - 기존 답변만 update)"""
    updated_objs = []
    
    for ans in answers:
        # 기존 답변이 있는지 확인
        existing_answer = db.query(UserSurveyAnswer).filter(
            UserSurveyAnswer.user_code == user_code,
            UserSurveyAnswer.question_id == ans.question_id
        ).first()
        
        if not existing_answer:
            raise Exception(f"질문 {ans.question_id}번에 대한 기존 답변이 없습니다. POST를 사용하세요.")
        
        # 기존 답변 업데이트
        existing_answer.option_id = ans.option_id
        updated_objs.append(existing_answer)
    
    db.commit()
    return updated_objs

def get_user_survey_status(db: Session, user_code: str) -> dict:
    """사용자 설문 답변 현황 조회"""
    answers = db.query(UserSurveyAnswer).filter(
        UserSurveyAnswer.user_code == user_code
    ).all()
    
    answered_questions = [answer.question_id for answer in answers]
    answered_questions.sort()
    
    return {
        "user_code": user_code,
        "total_answered": len(answered_questions),
        "answered_questions": answered_questions,
        "is_completed": len(answered_questions) >= 20
    }

# ============================================================================
# User Personality Vectors CRUD
# ============================================================================

def create_or_update_psychological_vector(db: Session, user_code: str, 
                                         similarity_vector: List[float],
                                         complementarity_vector: List[float],
                                         balance_vector: List[float],
                                         lifestyle_vector: List[float],
                                         vector_version: int = 1) -> UserPsychologicalVector:
    """사용자 심리 벡터 생성 또는 업데이트"""
    try:
        # 전체 20차원 벡터 생성
        full_vector = similarity_vector + complementarity_vector + balance_vector + lifestyle_vector
        
        # 기존 벡터 확인
        existing_vector = db.query(UserPsychologicalVector).filter(
            UserPsychologicalVector.user_code == user_code
        ).first()
        
        if existing_vector:
            # 기존 벡터 업데이트
            existing_vector.similarity_vector = json.dumps(similarity_vector)
            existing_vector.complementarity_vector = json.dumps(complementarity_vector)
            existing_vector.balance_vector = json.dumps(balance_vector)
            existing_vector.lifestyle_vector = json.dumps(lifestyle_vector)
            existing_vector.full_vector = json.dumps(full_vector)
            existing_vector.vector_version = vector_version
            existing_vector.last_updated = datetime.utcnow()
            db.commit()
            db.refresh(existing_vector)
            return existing_vector
        else:
            # 새 벡터 생성
            new_vector = UserPsychologicalVector(
                user_code=user_code,
                similarity_vector=json.dumps(similarity_vector),
                complementarity_vector=json.dumps(complementarity_vector),
                balance_vector=json.dumps(balance_vector),
                lifestyle_vector=json.dumps(lifestyle_vector),
                full_vector=json.dumps(full_vector),
                vector_version=vector_version
            )
            db.add(new_vector)
            db.commit()
            db.refresh(new_vector)
            return new_vector
            
    except Exception as e:
        db.rollback()
        raise e

def get_psychological_vector(db: Session, user_code: str) -> Optional[UserPsychologicalVector]:
    """사용자 심리 벡터 조회"""
    try:
        return db.query(UserPsychologicalVector).filter(
            UserPsychologicalVector.user_code == user_code
        ).first()
    except Exception as e:
        return None

def delete_psychological_vector(db: Session, user_code: str) -> bool:
    """사용자 심리 벡터 삭제"""
    try:
        vector = db.query(UserPsychologicalVector).filter(
            UserPsychologicalVector.user_code == user_code
        ).first()
        
        if vector:
            db.delete(vector)
            db.commit()
            return True
        return False
        
    except Exception as e:
        db.rollback()
        return False

def generate_psychological_vector_from_answers(db: Session, user_code: str) -> Optional[UserPsychologicalVector]:
    """사용자 설문 답변으로부터 심리 벡터 생성"""
    try:
        # 사용자 답변 조회
        user_answers = get_user_survey_answers(db, user_code)
        if not user_answers or len(user_answers) < 20:
            return None
        
        # 질문별 답변 점수 매핑
        answer_scores = {}
        for answer in user_answers:
            answer_scores[answer.question_id] = answer.option.score
        
        # 매칭 규칙별 벡터 생성
        similarity_vector = []    # 질문 1-6
        complementarity_vector = []  # 질문 7-10
        balance_vector = []       # 질문 11-14
        lifestyle_vector = []     # 질문 15-20
        
        # 질문 1-6 (유사성)
        for q_id in range(1, 7):
            if q_id in answer_scores:
                similarity_vector.append(float(answer_scores[q_id]))
            else:
                similarity_vector.append(2.0)  # 기본값
        
        # 질문 7-10 (상보성)
        for q_id in range(7, 11):
            if q_id in answer_scores:
                complementarity_vector.append(float(answer_scores[q_id]))
            else:
                complementarity_vector.append(2.0)  # 기본값
        
        # 질문 11-14 (중간선호)
        for q_id in range(11, 15):
            if q_id in answer_scores:
                balance_vector.append(float(answer_scores[q_id]))
            else:
                balance_vector.append(2.0)  # 기본값
        
        # 질문 15-20 (라이프스타일)
        for q_id in range(15, 21):
            if q_id in answer_scores:
                lifestyle_vector.append(float(answer_scores[q_id]))
            else:
                lifestyle_vector.append(2.0)  # 기본값
        
        # 심리 벡터 생성
        return create_or_update_psychological_vector(
            db, user_code, similarity_vector, complementarity_vector,
            balance_vector, lifestyle_vector
        )
        
    except Exception as e:
        return None

# ============================================================================
# Comprehensive Matching Scores CRUD
# ============================================================================

def create_comprehensive_matching_score(db: Session, user_code: str, candidate_code: str,
                                      similarity_score: float, complementarity_score: float,
                                      balance_score: float, lifestyle_score: float,
                                      total_score: float, breakdown: Dict[str, Any]) -> ComprehensiveMatchingScore:
    """종합 매칭 점수 생성"""
    db_score = ComprehensiveMatchingScore(
        user_code=user_code,
        candidate_code=candidate_code,
        similarity_score=similarity_score,
        complementarity_score=complementarity_score,
        balance_score=balance_score,
        lifestyle_score=lifestyle_score,
        total_score=total_score,
        similarity_breakdown=json.dumps(breakdown.get('similarity', {})),
        complementarity_breakdown=json.dumps(breakdown.get('complementarity', {})),
        balance_breakdown=json.dumps(breakdown.get('balance', {})),
        lifestyle_breakdown=json.dumps(breakdown.get('lifestyle', {}))
    )
    db.add(db_score)
    db.commit()
    db.refresh(db_score)
    return db_score

def get_comprehensive_matching_score(db: Session, user_code: str, candidate_code: str) -> Optional[ComprehensiveMatchingScore]:
    """종합 매칭 점수 조회"""
    return db.query(ComprehensiveMatchingScore).filter(
        ComprehensiveMatchingScore.user_code == user_code,
        ComprehensiveMatchingScore.candidate_code == candidate_code
    ).first()

def update_comprehensive_matching_score(db: Session, user_code: str, candidate_code: str, 
                                      score_update: Dict[str, Any]) -> Optional[ComprehensiveMatchingScore]:
    """종합 매칭 점수 업데이트"""
    db_score = get_comprehensive_matching_score(db, user_code, candidate_code)
    if db_score:
        for field, value in score_update.items():
            if hasattr(db_score, field):
                setattr(db_score, field, value)
        db_score.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(db_score)
    return db_score

def get_top_candidates_by_score(db: Session, user_code: str, limit: int = 10) -> List[ComprehensiveMatchingScore]:
    """점수순 상위 후보자 조회"""
    return db.query(ComprehensiveMatchingScore).filter(
        ComprehensiveMatchingScore.user_code == user_code
    ).order_by(desc(ComprehensiveMatchingScore.total_score)).limit(limit).all()

def get_matching_statistics(db: Session, days: int = 30) -> Dict[str, Any]:
    """매칭 통계 조회"""
    start_date = datetime.utcnow() - timedelta(days=days)
    
    total_matches = db.query(ComprehensiveMatchingScore).filter(
        ComprehensiveMatchingScore.created_at >= start_date
    ).count()
    
    successful_matches = db.query(ComprehensiveMatchingScore).filter(
        ComprehensiveMatchingScore.created_at >= start_date,
        ComprehensiveMatchingScore.was_matched == True
    ).count()
    
    avg_total_score = db.query(func.avg(ComprehensiveMatchingScore.total_score)).filter(
        ComprehensiveMatchingScore.created_at >= start_date
    ).scalar() or 0.0
    
    avg_similarity = db.query(func.avg(ComprehensiveMatchingScore.similarity_score)).filter(
        ComprehensiveMatchingScore.created_at >= start_date
    ).scalar() or 0.0
    
    avg_complementarity = db.query(func.avg(ComprehensiveMatchingScore.complementarity_score)).filter(
        ComprehensiveMatchingScore.created_at >= start_date
    ).scalar() or 0.0
    
    avg_balance = db.query(func.avg(ComprehensiveMatchingScore.balance_score)).filter(
        ComprehensiveMatchingScore.created_at >= start_date
    ).scalar() or 0.0
    
    avg_lifestyle = db.query(func.avg(ComprehensiveMatchingScore.lifestyle_score)).filter(
        ComprehensiveMatchingScore.created_at >= start_date
    ).scalar() or 0.0
    
    return {
        "total_matches": total_matches,
        "successful_matches": successful_matches,
        "success_rate": (successful_matches / total_matches * 100) if total_matches > 0 else 0,
        "average_scores": {
            "total": round(avg_total_score, 4),
            "similarity": round(avg_similarity, 4),
            "complementarity": round(avg_complementarity, 4),
            "balance": round(avg_balance, 4),
            "lifestyle": round(avg_lifestyle, 4)
        }
    }

# ============================================================================
# User Recommendation Cache CRUD
# ============================================================================

def create_user_recommendation_cache(db: Session, user_code: str, recommendations: List[Dict], 
                                   expires_at: datetime) -> UserRecommendationCache:
    """사용자 추천 캐시 생성"""
    db_cache = UserRecommendationCache(
        user_code=user_code,
        recommendations=json.dumps(recommendations),
        expires_at=expires_at
    )
    db.add(db_cache)
    db.commit()
    db.refresh(db_cache)
    return db_cache

def get_user_recommendation_cache(db: Session, user_code: str) -> Optional[UserRecommendationCache]:
    """사용자 추천 캐시 조회"""
    return db.query(UserRecommendationCache).filter(
        UserRecommendationCache.user_code == user_code,
        UserRecommendationCache.expires_at > datetime.utcnow()
    ).first()

def delete_expired_recommendation_cache(db: Session) -> int:
    """만료된 추천 캐시 삭제"""
    deleted_count = db.query(UserRecommendationCache).filter(
        UserRecommendationCache.expires_at <= datetime.utcnow()
    ).delete()
    db.commit()
    return deleted_count

# ============================================================================
# Utility Functions
# ============================================================================

def get_complete_survey_structure(db: Session) -> Dict[str, Any]:
    """완전한 설문 구조 조회"""
    categories = get_survey_categories(db, active_only=True)
    result = []
    
    for category in categories:
        questions = get_questions_by_category(db, category.category_id)
        category_data = {
            "category": category,
            "questions": []
        }
        
        for question in questions:
            options = get_survey_options(db, question.question_id)
            question_data = {
                "question": question,
                "options": options
            }
            category_data["questions"].append(question_data)
        
        result.append(category_data)
    
    return result

def get_survey_statistics(db: Session) -> Dict[str, Any]:
    """설문 통계 조회"""
    total_categories = db.query(SurveyCategory).filter(SurveyCategory.is_active == True).count()
    total_questions = db.query(SurveyQuestion).filter(SurveyQuestion.is_active == True).count()
    total_users_with_answers = db.query(UserSurveyAnswer.user_code).distinct().count()
    
    # 전체 사용자 수 (users 테이블에서)
    total_users = db.query(func.count()).select_from(db.query(User).subquery()).scalar()
    average_completion_rate = (total_users_with_answers / total_users * 100) if total_users > 0 else 0
    
    # 카테고리별 성능 (간단한 예시)
    category_performance = {}
    categories = get_survey_categories(db, active_only=True)
    for category in categories:
        questions = get_questions_by_category(db, category.category_id)
        if questions:
            total_answers = sum(
                db.query(UserSurveyAnswer).filter(
                    UserSurveyAnswer.question_id == q.question_id
                ).count() for q in questions
            )
            category_performance[category.category_name] = total_answers
    
    return {
        "total_categories": total_categories,
        "total_questions": total_questions,
        "total_users_with_answers": total_users_with_answers,
        "average_completion_rate": round(average_completion_rate, 2),
        "category_performance": category_performance
    } 