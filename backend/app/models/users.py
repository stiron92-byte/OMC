from sqlalchemy import Column, String, Date, TIMESTAMP, Enum, Boolean, Integer
from sqlalchemy.orm import relationship
from app.database import Base
from sqlalchemy.sql import func
from enum import Enum as PyEnum

class SignupStage(PyEnum):
    """회원가입 단계"""
    BASIC_SIGNUP = 1        # 1단계: 일반 회원가입
    SURVEY_COMPLETED = 2    # 2단계: 20문20답 응답완료
    DOCUMENT_VERIFIED = 3   # 3단계: 필수요청 서류 검증

class Users(Base):
    __tablename__ = "users"

    user_code = Column(String(8), primary_key=True, index=True)
    role = Column(Enum('user', 'admin'), default='user')
    user_id = Column(String(20))
    password = Column(String(225), nullable=False)
    name = Column(String(50), nullable=False)
    nickname = Column(String(50), unique=True, nullable=False)
    phone_number = Column(String(20), nullable=False, unique=True)
    gender = Column(Enum('male', 'female'), nullable=False)
    birthdate = Column(Date, nullable=False)
    is_dormant = Column(Boolean, default=False)
    random_call_consent = Column(Boolean, default=False)  # 랜덤전화 동의 여부
    signup_stage = Column(Integer, default=SignupStage.BASIC_SIGNUP.value, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    profile = relationship("UserProfiles", back_populates="user", uselist=False)
    ideal_preferences = relationship("UserIdealPreferences", back_populates="user")
    survey_answers = relationship("UserSurveyAnswer", back_populates="user")
    psychological_vector = relationship("UserPsychologicalVector", back_populates="user", uselist=False)
    devices = relationship("UserDevices", back_populates="user")
    notifications = relationship("UserNotifications", back_populates="user")
    documents = relationship("UserDocuments", back_populates="user")
    contacts = relationship("UserContacts", back_populates="user")
    # 다른 관계는 추후 추가 