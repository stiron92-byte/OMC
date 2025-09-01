"""
프로필 사진 관련 Pydantic 스키마
"""
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime

class ProfilePhotoUploadResponse(BaseModel):
    """프로필 사진 업로드 응답"""
    success: bool = Field(..., description="업로드 성공 여부")
    message: str = Field(..., description="응답 메시지")
    file_url: str = Field(..., description="업로드된 파일 URL")
    file_size: int = Field(..., description="파일 크기 (bytes)")
    filename: str = Field(..., description="파일명")
    
    class Config:
        json_schema_extra = {
            "example": {
                "success": True,
                "message": "프로필 사진이 성공적으로 업로드되었습니다.",
                "file_url": "/uploads/profile_photos/2024/01/profile_U2500001_abc123.jpg",
                "file_size": 1024000,
                "filename": "profile_U2500001_abc123.jpg"
            }
        }

class ProfilePhotoInfo(BaseModel):
    """프로필 사진 정보"""
    has_photo: bool = Field(..., description="프로필 사진 존재 여부")
    file_url: Optional[str] = Field(None, description="파일 URL")
    file_info: Optional[Dict[str, Any]] = Field(None, description="파일 상세 정보")
    
    class Config:
        json_schema_extra = {
            "example": {
                "has_photo": True,
                "file_url": "/uploads/profile_photos/2024/01/profile_U2500001_abc123.jpg",
                "file_info": {
                    "file_path": "uploads/profile_photos/2024/01/profile_U2500001_abc123.jpg",
                    "file_size": 1024000,
                    "created_at": "2024-01-15T10:30:00",
                    "modified_at": "2024-01-15T10:30:00",
                    "exists": True
                }
            }
        }

class ProfilePhotoDeleteResponse(BaseModel):
    """프로필 사진 삭제 응답"""
    success: bool = Field(..., description="삭제 성공 여부")
    message: str = Field(..., description="응답 메시지")
    
    class Config:
        json_schema_extra = {
            "example": {
                "success": True,
                "message": "프로필 사진이 삭제되었습니다."
            }
        }

class ProfilePhotoUpdateResponse(BaseModel):
    """프로필 사진 변경 응답"""
    success: bool = Field(..., description="변경 성공 여부")
    message: str = Field(..., description="응답 메시지")
    file_url: str = Field(..., description="새로운 파일 URL")
    file_size: int = Field(..., description="파일 크기 (bytes)")
    filename: str = Field(..., description="파일명")
    
    class Config:
        json_schema_extra = {
            "example": {
                "success": True,
                "message": "프로필 사진이 성공적으로 변경되었습니다.",
                "file_url": "/uploads/profile_photos/U2500001/profile_abc123.jpg",
                "file_size": 1024000,
                "filename": "profile_abc123.jpg"
            }
        }

class ProfilePhotoCurrentResponse(BaseModel):
    """현재 프로필 사진 조회 응답"""
    success: bool = Field(..., description="조회 성공 여부")
    has_photo: bool = Field(..., description="프로필 사진 존재 여부")
    file_url: Optional[str] = Field(None, description="파일 URL")
    file_info: Optional[Dict[str, Any]] = Field(None, description="파일 상세 정보")
    message: str = Field(..., description="응답 메시지")
    
    class Config:
        json_schema_extra = {
            "example": {
                "success": True,
                "has_photo": True,
                "file_url": "/uploads/profile_photos/U2500001/profile_abc123.jpg",
                "file_info": {
                    "file_path": "uploads/profile_photos/U2500001/profile_abc123.jpg",
                    "file_size": 1024000,
                    "created_at": "2024-01-15T10:30:00",
                    "modified_at": "2024-01-15T10:30:00",
                    "exists": True
                },
                "message": "프로필 사진을 성공적으로 조회했습니다."
            }
        }
