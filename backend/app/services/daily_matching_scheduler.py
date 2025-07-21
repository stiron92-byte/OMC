import asyncio
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger

from app.database import SessionLocal, get_redis
from app.models.users import Users
from app.models.user_profiles import UserProfiles
from app.models.refresh_tokens import RefreshToken
from app.services.matching_service import MatchingService
from app.services.fcm_service import fcm_service
from app.services.push_notification_service import push_notification_service
from app.services.circuit_breaker import circuit_breaker
from app.crud.random_calls import create_random_call
from app.schemas.random_calls import RandomCallsCreate

logger = logging.getLogger(__name__)

class DailyMatchingScheduler:
    def __init__(self):
        self.scheduler = AsyncIOScheduler()
        self.is_running = False
        
    async def start_scheduler(self):
        """스케줄러 시작"""
        if self.is_running:
            logger.warning("Scheduler is already running")
            return
            
        try:
            # 매일 오후 8시 정각에 매칭 실행
            self.scheduler.add_job(
                self.run_daily_matching,
                CronTrigger(hour=20, minute=0, second=0),
                id="daily_random_matching",
                replace_existing=True,
                max_instances=1,  # 동시에 하나의 인스턴스만 실행
                misfire_grace_time=300  # 5분 이내 지연 허용
            )
            
            # 스케줄러 시작
            self.scheduler.start()
            self.is_running = True
            logger.info("Daily matching scheduler started - 매일 오후 8시 정각 실행")
            
        except Exception as e:
            logger.error(f"Failed to start scheduler: {e}")
            raise e
    
    async def stop_scheduler(self):
        """스케줄러 중지"""
        if self.scheduler.running:
            self.scheduler.shutdown(wait=True)
        self.is_running = False
        logger.info("Daily matching scheduler stopped")
    
    @circuit_breaker(name="daily_matching", failure_threshold=3, timeout=300)
    async def run_daily_matching(self):
        """일일 매칭 실행 - 오후 8시 정각"""
        start_time = datetime.now()
        logger.info(f"🚀 Daily random matching started at {start_time}")
        
        db = SessionLocal()
        redis_client = await get_redis()
        
        try:
            # 1. 자격 있는 사용자 조회
            eligible_users = await self.get_eligible_users(db)
            logger.info(f"📊 Found {len(eligible_users)} eligible users for matching")
            
            if len(eligible_users) < 2:
                logger.warning("Not enough users for matching")
                await self.send_no_users_notification()
                return
            
            # 2. 매칭 알고리즘 실행
            matched_pairs = await self.create_matching_pairs(db, eligible_users)
            logger.info(f"💕 Created {len(matched_pairs)} matching pairs")
            
            # 3. Redis 세션 저장 및 DB 기록
            session_results = await self.save_matching_sessions(db, redis_client, matched_pairs)
            
            # 4. 사용자에게 매칭 알림 발송
            await self.send_matching_notifications(db, session_results)
            
            # 5. 통계 기록
            await self.record_daily_stats(db, len(eligible_users), len(matched_pairs), start_time)
            
            logger.info(f"✅ Daily matching completed in {datetime.now() - start_time}")
            
        except Exception as e:
            logger.error(f"❌ Daily matching failed: {e}")
            await self.handle_matching_failure(db, e)
            raise e
        finally:
            db.close()
    
    async def get_eligible_users(self, db: Session) -> List[Dict[str, Any]]:
        """자격 있는 사용자 조회"""
        # 14일 이내 로그인 + 랜덤전화 동의 사용자
        fourteen_days_ago = datetime.now() - timedelta(days=14)
        
        query = db.query(
            Users.user_code,
            Users.name,
            Users.random_call_consent,
            UserProfiles.age,
            UserProfiles.gender,
            UserProfiles.location,
            UserProfiles.photo_url
        ).join(
            UserProfiles, Users.user_code == UserProfiles.user_code
        ).join(
            RefreshToken, Users.user_code == RefreshToken.user_code
        ).filter(
            and_(
                Users.random_call_consent == True,  # 랜덤전화 동의
                Users.is_active == True,  # 활성 사용자
                RefreshToken.revoked_at.is_(None),  # 유효한 토큰
                RefreshToken.expires_at > func.now(),  # 만료되지 않은 토큰
                RefreshToken.created_at >= fourteen_days_ago  # 14일 이내 로그인
            )
        ).distinct()
        
        users = query.all()
        
        # 딕셔너리 형태로 변환
        eligible_users = []
        for user in users:
            eligible_users.append({
                "user_code": user.user_code,
                "name": user.name,
                "age": user.age,
                "gender": user.gender,
                "location": user.location,
                "photo_url": user.photo_url
            })
        
        return eligible_users
    
    async def create_matching_pairs(self, db: Session, users: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """매칭 페어 생성"""
        matched_pairs = []
        used_users = set()
        
        # 성별 분리
        males = [u for u in users if u["gender"] == "male" and u["user_code"] not in used_users]
        females = [u for u in users if u["gender"] == "female" and u["user_code"] not in used_users]
        
        # 남녀 매칭 (이성 매칭 우선)
        for male in males[:]:
            if male["user_code"] in used_users:
                continue
                
            # 나이 차이 고려 (±10세)
            suitable_females = [
                f for f in females 
                if f["user_code"] not in used_users 
                and abs(male["age"] - f["age"]) <= 10
            ]
            
            if suitable_females:
                # 나이 차이가 가장 적은 여성 선택
                best_match = min(suitable_females, key=lambda f: abs(male["age"] - f["age"]))
                
                matched_pairs.append({
                    "user1": male,
                    "user2": best_match,
                    "scheduled_time": datetime.now()
                })
                
                used_users.add(male["user_code"])
                used_users.add(best_match["user_code"])
                females.remove(best_match)
        
        return matched_pairs
    
    async def save_matching_sessions(self, db: Session, redis_client, matched_pairs: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """매칭 세션 저장 (Redis + DB)"""
        session_results = []
        
        for pair in matched_pairs:
            try:
                # Call ID 생성
                call_id = f"RC_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{pair['user1']['user_code'][:4]}"
                
                # Redis 세션 저장 (2분 TTL)
                session_data = {
                    "call_id": call_id,
                    "user1_code": pair["user1"]["user_code"],
                    "user2_code": pair["user2"]["user_code"],
                    "status": "waiting_acceptance",
                    "created_at": datetime.now().isoformat(),
                    "expires_at": (datetime.now() + timedelta(minutes=2)).isoformat()
                }
                
                await redis_client.setex(
                    f"random_call_session:{call_id}", 
                    120,  # 2분
                    str(session_data)
                )
                
                # DB 기록 저장
                db_call = RandomCallsCreate(
                    call_id=call_id,
                    user1_code=pair["user1"]["user_code"],
                    user2_code=pair["user2"]["user_code"],
                    scheduled_time=pair["scheduled_time"],
                    call_status="scheduled",
                    next_action="pending"
                )
                
                created_call = create_random_call(db, db_call)
                
                session_results.append({
                    "call_id": call_id,
                    "user1": pair["user1"],
                    "user2": pair["user2"],
                    "session_data": session_data,
                    "db_record": created_call
                })
                
            except Exception as e:
                logger.error(f"Failed to save session for pair {pair}: {e}")
                continue
        
        return session_results
    
    async def send_matching_notifications(self, db: Session, session_results: List[Dict[str, Any]]):
        """매칭 알림 발송"""
        for result in session_results:
            try:
                # 양쪽 사용자에게 매칭 알림 발송
                for user_key in ["user1", "user2"]:
                    user = result[user_key]
                    partner = result["user2"] if user_key == "user1" else result["user1"]
                    
                    # FCM 푸시 알림
                    await push_notification_service.send_matching_notification(
                        db=db,
                        user_codes=[user["user_code"]],
                        matching_data={
                            "call_id": result["call_id"],
                            "partner_name": partner["name"],
                            "partner_age": partner["age"],
                            "type": "random_call_match"
                        }
                    )
                    
            except Exception as e:
                logger.error(f"Failed to send notification for call {result['call_id']}: {e}")
    
    async def record_daily_stats(self, db: Session, total_users: int, matched_pairs: int, start_time: datetime):
        """일일 통계 기록"""
        try:
            # MongoDB나 별도 테이블에 통계 저장 (구현 필요)
            stats = {
                "date": start_time.date().isoformat(),
                "total_eligible_users": total_users,
                "matched_pairs": matched_pairs,
                "matching_rate": (matched_pairs * 2 / total_users * 100) if total_users > 0 else 0,
                "execution_time": (datetime.now() - start_time).total_seconds(),
                "timestamp": datetime.now().isoformat()
            }
            
            logger.info(f"📈 Daily stats: {stats}")
            
        except Exception as e:
            logger.error(f"Failed to record stats: {e}")
    
    async def send_no_users_notification(self):
        """매칭 가능한 사용자가 없을 때 관리자 알림"""
        logger.warning("No eligible users for daily matching")
        # 관리자 알림 로직 구현 (필요시)
    
    async def handle_matching_failure(self, db: Session, error: Exception):
        """매칭 실패 처리"""
        logger.error(f"Daily matching failed: {error}")
        # 실패 알림 및 복구 로직 구현 (필요시)
    
    def get_scheduler_status(self) -> Dict[str, Any]:
        """스케줄러 상태 반환"""
        jobs = []
        if self.scheduler.running:
            for job in self.scheduler.get_jobs():
                jobs.append({
                    "id": job.id,
                    "next_run": job.next_run_time.isoformat() if job.next_run_time else None,
                    "trigger": str(job.trigger)
                })
        
        return {
            "is_running": self.is_running,
            "scheduler_running": self.scheduler.running if hasattr(self.scheduler, 'running') else False,
            "jobs": jobs
        }

# 전역 스케줄러 인스턴스
daily_matching_scheduler = DailyMatchingScheduler() 