from pydantic import BaseModel
from typing import Optional

class NaverPlaceSearchRequest(BaseModel):
    """네이버 장소 검색 요청 스키마"""
    query: str
    location: str
    limit: Optional[int] = 5

class NaverPlaceSearchResponse(BaseModel):
    """네이버 장소 검색 응답 스키마"""
    success: bool
    places: list
    message: str
    search_info: dict
