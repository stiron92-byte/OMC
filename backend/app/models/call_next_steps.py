from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP
from app.utility.database import Base

class CallNextSteps(Base):
    __tablename__ = "call_next_steps"

    step_id = Column(Integer, primary_key=True, index=True)
    call_id = Column(Integer, ForeignKey("random_calls.call_id"), nullable=False)
    user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    action = Column(String(50))
    created_at = Column(TIMESTAMP, nullable=False) 