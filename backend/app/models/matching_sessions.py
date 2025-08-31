from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP, Text, JSON, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class MatchingSessions(Base):
    __tablename__ = "matching_sessions"

    session_id = Column(Integer, primary_key=True, index=True)
    matching_id = Column(String(50), unique=True, nullable=False, index=True)  # 고유 매칭 ID
    requester_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    
    # 매칭 상태: 'searching', 'waiting_response', 'matched', 'completed', 'failed', 'no_candidates'
    status = Column(String(20), nullable=False, default='searching')
    
    # 후보자 정보 (JSON 형태로 저장)
    candidates = Column(JSON, nullable=True)  # [{"user_code": "xxx", "response": "pending", "responded_at": null}, ...]
    
    # 매칭된 상대방 정보
    matched_user_code = Column(String(8), ForeignKey("users.user_code"), nullable=True)
    
    # 매칭 성사 시간
    matched_at = Column(TIMESTAMP, nullable=True)
    
    # 매칭 완료 시간
    completed_at = Column(TIMESTAMP, nullable=True)
    
    # 만료 시간
    expires_at = Column(TIMESTAMP, nullable=False)
    
    # 생성/수정 시간
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    # Constraints
    __table_args__ = (
        Index('idx_matching_id', 'matching_id'),
        Index('idx_requester_code', 'requester_code'),
        Index('idx_status', 'status'),
        Index('idx_expires_at', 'expires_at'),
        Index('idx_matching_sessions_status_expires', 'status', 'expires_at'),
    )

    # Relationships
    requester = relationship("Users", foreign_keys=[requester_code])
    matched_user = relationship("Users", foreign_keys=[matched_user_code])

    def __repr__(self):
        return f"<MatchingSessions(session_id={self.session_id}, matching_id='{self.matching_id}', status='{self.status}')>"
