from sqlalchemy import Column, Integer, String, Float, ForeignKey, Enum, Boolean, DateTime
from sqlalchemy.orm import relationship
from app.utility.database import Base
import enum
from datetime import datetime

# 질문 카테고리 열거형 정의
class QuestionCategory(enum.Enum):
    CONFLICT_RESOLUTION = "conflict_resolution"  # 갈등 해결
    EMOTIONAL_INTIMACY = "emotional_intimacy"    # 정서적 친밀감
    DATING_STYLE = "dating_style"               # 데이트 스타일
    LIFE_RHYTHM = "life_rhythm"                 # 생활 리듬
    COMMUNICATION = "communication"             # 의사소통
    VALUES = "values"                           # 가치관

# 성격 질문 모델
class PersonalityQuestion(Base):
    __tablename__ = "personality_questions"

    id = Column(Integer, primary_key=True, index=True)
    question_text = Column(String(500))
    category = Column(String(50))
    created_at = Column(DateTime, default=datetime.utcnow)

# 사용자 응답 모델
class UserResponse(Base):
    __tablename__ = "user_responses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    question_id = Column(Integer, ForeignKey("personality_questions.id"))
    response = Column(String(500))
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="responses")
    question = relationship("PersonalityQuestion")

# 사용자 모델
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True)
    name = Column(String(50))
    age = Column(Integer)
    gender = Column(String(10))
    location = Column(String(100))
    bio = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    personality_vector = Column(String)  # 60개 질문에 대한 응답을 벡터로 저장 (JSON 문자열)
    responses = relationship("UserResponse", back_populates="user")  # 사용자의 모든 응답 