from pydantic import BaseModel, Field
from typing import Optional, Literal
from enum import Enum

class DrinkingEnum(str, Enum):
    yes = 'yes'
    no = 'no'
    occasionally = 'occasionally'

class SmokingEnum(str, Enum):
    yes = 'yes'
    no = 'no'

class MaritalStatusEnum(str, Enum):
    single = 'single'
    divorced = 'divorced'
    widowed = 'widowed'

class UserProfileBase(BaseModel):
    height: Optional[int] = Field(None, description="키")
    weight: Optional[int] = Field(None, description="몸무게")
    financial_status: Optional[str] = Field(None, description="경제력")
    religion: Optional[str] = Field(None, description="종교 (마스터 테이블 코드값 사용)")
    drinking: Optional[str] = Field(None, description="음주 (마스터 테이블 코드값 사용)")
    smoking: Optional[str] = Field(None, description="흡연 (마스터 테이블 코드값 사용)")
    marital_status: Optional[str] = Field(None, description="결혼 상태 (마스터 테이블 코드값 사용)")
    id_photo_url: Optional[str] = Field(None, description="신분증 사진 URL")
    profile_photo_url: Optional[str] = Field(None, description="프로필 사진 URL")
    photo_match_result: Optional[Literal['미확인', '일치', '불일치']] = Field('미확인', description="사진 매칭 결과")
    children: Optional[str] = Field(None, description="자녀 상태 (마스터 테이블 코드값 사용)")
    education: Optional[str] = Field(None, description="학력 (마스터 테이블 코드값 사용)")
    income: Optional[str] = Field(None, description="소득 (마스터 테이블 코드값 사용)")
    location: Optional[str] = Field(None, description="지역 (마스터 테이블 코드값 사용)")
    job: Optional[str] = Field(None, description="직업 (마스터 테이블 코드값 사용)")
    hobby: Optional[str] = Field(None, description="취미")

    class Config:
        json_schema_extra = {
            "example": {
                "height": 175,
                "weight": 70,
                "financial_status": "안정적",
                "religion": "REL01",
                "drinking": "DRK01",
                "smoking": "SMK01",
                "marital_status": "SINGLE",
                "id_photo_url": "https://example.com/id.jpg",
                "profile_photo_url": "https://example.com/profile.jpg",
                "photo_match_result": "미확인",
                "children": "NONE",
                "education": "EDU03",
                "income": "INC02",
                "location": "29200",
                "job": "JOB01",
                "hobby": "등산"
            }
        }

class UserProfileCreate(UserProfileBase):
    user_code: str = Field(..., description="사용자 코드")

class UserProfileUpdate(UserProfileBase):
    pass

class UserProfileInDB(UserProfileBase):
    profile_id: int = Field(..., description="프로필 ID")
    user_code: str = Field(..., description="사용자 코드")

    class Config:
        from_attributes = True

class UserProfile(UserProfileInDB):
    pass 