from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..crud import call_reports as crud
from ..schemas.call_reports import CallReports, CallReportsCreate, CallReportsUpdate

router = APIRouter(
    prefix="/call-reports",
    tags=["call-reports"]
)


@router.post("/", response_model=CallReports, status_code=status.HTTP_201_CREATED)
def create_call_report(
    call_report: CallReportsCreate,
    db: Session = Depends(get_db)
):
    """새로운 통화 신고를 생성합니다."""
    return crud.create_call_report(db=db, call_report=call_report)


@router.get("/{report_id}", response_model=CallReports)
def get_call_report(report_id: int, db: Session = Depends(get_db)):
    """ID로 통화 신고를 조회합니다."""
    db_call_report = crud.get_call_report(db, report_id=report_id)
    if db_call_report is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Call report not found"
        )
    return db_call_report


@router.get("/call/{call_id}", response_model=List[CallReports])
def get_call_reports_by_call_id(
    call_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """통화별 신고 목록을 조회합니다."""
    reports = crud.get_call_reports_by_call_id(db, call_id=call_id, skip=skip, limit=limit)
    return reports


@router.get("/reporter/{reporter_id}", response_model=List[CallReports])
def get_call_reports_by_reporter_id(
    reporter_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """신고자별 신고 목록을 조회합니다."""
    reports = crud.get_call_reports_by_reporter_id(db, reporter_id=reporter_id, skip=skip, limit=limit)
    return reports


@router.get("/reported/{reported_user_id}", response_model=List[CallReports])
def get_call_reports_by_reported_user_id(
    reported_user_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """피신고자별 신고 목록을 조회합니다."""
    reports = crud.get_call_reports_by_reported_user_id(db, reported_user_id=reported_user_id, skip=skip, limit=limit)
    return reports


@router.get("/status/{status}", response_model=List[CallReports])
def get_call_reports_by_status(
    status: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """상태별 신고 목록을 조회합니다."""
    reports = crud.get_call_reports_by_status(db, status=status, skip=skip, limit=limit)
    return reports


@router.get("/", response_model=List[CallReports])
def get_call_reports(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """모든 통화 신고를 조회합니다."""
    reports = crud.get_call_reports(db, skip=skip, limit=limit)
    return reports


@router.put("/{report_id}", response_model=CallReports)
def update_call_report(
    report_id: int,
    call_report: CallReportsUpdate,
    db: Session = Depends(get_db)
):
    """통화 신고를 업데이트합니다."""
    db_call_report = crud.update_call_report(db, report_id=report_id, call_report=call_report)
    if db_call_report is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Call report not found"
        )
    return db_call_report


@router.delete("/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_call_report(report_id: int, db: Session = Depends(get_db)):
    """통화 신고를 삭제합니다."""
    success = crud.delete_call_report(db, report_id=report_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Call report not found"
        )


@router.get("/count/status/{status}")
def get_report_count_by_status(status: str, db: Session = Depends(get_db)):
    """상태별 신고 개수를 조회합니다."""
    count = crud.get_report_count_by_status(db, status=status)
    return {"status": status, "count": count}


@router.get("/count/type/{report_type}")
def get_report_count_by_report_type(report_type: str, db: Session = Depends(get_db)):
    """신고 타입별 신고 개수를 조회합니다."""
    count = crud.get_report_count_by_report_type(db, report_type=report_type)
    return {"report_type": report_type, "count": count}


@router.get("/reporter/{user_id}/recent")
def get_recent_call_reports_by_user_id(
    user_id: int,
    days: int = Query(30, description="조회할 일수"),
    db: Session = Depends(get_db)
):
    """사용자의 최근 신고 내역을 조회합니다."""
    reports = crud.get_recent_call_reports_by_user_id(db, user_id=user_id, days=days)
    return {"user_id": user_id, "days": days, "reports": reports} 