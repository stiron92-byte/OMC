import aiohttp
import asyncio
import time
from typing import List, Dict, Any, Optional
from app.services.janus_service import JanusService
import os
from dotenv import load_dotenv

load_dotenv()

class JanusFailoverService:
    def __init__(self):
        self.janus_instances: List[Dict[str, Any]] = []
        self.health_check_interval = 30  # 30초마다 헬스체크
        self.failover_threshold = 3  # 3번 연속 실패 시 장애로 판단
        self.current_instance_index = 0
        
    async def add_janus_instance(self, url: str, name: str = None):
        """Janus 인스턴스 추가"""
        instance = {
            "url": url,
            "name": name or f"janus_{len(self.janus_instances)}",
            "status": "unknown",
            "last_health_check": 0,
            "consecutive_failures": 0,
            "session_count": 0
        }
        self.janus_instances.append(instance)
        print(f"Added Janus instance: {instance['name']} at {url}")
    
    async def health_check_instance(self, instance: Dict[str, Any]) -> bool:
        """개별 Janus 인스턴스 헬스체크"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{instance['url']}/janus/info", timeout=5) as response:
                    if response.status == 200:
                        data = await response.json()
                        if data.get("janus") == "server_info":
                            instance["status"] = "healthy"
                            instance["consecutive_failures"] = 0
                            instance["last_health_check"] = time.time()
                            return True
                    
                    # 헬스체크 실패
                    instance["consecutive_failures"] += 1
                    if instance["consecutive_failures"] >= self.failover_threshold:
                        instance["status"] = "failed"
                    return False
                    
        except Exception as e:
            print(f"Health check failed for {instance['name']}: {e}")
            instance["consecutive_failures"] += 1
            if instance["consecutive_failures"] >= self.failover_threshold:
                instance["status"] = "failed"
            return False
    
    async def health_check_all_instances(self):
        """모든 Janus 인스턴스 헬스체크"""
        tasks = []
        for instance in self.janus_instances:
            tasks.append(self.health_check_instance(instance))
        
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        healthy_count = sum(1 for result in results if result is True)
        print(f"Health check completed: {healthy_count}/{len(self.janus_instances)} instances healthy")
        
        return healthy_count > 0
    
    async def get_healthy_instance(self) -> Optional[Dict[str, Any]]:
        """건강한 Janus 인스턴스 반환 (라운드로빈)"""
        healthy_instances = [inst for inst in self.janus_instances if inst["status"] == "healthy"]
        
        if not healthy_instances:
            print("No healthy Janus instances available")
            return None
        
        # 라운드로빈 선택
        selected_instance = healthy_instances[self.current_instance_index % len(healthy_instances)]
        self.current_instance_index += 1
        
        return selected_instance
    
    async def create_session_with_failover(self) -> Optional[JanusService]:
        """Failover를 고려한 Janus 세션 생성"""
        max_retries = len(self.janus_instances)
        
        for attempt in range(max_retries):
            instance = await self.get_healthy_instance()
            if not instance:
                print("No healthy instances available for session creation")
                return None
            
            try:
                # 선택된 인스턴스로 JanusService 생성
                janus_service = JanusService()
                janus_service.janus_url = instance["url"]
                
                # 세션 생성 시도
                await janus_service.create_session()
                instance["session_count"] += 1
                
                print(f"Created session on {instance['name']}")
                return janus_service
                
            except Exception as e:
                print(f"Failed to create session on {instance['name']}: {e}")
                instance["consecutive_failures"] += 1
                if instance["consecutive_failures"] >= self.failover_threshold:
                    instance["status"] = "failed"
                
                # 다음 시도
                continue
        
        print("Failed to create session on any instance")
        return None
    
    async def migrate_session(self, old_session_id: str, new_janus_service: JanusService):
        """세션 마이그레이션 (필요시)"""
        # 실제 구현에서는 기존 세션의 상태를 새 인스턴스로 복사
        print(f"Migrating session {old_session_id} to new Janus instance")
        
        # 여기서는 간단히 로그만 남김
        # 실제로는 기존 세션의 룸, 참가자 정보 등을 새 인스턴스로 복사해야 함
        pass
    
    async def start_health_check_loop(self):
        """헬스체크 루프 시작"""
        while True:
            try:
                await self.health_check_all_instances()
                await asyncio.sleep(self.health_check_interval)
            except Exception as e:
                print(f"Error in health check loop: {e}")
                await asyncio.sleep(self.health_check_interval)
    
    async def get_instance_status(self) -> List[Dict[str, Any]]:
        """모든 인스턴스 상태 반환"""
        return [
            {
                "name": inst["name"],
                "url": inst["url"],
                "status": inst["status"],
                "last_health_check": inst["last_health_check"],
                "consecutive_failures": inst["consecutive_failures"],
                "session_count": inst["session_count"]
            }
            for inst in self.janus_instances
        ]
    
    async def initialize_default_instances(self):
        """기본 Janus 인스턴스 초기화"""
        # 환경변수에서 Janus 인스턴스 목록 가져오기
        janus_urls = os.getenv("JANUS_URLS", "http://janus:8088").split(",")
        
        for i, url in enumerate(janus_urls):
            await self.add_janus_instance(url.strip(), f"janus_{i}")

# 전역 Failover 서비스 인스턴스
janus_failover_service = JanusFailoverService() 