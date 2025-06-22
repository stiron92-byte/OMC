from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.user_reviews import UserReviewCreate, UserReview
from app.crud.user_reviews import create_user_review, get_user_review, get_user_reviews_by_reviewed_user_id, delete_user_review
from app.database import get_db

router = APIRouter()

@router.post("/", response_model=UserReview)
def create_review(review: UserReviewCreate, db: Session = Depends(get_db)):
    return create_user_review(db, review)

@router.get("/{review_id}", response_model=UserReview)
def read_review(review_id: int, db: Session = Depends(get_db)):
    review = get_user_review(db, review_id)
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    return review

@router.get("/user/{user_id}", response_model=List[UserReview])
def read_reviews_by_user(user_id: int, db: Session = Depends(get_db)):
    return get_user_reviews_by_reviewed_user_id(db, user_id)

@router.delete("/{review_id}", response_model=UserReview)
def delete_review(review_id: int, db: Session = Depends(get_db)):
    review = delete_user_review(db, review_id)
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    return review 