from sqlalchemy import Column, Integer, String, Date, TIMESTAMP
from sqlalchemy.orm import relationship
from app.utility.database import Base

class Users(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), nullable=False)
    phone_number = Column(String(20), nullable=False, unique=True)
    gender = Column(String(10), nullable=False)
    birthdate = Column(Date, nullable=False)
    created_at = Column(TIMESTAMP, nullable=False)

    profile = relationship("UserProfiles", back_populates="user", uselist=False)
    # 다른 관계는 추후 추가 