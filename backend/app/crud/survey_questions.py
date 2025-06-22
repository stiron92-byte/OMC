from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from app.models.survey_questions import SurveyQuestions
from app.schemas.survey_questions import SurveyQuestionCreate, SurveyQuestionUpdate


def create_survey_question(db: Session, survey_question: SurveyQuestionCreate) -> SurveyQuestions:
    """설문 질문 생성"""
    db_survey_question = SurveyQuestions(**survey_question.model_dump())
    db.add(db_survey_question)
    db.commit()
    db.refresh(db_survey_question)
    return db_survey_question


def get_survey_question(db: Session, question_id: int) -> Optional[SurveyQuestions]:
    """ID로 설문 질문 조회"""
    return db.query(SurveyQuestions).filter(SurveyQuestions.id == question_id).first()


def get_survey_questions_by_category(
    db: Session, 
    category: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[SurveyQuestions]:
    """카테고리별 설문 질문 조회"""
    return db.query(SurveyQuestions).filter(
        SurveyQuestions.category == category
    ).order_by(SurveyQuestions.order_number).offset(skip).limit(limit).all()


def get_survey_questions_by_type(
    db: Session, 
    question_type: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[SurveyQuestions]:
    """질문 타입별 설문 질문 조회"""
    return db.query(SurveyQuestions).filter(
        SurveyQuestions.question_type == question_type
    ).order_by(SurveyQuestions.order_number).offset(skip).limit(limit).all()


def get_active_survey_questions(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[SurveyQuestions]:
    """활성 설문 질문 조회"""
    return db.query(SurveyQuestions).filter(
        SurveyQuestions.is_active == True
    ).order_by(SurveyQuestions.order_number).offset(skip).limit(limit).all()


def get_required_survey_questions(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[SurveyQuestions]:
    """필수 설문 질문 조회"""
    return db.query(SurveyQuestions).filter(
        and_(
            SurveyQuestions.is_required == True,
            SurveyQuestions.is_active == True
        )
    ).order_by(SurveyQuestions.order_number).offset(skip).limit(limit).all()


def get_all_survey_questions(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[SurveyQuestions]:
    """모든 설문 질문 조회"""
    return db.query(SurveyQuestions).order_by(SurveyQuestions.order_number).offset(skip).limit(limit).all()


def update_survey_question(
    db: Session, 
    question_id: int, 
    survey_question_update: SurveyQuestionUpdate
) -> Optional[SurveyQuestions]:
    """설문 질문 업데이트"""
    db_survey_question = get_survey_question(db, question_id)
    if db_survey_question:
        update_data = survey_question_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_survey_question, field, value)
        db.commit()
        db.refresh(db_survey_question)
    return db_survey_question


def delete_survey_question(db: Session, question_id: int) -> bool:
    """설문 질문 삭제"""
    db_survey_question = get_survey_question(db, question_id)
    if db_survey_question:
        db.delete(db_survey_question)
        db.commit()
        return True
    return False


def get_survey_questions_by_order_range(
    db: Session, 
    min_order: int, 
    max_order: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[SurveyQuestions]:
    """순서 범위별 설문 질문 조회"""
    return db.query(SurveyQuestions).filter(
        and_(
            SurveyQuestions.order_number >= min_order,
            SurveyQuestions.order_number <= max_order
        )
    ).order_by(SurveyQuestions.order_number).offset(skip).limit(limit).all()


def get_next_question_order(
    db: Session, 
    category: str
) -> int:
    """다음 질문 순서 조회"""
    result = db.query(SurveyQuestions.order_number).filter(
        SurveyQuestions.category == category
    ).order_by(SurveyQuestions.order_number.desc()).first()
    return (result[0] + 1) if result else 1


def get_question_count_by_category(
    db: Session, 
    category: str
) -> int:
    """카테고리별 질문 개수 조회"""
    return db.query(SurveyQuestions).filter(
        SurveyQuestions.category == category
    ).count()


def get_question_count_by_type(
    db: Session, 
    question_type: str
) -> int:
    """타입별 질문 개수 조회"""
    return db.query(SurveyQuestions).filter(
        SurveyQuestions.question_type == question_type
    ).count()


def reorder_survey_questions(
    db: Session, 
    category: str
) -> bool:
    """설문 질문 순서 재정렬"""
    questions = db.query(SurveyQuestions).filter(
        SurveyQuestions.category == category
    ).order_by(SurveyQuestions.order_number).all()
    
    for i, question in enumerate(questions, 1):
        question.order_number = i
    
    db.commit()
    return True 