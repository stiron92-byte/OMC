import numpy as np
from scipy.spatial.distance import cosine
from typing import List, Dict, Tuple, Optional
import json
from sqlalchemy.orm import Session
from app.models.users import Users
from datetime import datetime
from app.utility.database import survey_collection
from app.models.user_profiles import UserProfiles
from app.models.user_ideal_preferences import UserIdealPreferences
from app.models.matching_results import MatchingResults
from app.crud.matching_results import create_matching_result, get_matching_results_by_user_id
import redis.asyncio as redis
import asyncio
import uuid
from datetime import datetime, time
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.database import get_redis
from app.models.call_sessions import CallSession
from app.services.janus_service import JanusService
from app.services.janus_failover_service import janus_failover_service
from app.services.redis_pubsub_service import redis_pubsub_service
import os
from dotenv import load_dotenv

load_dotenv()

class MatchingService:
    def __init__(self, db: Session):
        self.db = db
        self.redis_client = None
        self.matching_time = time(20, 0)  # 오후 8시 (config로 관리 가능)
        self.max_wait_time = 300  # 5분 대기

    def vectorize_user_responses(self, user_id: int) -> np.ndarray:
        """사용자의 응답을 성격 벡터로 변환합니다."""
        responses = self.db.query(UserResponse).filter(UserResponse.user_id == user_id).all()
        
        # 0으로 초기화된 벡터 생성
        vector = np.zeros(60)
        
        # 질문 ID 순서대로 정렬하여 일관된 순서 보장
        responses.sort(key=lambda x: x.question_id)
        
        # 응답 값으로 벡터 채우기
        for i, response in enumerate(responses):
            vector[i] = response.answer
            
        return vector

    def calculate_similarity(self, vector1: np.ndarray, vector2: np.ndarray) -> float:
        """두 성격 벡터 간의 코사인 유사도를 계산합니다."""
        # 코사인 거리를 유사도 점수로 변환
        return 1 - cosine(vector1, vector2)

    def get_weighted_similarity(self, vector1: np.ndarray, vector2: np.ndarray, 
                              weights: Dict[str, float]) -> float:
        """질문 카테고리별 가중치를 적용한 유사도를 계산합니다."""
        # 모든 질문을 가져와서 가중치 매핑
        questions = self.db.query(PersonalityQuestion).all()
        
        # 가중치 벡터 생성
        weight_vector = np.ones(60)
        for i, question in enumerate(questions):
            weight_vector[i] = weights.get(question.category.value, 1.0)
            
        # 가중치를 벡터에 적용
        weighted_vector1 = vector1 * weight_vector
        weighted_vector2 = vector2 * weight_vector
        
        return self.calculate_similarity(weighted_vector1, weighted_vector2)

    def find_matches(self, user_id: int, limit: int = 10, 
                    weights: Dict[str, float] = None) -> List[Tuple[int, float]]:
        """사용자와 가장 잘 맞는 상대를 찾아 순위를 매깁니다."""
        if weights is None:
            # 기본 가중치 설정
            weights = {
                "communication": 1.5,      # 의사소통 (가장 중요)
                "values": 1.5,             # 가치관 (가장 중요)
                "conflict_resolution": 1.2, # 갈등 해결 (중요)
                "emotional_intimacy": 1.2,  # 정서적 친밀감 (중요)
                "dating_style": 1.0,       # 데이트 스타일 (보통)
                "life_rhythm": 1.0         # 생활 리듬 (보통)
            }
            
        # 사용자의 벡터 가져오기
        user_vector = self.vectorize_user_responses(user_id)
        
        # 다른 모든 사용자 가져오기
        other_users = self.db.query(User).filter(User.id != user_id).all()
        
        # 유사도 계산
        similarities = []
        for other_user in other_users:
            other_vector = np.array(json.loads(other_user.personality_vector))
            similarity = self.get_weighted_similarity(user_vector, other_vector, weights)
            similarities.append((other_user.id, similarity))
            
        # 유사도 기준으로 내림차순 정렬하고 상위 매치 반환
        similarities.sort(key=lambda x: x[1], reverse=True)
        return similarities[:limit]

    def update_user_vector(self, user_id: int):
        """사용자의 성격 벡터를 업데이트합니다."""
        vector = self.vectorize_user_responses(user_id)
        user = self.db.query(User).filter(User.id == user_id).first()
        user.personality_vector = json.dumps(vector.tolist())
        self.db.commit()

    async def get_survey_vector(self, user_id: int) -> np.ndarray:
        """MongoDB에서 사용자의 심리 검사 응답을 벡터로 변환"""
        survey_response = await survey_collection.find_one({"user_id": user_id})
        if not survey_response:
            return None
        
        # 20개 질문에 대한 응답을 벡터로 변환
        vector = np.zeros(20)
        for question_id, answer in survey_response["answers"].items():
            vector[int(question_id) - 1] = answer
            
        return vector

    def calculate_preference_score(self, user_id: int, candidate_id: int) -> float:
        """1단계: 사용자 정의 선호도 기반 매칭 점수 계산"""
        user = self.db.query(User).filter(User.id == user_id).first()
        candidate = self.db.query(User).filter(User.id == candidate_id).first()
        preference = self.db.query(PartnerPreference).filter(
            PartnerPreference.user_id == user_id
        ).first()

        if not all([user, candidate, preference]):
            return 0.0

        score = 0.0
        total_weights = 0

        # 나이 매칭
        if preference.min_age and preference.max_age:
            candidate_age = (datetime.now() - candidate.birth_date).days / 365
            if preference.min_age <= candidate_age <= preference.max_age:
                score += 1.0
                total_weights += 1

        # 성별 매칭
        if preference.preferred_gender and candidate.gender == preference.preferred_gender:
            score += 1.0
            total_weights += 1

        # 지역 매칭
        if preference.location_preference and candidate.location == preference.location_preference:
            score += 1.0
            total_weights += 1

        # 키 매칭
        if preference.height_preference and candidate.height:
            min_height = preference.height_preference.get("min")
            max_height = preference.height_preference.get("max")
            if min_height <= candidate.height <= max_height:
                score += 1.0
                total_weights += 1

        # 정치 성향 매칭
        if preference.political_views_preference and candidate.political_views:
            if candidate.political_views in preference.political_views_preference:
                score += 1.0
                total_weights += 1

        # 결혼 의향 매칭
        if preference.marriage_intention_preference and candidate.marriage_intention:
            if candidate.marriage_intention == preference.marriage_intention_preference:
                score += 1.0
                total_weights += 1

        return score / total_weights if total_weights > 0 else 0.0

    async def calculate_personality_score(self, user_id: int, candidate_id: int) -> float:
        """2단계: 심리 프로필 기반 호환성 점수 계산"""
        user_vector = await self.get_survey_vector(user_id)
        candidate_vector = await self.get_survey_vector(candidate_id)

        if user_vector is None or candidate_vector is None:
            return 0.0

        # 코사인 유사도 계산
        return 1 - cosine(user_vector, candidate_vector)

    async def find_matches(self, user_id: int, limit: int = 10, min_score: float = 0.5) -> List[Dict]:
        """2단계 매칭 알고리즘 실행"""
        # 1단계: 선호도 기반 필터링
        all_users = self.db.query(User).filter(User.id != user_id).all()
        preference_scores = []
        
        for candidate in all_users:
            pref_score = self.calculate_preference_score(user_id, candidate.id)
            if pref_score >= min_score:
                preference_scores.append((candidate.id, pref_score))

        # 2단계: 심리 프로필 기반 호환성 검증
        final_matches = []
        for candidate_id, pref_score in preference_scores:
            personality_score = await self.calculate_personality_score(user_id, candidate_id)
            
            # 최종 매칭 점수 계산 (선호도 60%, 성격 40%)
            final_score = (pref_score * 0.6) + (personality_score * 0.4)
            
            if final_score >= min_score:
                # 매칭 결과 저장
                match = Match(
                    user_id=user_id,
                    matched_user_id=candidate_id,
                    match_score=final_score,
                    preference_match_score=pref_score,
                    personality_match_score=personality_score
                )
                self.db.add(match)
                final_matches.append({
                    "user_id": candidate_id,
                    "match_score": final_score,
                    "preference_match_score": pref_score,
                    "personality_match_score": personality_score
                })

        self.db.commit()
        
        # 매칭 점수 기준으로 정렬하고 상위 결과 반환
        final_matches.sort(key=lambda x: x["match_score"], reverse=True)
        return final_matches[:limit]

    def find_matches(self, user_id: int) -> List[dict]:
        """사용자에 대한 매칭 결과 조회"""
        # 매칭 결과 조회 로직
        matching_results = get_matching_results_by_user_id(self.db, user_id)
        return matching_results

    def calculate_compatibility(self, user1_id: int, user2_id: int) -> float:
        """두 사용자 간의 호환성 점수 계산"""
        # 호환성 계산 로직 구현
        # 예시: 0.0 ~ 1.0 사이의 점수 반환
        return 0.75  # 임시 값

    def create_match(self, user1_id: int, user2_id: int, compatibility_score: float) -> dict:
        """새로운 매칭 결과 생성"""
        match_data = {
            "user_id": user1_id,
            "matched_user_id": user2_id,
            "compatibility_score": compatibility_score,
            "match_status": "pending"
        }
        return create_matching_result(self.db, match_data)

    async def get_redis(self):
        if not self.redis_client:
            self.redis_client = await get_redis()
        return self.redis_client
    
    async def add_user_to_queue(self, user_id: int, user_data: Dict[str, Any]):
        """사용자를 매칭 대기열에 추가"""
        redis_client = await self.get_redis()
        
        # 사용자 정보를 Redis에 저장
        user_key = f"user:{user_id}"
        await redis_client.hset(user_key, mapping={
            "user_id": user_id,
            "name": user_data.get("name", ""),
            "age": user_data.get("age", 0),
            "gender": user_data.get("gender", ""),
            "location": user_data.get("location", ""),
            "joined_at": datetime.now().isoformat(),
            "status": "waiting"
        })
        
        # 대기열에 추가
        await redis_client.lpush("call_wait_queue", user_id)
        
        # TTL 설정 (30분)
        await redis_client.expire(user_key, 1800)
        
        # 매칭 이벤트 브로드캐스트
        await redis_pubsub_service.broadcast_matching_event(
            "user_joined_queue",
            {"user_id": user_id, "user_data": user_data}
        )
        
        print(f"User {user_id} added to matching queue")
    
    async def remove_user_from_queue(self, user_id: int):
        """사용자를 매칭 대기열에서 제거"""
        redis_client = await self.get_redis()
        
        # 대기열에서 제거
        await redis_client.lrem("call_wait_queue", 0, user_id)
        
        # 사용자 정보 삭제
        user_key = f"user:{user_id}"
        await redis_client.delete(user_key)
        
        # 매칭 이벤트 브로드캐스트
        await redis_pubsub_service.broadcast_matching_event(
            "user_left_queue",
            {"user_id": user_id}
        )
        
        print(f"User {user_id} removed from matching queue")
    
    async def get_waiting_users(self) -> List[Dict[str, Any]]:
        """대기 중인 사용자 목록 조회"""
        redis_client = await self.get_redis()
        
        # 대기열에서 모든 사용자 ID 가져오기
        user_ids = await redis_client.lrange("call_wait_queue", 0, -1)
        
        users = []
        for user_id in user_ids:
            user_key = f"user:{user_id}"
            user_data = await redis_client.hgetall(user_key)
            if user_data:
                users.append(user_data)
        
        return users
    
    async def create_call_session(self, user_man: str, user_woman: str, db: Session) -> Dict[str, Any]:
        """통화 세션 생성 (Failover 지원)"""
        session_id = str(uuid.uuid4())
        
        # Janus Failover 서비스를 통한 세션 생성
        janus_service = await janus_failover_service.create_session_with_failover()
        
        if not janus_service:
            raise Exception("Failed to create Janus session - no healthy instances available")
        
        try:
            # Janus 룸 생성
            room_id = hash(session_id) % 1000000  # 룸 ID 생성
            room_result = await janus_service.create_room(room_id, f"call_{session_id}")
            
            # DB에 세션 저장
            call_session = CallSession(
                session_id=session_id,
                user_man=user_man,
                user_woman=user_woman,
                janus_session_id=str(janus_service.session_id),
                janus_handle_id=room_result["handle_id"],
                status="waiting"
            )
            db.add(call_session)
            db.commit()
            db.refresh(call_session)
            
            # 매칭 이벤트 브로드캐스트
            await redis_pubsub_service.broadcast_matching_event(
                "call_session_created",
                {
                    "session_id": session_id,
                    "user_man": user_man,
                    "user_woman": user_woman,
                    "room_id": room_id
                }
            )
            
            return {
                "session_id": session_id,
                "room_id": room_id,
                "user_man": user_man,
                "user_woman": user_woman,
                "janus_session_id": str(janus_service.session_id),
                "janus_handle_id": room_result["handle_id"]
            }
            
        except Exception as e:
            print(f"Error creating call session: {e}")
            # 세션 생성 실패 시 정리
            if janus_service.session_id:
                try:
                    await janus_service.destroy_room(room_id)
                except:
                    pass
            raise e
    
    async def match_users(self, db: Session) -> List[Dict[str, Any]]:
        """사용자 매칭 실행"""
        redis_client = await self.get_redis()
        
        # 대기 중인 사용자 가져오기
        waiting_users = await self.get_waiting_users()
        
        if len(waiting_users) < 2:
            print(f"Not enough users for matching. Waiting: {len(waiting_users)}")
            return []
        
        matched_pairs = []
        
        # 간단한 매칭 로직 (나이, 성별 고려)
        while len(waiting_users) >= 2:
            user1 = waiting_users.pop(0)
            user2 = None
            
            # 적절한 상대방 찾기
            for i, candidate in enumerate(waiting_users):
                # 나이 차이 10세 이내, 성별이 다른 경우 매칭
                age_diff = abs(int(user1.get("age", 0)) - int(candidate.get("age", 0)))
                if (age_diff <= 10 and 
                    user1.get("gender") != candidate.get("gender")):
                    user2 = waiting_users.pop(i)
                    break
            
            if not user2:
                # 적절한 상대방이 없으면 첫 번째 사용자와 매칭
                user2 = waiting_users.pop(0)
            
            try:
                # 통화 세션 생성 (Failover 지원)
                session_data = await self.create_call_session(
                    user1["user_code"], 
                    user2["user_code"], 
                    db
                )
                
                matched_pairs.append({
                    "session_data": session_data,
                    "user1": user1,
                    "user2": user2
                })
                
                # Redis에서 사용자 제거
                await self.remove_user_from_queue(int(user1["user_id"]))
                await self.remove_user_from_queue(int(user2["user_id"]))
                
            except Exception as e:
                print(f"Error creating session for users {user1['user_id']} and {user2['user_id']}: {e}")
                # 매칭 실패 시 사용자들을 다시 대기열에 추가
                await self.add_user_to_queue(int(user1["user_id"]), user1)
                await self.add_user_to_queue(int(user2["user_id"]), user2)
        
        return matched_pairs
    
    async def schedule_matching(self):
        """매칭 스케줄링 (APScheduler 사용)"""
        from apscheduler.schedulers.asyncio import AsyncIOScheduler
        from apscheduler.triggers.cron import CronTrigger
        
        scheduler = AsyncIOScheduler()
        
        # 매일 오후 8시에 매칭 실행
        scheduler.add_job(
            self.run_daily_matching,
            CronTrigger(hour=20, minute=0),
            id="daily_matching",
            replace_existing=True
        )
        
        scheduler.start()
        print("Matching scheduler started")
    
    async def run_daily_matching(self):
        """일일 매칭 실행"""
        from app.database import SessionLocal
        
        db = SessionLocal()
        try:
            print("Starting daily matching...")
            
            # Janus Failover 서비스 초기화
            await janus_failover_service.initialize_default_instances()
            
            # 헬스체크 루프 시작
            asyncio.create_task(janus_failover_service.start_health_check_loop())
            
            matched_pairs = await self.match_users(db)
            
            for pair in matched_pairs:
                # WebSocket을 통해 incoming_call 메시지 전송
                await self.send_incoming_call(pair)
                
            print(f"Daily matching completed. {len(matched_pairs)} pairs matched")
            
        except Exception as e:
            print(f"Error in daily matching: {e}")
        finally:
            db.close()
    
    async def send_incoming_call(self, pair: Dict[str, Any]):
        """incoming_call 메시지 전송"""
        # WebSocket 매니저를 통해 메시지 전송
        from app.websocket_manager import websocket_manager
        
        session_data = pair["session_data"]
        user1 = pair["user1"]
        user2 = pair["user2"]
        
        # user1에게 user2 정보로 incoming_call 전송
        await websocket_manager.send_to_user(
            user1["user_code"],
            {
                "type": "incoming_call",
                "session_id": session_data["session_id"],
                "partner_user_code": user2["user_code"],
                "partner_name": user2.get("name", ""),
                "partner_avatar": user2.get("avatar", "")
            }
        )
        
        # user2에게 user1 정보로 incoming_call 전송
        await websocket_manager.send_to_user(
            user2["user_code"],
            {
                "type": "incoming_call",
                "session_id": session_data["session_id"],
                "partner_user_code": user1["user_code"],
                "partner_name": user1.get("name", ""),
                "partner_avatar": user1.get("avatar", "")
            }
        ) 