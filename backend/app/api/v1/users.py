from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.user import UserSignUp, UserSignUpResponse, UserInfoResponse, UserIdCheckRequest, UserIdCheckResponse
from app.crud.users import create_user_signup, get_user_by_code, get_user_with_profile_and_preferences, check_user_id_exists
from app.database import get_db
from app.services.auth_service import get_current_user
from app.services.user_stage_service import user_stage_service

router = APIRouter(tags=["users"])

@router.post("/signup", response_model=UserSignUpResponse)
def signup_user(signup_data: UserSignUp, db: Session = Depends(get_db)):
    # TODO: Check if user with the same phone number already exists
    user_result = create_user_signup(db, signup_data)
    
    # 1단계: 일반 회원가입 완료 처리
    if user_result and hasattr(user_result, 'user_code'):
        stage_result = user_stage_service.complete_basic_signup(db, user_result.user_code)
        if stage_result["success"]:
            print(f"User {user_result.user_code} completed basic signup stage")
    
    return user_result

@router.post("/check-user-id", response_model=UserIdCheckResponse)
def check_user_id_availability(request: UserIdCheckRequest, db: Session = Depends(get_db)):
    """
    아이디 중복체크 API
    - 회원가입 시 사용할 아이디의 중복 여부를 확인합니다
    - 사용 가능한 아이디면 is_available: true 반환
    - 이미 사용 중인 아이디면 is_available: false 반환
    """
    is_exists = check_user_id_exists(db, request.user_id)
    
    if is_exists:
        return UserIdCheckResponse(
            user_id=request.user_id,
            is_available=False,
            message="이미 사용 중인 아이디입니다."
        )
    else:
        return UserIdCheckResponse(
            user_id=request.user_id,
            is_available=True,
            message="사용 가능한 아이디입니다."
        )

@router.get("/signup-stage/{user_code}")
def get_user_signup_stage(user_code: str, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """
    사용자 회원가입 단계 조회 API
    - 현재 회원가입 진행 단계를 조회합니다
    - 각 단계별 완료 상태를 확인할 수 있습니다
    """
    stage_info = user_stage_service.get_user_stage(db, user_code)
    if not stage_info["success"]:
        raise HTTPException(status_code=404, detail=stage_info["message"])
    
    return stage_info

@router.get("/signup-stage/{user_code}/next")
def get_next_signup_stage(user_code: str, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """
    다음 회원가입 단계 정보 조회 API
    - 다음 단계의 요구사항을 확인할 수 있습니다
    """
    next_stage_info = user_stage_service.get_next_stage_info(db, user_code)
    if not next_stage_info["success"]:
        raise HTTPException(status_code=404, detail=next_stage_info["message"])
    
    return next_stage_info

@router.get("/userinfo/{user_code}", response_model=UserInfoResponse)
def get_user_info(user_code: str, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    """
    사용자 정보 조회 API
    - user_code로 사용자 정보를 조회합니다
    - 인증이 필요합니다 (access token 필요)
    - 프로필 정보와 이상형 선호도 정보도 함께 조회됩니다
    - 회원가입 단계 정보도 함께 조회됩니다
    """
    user = get_user_with_profile_and_preferences(db, user_code)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # 사용자 단계 정보 조회
    stage_info = user_stage_service.get_user_stage(db, user_code)
    
    # stage_info를 스키마에 맞게 변환
    stage_data = None
    if stage_info["success"]:
        stage_data = {
            "current_stage": stage_info["current_stage"],
            "stage_name": stage_info["stage_name"],
            "stage_description": stage_info["stage_description"],
            "stage_status": stage_info["stage_status"],
            "is_completed": stage_info["is_completed"]
        }
    
    # 사용자 정보와 단계 정보를 결합
    response_data = {
        "user_code": user.user_code,
        "user_id": user.user_id,
        "name": user.name,
        "phone_number": user.phone_number,
        "gender": user.gender,
        "birthdate": user.birthdate,
        "role": user.role,
        "is_dormant": user.is_dormant,
        "created_at": user.created_at,
        "profile": user.profile,
        "ideal_preferences": user.ideal_preferences,
        "stage_info": stage_data
    }
    
    return response_data 