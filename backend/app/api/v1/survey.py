from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.flexible_survey import SurveyQuestion, SurveyOption, UserSurveyAnswer
from app.schemas.flexible_survey import SurveyQuestionResponse, UserSurveyAnswerBase, UserSurveyAnswerResponse
from app.crud.flexible_survey import get_all_survey_questions, create_user_survey_answers, update_user_survey_answers, get_user_survey_answers
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/survey", tags=["survey"])

@router.get("/questions", response_model=List[SurveyQuestionResponse])
def get_survey_questions(db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """20문 20답 질문 전체 조회"""
    questions = get_all_survey_questions(db)
    return questions

@router.get("/answers/{user_code}", response_model=List[UserSurveyAnswerResponse])
def get_user_answers(user_code: str, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """특정 사용자의 20문 20답 답변 조회"""
    answers = get_user_survey_answers(db, user_code)
    return answers

@router.post("/answers", response_model=List[UserSurveyAnswerResponse])
def submit_user_answers(user_code: str, answers: List[UserSurveyAnswerBase], db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """20문 20답 답변 일괄 저장"""
    try:
        result = create_user_survey_answers(db, user_code, answers)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/answers", response_model=List[UserSurveyAnswerResponse])
def update_user_answers(user_code: str, answers: List[UserSurveyAnswerBase], db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """20문 20답 답변 일괄 수정"""
    try:
        result = update_user_survey_answers(db, user_code, answers)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e)) 