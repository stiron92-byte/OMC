from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Dict, Any, List
import asyncio

from app.database import get_db, get_redis
from app.websocket_manager import websocket_manager
from app.services.janus_failover_service import janus_failover_service
from app.services.redis_pubsub_service import redis_pubsub_service

router = APIRouter()

@router.get("/health")
async def system_health_check():
    """전체 시스템 헬스체크"""
    health_status = {
        "status": "healthy",
        "timestamp": asyncio.get_event_loop().time(),
        "services": {}
    }
    
    # Redis 헬스체크
    try:
        redis_client = await get_redis()
        await redis_client.ping()
        health_status["services"]["redis"] = {"status": "healthy"}
    except Exception as e:
        health_status["services"]["redis"] = {"status": "unhealthy", "error": str(e)}
        health_status["status"] = "degraded"
    
    # Janus 인스턴스 헬스체크
    try:
        janus_status = await janus_failover_service.get_instance_status()
        healthy_janus = [inst for inst in janus_status if inst["status"] == "healthy"]
        health_status["services"]["janus"] = {
            "status": "healthy" if healthy_janus else "unhealthy",
            "instances": janus_status,
            "healthy_count": len(healthy_janus),
            "total_count": len(janus_status)
        }
        if not healthy_janus:
            health_status["status"] = "degraded"
    except Exception as e:
        health_status["services"]["janus"] = {"status": "unhealthy", "error": str(e)}
        health_status["status"] = "degraded"
    
    # WebSocket 연결 상태
    try:
        online_users = await websocket_manager.get_online_users()
        health_status["services"]["websocket"] = {
            "status": "healthy",
            "online_users_count": len(online_users)
        }
    except Exception as e:
        health_status["services"]["websocket"] = {"status": "unhealthy", "error": str(e)}
        health_status["status"] = "degraded"
    
    return health_status

@router.get("/janus/status")
async def janus_status():
    """Janus 인스턴스 상태 조회"""
    try:
        status = await janus_failover_service.get_instance_status()
        return {
            "instances": status,
            "healthy_count": len([inst for inst in status if inst["status"] == "healthy"]),
            "total_count": len(status)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get Janus status: {str(e)}")

@router.get("/redis/queue-status")
async def redis_queue_status():
    """Redis 대기열 상태 조회"""
    try:
        redis_client = await get_redis()
        
        # 대기열 길이
        queue_length = await redis_client.llen("call_wait_queue")
        
        # 대기 중인 사용자 정보
        waiting_users = []
        if queue_length > 0:
            user_ids = await redis_client.lrange("call_wait_queue", 0, -1)
            for user_id in user_ids:
                user_key = f"user:{user_id}"
                user_data = await redis_client.hgetall(user_key)
                if user_data:
                    waiting_users.append(user_data)
        
        return {
            "queue_length": queue_length,
            "waiting_users": waiting_users,
            "queue_key": "call_wait_queue"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get Redis queue status: {str(e)}")

@router.get("/websocket/connections")
async def websocket_connections():
    """WebSocket 연결 상태 조회"""
    try:
        online_users = await websocket_manager.get_online_users()
        active_sessions = len(websocket_manager.session_users)
        
        return {
            "online_users_count": len(online_users),
            "online_users": list(online_users),
            "active_sessions_count": active_sessions,
            "active_sessions": list(websocket_manager.session_users.keys())
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get WebSocket status: {str(e)}")

@router.post("/janus/add-instance")
async def add_janus_instance(url: str, name: str = None):
    """Janus 인스턴스 추가"""
    try:
        await janus_failover_service.add_janus_instance(url, name)
        return {"message": f"Janus instance added: {url}", "name": name or "auto_generated"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to add Janus instance: {str(e)}")

@router.post("/janus/health-check")
async def trigger_janus_health_check():
    """Janus 헬스체크 수동 실행"""
    try:
        result = await janus_failover_service.health_check_all_instances()
        status = await janus_failover_service.get_instance_status()
        
        return {
            "health_check_result": result,
            "instances_status": status
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to trigger health check: {str(e)}")

@router.get("/matching/queue-stats")
async def matching_queue_stats():
    """매칭 대기열 통계"""
    try:
        redis_client = await get_redis()
        
        # 대기열 통계
        queue_length = await redis_client.llen("call_wait_queue")
        
        # 성별별 대기자 수
        gender_stats = {"male": 0, "female": 0, "unknown": 0}
        age_stats = {"20s": 0, "30s": 0, "40s": 0, "50s": 0, "60s+": 0}
        
        if queue_length > 0:
            user_ids = await redis_client.lrange("call_wait_queue", 0, -1)
            for user_id in user_ids:
                user_key = f"user:{user_id}"
                user_data = await redis_client.hgetall(user_key)
                if user_data:
                    # 성별 통계
                    gender = user_data.get("gender", "unknown")
                    if gender in gender_stats:
                        gender_stats[gender] += 1
                    else:
                        gender_stats["unknown"] += 1
                    
                    # 나이 통계
                    try:
                        age = int(user_data.get("age", 0))
                        if age < 30:
                            age_stats["20s"] += 1
                        elif age < 40:
                            age_stats["30s"] += 1
                        elif age < 50:
                            age_stats["40s"] += 1
                        elif age < 60:
                            age_stats["50s"] += 1
                        else:
                            age_stats["60s+"] += 1
                    except:
                        pass
        
        return {
            "queue_length": queue_length,
            "gender_distribution": gender_stats,
            "age_distribution": age_stats,
            "estimated_wait_time_minutes": queue_length * 2  # 대략적인 대기 시간
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get queue stats: {str(e)}")

@router.delete("/redis/clear-queue")
async def clear_matching_queue():
    """매칭 대기열 초기화 (관리자용)"""
    try:
        redis_client = await get_redis()
        
        # 대기열에서 모든 사용자 ID 가져오기
        user_ids = await redis_client.lrange("call_wait_queue", 0, -1)
        
        # 사용자 정보 삭제
        for user_id in user_ids:
            user_key = f"user:{user_id}"
            await redis_client.delete(user_key)
        
        # 대기열 삭제
        await redis_client.delete("call_wait_queue")
        
        return {
            "message": "Queue cleared successfully",
            "cleared_users_count": len(user_ids)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to clear queue: {str(e)}") 