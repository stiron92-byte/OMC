from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, TIMESTAMP
from app.utility.database import Base

class MatchMeetings(Base):
    __tablename__ = "match_meetings"

    meeting_id = Column(Integer, primary_key=True, index=True)
    match_id = Column(Integer, ForeignKey("matching_results.match_id"), nullable=False)
    user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    matched_user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    scheduled_at = Column(DateTime)
    location = Column(String(255))
    status = Column(String(50))
    created_at = Column(TIMESTAMP, nullable=False) 