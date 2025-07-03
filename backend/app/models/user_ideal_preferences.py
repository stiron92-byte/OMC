from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP
from sqlalchemy.orm import relationship
from app.utility.database import Base
from sqlalchemy.sql import func

class UserIdealPreferences(Base):
    __tablename__ = "user_ideal_preferences"

    preference_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    priority_order = Column(Integer, nullable=False)  # 1순위, 2순위 등
    field_code = Column(String(50), ForeignKey("ideal_priority_types.priority_code"), nullable=False)  # 항목 키 (예: religion)
    desired_code = Column(String(50))  # 선택한 코드값 (예: '02')
    desired_value = Column(String(100))  # 선택한 이름 (예: '불교')
    created_at = Column(TIMESTAMP, server_default=func.now())

    user = relationship("Users", back_populates="ideal_preferences") 