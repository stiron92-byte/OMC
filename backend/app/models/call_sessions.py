from sqlalchemy import Column, Integer, String, DateTime, Text, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class CallSession(Base):
    __tablename__ = "call_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(255), unique=True, index=True, nullable=False)
    user_man = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    user_woman = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    janus_session_id = Column(String(255), nullable=True)
    janus_handle_id = Column(String(255), nullable=True)
    status = Column(String(50), default="waiting")  # waiting, connected, ended, failed
    start_time = Column(DateTime(timezone=True), server_default=func.now())
    end_time = Column(DateTime(timezone=True), nullable=True)
    duration_seconds = Column(Integer, nullable=True)
    recording_url = Column(Text, nullable=True)
    stt_text = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user_man_rel = relationship("Users", foreign_keys=[user_man])
    user_woman_rel = relationship("Users", foreign_keys=[user_woman])

class CallLog(Base):
    __tablename__ = "call_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    call_session_id = Column(Integer, ForeignKey("call_sessions.id"), nullable=False)
    user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    event_type = Column(String(100), nullable=False)  # offer, answer, ice_candidate, etc.
    event_data = Column(Text, nullable=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    call_session = relationship("CallSession")
    user = relationship("Users") 