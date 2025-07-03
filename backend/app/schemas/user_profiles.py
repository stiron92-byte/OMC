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
    height: Optional[str] = Field(None, description="키 (마스터 테이블 코드값 사용)")
    weight: Optional[str] = Field(None, description="몸무게 (마스터 테이블 코드값 사용)")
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
                "height": "H04",             # 마스터테이블 코드값: H04 (171~180cm)
                "weight": "W03",             # 마스터테이블 코드값: W03 (61~70kg)
                "financial_status": "안정적",
                "religion": "BUDDHISM",      # 마스터테이블 코드값: BUDDHISM
                "drinking": "REGULAR",       # 마스터테이블 코드값: REGULAR
                "smoking": "NON_SMOKER",     # 마스터테이블 코드값: NON_SMOKER
                "marital_status": "SINGLE",  # 마스터테이블 코드값: SINGLE
                "id_photo_url": "https://example.com/id.jpg",
                "profile_photo_url": "https://example.com/profile.jpg",
                "photo_match_result": "미확인",
                "children": "NO_CHILDREN",   # 마스터테이블 코드값: NO_CHILDREN
                "education": "08",           # 마스터테이블 코드값: 08 (대학(4년) 졸업)
                "income": "05",              # 마스터테이블 코드값: 05 (3천만원 이상 ~ 4천만원 미만)
                "location": "11680",         # 마스터테이블 코드값: 11680 (강남구)
                "job": "03",                 # 마스터테이블 코드값: 03 (공무원)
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