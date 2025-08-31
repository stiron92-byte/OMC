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
        네이버 플레이스 API를 사용하여 장소 검색
        
        Args:
            query: 검색 키워드 (예: "카페", "레스토랑", "공원")
            location: 위치 정보 (예: "서울 강남구")
            limit: 반환할 결과 수 (최대 3개)
            
        Returns:
            장소 정보 리스트
        """
        try:
            # 시니어들이 선호하는 장소 키워드들
            senior_friendly_keywords = [
                "카페",
                "레스토랑", 
                "한식",
                "공원",
                "문화센터",
                "도서관",
                "박물관",
                "전시관"
            ]
            
            places = []
            
            # 각 키워드로 검색
            for keyword in senior_friendly_keywords[:3]:  # 최대 3개 키워드만 사용
                search_query = f"{location} {keyword}"
                
                async with aiohttp.ClientSession() as session:
                    headers = {
                        "X-Naver-Client-Id": self.client_id,
                        "X-Naver-Client-Secret": self.client_secret
                    }
                    
                    params = {
                        "query": search_query,
                        "display": 5,  # 한 번에 5개씩 검색
                        "start": 1,
                        "sort": "random"  # 랜덤 정렬로 다양성 확보
                    }
                    
                    async with session.get(
                        self.base_url, 
                        headers=headers, 
                        params=params
                    ) as response:
                        if response.status == 200:
                            data = await response.json()
                            
                            for item in data.get("items", []):
                                if len(places) >= limit:
                                    break
                                    
                                place_info = self._parse_place_item(item)
                                if place_info and self._is_senior_friendly(place_info):
                                    places.append(place_info)
                        else:
                            logger.warning(f"Naver API 호출 실패: {response.status}")
                            
                # 충분한 장소를 찾았으면 중단
                if len(places) >= limit:
                    break
                    
                # API 호출 간격 조절
                await asyncio.sleep(0.1)
            
            return places[:limit]
            
        except Exception as e:
            logger.error(f"네이버 플레이스 검색 중 오류: {str(e)}")
            return []
    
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
