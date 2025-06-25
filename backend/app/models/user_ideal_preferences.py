from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP
from sqlalchemy.orm import relationship
from app.utility.database import Base
from sqlalchemy.sql import func

class UserIdealPreferences(Base):
    __tablename__ = "user_ideal_preferences"

    preference_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    priority_1 = Column(String(50), nullable=False)
    priority_1_value = Column(String(50))
    priority_2 = Column(String(50), nullable=False)
    priority_2_value = Column(String(50))
    created_at = Column(TIMESTAMP, server_default=func.now())

    user = relationship("Users", back_populates="ideal_preferences") 