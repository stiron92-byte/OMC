from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.personality import User
from app.schemas.matching import MatchRequest, MatchResponse
from app.services.matching import MatchingService

router = APIRouter(
    prefix="/matching",
    tags=["matching"],
    responses={404: {"description": "Not found"}},
)

@router.get("/{user_id}/matches", response_model=List[MatchResponse])
def get_matches(
    user_id: int,
    request: MatchRequest,
    db: Session = Depends(get_db)
):
    """
    사용자의 매칭 결과 조회
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    matching_service = MatchingService(db)
    matches = matching_service.find_matches(
        user_id=user_id,
        limit=request.limit,
        min_match_score=request.min_match_score
    )
    
    return matches 