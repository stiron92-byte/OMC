from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.schemas.user_reviews import (
    UserReview, 
    UserReviewCreate, 
    UserReviewUpdate
)
from app.crud import user_reviews as crud

router = APIRouter(prefix="/user-reviews", tags=["user-reviews"])


@router.post("/", response_model=UserReview, summary="사용자 리뷰 생성")
def create_user_review(
    user_review: UserReviewCreate,
    db: Session = Depends(get_db)
):
    """새로운 사용자 리뷰를 생성합니다."""
    return crud.create_user_review(db=db, user_review=user_review)


@router.get("/{review_id}", response_model=UserReview, summary="사용자 리뷰 조회")
def read_user_review(review_id: int, db: Session = Depends(get_db)):
    """ID로 사용자 리뷰를 조회합니다."""
    db_user_review = crud.get_user_review(db, review_id=review_id)
    if db_user_review is None:
        raise HTTPException(status_code=404, detail="사용자 리뷰를 찾을 수 없습니다")
    return db_user_review


@router.get("/", response_model=List[UserReview], summary="사용자 리뷰 목록 조회")
def read_user_reviews(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """모든 사용자 리뷰를 조회합니다."""
    user_reviews = crud.get_all_user_reviews(db, skip=skip, limit=limit)
    return user_reviews


@router.get("/reviewer/{reviewer_id}", response_model=List[UserReview], summary="리뷰어의 리뷰 조회")
def read_user_reviews_by_reviewer(
    reviewer_id: int,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 리뷰어의 모든 리뷰를 조회합니다."""
    user_reviews = crud.get_user_reviews_by_reviewer(
        db, reviewer_id=reviewer_id, skip=skip, limit=limit
    )
    return user_reviews


@router.get("/reviewed/{reviewed_user_id}", response_model=List[UserReview], summary="리뷰 대상 사용자의 리뷰 조회")
def read_user_reviews_by_reviewed_user(
    reviewed_user_id: int,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 사용자에 대한 모든 리뷰를 조회합니다."""
    user_reviews = crud.get_user_reviews_by_reviewed_user(
        db, reviewed_user_id=reviewed_user_id, skip=skip, limit=limit
    )
    return user_reviews


@router.get("/users/{reviewer_id}/{reviewed_user_id}", response_model=UserReview, summary="사용자 간 리뷰 조회")
def read_review_by_users(
    reviewer_id: int,
    reviewed_user_id: int,
    db: Session = Depends(get_db)
):
    """특정 사용자 간의 리뷰를 조회합니다."""
    user_review = crud.get_review_by_users(
        db, reviewer_id=reviewer_id, reviewed_user_id=reviewed_user_id
    )
    if user_review is None:
        raise HTTPException(status_code=404, detail="사용자 간 리뷰를 찾을 수 없습니다")
    return user_review


@router.get("/active/", response_model=List[UserReview], summary="활성 리뷰 조회")
def read_active_user_reviews(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """활성 사용자 리뷰를 조회합니다."""
    user_reviews = crud.get_active_user_reviews(db, skip=skip, limit=limit)
    return user_reviews


@router.get("/type/{review_type}", response_model=List[UserReview], summary="리뷰 타입별 조회")
def read_reviews_by_type(
    review_type: str,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 타입의 리뷰를 조회합니다."""
    user_reviews = crud.get_reviews_by_type(
        db, review_type=review_type, skip=skip, limit=limit
    )
    return user_reviews


@router.get("/rating-range/", response_model=List[UserReview], summary="평점 범위별 리뷰 조회")
def read_reviews_by_rating_range(
    min_rating: int = Query(..., ge=1, le=5, description="최소 평점"),
    max_rating: int = Query(..., ge=1, le=5, description="최대 평점"),
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 평점 범위의 리뷰를 조회합니다."""
    user_reviews = crud.get_reviews_by_rating_range(
        db, min_rating=min_rating, max_rating=max_rating, skip=skip, limit=limit
    )
    return user_reviews


@router.get("/user/{user_id}/average-rating", summary="사용자 평균 평점 조회")
def read_average_rating_by_user(user_id: int, db: Session = Depends(get_db)):
    """사용자의 평균 평점을 조회합니다."""
    average_rating = crud.get_average_rating_by_user(db, user_id=user_id)
    if average_rating is None:
        return {"user_id": user_id, "average_rating": None, "message": "리뷰가 없습니다"}
    return {"user_id": user_id, "average_rating": average_rating}


@router.get("/user/{user_id}/review-count", summary="사용자 리뷰 개수 조회")
def read_review_count_by_user(user_id: int, db: Session = Depends(get_db)):
    """사용자의 리뷰 개수를 조회합니다."""
    count = crud.get_review_count_by_user(db, user_id=user_id)
    return {"user_id": user_id, "review_count": count}


@router.get("/anonymous/", response_model=List[UserReview], summary="익명 리뷰 조회")
def read_anonymous_reviews(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """익명 리뷰를 조회합니다."""
    user_reviews = crud.get_anonymous_reviews(db, skip=skip, limit=limit)
    return user_reviews


@router.put("/{review_id}", response_model=UserReview, summary="사용자 리뷰 업데이트")
def update_user_review(
    review_id: int,
    user_review_update: UserReviewUpdate,
    db: Session = Depends(get_db)
):
    """사용자 리뷰를 업데이트합니다."""
    db_user_review = crud.update_user_review(
        db, review_id=review_id, user_review_update=user_review_update
    )
    if db_user_review is None:
        raise HTTPException(status_code=404, detail="사용자 리뷰를 찾을 수 없습니다")
    return db_user_review


@router.delete("/{review_id}", summary="사용자 리뷰 삭제")
def delete_user_review(review_id: int, db: Session = Depends(get_db)):
    """사용자 리뷰를 삭제합니다."""
    success = crud.delete_user_review(db, review_id=review_id)
    if not success:
        raise HTTPException(status_code=404, detail="사용자 리뷰를 찾을 수 없습니다")
    return {"message": "사용자 리뷰가 성공적으로 삭제되었습니다"} 