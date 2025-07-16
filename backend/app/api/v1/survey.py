from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.flexible_survey import SurveyQuestion, SurveyOption, UserSurveyAnswer
from app.schemas.flexible_survey import SurveyQuestionResponse, UserSurveyAnswerBase, UserSurveyAnswerResponse, SurveyAnswerRequest
from app.crud.flexible_survey import get_all_survey_questions, create_user_survey_answers, update_user_survey_answers, get_user_survey_answers, get_user_survey_status
from app.services.auth_service import get_current_user
from app.services.user_stage_service import user_stage_service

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

@router.get("/answers/{user_code}/status")
def get_user_survey_status_api(user_code: str, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """특정 사용자의 설문 답변 현황 조회 (몇 번까지 답변했는지)"""
    try:
        status = get_user_survey_status(db, user_code)
        return status
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/answers", response_model=List[UserSurveyAnswerResponse])
def submit_user_answers(request: SurveyAnswerRequest, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """설문 답변 저장 (POST용 - 새로운 질문에 대해서만 insert, 일부 답변 가능)"""
    try:
        result = create_user_survey_answers(db, request.user_code, request.answers)
        
        # 20문 완료 체크 및 단계 업데이트
        total_answers = db.query(UserSurveyAnswer).filter(
            UserSurveyAnswer.user_code == request.user_code
        ).count()
        
        if total_answers >= 20:
            stage_result = user_stage_service.complete_survey(db, request.user_code)
            if stage_result["success"]:
                print(f"User {request.user_code} completed survey stage")
        
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/answers", response_model=List[UserSurveyAnswerResponse])
def update_user_answers(request: SurveyAnswerRequest, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """설문 답변 수정 (PUT용 - 기존 답변만 update)"""
    try:
        result = update_user_survey_answers(db, request.user_code, request.answers)
        
        # 20문 완료 체크 및 단계 업데이트 (수정 시에도 체크)
        total_answers = db.query(UserSurveyAnswer).filter(
            UserSurveyAnswer.user_code == request.user_code
        ).count()
        
        if total_answers >= 20:
            stage_result = user_stage_service.complete_survey(db, request.user_code)
            if stage_result["success"]:
                print(f"User {request.user_code} completed survey stage via update")
        
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e)) 