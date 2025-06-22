from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from typing import List, Optional
from ..models.matching_results import MatchingResults
from ..schemas.matching_results import MatchingResultsCreate, MatchingResultsUpdate


def create_matching_result(db: Session, matching_result: MatchingResultsCreate) -> MatchingResults:
    db_matching_result = MatchingResults(**matching_result.dict())
    db.add(db_matching_result)
    db.commit()
    db.refresh(db_matching_result)
    return db_matching_result


def get_matching_result(db: Session, result_id: int) -> Optional[MatchingResults]:
    return db.query(MatchingResults).filter(MatchingResults.id == result_id).first()


def get_matching_results_by_user_id(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[MatchingResults]:
    return db.query(MatchingResults).filter(MatchingResults.user_id == user_id).offset(skip).limit(limit).all()


def get_matching_results_by_matched_user_id(db: Session, matched_user_id: int, skip: int = 0, limit: int = 100) -> List[MatchingResults]:
    return db.query(MatchingResults).filter(MatchingResults.matched_user_id == matched_user_id).offset(skip).limit(limit).all()


def get_matching_results_by_status(db: Session, match_status: str, skip: int = 0, limit: int = 100) -> List[MatchingResults]:
    return db.query(MatchingResults).filter(MatchingResults.match_status == match_status).offset(skip).limit(limit).all()


def get_matching_results(db: Session, skip: int = 0, limit: int = 100) -> List[MatchingResults]:
    return db.query(MatchingResults).offset(skip).limit(limit).all()


def update_matching_result(db: Session, result_id: int, matching_result: MatchingResultsUpdate) -> Optional[MatchingResults]:
    db_matching_result = db.query(MatchingResults).filter(MatchingResults.id == result_id).first()
    if db_matching_result:
        update_data = matching_result.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_matching_result, field, value)
        db.commit()
        db.refresh(db_matching_result)
    return db_matching_result


def delete_matching_result(db: Session, result_id: int) -> bool:
    db_matching_result = db.query(MatchingResults).filter(MatchingResults.id == result_id).first()
    if db_matching_result:
        db.delete(db_matching_result)
        db.commit()
        return True
    return False


def get_match_count_by_user_id(db: Session, user_id: int, status: str = None) -> int:
    """사용자별 매칭 결과 개수를 조회합니다."""
    query = db.query(MatchingResults).filter(MatchingResults.user_id == user_id)
    if status:
        query = query.filter(MatchingResults.match_status == status)
    return query.count()


def get_match_count_by_status(db: Session, status: str = None) -> int:
    """상태별 매칭 결과 개수를 조회합니다."""
    query = db.query(MatchingResults)
    if status:
        query = query.filter(MatchingResults.match_status == status)
    return query.count()


def get_recent_matching_results_by_user_id(db: Session, user_id: int, days: int = 30) -> List[MatchingResults]:
    """사용자의 최근 매칭 결과를 조회합니다."""
    from datetime import datetime, timedelta
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    return db.query(MatchingResults).filter(
        and_(MatchingResults.user_id == user_id, MatchingResults.created_at >= cutoff_date)
    ).order_by(MatchingResults.created_at.desc()).all() 