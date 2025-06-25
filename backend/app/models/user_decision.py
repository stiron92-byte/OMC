from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP
from app.utility.database import Base

class UserDecision(Base):
    __tablename__ = "user_decision"

    decision_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    matched_user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    decision = Column(String(50), nullable=False)
    decided_at = Column(TIMESTAMP, nullable=False) 