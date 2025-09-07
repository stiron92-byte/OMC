import aiohttp
import asyncio
import os
from typing import List, Dict, Any, Optional
import logging

logger = logging.getLogger(__name__)

class NaverPlaceService:
    def __init__(self):
        self.client_id = os.getenv("NAVER_CLIENT_ID", "")
        self.client_secret = os.getenv("NAVER_CLIENT_SECRET", "")
        self.base_url = "https://openapi.naver.com/v1/search/local.json"
        
    async def search_places(
        self,
        query: str,
        location: str,
        limit: int = 3
    ) -> List[Dict[str, Any]]:
        """
        네이버 로컬 검색 API를 사용하여 '지역 + 검색어'로 직접 조회합니다.

        Args:
            query: 검색 키워드 (예: "카페")
            location: 위치 정보 (예: "서울 강남구")
            limit: 최대 반환 개수

        Returns:
            네이버 검색 결과 기반의 장소 리스트 (좌표는 제공되지 않음)
        """
        try:
            search_query = f"{location} {query}".strip()
            async with aiohttp.ClientSession() as session:
                headers = {
                    "X-Naver-Client-Id": self.client_id,
                    "X-Naver-Client-Secret": self.client_secret,
                    "Accept": "application/json"
                }
                params = {
                    "query": search_query,
                    "display": min(max(limit, 1), 20),
                    "start": 1,
                    "sort": "random"
                }
                async with session.get(self.base_url, headers=headers, params=params) as response:
                    if response.status != 200:
                        logger.warning(f"Naver API 호출 실패: {response.status} - {await response.text()}")
                        return []

                    data = await response.json()
                    items = data.get("items", [])
                    results: List[Dict[str, Any]] = []
                    for item in items:
                        if len(results) >= limit:
                            break
                        parsed = self._parse_place_item(item)
                        if parsed and self._is_senior_friendly(parsed):
                            results.append(parsed)

                    return results

        except Exception as e:
            logger.error(f"네이버 플레이스 검색 중 오류: {str(e)}")
            return []
    
    def _parse_ncp_place_item(self, item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """NCP Maps API 응답 파싱"""
        try:
            # NCP Maps API 응답 구조에 맞게 파싱
            place_name = item.get("name", "")
            address = item.get("address", "")
            road_address = item.get("roadAddress", "")
            category = item.get("category", "")
            place_id = item.get("id", "")
            phone = item.get("phone", "")
            x = item.get("x", "")  # 경도
            y = item.get("y", "")  # 위도
            
            return {
                "place_name": place_name,
                "place_address": address,
                "road_address": road_address,
                "place_type": "naver_place",
                "place_id_naver": place_id,
                "place_phone": phone,
                "place_url": f"https://map.naver.com/v5/search/{place_name}",
                "latitude": y,
                "longitude": x,
                "category": category,
                "search_score": "100"
            }
        except Exception as e:
            logger.error(f"❌ NCP Maps API 아이템 파싱 오류: {str(e)}")
            return None
    
    def _parse_place_item(self, item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """네이버 API 응답 아이템을 파싱"""
        try:
            # HTML 태그 제거
            title = item.get("title", "").replace("<b>", "").replace("</b>", "")
            address = item.get("address", "").replace("<b>", "").replace("</b>", "")
            road_address = item.get("roadAddress", "").replace("<b>", "").replace("</b>", "")
            
            return {
                "place_name": title,
                "place_address": road_address if road_address else address,
                "place_type": "naver_place",
                "place_id_naver": item.get("link", ""),  # 링크를 ID로 사용
                "place_phone": "",  # 네이버 API에서는 전화번호를 제공하지 않음
                "place_url": item.get("link", ""),
                "latitude": "",  # 네이버 API에서는 좌표를 제공하지 않음
                "longitude": ""
            }
        except Exception as e:
            logger.error(f"장소 정보 파싱 오류: {str(e)}")
            return None
    
    def _is_senior_friendly(self, place_info: Dict[str, Any]) -> bool:
        """시니어 친화적인 장소인지 판단"""
        place_name = place_info.get("place_name", "").lower()
        place_address = place_info.get("place_address", "").lower()
        
        # 부적절한 키워드 필터링
        inappropriate_keywords = [
            "술집", "바", "클럽", "노래방", "게임", "당구", "볼링",
            "헬스", "피트니스", "골프", "스키", "등산", "캠핑"
        ]
        
        for keyword in inappropriate_keywords:
            if keyword in place_name or keyword in place_address:
                return False
        
        # 적절한 키워드 확인
        appropriate_keywords = [
            "카페", "레스토랑", "식당", "한식", "중식", "일식", "양식",
            "공원", "문화", "도서관", "박물관", "전시", "갤러리",
            "센터", "복지", "시니어", "실버"
        ]
        
        for keyword in appropriate_keywords:
            if keyword in place_name or keyword in place_address:
                return True
        
        return True  # 기본적으로 허용
    
    async def get_places_for_matching(
        self, 
        user_location: str,
        user_preference: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        매칭을 위한 장소 추천
        
        Args:
            user_location: 사용자 위치
            user_preference: 사용자 선호 장소 (선택사항)
            
        Returns:
            추천 장소 리스트 (최대 3개)
        """
        places = []
        
        # 사용자 선호 장소가 있으면 먼저 추가
        if user_preference:
            preference_places = await self.search_places(
                query=user_preference,
                location=user_location,
                limit=1
            )
            places.extend(preference_places)
        
        # 추가 장소 검색
        remaining_limit = 3 - len(places)
        if remaining_limit > 0:
            additional_places = await self.search_places(
                query="카페 레스토랑",
                location=user_location,
                limit=remaining_limit
            )
            places.extend(additional_places)
        
        return places[:3]

# 전역 인스턴스
naver_place_service = NaverPlaceService()
