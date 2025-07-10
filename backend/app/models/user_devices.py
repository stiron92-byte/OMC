from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class UserDevices(Base):
    __tablename__ = "user_devices"

    id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(8), ForeignKey("users.user_code", ondelete="CASCADE"), nullable=False)
    device_id = Column(String(100), nullable=True)  # 디바이스 고유 ID
    fcm_token = Column(String(255), nullable=False)  # FCM 토큰
    os_type = Column(String(20), nullable=True)  # android, ios, web
    app_version = Column(String(20), nullable=True)  # 앱 버전
    is_active = Column(String(1), default='Y', nullable=False)  # 활성 상태
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    # Constraints
    __table_args__ = (
        Index('idx_user_code', 'user_code'),
        Index('idx_fcm_token', 'fcm_token'),
        Index('idx_device_id', 'device_id'),
        Index('idx_is_active', 'is_active'),
        Index('idx_user_devices_user_active', 'user_code', 'is_active'),
    )

    # Relationships
    user = relationship("Users", back_populates="devices")

    def __repr__(self):
        return f"<UserDevices(id={self.id}, user_code='{self.user_code}', device_id='{self.device_id}')>" 