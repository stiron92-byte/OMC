from pydantic import BaseModel
from typing import List, Dict, Optional
from datetime import datetime

class SurveyQuestion(BaseModel):
    id: int
    question_text: str
    category: str
    options: List[str]

class SurveyResponse(BaseModel):
    user_id: int
    answers: Dict[int, int]  # question_id: answer_value
    completed_at: datetime

class PartnerPreference(BaseModel):
    user_id: int
    min_age: Optional[int] = None
    max_age: Optional[int] = None
    preferred_gender: Optional[str] = None
    location_preference: Optional[str] = None
    height_preference: Optional[Dict[str, float]] = None
    political_views_preference: Optional[List[str]] = None
    marriage_intention_preference: Optional[str] = None
    other_preferences: Optional[Dict] = None

class MatchResult(BaseModel):
    user_id: int
    match_score: float
    preference_match_score: float
    personality_match_score: float
    common_interests: List[str]
    created_at: datetime

class MatchRequest(BaseModel):
    user_id: int
    limit: int = 10
    min_match_score: float = 0.5 