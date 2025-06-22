from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..crud import call_next_steps as crud
from ..schemas.call_next_steps import CallNextSteps, CallNextStepsCreate, CallNextStepsUpdate

router = APIRouter(
    prefix="/call-next-steps",
    tags=["call-next-steps"]
)


@router.post("/", response_model=CallNextSteps, status_code=status.HTTP_201_CREATED)
def create_call_next_step(
    call_next_step: CallNextStepsCreate,
    db: Session = Depends(get_db)
):
    """새로운 통화 다음 단계를 생성합니다."""
    return crud.create_call_next_step(db=db, call_next_step=call_next_step)


@router.get("/{next_step_id}", response_model=CallNextSteps)
def get_call_next_step(next_step_id: int, db: Session = Depends(get_db)):
    """ID로 통화 다음 단계를 조회합니다."""
    db_call_next_step = crud.get_call_next_step(db, next_step_id=next_step_id)
    if db_call_next_step is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Call next step not found"
        )
    return db_call_next_step


@router.get("/call/{call_id}", response_model=List[CallNextSteps])
def get_call_next_steps_by_call_id(
    call_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """통화별 다음 단계 목록을 조회합니다."""
    steps = crud.get_call_next_steps_by_call_id(db, call_id=call_id, skip=skip, limit=limit)
    return steps


@router.get("/user/{user_id}", response_model=List[CallNextSteps])
def get_call_next_steps_by_user_id(
    user_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """사용자별 다음 단계 목록을 조회합니다."""
    steps = crud.get_call_next_steps_by_user_id(db, user_id=user_id, skip=skip, limit=limit)
    return steps


@router.get("/status/{status}", response_model=List[CallNextSteps])
def get_call_next_steps_by_status(
    status: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """상태별 다음 단계 목록을 조회합니다."""
    steps = crud.get_call_next_steps_by_status(db, status=status, skip=skip, limit=limit)
    return steps


@router.get("/", response_model=List[CallNextSteps])
def get_call_next_steps(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """모든 통화 다음 단계를 조회합니다."""
    steps = crud.get_call_next_steps(db, skip=skip, limit=limit)
    return steps


@router.put("/{next_step_id}", response_model=CallNextSteps)
def update_call_next_step(
    next_step_id: int,
    call_next_step: CallNextStepsUpdate,
    db: Session = Depends(get_db)
):
    """통화 다음 단계를 업데이트합니다."""
    db_call_next_step = crud.update_call_next_step(db, next_step_id=next_step_id, call_next_step=call_next_step)
    if db_call_next_step is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Call next step not found"
        )
    return db_call_next_step


@router.delete("/{next_step_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_call_next_step(next_step_id: int, db: Session = Depends(get_db)):
    """통화 다음 단계를 삭제합니다."""
    success = crud.delete_call_next_step(db, next_step_id=next_step_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Call next step not found"
        )


@router.get("/count/call/{call_id}")
def get_next_step_count_by_call_id(call_id: int, db: Session = Depends(get_db)):
    """통화별 다음 단계 개수를 조회합니다."""
    count = crud.get_next_step_count_by_call_id(db, call_id=call_id)
    return {"call_id": call_id, "count": count}


@router.get("/count/user/{user_id}")
def get_next_step_count_by_user_id(user_id: int, db: Session = Depends(get_db)):
    """사용자별 다음 단계 개수를 조회합니다."""
    count = crud.get_next_step_count_by_user_id(db, user_id=user_id)
    return {"user_id": user_id, "count": count} 