from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class UserDeviceBase(BaseModel):
    device_id: Optional[str] = Field(None, description="디바이스 고유 ID")
    fcm_token: str = Field(..., description="FCM 토큰")
    os_type: Optional[str] = Field(None, description="운영체제 타입 (android, ios, web)")
    app_version: Optional[str] = Field(None, description="앱 버전")

class UserDeviceCreate(UserDeviceBase):
    user_code: str = Field(..., description="사용자 코드")

class UserDeviceUpdate(BaseModel):
    fcm_token: Optional[str] = Field(None, description="FCM 토큰")
    os_type: Optional[str] = Field(None, description="운영체제 타입")
    app_version: Optional[str] = Field(None, description="앱 버전")
    is_active: Optional[str] = Field(None, description="활성 상태")

class UserDeviceInDB(UserDeviceBase):
    id: int = Field(..., description="디바이스 ID")
    user_code: str = Field(..., description="사용자 코드")
    is_active: str = Field(..., description="활성 상태")
    created_at: datetime = Field(..., description="생성 시간")
    updated_at: datetime = Field(..., description="수정 시간")

    class Config:
        from_attributes = True

class UserDevice(UserDeviceInDB):
    pass

class DeviceRegistrationRequest(BaseModel):
    device_id: Optional[str] = Field(None, description="디바이스 고유 ID")
    fcm_token: str = Field(..., description="FCM 토큰")
    os_type: Optional[str] = Field(None, description="운영체제 타입")
    app_version: Optional[str] = Field(None, description="앱 버전")

class DeviceRegistrationResponse(BaseModel):
    success: bool = Field(..., description="등록 성공 여부")
    message: str = Field(..., description="응답 메시지")
    device_id: Optional[str] = Field(None, description="등록된 디바이스 ID")  # 문자열로 변경 