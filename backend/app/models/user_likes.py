from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP, Enum
from sqlalchemy.orm import relationship
from app.database import Base
from sqlalchemy.sql import func

class UserLikes(Base):
    __tablename__ = "user_likes"

    like_id = Column(Integer, primary_key=True, index=True)
    from_user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    to_user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    like_type = Column(Enum('match_meeting', 'random_call', 'review'), nullable=False)
    related_review_id = Column(Integer, ForeignKey("user_reviews.review_id"), nullable=True)
    liked_at = Column(TIMESTAMP, server_default=func.now())

    from_user = relationship("Users", foreign_keys=[from_user_code])
    to_user = relationship("Users", foreign_keys=[to_user_code])
    related_review = relationship("UserReview", foreign_keys=[related_review_id]) 