from sqlalchemy import Column, BigInteger, String, DateTime, TIMESTAMP, ForeignKey, Text
from sqlalchemy.sql import func
from app.utility.database import Base

class RefreshToken(Base):
    __tablename__ = "refresh_tokens"
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_code = Column(String(8), ForeignKey("users.user_code", ondelete="CASCADE"), nullable=False)
    token = Column(String(255), unique=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())
    revoked_at = Column(DateTime, nullable=True)
    device_info = Column(String(255))
    ip_address = Column(String(45))
    user_agent = Column(Text) 