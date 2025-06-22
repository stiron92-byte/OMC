from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from typing import List, Optional
from app.models.user_reviews import UserReview
from app.schemas.user_reviews import UserReviewCreate, UserReviewUpdate

# Create a new review
def create_user_review(db: Session, user_review: UserReviewCreate) -> UserReview:
    """사용자 리뷰 생성"""
    db_user_review = UserReview(**user_review.model_dump())
    db.add(db_user_review)
    db.commit()
    db.refresh(db_user_review)
    return db_user_review

# Get a review by id
def get_user_review(db: Session, review_id: int) -> Optional[UserReview]:
    """ID로 사용자 리뷰 조회"""
    return db.query(UserReview).filter(UserReview.id == review_id).first()

# Get all reviews for a user
def get_user_reviews_by_reviewed_user_id(db: Session, reviewed_user_id: int, skip: int = 0, limit: int = 100) -> List[UserReview]:
    return db.query(UserReview).filter(UserReview.reviewed_user_id == reviewed_user_id).offset(skip).limit(limit).all()

# Get all reviews by a reviewer
def get_user_reviews_by_reviewer_id(db: Session, reviewer_id: int, skip: int = 0, limit: int = 100) -> List[UserReview]:
    return db.query(UserReview).filter(UserReview.reviewer_id == reviewer_id).offset(skip).limit(limit).all()

# Get reviews by type
def get_user_reviews_by_type(db: Session, reviewed_user_id: int, review_type: str, skip: int = 0, limit: int = 100) -> List[UserReview]:
    return db.query(UserReview).filter(
        and_(UserReview.reviewed_user_id == reviewed_user_id, UserReview.review_type == review_type)
    ).offset(skip).limit(limit).all()

# Get all reviews
def get_user_reviews(db: Session, skip: int = 0, limit: int = 100) -> List[UserReview]:
    return db.query(UserReview).offset(skip).limit(limit).all()

# Update a review
def update_user_review(db: Session, review_id: int, user_review: UserReviewUpdate) -> Optional[UserReview]:
    """사용자 리뷰 업데이트"""
    db_user_review = db.query(UserReview).filter(UserReview.id == review_id).first()
    if db_user_review:
        update_data = user_review.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_user_review, field, value)
        db.commit()
        db.refresh(db_user_review)
    return db_user_review

# Delete a review
def delete_user_review(db: Session, review_id: int) -> bool:
    """사용자 리뷰 삭제"""
    db_user_review = db.query(UserReview).filter(UserReview.id == review_id).first()
    if db_user_review:
        db.delete(db_user_review)
        db.commit()
        return True
    return False

# Get average rating by user id
def get_average_rating_by_user_id(db: Session, user_id: int) -> Optional[float]:
    """사용자의 평균 평점을 조회합니다."""
    result = db.query(func.avg(UserReview.rating)).filter(UserReview.reviewed_user_id == user_id).scalar()
    return float(result) if result is not None else None

# Get rating distribution by user id
def get_rating_distribution_by_user_id(db: Session, user_id: int) -> dict:
    """사용자의 평점 분포를 조회합니다."""
    ratings = db.query(UserReview.rating, func.count(UserReview.id)).filter(
        UserReview.reviewed_user_id == user_id
    ).group_by(UserReview.rating).all()
    
    distribution = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
    for rating, count in ratings:
        distribution[rating] = count
    
    return distribution

# Get review count by user id
def get_review_count_by_user_id(db: Session, user_id: int) -> int:
    """사용자의 리뷰 개수를 조회합니다."""
    return db.query(UserReview).filter(UserReview.reviewed_user_id == user_id).count()

# Check if a review exists
def check_review_exists(db: Session, reviewer_id: int, reviewed_user_id: int, review_type: str = None) -> bool:
    """특정 사용자가 다른 사용자에 대한 리뷰를 이미 작성했는지 확인합니다."""
    query = db.query(UserReview).filter(
        and_(UserReview.reviewer_id == reviewer_id, UserReview.reviewed_user_id == reviewed_user_id)
    )
    if review_type:
        query = query.filter(UserReview.review_type == review_type)
    return query.first() is not None

# Get active user reviews
def get_active_user_reviews(db: Session, skip: int = 0, limit: int = 100) -> List[UserReview]:
    """활성 사용자 리뷰 조회"""
    return db.query(UserReview).filter(UserReview.is_active == True).offset(skip).limit(limit).all()

# Get reviews by type
def get_reviews_by_type(db: Session, review_type: str, skip: int = 0, limit: int = 100) -> List[UserReview]:
    """리뷰 타입별 조회"""
    return db.query(UserReview).filter(UserReview.review_type == review_type).offset(skip).limit(limit).all()

# Get reviews by rating range
def get_reviews_by_rating_range(db: Session, min_rating: int, max_rating: int, skip: int = 0, limit: int = 100) -> List[UserReview]:
    """평점 범위별 리뷰 조회"""
    return db.query(UserReview).filter(and_(UserReview.rating >= min_rating, UserReview.rating <= max_rating)).offset(skip).limit(limit).all()

# Get average rating by user
def get_average_rating_by_user(db: Session, user_id: int) -> Optional[float]:
    """사용자의 평균 평점 조회"""
    result = db.query(func.avg(UserReview.rating)).filter(UserReview.reviewed_user_id == user_id).scalar()
    return float(result) if result else None

# Get review count by user
def get_review_count_by_user(db: Session, user_id: int) -> int:
    """사용자의 리뷰 개수 조회"""
    return db.query(UserReview).filter(UserReview.reviewed_user_id == user_id).count()

# Get anonymous reviews
def get_anonymous_reviews(db: Session, skip: int = 0, limit: int = 100) -> List[UserReview]:
    """익명 리뷰 조회"""
    return db.query(UserReview).filter(UserReview.is_anonymous == True).offset(skip).limit(limit).all() 