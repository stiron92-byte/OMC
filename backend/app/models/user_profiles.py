from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.utility.database import Base

class UserProfiles(Base):
    __tablename__ = "user_profiles"

    profile_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    height = Column(Integer)
    weight = Column(Integer)
    family_status = Column(String(100))
    has_children = Column(Boolean)
    financial_status = Column(String(100))
    religion = Column(String(20))
    drinking = Column(String(20))
    smoking = Column(String(20))
    marital_status = Column(String(20))
    children = Column(String(20))
    education = Column(String(20))
    income = Column(String(20))
    id_photo_url = Column(String(255))
    profile_photo_url = Column(String(255))
    photo_match_result = Column(Enum('미확인', '일치', '불일치'), default='미확인')

    user = relationship("Users", back_populates="profile") 