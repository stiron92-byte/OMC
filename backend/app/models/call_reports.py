from sqlalchemy import Column, Integer, ForeignKey, TIMESTAMP, String
from app.utility.database import Base

class CallReports(Base):
    __tablename__ = "call_reports"

    report_id = Column(Integer, primary_key=True, index=True)
    call_id = Column(Integer, ForeignKey("random_calls.call_id"), nullable=False)
    user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    reported_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    reason = Column(String(255))
    created_at = Column(TIMESTAMP, nullable=False) 