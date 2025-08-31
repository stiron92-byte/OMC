from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP, Text, JSON, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class MatchingMeetingPlaces(Base):
    __tablename__ = "matching_meeting_places"

    place_id = Column(Integer, primary_key=True, index=True)
    matching_id = Column(String(50), ForeignKey("matching_sessions.matching_id"), nullable=False)
    
    # 장소 정보
    place_name = Column(String(255), nullable=False)
    place_address = Column(String(500), nullable=False)
    place_type = Column(String(50), nullable=True)  # 'naver_place', 'user_preference'
    place_id_naver = Column(String(100), nullable=True)  # 네이버 플레이스 ID
    place_phone = Column(String(50), nullable=True)
    place_url = Column(String(500), nullable=True)
    
    # 위치 정보
    latitude = Column(String(20), nullable=True)
    longitude = Column(String(20), nullable=True)
    
    # 선택된 일정들 (JSON 형태로 저장)
    selected_dates = Column(JSON, nullable=True)  # [{"date": "2024-01-20", "time": "14:00", "selected_by": "user_code"}, ...]
    
    # 최종 선택된 일정
    final_date = Column(String(20), nullable=True)  # YYYY-MM-DD
    final_time = Column(String(10), nullable=True)  # HH:MM
    
    # 상태: 'proposed', 'selected', 'confirmed'
    status = Column(String(20), nullable=False, default='proposed')
    
    # 생성/수정 시간
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    # Constraints
    __table_args__ = (
        Index('idx_matching_id', 'matching_id'),
        Index('idx_place_type', 'place_type'),
        Index('idx_status', 'status'),
        Index('idx_matching_meeting_places_matching_status', 'matching_id', 'status'),
    )

    # Relationships
    matching_session = relationship("MatchingSessions", foreign_keys=[matching_id])

    def __repr__(self):
        return f"<MatchingMeetingPlaces(place_id={self.place_id}, matching_id='{self.matching_id}', place_name='{self.place_name}')>"
