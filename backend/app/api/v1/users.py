from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.user import UserSignUp, UserSignUpResponse, UserInfoResponse
from app.crud.users import create_user_signup, get_user_by_code, get_user_with_profile_and_preferences
from app.database import get_db
from app.services.auth_service import get_current_user

router = APIRouter(tags=["users"])

@router.post("/signup", response_model=UserSignUpResponse)
def signup_user(signup_data: UserSignUp, db: Session = Depends(get_db)):
    # TODO: Check if user with the same phone number already exists
    return create_user_signup(db, signup_data)

@router.get("/userinfo/{user_code}", response_model=UserInfoResponse)
def get_user_info(user_code: str, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """
    사용자 정보 조회 API
    - user_code로 사용자 정보를 조회합니다
    - 인증이 필요합니다 (access token 필요)
    - 프로필 정보와 이상형 선호도 정보도 함께 조회됩니다
    """
    user = get_user_with_profile_and_preferences(db, user_code)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return user 