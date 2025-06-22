from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..crud import matching_results as crud
from ..schemas.matching_results import MatchingResults, MatchingResultsCreate, MatchingResultsUpdate

router = APIRouter(
    prefix="/matching-results",
    tags=["matching-results"]
)


@router.post("/", response_model=MatchingResults, status_code=status.HTTP_201_CREATED)
def create_matching_result(
    matching_result: MatchingResultsCreate,
    db: Session = Depends(get_db)
):
    """새로운 매칭 결과를 생성합니다."""
    return crud.create_matching_result(db=db, matching_result=matching_result)


@router.get("/{result_id}", response_model=MatchingResults)
def get_matching_result(result_id: int, db: Session = Depends(get_db)):
    """ID로 매칭 결과를 조회합니다."""
    db_matching_result = crud.get_matching_result(db, result_id=result_id)
    if db_matching_result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Matching result not found"
        )
    return db_matching_result


@router.get("/user/{user_id}", response_model=List[MatchingResults])
def get_matching_results_by_user_id(
    user_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """사용자별 매칭 결과 목록을 조회합니다."""
    results = crud.get_matching_results_by_user_id(db, user_id=user_id, skip=skip, limit=limit)
    return results


@router.get("/matched/{matched_user_id}", response_model=List[MatchingResults])
def get_matching_results_by_matched_user_id(
    matched_user_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """매칭된 사용자별 매칭 결과 목록을 조회합니다."""
    results = crud.get_matching_results_by_matched_user_id(db, matched_user_id=matched_user_id, skip=skip, limit=limit)
    return results


@router.get("/status/{match_status}", response_model=List[MatchingResults])
def get_matching_results_by_status(
    match_status: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """상태별 매칭 결과 목록을 조회합니다."""
    results = crud.get_matching_results_by_status(db, match_status=match_status, skip=skip, limit=limit)
    return results


@router.get("/", response_model=List[MatchingResults])
def get_matching_results(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """모든 매칭 결과를 조회합니다."""
    results = crud.get_matching_results(db, skip=skip, limit=limit)
    return results


@router.put("/{result_id}", response_model=MatchingResults)
def update_matching_result(
    result_id: int,
    matching_result: MatchingResultsUpdate,
    db: Session = Depends(get_db)
):
    """매칭 결과를 업데이트합니다."""
    db_matching_result = crud.update_matching_result(db, result_id=result_id, matching_result=matching_result)
    if db_matching_result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Matching result not found"
        )
    return db_matching_result


@router.delete("/{result_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_matching_result(result_id: int, db: Session = Depends(get_db)):
    """매칭 결과를 삭제합니다."""
    success = crud.delete_matching_result(db, result_id=result_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Matching result not found"
        )


@router.get("/count/user/{user_id}")
def get_match_count_by_user_id(
    user_id: int,
    status: str = Query(None, description="매칭 상태 (선택사항)"),
    db: Session = Depends(get_db)
):
    """사용자별 매칭 결과 개수를 조회합니다."""
    count = crud.get_match_count_by_user_id(db, user_id=user_id, status=status)
    return {"user_id": user_id, "status": status, "count": count}


@router.get("/count/status/{status}")
def get_match_count_by_status(status: str, db: Session = Depends(get_db)):
    """상태별 매칭 결과 개수를 조회합니다."""
    count = crud.get_match_count_by_status(db, status=status)
    return {"status": status, "count": count}


@router.get("/user/{user_id}/recent")
def get_recent_matching_results_by_user_id(
    user_id: int,
    days: int = Query(30, description="조회할 일수"),
    db: Session = Depends(get_db)
):
    """사용자의 최근 매칭 결과를 조회합니다."""
    results = crud.get_recent_matching_results_by_user_id(db, user_id=user_id, days=days)
    return {"user_id": user_id, "days": days, "results": results} 