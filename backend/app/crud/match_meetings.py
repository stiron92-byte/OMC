from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from typing import List, Optional
from ..models.match_meetings import MatchMeetings
from ..schemas.match_meetings import MatchMeetingsCreate, MatchMeetingsUpdate


def create_match_meeting(db: Session, match_meeting: MatchMeetingsCreate) -> MatchMeetings:
    db_match_meeting = MatchMeetings(**match_meeting.dict())
    db.add(db_match_meeting)
    db.commit()
    db.refresh(db_match_meeting)
    return db_match_meeting


def get_match_meeting(db: Session, meeting_id: int) -> Optional[MatchMeetings]:
    return db.query(MatchMeetings).filter(MatchMeetings.id == meeting_id).first()


def get_match_meetings_by_user_id(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[MatchMeetings]:
    return db.query(MatchMeetings).filter(MatchMeetings.user_id == user_id).offset(skip).limit(limit).all()


def get_match_meetings_by_matched_user_id(db: Session, matched_user_id: int, skip: int = 0, limit: int = 100) -> List[MatchMeetings]:
    return db.query(MatchMeetings).filter(MatchMeetings.matched_user_id == matched_user_id).offset(skip).limit(limit).all()


def get_match_meetings_by_status(db: Session, meeting_status: str, skip: int = 0, limit: int = 100) -> List[MatchMeetings]:
    return db.query(MatchMeetings).filter(MatchMeetings.meeting_status == meeting_status).offset(skip).limit(limit).all()


def get_match_meetings(db: Session, skip: int = 0, limit: int = 100) -> List[MatchMeetings]:
    return db.query(MatchMeetings).offset(skip).limit(limit).all()


def update_match_meeting(db: Session, meeting_id: int, match_meeting: MatchMeetingsUpdate) -> Optional[MatchMeetings]:
    db_match_meeting = db.query(MatchMeetings).filter(MatchMeetings.id == meeting_id).first()
    if db_match_meeting:
        update_data = match_meeting.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_match_meeting, field, value)
        db.commit()
        db.refresh(db_match_meeting)
    return db_match_meeting


def delete_match_meeting(db: Session, meeting_id: int) -> bool:
    db_match_meeting = db.query(MatchMeetings).filter(MatchMeetings.id == meeting_id).first()
    if db_match_meeting:
        db.delete(db_match_meeting)
        db.commit()
        return True
    return False


def get_meeting_count_by_user_id(db: Session, user_id: int, status: str = None) -> int:
    """사용자별 미팅 개수를 조회합니다."""
    query = db.query(MatchMeetings).filter(MatchMeetings.user_id == user_id)
    if status:
        query = query.filter(MatchMeetings.meeting_status == status)
    return query.count()


def get_meeting_count_by_status(db: Session, status: str = None) -> int:
    """상태별 미팅 개수를 조회합니다."""
    query = db.query(MatchMeetings)
    if status:
        query = query.filter(MatchMeetings.meeting_status == status)
    return query.count()


def get_recent_match_meetings_by_user_id(db: Session, user_id: int, days: int = 30) -> List[MatchMeetings]:
    """사용자의 최근 미팅 내역을 조회합니다."""
    from datetime import datetime, timedelta
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    return db.query(MatchMeetings).filter(
        and_(MatchMeetings.user_id == user_id, MatchMeetings.created_at >= cutoff_date)
    ).order_by(MatchMeetings.created_at.desc()).all() 