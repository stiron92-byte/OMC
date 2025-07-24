from sqlalchemy import Column, Integer, String, Text, Boolean, TIMESTAMP
from sqlalchemy.orm import relationship
from app.database import Base
from sqlalchemy.sql import func

class FAQ(Base):
    __tablename__ = "faq"

    faq_id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    category = Column(String(100), nullable=True)  # FAQ 카테고리
    is_active = Column(Boolean, default=True)  # 활성화 여부 (삭제 대신 숨김처리)
    sort_order = Column(Integer, default=0)  # 정렬 순서
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now()) 