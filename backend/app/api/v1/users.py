from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.user import UserSignUp, UserSignUpResponse, UserInfoResponse, UserIdCheckRequest, UserIdCheckResponse, RandomCallConsentUpdateRequest, RandomCallConsentUpdateResponse
from app.crud.users import create_user_signup, get_user_by_code, get_user_with_profile_and_preferences, check_user_id_exists, check_nickname_exists, update_random_call_consent
from app.database import get_db
from app.services.auth_service import get_current_user
from app.services.user_stage_service import user_stage_service
from app.schemas.user_ideal_preferences import UserIdealPreferencesInDB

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
def check_user_id(user_id_check: UserIdCheckRequest, db: Session = Depends(get_db)):
    """아이디 중복 체크"""
    exists = check_user_id_exists(db, user_id_check.user_id)
    return UserIdCheckResponse(
        user_id=user_id_check.user_id,
        exists=exists,
        available=not exists
    )

@router.post("/check-nickname")
def check_nickname_api(data: dict, db: Session = Depends(get_db)):
    """
    닉네임 중복 체크 API
    body: {"nickname": "xxx"}
    """
    nickname = data.get("nickname")
    if not nickname:
        raise HTTPException(status_code=400, detail="닉네임을 입력하세요.")
    exists = check_nickname_exists(db, nickname)
    return {"nickname": nickname, "exists": exists, "available": not exists}

@router.get("/userinfo/{user_code}", response_model=UserInfoResponse)
def get_user_info(user_code: str, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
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
    
    # ideal_preferences를 Pydantic 스키마로 변환
    ideal_preferences_data = None
    if user.ideal_preferences:
        ideal_preferences_data = [
            UserIdealPreferencesInDB(
                preference_id=pref.preference_id,
                user_code=pref.user_code,
                priority_order=pref.priority_order,
                field_code=pref.field_code,
                desired_code=pref.desired_code,
                desired_value=pref.desired_value,
                created_at=pref.created_at
            ) for pref in user.ideal_preferences
        ]
    
    # 사용자 정보와 단계 정보를 결합
    response_data = {
        "user_code": user.user_code,
        "user_id": user.user_id,
        "name": user.name,
        "nickname": user.nickname,
        "phone_number": user.phone_number,
        "gender": user.gender,
        "birthdate": user.birthdate,
        "role": user.role,
        "is_dormant": user.is_dormant,
        "created_at": user.created_at,
        "profile": user.profile,
        "ideal_preferences": ideal_preferences_data,
        "stage_info": stage_data
    }
    
    return response_data 

@router.patch("/random-call-consent", response_model=RandomCallConsentUpdateResponse)
def update_random_call_consent_api(
    req: RandomCallConsentUpdateRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    랜덤전화 동의 상태를 변경합니다 (본인만 가능)
    - consent: true/false
    """
    success = update_random_call_consent(db, current_user.user_code, req.consent)
    if not success:
        raise HTTPException(status_code=404, detail="사용자를 찾을 수 없습니다.")
    return RandomCallConsentUpdateResponse(success=True, message="랜덤전화 동의 상태가 변경되었습니다.") 