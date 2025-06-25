from sqlalchemy import Column, Integer, String, Float, ForeignKey, TIMESTAMP
from app.utility.database import Base

class UserIdealResult(Base):
    __tablename__ = "user_ideal_result"

    result_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    category = Column(String(50))
    score_self = Column(Float)
    score_other = Column(Float)
    created_at = Column(TIMESTAMP, nullable=False) 