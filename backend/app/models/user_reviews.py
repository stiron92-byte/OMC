from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP
from sqlalchemy.orm import relationship
from app.utility.database import Base

class UserReview(Base):
    __tablename__ = "user_reviews"

    id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    content = Column(String(255))
    created_at = Column(TIMESTAMP, nullable=False)

    user = relationship("Users") 