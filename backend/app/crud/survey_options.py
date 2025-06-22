from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from app.models.survey_options import SurveyOptions
from app.schemas.survey_options import SurveyOptionCreate, SurveyOptionUpdate


def create_survey_option(db: Session, survey_option: SurveyOptionCreate) -> SurveyOptions:
    """설문 옵션 생성"""
    db_survey_option = SurveyOptions(**survey_option.model_dump())
    db.add(db_survey_option)
    db.commit()
    db.refresh(db_survey_option)
    return db_survey_option


def get_survey_option(db: Session, option_id: int) -> Optional[SurveyOptions]:
    """ID로 설문 옵션 조회"""
    return db.query(SurveyOptions).filter(SurveyOptions.id == option_id).first()


def get_survey_options_by_question(
    db: Session, 
    question_id: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[SurveyOptions]:
    """질문별 설문 옵션 조회"""
    return db.query(SurveyOptions).filter(
        SurveyOptions.question_id == question_id
    ).order_by(SurveyOptions.order_number).offset(skip).limit(limit).all()


def get_active_survey_options_by_question(
    db: Session, 
    question_id: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[SurveyOptions]:
    """질문별 활성 설문 옵션 조회"""
    return db.query(SurveyOptions).filter(
        and_(
            SurveyOptions.question_id == question_id,
            SurveyOptions.is_active == True
        )
    ).order_by(SurveyOptions.order_number).offset(skip).limit(limit).all()


def get_correct_survey_options_by_question(
    db: Session, 
    question_id: int
) -> List[SurveyOptions]:
    """질문별 정답 설문 옵션 조회"""
    return db.query(SurveyOptions).filter(
        and_(
            SurveyOptions.question_id == question_id,
            SurveyOptions.is_correct == True
        )
    ).order_by(SurveyOptions.order_number).all()


def get_survey_options_by_value(
    db: Session, 
    option_value: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[SurveyOptions]:
    """옵션 값별 설문 옵션 조회"""
    return db.query(SurveyOptions).filter(
        SurveyOptions.option_value == option_value
    ).order_by(SurveyOptions.order_number).offset(skip).limit(limit).all()


def get_all_survey_options(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[SurveyOptions]:
    """모든 설문 옵션 조회"""
    return db.query(SurveyOptions).order_by(SurveyOptions.order_number).offset(skip).limit(limit).all()


def update_survey_option(
    db: Session, 
    option_id: int, 
    survey_option_update: SurveyOptionUpdate
) -> Optional[SurveyOptions]:
    """설문 옵션 업데이트"""
    db_survey_option = get_survey_option(db, option_id)
    if db_survey_option:
        update_data = survey_option_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_survey_option, field, value)
        db.commit()
        db.refresh(db_survey_option)
    return db_survey_option


def delete_survey_option(db: Session, option_id: int) -> bool:
    """설문 옵션 삭제"""
    db_survey_option = get_survey_option(db, option_id)
    if db_survey_option:
        db.delete(db_survey_option)
        db.commit()
        return True
    return False


def get_active_survey_options(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[SurveyOptions]:
    """활성 설문 옵션 조회"""
    return db.query(SurveyOptions).filter(
        SurveyOptions.is_active == True
    ).order_by(SurveyOptions.order_number).offset(skip).limit(limit).all()


def get_survey_options_by_order_range(
    db: Session, 
    question_id: int, 
    min_order: int, 
    max_order: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[SurveyOptions]:
    """순서 범위별 설문 옵션 조회"""
    return db.query(SurveyOptions).filter(
        and_(
            SurveyOptions.question_id == question_id,
            SurveyOptions.order_number >= min_order,
            SurveyOptions.order_number <= max_order
        )
    ).order_by(SurveyOptions.order_number).offset(skip).limit(limit).all()


def get_next_option_order(
    db: Session, 
    question_id: int
) -> int:
    """다음 옵션 순서 조회"""
    result = db.query(SurveyOptions.order_number).filter(
        SurveyOptions.question_id == question_id
    ).order_by(SurveyOptions.order_number.desc()).first()
    return (result[0] + 1) if result else 1


def get_option_count_by_question(
    db: Session, 
    question_id: int
) -> int:
    """질문별 옵션 개수 조회"""
    return db.query(SurveyOptions).filter(
        SurveyOptions.question_id == question_id
    ).count()


def get_correct_option_count_by_question(
    db: Session, 
    question_id: int
) -> int:
    """질문별 정답 옵션 개수 조회"""
    return db.query(SurveyOptions).filter(
        and_(
            SurveyOptions.question_id == question_id,
            SurveyOptions.is_correct == True
        )
    ).count()


def reorder_survey_options(
    db: Session, 
    question_id: int
) -> bool:
    """설문 옵션 순서 재정렬"""
    options = db.query(SurveyOptions).filter(
        SurveyOptions.question_id == question_id
    ).order_by(SurveyOptions.order_number).all()
    
    for i, option in enumerate(options, 1):
        option.order_number = i
    
    db.commit()
    return True


def get_options_by_score_range(
    db: Session, 
    min_score: int, 
    max_score: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[SurveyOptions]:
    """점수 범위별 설문 옵션 조회"""
    return db.query(SurveyOptions).filter(
        and_(
            SurveyOptions.score >= min_score,
            SurveyOptions.score <= max_score
        )
    ).order_by(SurveyOptions.order_number).offset(skip).limit(limit).all() 