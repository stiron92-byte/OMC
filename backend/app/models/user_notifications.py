from sqlalchemy import Column, Integer, Boolean, String, ForeignKey, Text, DateTime, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class UserNotifications(Base):
    __tablename__ = "user_notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    notification_type = Column(String(20), nullable=False)  # match, message, system, payment, call, survey
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(String(20), default="unread", nullable=False)  # unread, read
    related_id = Column(Integer, nullable=True)  # 관련 ID (매칭 ID 등)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # 기존 필드들 (하위 호환성을 위해 유지)
    notification_id = Column(Integer, index=True)
    marketing_push = Column(Boolean, default=False)
    match_alerts = Column(Boolean, default=False)
    call_alerts = Column(Boolean, default=False)

    user = relationship("Users", back_populates="notifications")

    def __repr__(self):
        return f"<UserNotifications(id={self.id}, user_code='{self.user_code}', type='{self.notification_type}')>" 