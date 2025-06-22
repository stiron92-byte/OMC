from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.utility.database import Base

class UserProfiles(Base):
    __tablename__ = "user_profiles"

    profile_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False, unique=True)
    height = Column(Integer)
    weight = Column(Integer)
    family_status = Column(String(50))
    has_children = Column(Boolean)
    religion = Column(String(50))
    drinking = Column(String(50))
    smoking = Column(String(50))
    marital_status = Column(String(50))

    user = relationship("Users", back_populates="profile") 