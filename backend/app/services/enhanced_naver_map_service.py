import aiohttp
import asyncio
import os
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime

logger = logging.getLogger(__name__)

class EnhancedNaverMapService:
    """
    개선된 네이버 지도 API 서비스
    - 지역 + 카테고리 검색 지원
    - 에러 처리 강화
    - 시니어 친화적 장소 필터링
    """
    
    def __init__(self):
        # 네이버 클라우드 플랫폼 API 키 (Docker Compose 환경변수에서 가져옴)
        self.naver_client_id = os.getenv("NAVER_CLIENT_ID", "")
        self.naver_client_secret = os.getenv("NAVER_CLIENT_SECRET", "")
        
        # 네이버 검색 API 엔드포인트
        self.search_api_url = "https://openapi.naver.com/v1/search/local.json"
        self.geocode_api_url = "https://naveropenapi.apigw.ntruss.com/map-geocode/v2/geocode"
        
        # 시니어 친화적 장소 카테고리
        self.senior_friendly_categories = [
            "카페", "레스토랑", "한식", "중식", "일식", "양식",
            "공원", "문화센터", "도서관", "박물관", "전시관",
            "영화관", "극장", "병원", "약국", "은행", "우체국"
        ]
        
        # 기본 지역 좌표 (대한민국 주요 도시)
        self.default_locations = {
            "서울": {"lat": 37.5665, "lng": 126.9780, "name": "서울특별시"},
            "부산": {"lat": 35.1796, "lng": 129.0756, "name": "부산광역시"},
            "대구": {"lat": 35.8714, "lng": 128.6014, "name": "대구광역시"},
            "인천": {"lat": 37.4563, "lng": 126.7052, "name": "인천광역시"},
            "광주": {"lat": 35.1595, "lng": 126.8526, "name": "광주광역시"},
            "대전": {"lat": 36.3504, "lng": 127.3845, "name": "대전광역시"},
            "울산": {"lat": 35.5384, "lng": 129.3114, "name": "울산광역시"},
            "세종": {"lat": 36.4800, "lng": 127.2890, "name": "세종특별자치시"},
            "강남": {"lat": 37.5172, "lng": 127.0473, "name": "서울특별시 강남구"},
            "홍대": {"lat": 37.5571, "lng": 126.9254, "name": "서울특별시 마포구"},
            "강남역": {"lat": 37.4980, "lng": 127.0276, "name": "서울특별시 강남구"},
            "서울시청": {"lat": 37.5663, "lng": 126.9779, "name": "서울특별시 중구"},
            "롯데월드타워": {"lat": 37.5125, "lng": 127.1029, "name": "서울특별시 송파구"},
            "해운대": {"lat": 35.1586, "lng": 129.1603, "name": "부산광역시 해운대구"},
            "명동": {"lat": 37.5636, "lng": 126.9834, "name": "서울특별시 중구 명동"},
            "동대문": {"lat": 37.5663, "lng": 127.0097, "name": "서울특별시 중구 동대문"},
            "이태원": {"lat": 37.5344, "lng": 126.9942, "name": "서울특별시 용산구 이태원"},
            "잠실": {"lat": 37.5139, "lng": 127.1006, "name": "서울특별시 송파구 잠실"},
            "여의도": {"lat": 37.5216, "lng": 126.9242, "name": "서울특별시 영등포구 여의도"},
            "홍대입구": {"lat": 37.5571, "lng": 126.9254, "name": "서울특별시 마포구 홍대입구"},
            "신촌": {"lat": 37.5551, "lng": 126.9368, "name": "서울특별시 서대문구 신촌"},
            "건대": {"lat": 37.5407, "lng": 127.0828, "name": "서울특별시 광진구 건대입구"},
            "잠실역": {"lat": 37.5139, "lng": 127.1006, "name": "서울특별시 송파구 잠실역"},
            "홍대역": {"lat": 37.5571, "lng": 126.9254, "name": "서울특별시 마포구 홍대입구역"},
            "신촌역": {"lat": 37.5551, "lng": 126.9368, "name": "서울특별시 서대문구 신촌역"},
            "건대역": {"lat": 37.5407, "lng": 127.0828, "name": "서울특별시 광진구 건대입구역"},
            "영등포": {"lat": 37.5264, "lng": 126.8960, "name": "서울특별시 영등포구"},
            "영등포역": {"lat": 37.5156, "lng": 126.9076, "name": "서울특별시 영등포구 영등포역"},
        }
        
        logger.info(f"🔑 네이버 API 키 확인: Client ID={self.naver_client_id[:4]}..., Secret={self.naver_client_secret[:4]}...")
    
    async def search_places(
        self, 
        query: str, 
        location: str = "서울",
        limit: int = 5
    ) -> List[Dict[str, Any]]:
        """
        지역 + 카테고리로 장소 검색
        
        Args:
            query: 검색 키워드 (예: "카페", "레스토랑")
            location: 위치 정보 (예: "서울 강남구")
            limit: 반환할 결과 수
            
        Returns:
            장소 정보 리스트
        """
        try:
            logger.info(f"🔍 장소 검색 시작: {query} in {location}")
            
            # API 키 확인
            if not self._validate_api_keys():
                logger.warning("⚠️ 네이버 API 키가 설정되지 않음, 기본 검색 사용")
                return await self._fallback_search(query, location, limit)
            
            # 네이버 검색 API로 장소 검색
            search_query = f"{location} {query}"
            places = await self._search_naver_places(search_query, limit)
            
            if places:
                logger.info(f"✅ 네이버 API 검색 성공: {len(places)}개 장소 발견")
                return places
            
            # 네이버 API 실패 시 기본 검색 사용
            logger.info("🔄 네이버 API 실패, 기본 검색으로 fallback")
            return await self._fallback_search(query, location, limit)
            
        except Exception as e:
            logger.error(f"❌ 장소 검색 중 오류: {str(e)}")
            return await self._fallback_search(query, location, limit)
    
    async def search_places_for_matching(
        self, 
        user_location: str,
        user_preference: Optional[str] = None,
        limit: int = 3
    ) -> List[Dict[str, Any]]:
        """
        매칭을 위한 장소 추천
        
        Args:
            user_location: 사용자 위치
            user_preference: 사용자 선호 장소
            limit: 반환할 결과 수
            
        Returns:
            추천 장소 리스트
        """
        try:
            places = []
            
            # 사용자 선호 장소가 있으면 먼저 검색
            if user_preference:
                logger.info(f"🎯 사용자 선호 장소 검색: {user_preference}")
                preference_places = await self.search_places(
                    query=user_preference,
                    location=user_location,
                    limit=1
                )
                places.extend(preference_places)
            
            # 추가 장소 검색 (카페, 레스토랑 등)
            remaining_limit = limit - len(places)
            if remaining_limit > 0:
                logger.info(f"🔍 추가 장소 검색: {remaining_limit}개")
                additional_places = await self.search_places(
                    query="카페 레스토랑",
                    location=user_location,
                    limit=remaining_limit
                )
                places.extend(additional_places)
            
            # 중복 제거 및 limit 적용
            unique_places = self._remove_duplicates(places)
            return unique_places[:limit]
            
        except Exception as e:
            logger.error(f"❌ 매칭용 장소 검색 중 오류: {str(e)}")
            return await self._fallback_search("카페", user_location, limit)
    
    async def _search_naver_places(self, query: str, limit: int) -> List[Dict[str, Any]]:
        """네이버 검색 API로 장소 검색 (네이버 API 문서 기반 구현)"""
        try:
            async with aiohttp.ClientSession() as session:
                # 네이버 API 문서에 따른 헤더 설정
                headers = {
                    "X-Naver-Client-Id": self.naver_client_id,
                    "X-Naver-Client-Secret": self.naver_client_secret,
                    "Accept": "application/json"
                }
                
                # 검색 파라미터 설정
                params = {
                    "query": query,
                    "display": min(limit * 2, 20),  # 더 많은 결과를 가져와서 필터링
                    "start": 1,
                    "sort": "random"  # 랜덤 정렬로 다양성 확보
                }
                
                logger.info(f"📡 네이버 API 호출: {self.search_api_url}")
                logger.info(f"📡 검색 쿼리: {query}")
                logger.info(f"📡 API 키: {self.naver_client_id[:4]}...")
                
                async with session.get(
                    self.search_api_url,
                    headers=headers,
                    params=params,
                    timeout=aiohttp.ClientTimeout(total=15)
                ) as response:
                    logger.info(f"📡 네이버 API 응답 상태: {response.status}")
                    
                    if response.status == 200:
                        data = await response.json()
                        items = data.get("items", [])
                        total = data.get("total", 0)
                        
                        logger.info(f"📡 네이버 API 응답: 총 {total}개, 현재 {len(items)}개 결과")
                        
                        places = []
                        for item in items:
                            if len(places) >= limit:
                                break
                            
                            place_info = self._parse_naver_item(item)
                            if place_info and self._is_senior_friendly(place_info):
                                places.append(place_info)
                                logger.info(f"✅ 장소 파싱 성공: {place_info['place_name']}")
                        
                        if places:
                            logger.info(f"🎉 네이버 API 검색 완료: {len(places)}개 장소 반환")
                            return places
                        else:
                            logger.warning("⚠️ 네이버 API 결과가 없거나 파싱 실패")
                            return []
                    else:
                        error_text = await response.text()
                        logger.error(f"❌ 네이버 API 오류: {response.status} - {error_text}")
                        return []
                        
        except asyncio.TimeoutError:
            logger.error("❌ 네이버 API 호출 타임아웃 (15초)")
            return []
        except Exception as e:
            logger.error(f"❌ 네이버 API 호출 중 오류: {str(e)}")
            return []
    
    def _parse_naver_item(self, item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """네이버 검색 결과 파싱 (실제 API 응답 구조 기반)"""
        try:
            # HTML 태그 제거
            title = item.get("title", "").replace("<b>", "").replace("</b>", "")
            address = item.get("address", "").replace("<b>", "").replace("</b>", "")
            road_address = item.get("roadAddress", "").replace("<b>", "").replace("</b>", "")
            category = item.get("category", "")
            
            # 네이버 링크에서 장소 ID 추출
            link = item.get("link", "")
            place_id_naver = ""
            if link and "map.naver.com" in link:
                # 네이버 지도 링크에서 ID 추출
                try:
                    place_id_naver = link.split("/")[-1].split("?")[0]
                except:
                    place_id_naver = link
            
            # 좌표 정보 추출 (주소로부터)
            coordinates = self._extract_coordinates_from_address(address or road_address)
            
            # 전화번호 정보 (있는 경우)
            place_phone = item.get("telephone", "")
            
            return {
                "place_name": title,
                "place_address": address,
                "road_address": road_address,
                "place_type": "naver_place",
                "place_id_naver": place_id_naver,
                "place_phone": place_phone,
                "place_url": link,
                "latitude": coordinates.get("lat", ""),
                "longitude": coordinates.get("lng", ""),
                "category": category,
                "search_score": item.get("score", "0")
            }
        except Exception as e:
            logger.error(f"❌ 네이버 아이템 파싱 오류: {str(e)}")
            return None
    
    def _extract_coordinates_from_address(self, address: str) -> Dict[str, str]:
        """주소에서 좌표 추출 (기본값 사용)"""
        try:
            # 주소에서 지역명 추출
            for location_key in self.default_locations.keys():
                if location_key in address:
                    location_data = self.default_locations[location_key]
                    return {
                        "lat": str(location_data["lat"]),
                        "lng": str(location_data["lng"])
                    }
            
            # 기본값: 서울
            return {
                "lat": str(self.default_locations["서울"]["lat"]),
                "lng": str(self.default_locations["서울"]["lng"])
            }
        except Exception as e:
            logger.error(f"❌ 좌표 추출 오류: {str(e)}")
            return {"lat": "", "lng": ""}
    
    def _is_senior_friendly(self, place_info: Dict[str, Any]) -> bool:
        """시니어 친화적 장소인지 확인"""
        try:
            # 카테고리 기반 필터링
            category = place_info.get("category", "").lower()
            name = place_info.get("place_name", "").lower()
            
            # 시니어 친화적 키워드 확인
            senior_keywords = [
                "카페", "레스토랑", "한식", "중식", "일식", "양식",
                "공원", "문화센터", "도서관", "박물관", "전시관",
                "영화관", "극장", "병원", "약국", "은행", "우체국",
                "cafe", "restaurant", "park", "library", "museum"
            ]
            
            for keyword in senior_keywords:
                if keyword in category or keyword in name:
                    return True
            
            # 기본적으로 허용 (필터링이 너무 엄격하지 않도록)
            return True
            
        except Exception as e:
            logger.error(f"❌ 시니어 친화성 확인 오류: {str(e)}")
            return True
    
    async def _fallback_search(self, query: str, location: str, limit: int) -> List[Dict[str, Any]]:
        """기본 검색 (API 실패 시 사용)"""
        try:
            logger.info(f"🔄 기본 검색 사용: {query} in {location}")
            
            places = []
            
            # 지역 + 카테고리 조합으로 검색
            for category in self.senior_friendly_categories[:limit]:
                if query.lower() in category.lower() or category.lower() in query.lower():
                    # 기본 지역 좌표 사용
                    location_data = self._get_location_data(location)
                    
                    places.append({
                        "place_name": f"{location_data['name']} {category}",
                        "place_address": f"{location_data['name']}",
                        "road_address": f"{location_data['name']}",
                        "place_type": "fallback_place",
                        "place_id_naver": "",
                        "place_phone": "",
                        "place_url": "",
                        "latitude": str(location_data["lat"]),
                        "longitude": str(location_data["lng"]),
                        "category": category,
                        "search_score": "0"
                    })
                    
                    if len(places) >= limit:
                        break
            
            # 결과가 부족하면 추가 장소 생성
            while len(places) < limit:
                location_data = self._get_location_data(location)
                category = self.senior_friendly_categories[len(places) % len(self.senior_friendly_categories)]
                
                places.append({
                    "place_name": f"{location_data['name']} {category}",
                    "place_address": f"{location_data['name']}",
                    "road_address": f"{location_data['name']}",
                    "place_type": "fallback_place",
                    "place_id_naver": "",
                    "place_phone": "",
                    "place_url": "",
                    "latitude": str(location_data["lat"]),
                    "longitude": str(location_data["lng"]),
                    "category": category,
                    "search_score": "0"
                })
            
            logger.info(f"✅ 기본 검색 완료: {len(places)}개 장소 생성")
            return places
            
        except Exception as e:
            logger.error(f"❌ 기본 검색 오류: {str(e)}")
            return []
    
    def _get_location_data(self, location: str) -> Dict[str, Any]:
        """위치 정보 가져오기"""
        try:
            # 정확한 매칭
            if location in self.default_locations:
                return self.default_locations[location]
            
            # 부분 매칭
            for key in self.default_locations.keys():
                if key in location or location in key:
                    return self.default_locations[key]
            
            # 기본값: 서울
            return self.default_locations["서울"]
            
        except Exception as e:
            logger.error(f"❌ 위치 데이터 가져오기 오류: {str(e)}")
            return self.default_locations["서울"]
    
    def _remove_duplicates(self, places: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """중복 장소 제거"""
        try:
            seen = set()
            unique_places = []
            
            for place in places:
                # 장소명 + 주소로 중복 확인
                key = f"{place.get('place_name', '')}_{place.get('place_address', '')}"
                if key not in seen:
                    seen.add(key)
                    unique_places.append(place)
            
            return unique_places
            
        except Exception as e:
            logger.error(f"❌ 중복 제거 오류: {str(e)}")
            return places
    
    def _validate_api_keys(self) -> bool:
        """API 키 유효성 검사 (Docker Compose 환경변수 확인)"""
        is_valid = (
            self.naver_client_id and 
            self.naver_client_id != "YOUR_NAVER_CLIENT_ID" and
            self.naver_client_secret and 
            self.naver_client_secret != "YOUR_NAVER_CLIENT_SECRET"
        )
        
        if is_valid:
            logger.info(f"✅ 네이버 API 키 유효성 확인 완료: {self.naver_client_id[:4]}...")
        else:
            logger.warning(f"⚠️ 네이버 API 키가 설정되지 않음: Client ID={self.naver_client_id}, Secret={self.naver_client_secret}")
        
        return is_valid

# 전역 인스턴스
enhanced_naver_map_service = EnhancedNaverMapService()
