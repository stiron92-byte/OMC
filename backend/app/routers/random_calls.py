from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..crud import random_calls as crud
from ..schemas.random_calls import RandomCalls, RandomCallsCreate, RandomCallsUpdate

router = APIRouter(
    prefix="/random-calls",
    tags=["random-calls"]
)


@router.post("/", response_model=RandomCalls, status_code=status.HTTP_201_CREATED)
def create_random_call(
    random_call: RandomCallsCreate,
    db: Session = Depends(get_db)
):
    """새로운 랜덤 통화를 생성합니다."""
    return crud.create_random_call(db=db, random_call=random_call)


@router.get("/{call_id}", response_model=RandomCalls)
def get_random_call(call_id: int, db: Session = Depends(get_db)):
    """ID로 랜덤 통화를 조회합니다."""
    db_random_call = crud.get_random_call(db, call_id=call_id)
    if db_random_call is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Random call not found"
        )
    return db_random_call


@router.get("/user/{user_id}", response_model=List[RandomCalls])
def get_random_calls_by_user_id(
    user_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """사용자별 랜덤 통화 목록을 조회합니다."""
    calls = crud.get_random_calls_by_user_id(db, user_id=user_id, skip=skip, limit=limit)
    return calls


@router.get("/status/{call_status}", response_model=List[RandomCalls])
def get_random_calls_by_status(
    call_status: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """상태별 랜덤 통화 목록을 조회합니다."""
    calls = crud.get_random_calls_by_status(db, call_status=call_status, skip=skip, limit=limit)
    return calls


@router.get("/", response_model=List[RandomCalls])
def get_random_calls(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """모든 랜덤 통화를 조회합니다."""
    calls = crud.get_random_calls(db, skip=skip, limit=limit)
    return calls


@router.put("/{call_id}", response_model=RandomCalls)
def update_random_call(
    call_id: int,
    random_call: RandomCallsUpdate,
    db: Session = Depends(get_db)
):
    """랜덤 통화를 업데이트합니다."""
    db_random_call = crud.update_random_call(db, call_id=call_id, random_call=random_call)
    if db_random_call is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Random call not found"
        )
    return db_random_call


@router.delete("/{call_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_random_call(call_id: int, db: Session = Depends(get_db)):
    """랜덤 통화를 삭제합니다."""
    success = crud.delete_random_call(db, call_id=call_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Random call not found"
        )


@router.get("/count/user/{user_id}")
def get_call_count_by_user_id(user_id: int, db: Session = Depends(get_db)):
    """사용자별 랜덤 통화 개수를 조회합니다."""
    count = crud.get_call_count_by_user_id(db, user_id=user_id)
    return {"user_id": user_id, "count": count}


@router.get("/count/status/{call_status}")
def get_call_count_by_status(call_status: str, db: Session = Depends(get_db)):
    """상태별 랜덤 통화 개수를 조회합니다."""
    count = crud.get_call_count_by_status(db, call_status=call_status)
    return {"call_status": call_status, "count": count}


@router.get("/user/{user_id}/recent")
def get_recent_calls_by_user_id(
    user_id: int,
    days: int = Query(30, description="조회할 일수"),
    db: Session = Depends(get_db)
):
    """사용자의 최근 랜덤 통화 내역을 조회합니다."""
    calls = crud.get_recent_calls_by_user_id(db, user_id=user_id, days=days)
    return {"user_id": user_id, "days": days, "calls": calls} 