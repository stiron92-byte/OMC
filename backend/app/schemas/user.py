from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import date, datetime
from .user_profiles import UserProfileBase
from .user_ideal_preferences import UserIdealPreferencesSignUpCreate

class UserInfo(BaseModel):
    user_id: str
    name: str
    nickname: str
    password: str
    phone_number: str
    gender: str
    birthdate: date

    class Config:
        json_schema_extra = {
            "example": {
                "user_id": "testid",
                "name": "홍길동",
                "nickname": "hong123",
                "password": "pw1234",
                "phone_number": "010-1234-5678",
                "gender": "male",
                "birthdate": "1990-01-01",
            }
        }

class UserSignUp(BaseModel):
    users: UserInfo
    user_profiles: UserProfileBase
    user_ideal_preferences: UserIdealPreferencesSignUpCreate

    class Config:
        json_schema_extra = {
            "example": {
                "users": {
                    "user_id": "testid",
                    "name": "홍길동",
                    "nickname": "hong123",
                    "password": "pw1234",
                    "phone_number": "010-1234-5678",
                    "gender": "male",
                    "birthdate": "1990-01-01"
                },
                "user_profiles": {
                    "height": 175,
                    "weight": 70,
                    "financial_status": "중상",
                    "religion": "무교",
                    "drinking": "sometimes",
                    "smoking": "never",
                    "marital_status": "single",
                    "id_photo_url": "http://example.com/id.jpg",
                    "profile_photo_url": "http://example.com/profile.jpg",
                    "photo_match_result": "matched",
                    "children": "none",
                    "education": "대졸",
                    "income": "5000",
                    "location": "서울",
                    "job": "개발자",
                    "hobby": "등산"
                },
                "user_ideal_preferences": {
                    "preferences": [
                        {
                            "priority_order": 1,
                            "field_code": "AGE",
                            "desired_code": "25-35",
                            "desired_value": "25-35세"
                        }
                    ]
                }
            }
        }

class UserSignUpResponse(BaseModel):
    user_code: str
    name: str
    nickname: str
    phone_number: str
    gender: str
    birthdate: date
    created_at: datetime

    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "user_code": "U2400001",
                "name": "홍길동",
                "nickname": "hong123",
                "phone_number": "010-1234-5678",
                "gender": "male",
                "birthdate": "1990-01-01",
                "created_at": "2024-06-01T12:00:00"
            }
        }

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
    nickname: str
    phone_number: str
    gender: str
    birthdate: date
    role: str
    is_dormant: bool
    created_at: datetime
    profile: Optional[UserProfileInDB] = None
    ideal_preferences: Optional[List[UserIdealPreferencesInDB]] = None
    stage_info: Optional[UserStageInfo] = None

    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "user_code": "U2400001",
                "user_id": "testid",
                "name": "홍길동",
                "nickname": "hong123",
                "phone_number": "010-1234-5678",
                "gender": "male",
                "birthdate": "1990-01-01",
                "role": "user",
                "is_dormant": False,
                "created_at": "2024-06-01T12:00:00",
                "profile": None,
                "ideal_preferences": [],
                "stage_info": None
            }
        }

# 아이디 중복체크용 스키마
class UserIdCheckRequest(BaseModel):
    """아이디 중복체크 요청 스키마"""
    user_id: str

class UserIdCheckResponse(BaseModel):
    """아이디 중복체크 응답 스키마"""
    user_id: str
    exists: bool
    available: bool 

class RandomCallConsentUpdateRequest(BaseModel):
    consent: bool

class RandomCallConsentUpdateResponse(BaseModel):
    success: bool
    message: str 