from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP
from app.utility.database import Base

class CallNextSteps(Base):
    __tablename__ = "call_next_steps"

    step_id = Column(Integer, primary_key=True, index=True)
    call_id = Column(Integer, ForeignKey("random_calls.call_id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    action = Column(String(50))
    created_at = Column(TIMESTAMP, nullable=False) 