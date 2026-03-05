from sqlalchemy import Column, String, DateTime, ForeignKey, TIMESTAMP, Enum
from app.database import Base
import enum

class CallStatus(enum.Enum):
    SCHEDULED = "scheduled"
    COMPLETED = "completed" 
    ENDED_BY_USER = "ended_by_user"

class NextAction(enum.Enum):
    PENDING = "pending"
    MATCH_REQUESTED = "match_requested"
    REVIEW_WRITTEN = "review_written"
    SKIPPED = "skipped"

class RandomCalls(Base):
    __tablename__ = "random_calls"

    call_id = Column(String(64), primary_key=True, index=True)
    user1_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    user2_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    scheduled_time = Column(DateTime, nullable=False)
    started_at = Column(DateTime, nullable=True)
    ended_at = Column(DateTime, nullable=True)
    ended_by_user_code = Column(String(8), ForeignKey("users.user_code"), nullable=True)
    call_status = Column(Enum(CallStatus), default=CallStatus.SCHEDULED)
    next_action = Column(Enum(NextAction), default=NextAction.PENDING)
    created_at = Column(TIMESTAMP, nullable=False) 