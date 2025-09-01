from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime

class MyPageResponse(BaseModel):
    name: str
    age: int 
    job: str
    profile_photo_url: Optional[str] = None
    location: str
    heart_balance: int 
    like_count: int

class MyPageUpdateRequest(BaseModel):
    name: Optional[str] = None
    nickname: Optional[str] = None
    password: Optional[str] = None
    phone_number: Optional[str] = None
    birthdate: Optional[date] = None

    class Config:
        json_schema_extr = {
            "example": {
                "name": "홍길동",
                "password": "Test1234!",
                "phone_number": "010-1234-5678",
                "birthdate": "1970-01-01"
            }
        }

class UserProfileUpdate(BaseModel):
    height: Optional[str] = None
    weight: Optional[str] = None
    location: Optional[str] = None
    financial_status: Optional[str] = None
    religion: Optional[str] = None
    drinking: Optional[str] = None
    smoking: Optional[str] = None
    marital_status: Optional[str] = None
    children: Optional[str] = None
    education: Optional[str] = None
    income: Optional[str] = None
    job: Optional[str] = None
    hobby: Optional[str] = None
    profile_photo_url: Optional[str] = None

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

class HeartTransaction(BaseModel):
    amount: int
    transaction_type: str
    description: str
    date: datetime

class HeartHistoryResponse(BaseModel):
    heart_balance: int
    transactions: List[HeartTransaction]
