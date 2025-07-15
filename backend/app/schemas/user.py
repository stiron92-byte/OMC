from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import date, datetime
from .user_profiles import UserProfileBase
from .user_ideal_preferences import UserIdealPreferencesSignUpCreate

class UserInfo(BaseModel):
    user_id: str
    name: str
    password: str
    phone_number: str
    gender: str
    birthdate: date

class UserSignUp(BaseModel):
    users: UserInfo
    user_profiles: UserProfileBase
    user_ideal_preferences: UserIdealPreferencesSignUpCreate

class UserSignUpResponse(BaseModel):
    user_code: str
    name: str
    phone_number: str
    gender: str
    birthdate: date
    created_at: datetime

    class Config:
        from_attributes = True

from .user_profiles import UserProfileInDB
from .user_ideal_preferences import UserIdealPreferencesInDB

class UserStageStatus(BaseModel):
    """회원가입 단계 상태"""
    basic_signup: bool
    survey_completed: bool
    document_verified: bool

class UserStageInfo(BaseModel):
    """사용자 회원가입 단계 정보"""
    current_stage: int
    stage_name: str
    stage_description: str
    stage_status: UserStageStatus
    is_completed: bool

class UserInfoResponse(BaseModel):
    user_code: str
    user_id: str
    name: str
    phone_number: str
    gender: str
    birthdate: date
    role: str
    is_dormant: bool
    created_at: datetime
    profile: Optional[UserProfileInDB] = None
    ideal_preferences: Optional[list] = None
    stage_info: Optional[UserStageInfo] = None

    class Config:
        from_attributes = True

# 아이디 중복체크용 스키마
class UserIdCheckRequest(BaseModel):
    """아이디 중복체크 요청 스키마"""
    user_id: str

class UserIdCheckResponse(BaseModel):
    """아이디 중복체크 응답 스키마"""
    user_id: str
    is_available: bool  # True: 사용 가능, False: 이미 사용 중
    message: str 