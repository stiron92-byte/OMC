from sqlalchemy import Column, String, Date, TIMESTAMP, Enum, Boolean
from sqlalchemy.orm import relationship
from app.database import Base
from sqlalchemy.sql import func

class Users(Base):
    __tablename__ = "users"

    user_code = Column(String(8), primary_key=True, index=True)
    role = Column(Enum('user', 'admin'), default='user')
    user_id = Column(String(20))
    password = Column(String(225), nullable=False)
    name = Column(String(50), nullable=False)
    phone_number = Column(String(20), nullable=False, unique=True)
    gender = Column(Enum('male', 'female'), nullable=False)
    birthdate = Column(Date, nullable=False)
    is_dormant = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    profile = relationship("UserProfiles", back_populates="user", uselist=False)
    ideal_preferences = relationship("UserIdealPreferences", back_populates="user")
    survey_answers = relationship("UserSurveyAnswer", back_populates="user")
    psychological_vector = relationship("UserPsychologicalVector", back_populates="user", uselist=False)
    devices = relationship("UserDevices", back_populates="user")
    notifications = relationship("UserNotifications", back_populates="user")
    # 다른 관계는 추후 추가 