from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class NotificationType(str, Enum):
    MATCH = "match"
    MESSAGE = "message"
    SYSTEM = "system"
    PAYMENT = "payment"
    CALL = "call"
    SURVEY = "survey"


class NotificationStatus(str, Enum):
    UNREAD = "unread"
    READ = "read"
    ARCHIVED = "archived"


class UserNotificationBase(BaseModel):
    user_code: str = Field(..., description="사용자 코드")
    notification_type: NotificationType = Field(..., description="알림 타입")
    title: str = Field(..., description="알림 제목")
    message: str = Field(..., description="알림 메시지")
    status: NotificationStatus = Field(NotificationStatus.UNREAD, description="알림 상태")
    related_id: Optional[int] = Field(None, description="관련 ID")
    is_active: bool = Field(True, description="활성 상태")


class UserNotificationCreate(UserNotificationBase):
    pass


class UserNotificationUpdate(BaseModel):
    notification_type: Optional[NotificationType] = Field(None, description="알림 타입")
    title: Optional[str] = Field(None, description="알림 제목")
    message: Optional[str] = Field(None, description="알림 메시지")
    status: Optional[NotificationStatus] = Field(None, description="알림 상태")
    related_id: Optional[int] = Field(None, description="관련 ID")
    is_active: Optional[bool] = Field(None, description="활성 상태")


class UserNotificationInDB(UserNotificationBase):
    notification_id: int = Field(..., description="알림 ID")
    created_at: datetime = Field(..., description="생성 시간")
    updated_at: datetime = Field(..., description="수정 시간")

    class Config:
        from_attributes = True


class UserNotification(UserNotificationInDB):
    pass 