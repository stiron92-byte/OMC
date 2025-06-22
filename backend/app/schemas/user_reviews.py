from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class UserReviewBase(BaseModel):
    reviewer_id: int = Field(..., description="리뷰어 ID")
    reviewed_user_id: int = Field(..., description="리뷰 대상 사용자 ID")
    rating: int = Field(..., ge=1, le=5, description="평점 (1-5)")
    comment: Optional[str] = Field(None, description="리뷰 코멘트")
    review_type: str = Field(..., description="리뷰 타입")
    is_anonymous: bool = Field(False, description="익명 여부")
    is_active: bool = Field(True, description="활성 상태")

class UserReviewCreate(UserReviewBase):
    pass

class UserReviewUpdate(BaseModel):
    rating: Optional[int] = Field(None, ge=1, le=5, description="평점")
    comment: Optional[str] = Field(None, description="리뷰 코멘트")
    review_type: Optional[str] = Field(None, description="리뷰 타입")
    is_anonymous: Optional[bool] = Field(None, description="익명 여부")
    is_active: Optional[bool] = Field(None, description="활성 상태")

class UserReviewInDB(UserReviewBase):
    id: int = Field(..., description="리뷰 ID")
    created_at: datetime = Field(..., description="생성 시간")
    updated_at: datetime = Field(..., description="수정 시간")

    class Config:
        from_attributes = True

class UserReview(UserReviewInDB):
    pass 