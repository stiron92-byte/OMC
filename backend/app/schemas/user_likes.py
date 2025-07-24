from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime
from enum import Enum

class LikeType(str, Enum):
    match_meeting = "match_meeting"
    random_call = "random_call"
    review = "review"

class UserLikeItem(BaseModel):
    like_id: int
    to_user_code: str
    to_user_name: str
    like_type: LikeType
    liked_at: datetime
    related_review_id: Optional[int] = None

class UserLikeReceivedItem(BaseModel):
    like_id: int
    from_user_code: str
    from_user_name: str
    like_type: LikeType
    liked_at: datetime
    related_review_id: Optional[int] = None

class UserLikesResponse(BaseModel):
    total_count: int
    likes: List[UserLikeItem]

class UserLikesReceivedResponse(BaseModel):
    total_count: int
    likes: List[UserLikeReceivedItem]

class UserLikesStatsResponse(BaseModel):
    sent_total: int
    received_total: int
    sent_by_type: Dict[str, int] 