from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP
from app.utility.database import Base

class UserDecision(Base):
    __tablename__ = "user_decision"

    decision_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    matched_user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    decision = Column(String(50), nullable=False)
    decided_at = Column(TIMESTAMP, nullable=False) 