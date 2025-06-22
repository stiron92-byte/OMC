from sqlalchemy import Column, Integer, DateTime, ForeignKey, TIMESTAMP, String
from app.utility.database import Base

class RandomCalls(Base):
    __tablename__ = "random_calls"

    call_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    scheduled_time = Column(DateTime)
    started_at = Column(DateTime)
    ended_by_user_id = Column(Integer, ForeignKey("users.user_id"))
    call_status = Column(String(50))
    next_action = Column(String(50))
    created_at = Column(TIMESTAMP, nullable=False) 