from pydantic import BaseModel
from typing import Dict, Any, List

class MatchRequest(BaseModel):
    limit: int = 10
    min_match_score: float = 0.5

class MatchResponse(BaseModel):
    user_id: int
    match_score: float
    compatibility: Dict[str, float] 