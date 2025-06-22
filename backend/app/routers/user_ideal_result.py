from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.schemas.user_ideal_result import (
    UserIdealResult, 
    UserIdealResultCreate, 
    UserIdealResultUpdate
)
from app.crud import user_ideal_result as crud

router = APIRouter(prefix="/user-ideal-results", tags=["user-ideal-results"])


@router.post("/", response_model=UserIdealResult, summary="사용자 이상형 결과 생성")
def create_user_ideal_result(
    user_ideal_result: UserIdealResultCreate,
    db: Session = Depends(get_db)
):
    """새로운 사용자 이상형 결과를 생성합니다."""
    return crud.create_user_ideal_result(db=db, user_ideal_result=user_ideal_result)


@router.get("/{result_id}", response_model=UserIdealResult, summary="사용자 이상형 결과 조회")
def read_user_ideal_result(result_id: int, db: Session = Depends(get_db)):
    """ID로 사용자 이상형 결과를 조회합니다."""
    db_user_ideal_result = crud.get_user_ideal_result(db, result_id=result_id)
    if db_user_ideal_result is None:
        raise HTTPException(status_code=404, detail="사용자 이상형 결과를 찾을 수 없습니다")
    return db_user_ideal_result


@router.get("/", response_model=List[UserIdealResult], summary="사용자 이상형 결과 목록 조회")
def read_user_ideal_results(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """모든 사용자 이상형 결과를 조회합니다."""
    user_ideal_results = crud.get_all_user_ideal_results(db, skip=skip, limit=limit)
    return user_ideal_results


@router.get("/user/{user_id}", response_model=List[UserIdealResult], summary="사용자의 이상형 결과 조회")
def read_user_ideal_results_by_user(
    user_id: int,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 사용자의 모든 이상형 결과를 조회합니다."""
    user_ideal_results = crud.get_user_ideal_results_by_user(
        db, user_id=user_id, skip=skip, limit=limit
    )
    return user_ideal_results


@router.get("/user/{user_id}/type/{ideal_type}", response_model=UserIdealResult, summary="사용자의 특정 타입 이상형 결과 조회")
def read_user_ideal_result_by_type(
    user_id: int,
    ideal_type: str,
    db: Session = Depends(get_db)
):
    """사용자의 특정 타입 이상형 결과를 조회합니다."""
    user_ideal_result = crud.get_user_ideal_result_by_type(
        db, user_id=user_id, ideal_type=ideal_type
    )
    if user_ideal_result is None:
        raise HTTPException(status_code=404, detail="해당 타입의 이상형 결과를 찾을 수 없습니다")
    return user_ideal_result


@router.get("/user/{user_id}/active", response_model=List[UserIdealResult], summary="사용자의 활성 이상형 결과 조회")
def read_active_user_ideal_results(
    user_id: int,
    db: Session = Depends(get_db)
):
    """사용자의 활성 이상형 결과를 조회합니다."""
    user_ideal_results = crud.get_active_user_ideal_results(db, user_id=user_id)
    return user_ideal_results


@router.get("/type/{ideal_type}", response_model=List[UserIdealResult], summary="이상형 타입별 결과 조회")
def read_ideal_results_by_type(
    ideal_type: str,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 이상형 타입의 모든 결과를 조회합니다."""
    user_ideal_results = crud.get_ideal_results_by_type(
        db, ideal_type=ideal_type, skip=skip, limit=limit
    )
    return user_ideal_results


@router.get("/score-range/", response_model=List[UserIdealResult], summary="점수 범위별 이상형 결과 조회")
def read_ideal_results_by_score_range(
    min_score: float = Query(..., ge=0, description="최소 점수"),
    max_score: float = Query(..., ge=0, description="최대 점수"),
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 점수 범위의 이상형 결과를 조회합니다."""
    user_ideal_results = crud.get_ideal_results_by_score_range(
        db, min_score=min_score, max_score=max_score, skip=skip, limit=limit
    )
    return user_ideal_results


@router.put("/{result_id}", response_model=UserIdealResult, summary="사용자 이상형 결과 업데이트")
def update_user_ideal_result(
    result_id: int,
    user_ideal_result_update: UserIdealResultUpdate,
    db: Session = Depends(get_db)
):
    """사용자 이상형 결과를 업데이트합니다."""
    db_user_ideal_result = crud.update_user_ideal_result(
        db, result_id=result_id, user_ideal_result_update=user_ideal_result_update
    )
    if db_user_ideal_result is None:
        raise HTTPException(status_code=404, detail="사용자 이상형 결과를 찾을 수 없습니다")
    return db_user_ideal_result


@router.delete("/{result_id}", summary="사용자 이상형 결과 삭제")
def delete_user_ideal_result(result_id: int, db: Session = Depends(get_db)):
    """사용자 이상형 결과를 삭제합니다."""
    success = crud.delete_user_ideal_result(db, result_id=result_id)
    if not success:
        raise HTTPException(status_code=404, detail="사용자 이상형 결과를 찾을 수 없습니다")
    return {"message": "사용자 이상형 결과가 성공적으로 삭제되었습니다"} 