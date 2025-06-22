from sqlalchemy import Column, Integer, String, DateTime, Boolean, Float, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.utility.database import Base
from app.schemas.user import UserResponse

class User(Base):
    __tablename__ = "users"
    __table_args__ = {'extend_existing': True}

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    name = Column(String(50), nullable=False)
    birth_date = Column(DateTime, nullable=False)
    gender = Column(String(20), nullable=False)
    location = Column(String(100), nullable=False)
    profile_image = Column(String(255))
    height = Column(Float)
    political_views = Column(String(50))
    marriage_intention = Column(String(50))
    other_preferences = Column(JSON)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    responses = relationship("UserResponse", back_populates="user")

class PartnerPreference(Base):
    __tablename__ = "partner_preferences"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False)
    min_age = Column(Integer)
    max_age = Column(Integer)
    preferred_gender = Column(String(20))
    location_preference = Column(String(100))
    height_preference = Column(JSON)
    political_views_preference = Column(JSON)
    marriage_intention_preference = Column(String(50))
    other_preferences = Column(JSON)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class Match(Base):
    __tablename__ = "matches"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False)
    matched_user_id = Column(Integer, nullable=False)
    match_score = Column(Float, nullable=False)
    preference_match_score = Column(Float, nullable=False)
    personality_match_score = Column(Float, nullable=False)
    is_mutual = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now()) 