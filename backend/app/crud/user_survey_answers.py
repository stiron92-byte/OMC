from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from typing import List, Optional
from ..models.user_survey_answers import UserSurveyAnswers
from ..schemas.user_survey_answers import UserSurveyAnswersCreate, UserSurveyAnswersUpdate


def create_user_survey_answer(db: Session, user_survey_answer: UserSurveyAnswersCreate) -> UserSurveyAnswers:
    db_user_survey_answer = UserSurveyAnswers(**user_survey_answer.dict())
    db.add(db_user_survey_answer)
    db.commit()
    db.refresh(db_user_survey_answer)
    return db_user_survey_answer


def get_user_survey_answer(db: Session, answer_id: int) -> Optional[UserSurveyAnswers]:
    return db.query(UserSurveyAnswers).filter(UserSurveyAnswers.id == answer_id).first()


def get_user_survey_answers_by_user_id(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[UserSurveyAnswers]:
    return db.query(UserSurveyAnswers).filter(UserSurveyAnswers.user_id == user_id).offset(skip).limit(limit).all()


def get_user_survey_answers_by_question_id(db: Session, question_id: int, skip: int = 0, limit: int = 100) -> List[UserSurveyAnswers]:
    return db.query(UserSurveyAnswers).filter(UserSurveyAnswers.question_id == question_id).offset(skip).limit(limit).all()


def get_user_survey_answers_by_user_and_question(db: Session, user_id: int, question_id: int) -> Optional[UserSurveyAnswers]:
    return db.query(UserSurveyAnswers).filter(and_(UserSurveyAnswers.user_id == user_id, UserSurveyAnswers.question_id == question_id)).first()


def get_user_survey_answers(db: Session, skip: int = 0, limit: int = 100) -> List[UserSurveyAnswers]:
    return db.query(UserSurveyAnswers).offset(skip).limit(limit).all()


def update_user_survey_answer(db: Session, answer_id: int, user_survey_answer: UserSurveyAnswersUpdate) -> Optional[UserSurveyAnswers]:
    db_user_survey_answer = db.query(UserSurveyAnswers).filter(UserSurveyAnswers.id == answer_id).first()
    if db_user_survey_answer:
        update_data = user_survey_answer.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_user_survey_answer, field, value)
        db.commit()
        db.refresh(db_user_survey_answer)
    return db_user_survey_answer


def delete_user_survey_answer(db: Session, answer_id: int) -> bool:
    db_user_survey_answer = db.query(UserSurveyAnswers).filter(UserSurveyAnswers.id == answer_id).first()
    if db_user_survey_answer:
        db.delete(db_user_survey_answer)
        db.commit()
        return True
    return False


def get_answer_count_by_user_id(db: Session, user_id: int) -> int:
    """사용자별 설문 응답 개수를 조회합니다."""
    return db.query(UserSurveyAnswers).filter(UserSurveyAnswers.user_id == user_id).count()


def get_answer_count_by_question_id(db: Session, question_id: int) -> int:
    """질문별 설문 응답 개수를 조회합니다."""
    return db.query(UserSurveyAnswers).filter(UserSurveyAnswers.question_id == question_id).count()


def get_answer_count_by_user_and_question(db: Session, user_id: int, question_id: int) -> int:
    """사용자별, 질문별 설문 응답 개수를 조회합니다."""
    return db.query(UserSurveyAnswers).filter(and_(UserSurveyAnswers.user_id == user_id, UserSurveyAnswers.question_id == question_id)).count() 