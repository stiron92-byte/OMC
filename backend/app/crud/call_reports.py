from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from typing import List, Optional
from ..models.call_reports import CallReports
from ..schemas.call_reports import CallReportsCreate, CallReportsUpdate


def create_call_report(db: Session, call_report: CallReportsCreate) -> CallReports:
    db_call_report = CallReports(**call_report.dict())
    db.add(db_call_report)
    db.commit()
    db.refresh(db_call_report)
    return db_call_report


def get_call_report(db: Session, report_id: int) -> Optional[CallReports]:
    return db.query(CallReports).filter(CallReports.id == report_id).first()


def get_call_reports_by_call_id(db: Session, call_id: int, skip: int = 0, limit: int = 100) -> List[CallReports]:
    return db.query(CallReports).filter(CallReports.call_id == call_id).offset(skip).limit(limit).all()


def get_call_reports_by_reporter_id(db: Session, reporter_id: int, skip: int = 0, limit: int = 100) -> List[CallReports]:
    return db.query(CallReports).filter(CallReports.reporter_id == reporter_id).offset(skip).limit(limit).all()


def get_call_reports_by_reported_user_id(db: Session, reported_user_id: int, skip: int = 0, limit: int = 100) -> List[CallReports]:
    return db.query(CallReports).filter(CallReports.reported_user_id == reported_user_id).offset(skip).limit(limit).all()


def get_call_reports_by_status(db: Session, status: str, skip: int = 0, limit: int = 100) -> List[CallReports]:
    return db.query(CallReports).filter(CallReports.status == status).offset(skip).limit(limit).all()


def get_call_reports(db: Session, skip: int = 0, limit: int = 100) -> List[CallReports]:
    return db.query(CallReports).offset(skip).limit(limit).all()


def update_call_report(db: Session, report_id: int, call_report: CallReportsUpdate) -> Optional[CallReports]:
    db_call_report = db.query(CallReports).filter(CallReports.id == report_id).first()
    if db_call_report:
        update_data = call_report.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_call_report, field, value)
        db.commit()
        db.refresh(db_call_report)
    return db_call_report


def delete_call_report(db: Session, report_id: int) -> bool:
    db_call_report = db.query(CallReports).filter(CallReports.id == report_id).first()
    if db_call_report:
        db.delete(db_call_report)
        db.commit()
        return True
    return False


def get_report_count_by_status(db: Session, status: str = None) -> int:
    """상태별 신고 개수를 조회합니다."""
    query = db.query(CallReports)
    if status:
        query = query.filter(CallReports.status == status)
    return query.count()


def get_report_count_by_report_type(db: Session, report_type: str = None) -> int:
    """신고 타입별 신고 개수를 조회합니다."""
    query = db.query(CallReports)
    if report_type:
        query = query.filter(CallReports.report_type == report_type)
    return query.count()


def get_recent_call_reports_by_user_id(db: Session, user_id: int, days: int = 30) -> List[CallReports]:
    """사용자의 최근 신고 내역을 조회합니다."""
    from datetime import datetime, timedelta
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    return db.query(CallReports).filter(
        and_(CallReports.reporter_id == user_id, CallReports.created_at >= cutoff_date)
    ).order_by(CallReports.created_at.desc()).all() 