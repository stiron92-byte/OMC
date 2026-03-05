"""
랜덤 통화 서비스 - 랜덤 통화 세션 관리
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
from fastapi import HTTPException, status
from app.database import get_redis
from app.models.random_calls import RandomCalls, CallStatus, NextAction
from app.services.janus_failover_service import janus_failover_service
from app.services.redis_pubsub_service import redis_pubsub_service
import logging
from app.services.metrics import (
    random_call_matches_created,
    random_call_waiting_users,
)
from app.services.logging_setup import set_call_context, clear_call_context

logger = logging.getLogger(__name__)

class RandomCallService:
    def __init__(self, db: Session):
        self.db = db
        self.redis_client = None
        self.matching_time = time(20, 0)  # 오후 8시 (config로 관리 가능)
        self.max_wait_time = 300  # 5분 대기
        self._cache_ttl = 3600  # 1시간 캐시
        # Lua script for atomic gender pair pop
        self._lua_pop_pair = """
        local male_q = KEYS[1]
        local female_q = KEYS[2]
        local male = redis.call('RPOP', male_q)
        if not male then return {false, false} end
        local female = redis.call('RPOP', female_q)
        if not female then
            redis.call('RPUSH', male_q, male)
            return {false, false}
        end
        return {male, female}
        """

    # ============================================================================
    # Redis 연결 관리
    # ============================================================================

    async def get_redis(self):
        try:
            if not self.redis_client:
                self.redis_client = await get_redis()
            return self.redis_client
        except Exception as e:
            logger.error(f"Redis connection failed: {e}")
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="매칭 서비스를 일시적으로 사용할 수 없습니다. 잠시 후 다시 시도해주세요."
            )
    
    # ============================================================================
    # 랜덤 통화 세션 관리
    # ============================================================================

    async def create_random_call_session(self, user1_code: str, user2_code: str, db: Session) -> Dict[str, Any]:
        """랜덤 통화 세션 생성 (random_calls 테이블용) - WebRTC 연동"""
        call_id = f"RC_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}"
        
        try:
            # 로깅 컨텍스트 설정
            try:
                set_call_context(call_id, None)
            except Exception:
                pass
            # Janus 세션 생성 (WebRTC 연결용)
            janus_service = await janus_failover_service.create_session_with_failover()
            if not janus_service:
                raise Exception("Failed to create Janus session for random call")
            
            # Janus 룸 생성
            room_id = hash(call_id) % 1000000
            room_result = await janus_service.create_room(room_id, f"random_call_{call_id}")
            
            # DB에 랜덤 통화 레코드 생성
            random_call = RandomCalls(
                call_id=call_id,
                user1_code=user1_code,
                user2_code=user2_code,
                scheduled_time=datetime.utcnow(),
                call_status=CallStatus.SCHEDULED,
                next_action=NextAction.PENDING
            )
            db.add(random_call)
            db.commit()
            db.refresh(random_call)
            
            # Redis에 세션 정보 저장 (WebRTC 정보 포함)
            redis_client = await self.get_redis()
            session_key = f"random_call_session:{call_id}"
            await redis_client.hset(session_key, mapping={
                "call_id": call_id,
                "user1_code": user1_code,
                "user2_code": user2_code,
                "status": "matched",
                "created_at": datetime.utcnow().isoformat(),
                "updated_at": datetime.utcnow().isoformat(),
                "janus_session_id": str(janus_service.session_id),
                "janus_handle_id": room_result["handle_id"],
                "room_id": str(room_id)
            })
            await redis_client.expire(session_key, 3600)  # 1시간 TTL
            
            # Janus 세션 정보도 별도로 저장
            janus_key = f"random_call_janus:{call_id}"
            await redis_client.hset(janus_key, mapping={
                "call_id": call_id,
                "janus_session_id": str(janus_service.session_id),
                "janus_handle_id": room_result["handle_id"],
                "room_id": str(room_id),
                "status": "active"
            })
            await redis_client.expire(janus_key, 3600)  # 1시간 TTL
            
            # 매칭 이벤트 브로드캐스트
            await redis_pubsub_service.broadcast_matching_event(
                "random_call_created",
                {
                    "call_id": call_id,
                    "user1_code": user1_code,
                    "user2_code": user2_code,
                    "janus_session_id": str(janus_service.session_id),
                    "room_id": room_id
                }
            )
            
            logger.info(f"Random call session created with WebRTC: {call_id} for users {user1_code}, {user2_code}")
            
            return {
                "call_id": call_id,
                "user1_code": user1_code,
                "user2_code": user2_code,
                "status": "matched",
                "created_at": datetime.utcnow().isoformat(),
                "janus_session_id": str(janus_service.session_id),
                "janus_handle_id": room_result["handle_id"],
                "room_id": room_id,
                "websocket_url": f"/api/v1/webrtc/ws/random-calls/{call_id}"
            }
            
        except Exception as e:
            logger.error(f"Error creating random call session: {e}")
            raise e
        finally:
            try:
                clear_call_context()
            except Exception:
                pass

    async def add_user_to_random_queue(self, user_code: str, user_data: Dict[str, Any]):
        """사용자를 랜덤 통화 대기열에 추가"""
        redis_client = await self.get_redis()
        
        # 사용자 정보를 Redis에 저장
        user_key = f"random_user:{user_code}"
        await redis_client.hset(user_key, mapping={
            "user_code": user_code,
            "name": user_data.get("name", ""),
            "age": user_data.get("age", 0),
            "gender": user_data.get("gender", ""),
            "joined_at": datetime.utcnow().isoformat(),
            "status": "waiting"
        })
        await redis_client.expire(user_key, self._cache_ttl)
        
        # 대기열에 추가 (호환 큐)
        await redis_client.lpush("random_call_queue", user_code)
        # 성별 큐에도 추가 (원자적 매칭용)
        try:
            gender = str(user_data.get("gender", "")).lower()
            if gender in ("male", "female"):
                await redis_client.lpush(f"random_queue:{gender}", user_code)
        except Exception:
            pass
        
        logger.info(f"User {user_code} added to random call queue")
        try:
            # best-effort gauge adjust
            queue_len = await redis_client.llen("random_call_queue")
            random_call_waiting_users.set(queue_len)
        except Exception:
            pass

    async def get_waiting_random_users(self) -> List[Dict[str, Any]]:
        """랜덤 통화 대기 중인 사용자 목록 조회"""
        redis_client = await self.get_redis()
        
        # 대기열에서 사용자 코드 목록 가져오기
        user_codes = await redis_client.lrange("random_call_queue", 0, -1)
        
        waiting_users = []
        for user_code in user_codes:
            # Redis 클라이언트가 이미 문자열을 반환하는 경우 처리
            if isinstance(user_code, bytes):
                user_code = user_code.decode('utf-8')
                
            user_key = f"random_user:{user_code}"
            user_data = await redis_client.hgetall(user_key)
            
            if user_data:
                # bytes를 string으로 변환 (필요한 경우만)
                user_info = {}
                for k, v in user_data.items():
                    key = k.decode('utf-8') if isinstance(k, bytes) else k
                    value = v.decode('utf-8') if isinstance(v, bytes) else v
                    user_info[key] = value
                waiting_users.append(user_info)
        
        return waiting_users

    async def match_random_users(self, db: Session) -> List[Dict[str, Any]]:
        """랜덤 통화 사용자 매칭 실행 - 성별 매칭 강화 (남자-여자만)
        - 성별 큐 기반 원자 pop(Lua) 사용
        - 구 대기열은 호환을 위해 유지
        """
        logger.info("=" * 70)
        logger.info("🎯 match_random_users 함수 호출됨!")
        logger.info("=" * 70)
        
        redis_client = await self.get_redis()
        
        matched_pairs = []
        
        # 성별 큐에서 원자적으로 페어 팝
        while True:
            try:
                res = await redis_client.eval(self._lua_pop_pair, 2, "random_queue:male", "random_queue:female")
            except Exception as e:
                logger.warning(f"Lua pop failed: {e}")
                break
            if not res or res[0] == False or res[1] == False:
                break
            user1_code = res[0].decode() if isinstance(res[0], (bytes, bytearray)) else res[0]
            user2_code = res[1].decode() if isinstance(res[1], (bytes, bytearray)) else res[1]
            # 사용자 정보 로드
            u1_hash = await redis_client.hgetall(f"random_user:{user1_code}")
            u2_hash = await redis_client.hgetall(f"random_user:{user2_code}")
            def _conv(h):
                if not h:
                    return None
                out = {}
                for k, v in h.items():
                    kk = k.decode() if isinstance(k, (bytes, bytearray)) else k
                    vv = v.decode() if isinstance(v, (bytes, bytearray)) else v
                    out[kk] = vv
                return out
            user1 = _conv(u1_hash) or {"user_code": user1_code, "gender": "male"}
            user2 = _conv(u2_hash) or {"user_code": user2_code, "gender": "female"}
            
            try:
                logger.info(f"🚀 Creating random call session for {user1_code} and {user2_code}")
                
                # 랜덤 통화용 세션 생성
                session_data = await self.create_random_call_session(
                    user1_code, 
                    user2_code, 
                    db
                )
                
                logger.info(f"✓ Session created successfully: {session_data.get('call_id')}")
                
                matched_pairs.append({
                    "user1": user1,
                    "user2": user2,
                    "session_data": session_data
                })
                
                # 응답 대기 타이머 시작 (60초)
                call_id = session_data.get("call_id")
                logger.info(f"🔥 STARTING RESPONSE TIMER for call {call_id}")
                from app.services.celery_tasks import schedule_random_call_response_timeout
                # Use default env-configured timeout
                schedule_random_call_response_timeout(call_id, user1_code, user2_code, delay_seconds=None)
                logger.info(f"✅ RESPONSE TIMER STARTED for call {call_id}")
                
                # 사용자 대기 시간 측정(두 사용자의 joined_at 기준)
                try:
                    from datetime import datetime, timezone
                    from app.services.metrics import random_call_wait_time_seconds
                    def _parse_iso(s: str):
                        try:
                            return datetime.fromisoformat(s)
                        except Exception:
                            return None
                    now = datetime.utcnow()
                    for u in (user1, user2):
                        joined = _parse_iso(u.get("joined_at"))
                        if joined is not None:
                            delta = (now - joined).total_seconds()
                            if delta >= 0:
                                random_call_wait_time_seconds.observe(delta)
                except Exception:
                    pass

                # 구 대기열에서 제거(호환)
                await redis_client.lrem("random_call_queue", 1, user1_code)
                await redis_client.lrem("random_call_queue", 1, user2_code)
                
                # 사용자 정보 삭제
                await redis_client.delete(f"random_user:{user1_code}")
                await redis_client.delete(f"random_user:{user2_code}")
                
                logger.info(f"Random call matched: {user1_code} <-> {user2_code}")
                try:
                    random_call_matches_created.inc()
                    # update gauge
                    queue_len = await redis_client.llen("random_call_queue")
                    random_call_waiting_users.set(queue_len)
                except Exception:
                    pass
                
            except Exception as e:
                logger.error(f"❌ ERROR creating random call session for {user1['user_code']} and {user2['user_code']}: {e}")
                import traceback
                logger.error(f"Traceback: {traceback.format_exc()}")
                # 매칭 실패 시 다시 대기열에 추가하지 않음 (무한 루프 방지)
                continue
        
        return matched_pairs

    async def remove_user_from_random_queue(self, user_code: str):
        """랜덤 통화 대기열에서 사용자 제거"""
        redis_client = await self.get_redis()
        
        # 대기열에서 제거
        await redis_client.lrem("random_call_queue", 1, user_code)
        # 성별 큐에서도 제거
        try:
            user_hash = await redis_client.hgetall(f"random_user:{user_code}")
            g = user_hash.get(b"gender") or user_hash.get("gender")
            if g:
                gender = g.decode() if isinstance(g, (bytes, bytearray)) else str(g)
                gender = gender.lower()
                if gender in ("male", "female"):
                    await redis_client.lrem(f"random_queue:{gender}", 1, user_code)
        except Exception:
            pass
        
        # 사용자 정보 삭제
        await redis_client.delete(f"random_user:{user_code}")
        
        logger.info(f"User {user_code} removed from random call queue")

    async def get_random_call_status(self, call_id: str) -> Optional[Dict[str, Any]]:
        """랜덤 통화 상태 조회"""
        redis_client = await self.get_redis()
        
        session_key = f"random_call_session:{call_id}"
        session_data = await redis_client.hgetall(session_key)
        
        if not session_data:
            return None
        
        # bytes를 string으로 변환
        return {k.decode('utf-8'): v.decode('utf-8') for k, v in session_data.items()}

    async def update_random_call_status(self, call_id: str, status: str, **kwargs):
        """랜덤 통화 상태 업데이트"""
        redis_client = await self.get_redis()
        
        session_key = f"random_call_session:{call_id}"
        update_data = {"status": status}
        update_data.update(kwargs)
        
        await redis_client.hset(session_key, mapping=update_data)
        await redis_client.expire(session_key, 3600)  # 1시간 TTL
        
        logger.info(f"Random call {call_id} status updated to {status}")

    async def cleanup_expired_random_calls(self):
        """만료된 랜덤 통화 세션 정리"""
        redis_client = await self.get_redis()
        
        # 만료된 세션 키들 찾기
        pattern = "random_call_session:*"
        keys = await redis_client.keys(pattern)
        
        cleaned_count = 0
        for key in keys:
            ttl = await redis_client.ttl(key)
            if ttl == -1:  # TTL이 설정되지 않은 경우
                await redis_client.delete(key)
                cleaned_count += 1
        
        logger.info(f"Cleaned up {cleaned_count} expired random call sessions")
        return cleaned_count