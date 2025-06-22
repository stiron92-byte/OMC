from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.schemas.user_decision import (
    UserDecision, 
    UserDecisionCreate, 
    UserDecisionUpdate,
    DecisionType
)
from app.crud import user_decision as crud

router = APIRouter(prefix="/user-decisions", tags=["user-decisions"])


@router.post("/", response_model=UserDecision, summary="사용자 결정 생성")
def create_user_decision(
    user_decision: UserDecisionCreate,
    db: Session = Depends(get_db)
):
    """새로운 사용자 결정을 생성합니다."""
    return crud.create_user_decision(db=db, user_decision=user_decision)


@router.get("/{decision_id}", response_model=UserDecision, summary="사용자 결정 조회")
def read_user_decision(decision_id: int, db: Session = Depends(get_db)):
    """ID로 사용자 결정을 조회합니다."""
    db_user_decision = crud.get_user_decision(db, decision_id=decision_id)
    if db_user_decision is None:
        raise HTTPException(status_code=404, detail="사용자 결정을 찾을 수 없습니다")
    return db_user_decision


@router.get("/", response_model=List[UserDecision], summary="사용자 결정 목록 조회")
def read_user_decisions(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """모든 사용자 결정을 조회합니다."""
    user_decisions = crud.get_all_user_decisions(db, skip=skip, limit=limit)
    return user_decisions


@router.get("/user/{user_id}", response_model=List[UserDecision], summary="사용자의 결정 조회")
def read_user_decisions_by_user(
    user_id: int,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 사용자의 모든 결정을 조회합니다."""
    user_decisions = crud.get_user_decisions_by_user(
        db, user_id=user_id, skip=skip, limit=limit
    )
    return user_decisions


@router.get("/target/{target_user_id}", response_model=List[UserDecision], summary="대상 사용자에 대한 결정 조회")
def read_user_decisions_by_target_user(
    target_user_id: int,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 대상 사용자에 대한 모든 결정을 조회합니다."""
    user_decisions = crud.get_user_decisions_by_target_user(
        db, target_user_id=target_user_id, skip=skip, limit=limit
    )
    return user_decisions


@router.get("/users/{user_id}/{target_user_id}", response_model=UserDecision, summary="사용자 간 결정 조회")
def read_user_decision_by_users(
    user_id: int,
    target_user_id: int,
    db: Session = Depends(get_db)
):
    """특정 사용자 간의 결정을 조회합니다."""
    user_decision = crud.get_user_decision_by_users(
        db, user_id=user_id, target_user_id=target_user_id
    )
    if user_decision is None:
        raise HTTPException(status_code=404, detail="사용자 간 결정을 찾을 수 없습니다")
    return user_decision


@router.get("/user/{user_id}/active", response_model=List[UserDecision], summary="사용자의 활성 결정 조회")
def read_active_user_decisions(
    user_id: int,
    db: Session = Depends(get_db)
):
    """사용자의 활성 결정을 조회합니다."""
    user_decisions = crud.get_active_user_decisions(db, user_id=user_id)
    return user_decisions


@router.get("/type/{decision_type}", response_model=List[UserDecision], summary="결정 타입별 조회")
def read_decisions_by_type(
    decision_type: DecisionType,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """결정 타입별로 결정을 조회합니다."""
    user_decisions = crud.get_decisions_by_type(
        db, decision_type=decision_type, skip=skip, limit=limit
    )
    return user_decisions


@router.put("/{decision_id}", response_model=UserDecision, summary="사용자 결정 업데이트")
def update_user_decision(
    decision_id: int,
    user_decision_update: UserDecisionUpdate,
    db: Session = Depends(get_db)
):
    """사용자 결정을 업데이트합니다."""
    db_user_decision = crud.update_user_decision(
        db, decision_id=decision_id, user_decision_update=user_decision_update
    )
    if db_user_decision is None:
        raise HTTPException(status_code=404, detail="사용자 결정을 찾을 수 없습니다")
    return db_user_decision


@router.delete("/{decision_id}", summary="사용자 결정 삭제")
def delete_user_decision(decision_id: int, db: Session = Depends(get_db)):
    """사용자 결정을 삭제합니다."""
    success = crud.delete_user_decision(db, decision_id=decision_id)
    if not success:
        raise HTTPException(status_code=404, detail="사용자 결정을 찾을 수 없습니다")
    return {"message": "사용자 결정이 성공적으로 삭제되었습니다"} 