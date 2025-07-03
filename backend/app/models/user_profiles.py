from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.utility.database import Base

class UserProfiles(Base):
    __tablename__ = "user_profiles"

    profile_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    height = Column(String(20), ForeignKey("height_ranges.height_code"))
    weight = Column(String(20), ForeignKey("weight_ranges.weight_code"))
    location = Column(String(100), ForeignKey("location_types.location_code"))
    financial_status = Column(String(100))
    religion = Column(String(20), ForeignKey("religion_types.religion_code"))
    drinking = Column(String(20), ForeignKey("drinking_types.drinking_code"))
    smoking = Column(String(20), ForeignKey("smoking_types.smoking_code"))
    marital_status = Column(String(20), ForeignKey("marital_status_types.status_code"))
    children = Column(String(20), ForeignKey("children_status_types.children_code"))
    education = Column(String(20), ForeignKey("education_levels.education_code"))
    income = Column(String(20), ForeignKey("income_levels.income_code"))
    job = Column(String(20), ForeignKey("job_categories.job_code"))
    hobby = Column(String(20))
    id_photo_url = Column(String(255))
    profile_photo_url = Column(String(255))
    photo_match_result = Column(Enum('미확인', '일치', '불일치'), default='미확인')

    user = relationship("Users", back_populates="profile") 