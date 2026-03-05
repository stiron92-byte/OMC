"""
매칭 서비스 - 통화 세션 관리
"""
from typing import List, Dict, Tuple, Optional, Any
import json
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from app.models.users import Users
from datetime import datetime, time
import redis.asyncio as redis
import asyncio
import uuid
from app.database import get_redis
from app.models.call_sessions import CallSession
# 랜덤 통화 관련 import 제거 - RandomCallService로 이동
from app.services.janus_failover_service import janus_failover_service
from app.services.redis_pubsub_service import redis_pubsub_service
from app.services.call_service import call_service
import logging

logger = logging.getLogger(__name__)

class MatchingService:
    def __init__(self, db: Session):
        self.db = db
        self.redis_client = None
        self.matching_time = time(20, 0)  # 오후 8시 (config로 관리 가능)
        self.max_wait_time = 300  # 5분 대기
        self._cache_ttl = 3600  # 1시간 캐시

    # ============================================================================
    # 통화 세션 관리
    # ============================================================================

    async def get_redis(self):
        if not self.redis_client:
            self.redis_client = await get_redis()
        return self.redis_client
    
    async def add_user_to_queue(self, user_code: str, user_data: Dict[str, Any]):
        """사용자를 매칭 대기열에 추가"""
        redis_client = await self.get_redis()
        
        # 사용자 정보를 Redis에 저장
        user_key = f"user:{user_code}"
        await redis_client.hset(user_key, mapping={
            "user_code": user_code,
            "name": user_data.get("name", ""),
            "age": user_data.get("age", 0),
            "gender": user_data.get("gender", ""),
            "location": user_data.get("location", ""),
            "joined_at": datetime.utcnow().isoformat(),
            "status": "waiting"
        })
        
        # 대기열에 추가
        await redis_client.lpush("call_wait_queue", user_code)
        
        # TTL 설정 (30분)
        await redis_client.expire(user_key, 1800)
        
        # 매칭 이벤트 브로드캐스트
        await redis_pubsub_service.broadcast_matching_event(
            "user_joined_queue",
            {"user_code": user_code, "user_data": user_data}
        )
        
        logger.info(f"User {user_code} added to matching queue")
    
    async def remove_user_from_queue(self, user_code: str):
        """사용자를 매칭 대기열에서 제거"""
        redis_client = await self.get_redis()
        
        # 대기열에서 제거
        await redis_client.lrem("call_wait_queue", 0, user_code)
        
        # 사용자 정보 삭제
        user_key = f"user:{user_code}"
        await redis_client.delete(user_key)
        
        # 매칭 이벤트 브로드캐스트
        await redis_pubsub_service.broadcast_matching_event(
            "user_left_queue",
            {"user_code": user_code}
        )
        
        logger.info(f"User {user_code} removed from matching queue")

    async def get_waiting_users(self) -> List[Dict[str, Any]]:
        """대기 중인 사용자 목록 조회"""
        redis_client = await self.get_redis()
        
        # 대기열에서 모든 사용자 코드 가져오기
        user_codes = await redis_client.lrange("call_wait_queue", 0, -1)
        
        users = []
        for user_code in user_codes:
            user_key = f"user:{user_code}"
            user_data = await redis_client.hgetall(user_key)
            if user_data:
                users.append(user_data)
        
        return users
    
    async def create_call_session(self, user_man: str, user_woman: str, db: Session) -> Dict[str, Any]:
        """통화 세션 생성 (Failover 지원) - 기존 call_sessions용"""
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
            logger.error(f"Error creating call session: {e}")
            # 세션 생성 실패 시 정리
            if janus_service.session_id:
                try:
                    await janus_service.destroy_room(room_id)
                except:
                    pass
            raise e

    # 랜덤 통화 관련 메서드 제거 - RandomCallService로 이동
    
    async def match_users(self, db: Session) -> List[Dict[str, Any]]:
        """1:1 매칭 실행 - 성별 매칭 강화 (남자-여자만)"""
        redis_client = await self.get_redis()
        
        # 대기 중인 사용자 가져오기
        waiting_users = await self.get_waiting_users()

        if len(waiting_users) < 2:
            logger.info(f"Not enough users for matching. Waiting: {len(waiting_users)}")
            return []
        
        # 성별별로 사용자 분류
        male_users = []
        female_users = []
        
        for user in waiting_users:
            gender = user.get("gender", "").lower()
            if gender == "male":
                male_users.append(user)
            elif gender == "female":
                female_users.append(user)
            else:
                logger.warning(f"Unknown gender for user {user.get('user_code')}: {gender}")
        
        logger.info(f"1:1 Matching gender distribution - Male: {len(male_users)}, Female: {len(female_users)}")
        
        # 남자와 여자가 모두 있어야 매칭 가능
        if len(male_users) == 0 or len(female_users) == 0:
            logger.info(f"Cannot match - need both male and female users. Male: {len(male_users)}, Female: {len(female_users)}")
            return []
        
        matched_pairs = []
        
        # 남자-여자 매칭 로직
        while len(male_users) > 0 and len(female_users) > 0:
            user1 = male_users.pop(0)  # 남자
            user2 = female_users.pop(0)  # 여자
            
            try:
                # 1:1 매칭용 세션 생성 (call_sessions)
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
                await self.remove_user_from_queue(user1["user_code"])
                await self.remove_user_from_queue(user2["user_code"])
                
                logger.info(f"Successfully matched users: {user1['user_code']} (male) and {user2['user_code']} (female)")
                
            except Exception as e:
                logger.error(f"Error creating session for users {user1['user_code']} and {user2['user_code']}: {e}")
                # 매칭 실패 시 사용자들을 다시 대기열에 추가
                await self.add_user_to_queue(user1["user_code"], user1)
                await self.add_user_to_queue(user2["user_code"], user2)
        
        # 매칭되지 않은 사용자들을 다시 대기열에 추가
        remaining_users = male_users + female_users
        for user in remaining_users:
            await self.add_user_to_queue(user["user_code"], user)
            logger.info(f"User {user['user_code']} ({user.get('gender')}) added back to queue - no suitable match found")
        
        logger.info(f"1:1 Matching completed. {len(matched_pairs)} pairs matched, {len(remaining_users)} users remain in queue")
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
        logger.info("Matching scheduler started")
    
    async def run_daily_matching(self):
        """일일 매칭 실행"""
        from app.database import SessionLocal
        
        db = SessionLocal()
        try:
            logger.info("Starting daily matching...")
            
            # Janus Failover 서비스 초기화
            await janus_failover_service.initialize_default_instances()
            
            # 헬스체크 루프 시작
            asyncio.create_task(janus_failover_service.start_health_check_loop())
            
            # 1:1 매칭만 실행
            matched_pairs = await self.match_users(db)
            
            for pair in matched_pairs:
                # Redis 저장 및 WebSocket 알림
                await call_service.save_matched_pair(pair["session_data"], pair["user1"], pair["user2"])
                await call_service.send_incoming_call(pair["session_data"], pair["user1"], pair["user2"])
                
            logger.info(f"Daily matching completed. {len(matched_pairs)} pairs matched")
            
        except Exception as e:
            logger.error(f"Error in daily matching: {e}")
        finally:
            db.close() 