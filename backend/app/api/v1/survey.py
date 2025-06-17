from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.personality import User, UserResponse, PersonalityQuestion
from app.schemas.survey import SurveyResponse, PartnerPreference
from app.services.matching import MatchingService

router = APIRouter(
    prefix="/survey",
    tags=["survey"],
    responses={404: {"description": "Not found"}},
)

@router.post("/{user_id}/responses", response_model=SurveyResponse)
def submit_survey(
    user_id: int,
    response: SurveyResponse,
    db: Session = Depends(get_db)
):
    """
    사용자의 심리 검사 응답 저장
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # MongoDB에 응답 저장
    from app.database import mongodb
    mongodb.survey_responses.update_one(
        {"user_id": user_id},
        {"$set": response.dict()},
        upsert=True
    )
    
    return response

@router.post("/{user_id}/preferences", response_model=PartnerPreference)
def set_preferences(
    user_id: int,
    preferences: PartnerPreference,
    db: Session = Depends(get_db)
):
    """
    사용자의 파트너 선호도 설정
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # MongoDB에 선호도 저장
    from app.database import mongodb
    mongodb.partner_preferences.update_one(
        {"user_id": user_id},
        {"$set": preferences.dict()},
        upsert=True
    )
    
    return preferences 