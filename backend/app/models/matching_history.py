from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP, Text, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class MatchingHistory(Base):
    __tablename__ = "matching_history"

    history_id = Column(Integer, primary_key=True, index=True)
    matching_id = Column(String(50), nullable=False, index=True)
    user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    other_user_code = Column(String(8), ForeignKey("users.user_code"), nullable=False)
    
    # 매칭 결과: 'rejected', 'failed', 'expired', 'no_candidates'
    result = Column(String(20), nullable=False)
    
    # 거절 이유 (선택사항)
    rejection_reason = Column(Text, nullable=True)
    
    # 매칭 시도 시간
    attempted_at = Column(TIMESTAMP, nullable=False)
    
    # 생성 시간
    created_at = Column(TIMESTAMP, server_default=func.now())

    # Constraints
    __table_args__ = (
        Index('idx_matching_id', 'matching_id'),
        Index('idx_user_code', 'user_code'),
        Index('idx_other_user_code', 'other_user_code'),
        Index('idx_result', 'result'),
        Index('idx_attempted_at', 'attempted_at'),
        Index('idx_matching_history_user_other', 'user_code', 'other_user_code'),
    )

    # Relationships
    user = relationship("Users", foreign_keys=[user_code])
    other_user = relationship("Users", foreign_keys=[other_user_code])

    def __repr__(self):
        return f"<MatchingHistory(history_id={self.history_id}, user_code='{self.user_code}', other_user_code='{self.other_user_code}', result='{self.result}')>"
