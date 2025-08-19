"""
연락처 관련 Pydantic 스키마
"""
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

class PhoneNumber(BaseModel):
    """전화번호 정보"""
    label: str = Field(..., description="전화번호 라벨 (mobile, home, work 등)")
    number: str = Field(..., description="전화번호")

class Contact(BaseModel):
    """연락처 정보"""
    recordID: str = Field(..., description="연락처 고유 ID")
    displayName: str = Field(..., description="연락처 이름")
    phoneNumbers: List[PhoneNumber] = Field(..., description="전화번호 목록")

class ContactUploadRequest(BaseModel):
    """연락처 업로드 요청"""
    contacts: List[Contact] = Field(..., description="연락처 목록")
    
    class Config:
        schema_extra = {
            "example": {
                "contacts": [
                    {
                        "recordID": "1",
                        "displayName": "홍길동",
                        "phoneNumbers": [
                            {
                                "label": "mobile",
                                "number": "01012345678"
                            }
                        ]
                    }
                ]
            }
        }

class ContactStatisticsResponse(BaseModel):
    """연락처 통계 응답"""
    total_contacts: int = Field(..., description="총 연락처 수")
    total_phone_numbers: int = Field(..., description="총 전화번호 수")
    known_app_users: int = Field(..., description="앱 사용자 중 지인 수")
    last_updated: Optional[str] = Field(None, description="마지막 업데이트 시간")
    
    class Config:
        schema_extra = {
            "example": {
                "total_contacts": 150,
                "total_phone_numbers": 200,
                "known_app_users": 5,
                "last_updated": "2024-01-15T10:30:00Z"
            }
        }
