from pydantic import BaseModel
from typing import Optional, List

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

class AvailableDateSchema(BaseModel):
    """가능한 날짜와 시간 스키마"""
    date: str  # "2025-09-15" 형식
    times: List[str]  # ["14:00", "15:00", "16:00"] 형식

class PlaceSchema(BaseModel):
    """장소 정보 스키마"""
    place_name: str
    place_address: str
    place_type: Optional[str] = "naver_place"
    place_id_naver: Optional[str] = None
    place_phone: Optional[str] = None
    place_url: Optional[str] = None
    latitude: Optional[str] = None
    longitude: Optional[str] = None

class PlaceProposalRequest(BaseModel):
    """장소 제안 요청 스키마"""
    matching_id: str
    places: List[PlaceSchema]
    available_dates: List[AvailableDateSchema]

class PlaceProposalResponse(BaseModel):
    """장소 제안 응답 스키마"""
    success: bool
    message: str
    places_count: int
