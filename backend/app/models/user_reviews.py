from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP
from sqlalchemy.orm import relationship
from app.database import Base

class UserReview(Base):
    __tablename__ = "user_reviews"

    review_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    content = Column(String(255))
    like_count = Column(Integer, default=0)
    created_at = Column(TIMESTAMP, nullable=False)

    user = relationship("Users") 