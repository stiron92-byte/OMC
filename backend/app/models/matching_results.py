from sqlalchemy import Column, Integer, Float, String, ForeignKey, TIMESTAMP
from app.utility.database import Base

class MatchingResults(Base):
    __tablename__ = "matching_results"

    match_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    matched_user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    compatibility_score = Column(Float)
    match_reason = Column(String(255))
    matched_at = Column(TIMESTAMP, nullable=False) 