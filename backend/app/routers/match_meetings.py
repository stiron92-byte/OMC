from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..crud import match_meetings as crud
from ..schemas.match_meetings import MatchMeetings, MatchMeetingsCreate, MatchMeetingsUpdate

router = APIRouter(
    prefix="/match-meetings",
    tags=["match-meetings"]
)


@router.post("/", response_model=MatchMeetings, status_code=status.HTTP_201_CREATED)
def create_match_meeting(
    match_meeting: MatchMeetingsCreate,
    db: Session = Depends(get_db)
):
    """새로운 미팅을 생성합니다."""
    return crud.create_match_meeting(db=db, match_meeting=match_meeting)


@router.get("/{meeting_id}", response_model=MatchMeetings)
def get_match_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """ID로 미팅을 조회합니다."""
    db_match_meeting = crud.get_match_meeting(db, meeting_id=meeting_id)
    if db_match_meeting is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Match meeting not found"
        )
    return db_match_meeting


@router.get("/user/{user_id}", response_model=List[MatchMeetings])
def get_match_meetings_by_user_id(
    user_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """사용자별 미팅 목록을 조회합니다."""
    meetings = crud.get_match_meetings_by_user_id(db, user_id=user_id, skip=skip, limit=limit)
    return meetings


@router.get("/matched/{matched_user_id}", response_model=List[MatchMeetings])
def get_match_meetings_by_matched_user_id(
    matched_user_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """매칭된 사용자별 미팅 목록을 조회합니다."""
    meetings = crud.get_match_meetings_by_matched_user_id(db, matched_user_id=matched_user_id, skip=skip, limit=limit)
    return meetings


@router.get("/status/{meeting_status}", response_model=List[MatchMeetings])
def get_match_meetings_by_status(
    meeting_status: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """상태별 미팅 목록을 조회합니다."""
    meetings = crud.get_match_meetings_by_status(db, meeting_status=meeting_status, skip=skip, limit=limit)
    return meetings


@router.get("/", response_model=List[MatchMeetings])
def get_match_meetings(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """모든 미팅을 조회합니다."""
    meetings = crud.get_match_meetings(db, skip=skip, limit=limit)
    return meetings


@router.put("/{meeting_id}", response_model=MatchMeetings)
def update_match_meeting(
    meeting_id: int,
    match_meeting: MatchMeetingsUpdate,
    db: Session = Depends(get_db)
):
    """미팅을 업데이트합니다."""
    db_match_meeting = crud.update_match_meeting(db, meeting_id=meeting_id, match_meeting=match_meeting)
    if db_match_meeting is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Match meeting not found"
        )
    return db_match_meeting


@router.delete("/{meeting_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_match_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """미팅을 삭제합니다."""
    success = crud.delete_match_meeting(db, meeting_id=meeting_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Match meeting not found"
        )


@router.get("/count/user/{user_id}")
def get_meeting_count_by_user_id(
    user_id: int,
    status: str = Query(None, description="미팅 상태 (선택사항)"),
    db: Session = Depends(get_db)
):
    """사용자별 미팅 개수를 조회합니다."""
    count = crud.get_meeting_count_by_user_id(db, user_id=user_id, status=status)
    return {"user_id": user_id, "status": status, "count": count}


@router.get("/count/status/{status}")
def get_meeting_count_by_status(status: str, db: Session = Depends(get_db)):
    """상태별 미팅 개수를 조회합니다."""
    count = crud.get_meeting_count_by_status(db, status=status)
    return {"status": status, "count": count}


@router.get("/user/{user_id}/recent")
def get_recent_match_meetings_by_user_id(
    user_id: int,
    days: int = Query(30, description="조회할 일수"),
    db: Session = Depends(get_db)
):
    """사용자의 최근 미팅 내역을 조회합니다."""
    meetings = crud.get_recent_match_meetings_by_user_id(db, user_id=user_id, days=days)
    return {"user_id": user_id, "days": days, "meetings": meetings} 