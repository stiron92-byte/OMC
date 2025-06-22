from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP
from sqlalchemy.orm import relationship
from app.utility.database import Base

class UserIdealPreferences(Base):
    __tablename__ = "user_ideal_preferences"

    preference_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    priority_1 = Column(String(50))
    priority_2 = Column(String(50))
    priority_3 = Column(String(50))
    created_at = Column(TIMESTAMP, nullable=False)

    user = relationship("Users") 