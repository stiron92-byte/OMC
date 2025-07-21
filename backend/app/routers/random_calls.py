from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..crud import random_calls as crud
from ..schemas.random_calls import RandomCalls, RandomCallsCreate, RandomCallsUpdate, CallStatusEnum
from ..models.random_calls import CallStatus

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
def get_random_call(call_id: str, db: Session = Depends(get_db)):
    """call_id로 랜덤 통화를 조회합니다."""
    db_random_call = crud.get_random_call(db, call_id=call_id)
    if db_random_call is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Random call not found"
        )
    return db_random_call


@router.get("/user/{user_code}", response_model=List[RandomCalls])
def get_random_calls_by_user_code(
    user_code: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """사용자별 랜덤 통화 목록을 조회합니다."""
    calls = crud.get_random_calls_by_user_code(db, user_code=user_code, skip=skip, limit=limit)
    return calls


@router.get("/status/{call_status}", response_model=List[RandomCalls])
def get_random_calls_by_status(
    call_status: CallStatusEnum,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """상태별 랜덤 통화 목록을 조회합니다."""
    # Enum을 모델의 CallStatus로 변환
    model_status = CallStatus(call_status.value)
    calls = crud.get_random_calls_by_status(db, call_status=model_status, skip=skip, limit=limit)
    return calls


@router.get("/", response_model=List[RandomCalls])
def get_random_calls(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """모든 랜덤 통화를 조회합니다."""
    calls = crud.get_random_calls(db, skip=skip, limit=limit)
    return calls


@router.put("/{call_id}", response_model=RandomCalls)
def update_random_call(
    call_id: str,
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


@router.delete("/{call_id}")
def delete_random_call(call_id: str, db: Session = Depends(get_db)):
    """랜덤 통화를 삭제합니다."""
    success = crud.delete_random_call(db, call_id=call_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Random call not found"
        )
    return {"message": "Random call deleted successfully"}


@router.get("/user/{user_code}/active", response_model=List[RandomCalls])
def get_active_calls_by_user(
    user_code: str,
    db: Session = Depends(get_db)
):
    """사용자의 활성 통화 목록을 조회합니다."""
    calls = crud.get_active_calls_by_user(db, user_code=user_code)
    return calls


@router.get("/pending/list", response_model=List[RandomCalls])
def get_pending_calls(
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """대기 중인 통화 목록을 조회합니다."""
    calls = crud.get_pending_calls(db, limit=limit)
    return calls 