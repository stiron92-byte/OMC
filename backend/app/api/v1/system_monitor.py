from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Dict, Any, List
import asyncio

from app.database import get_db, get_redis
from app.websocket_manager import websocket_manager
from app.services.janus_failover_service import janus_failover_service
from app.services.redis_pubsub_service import redis_pubsub_service
from app.services.daily_matching_scheduler import daily_matching_scheduler
from app.services.call_timeout_manager import call_timeout_manager
from app.services.call_duration_manager import call_duration_manager
from app.services.realtime_stt_service import realtime_stt_service
from app.services.call_quality_monitor import call_quality_monitor
from app.services.circuit_breaker import circuit_breaker_registry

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
    
    # 스케줄러 상태
    try:
        scheduler_status = daily_matching_scheduler.get_scheduler_status()
        health_status["services"]["scheduler"] = {
            "status": "healthy" if scheduler_status["is_running"] else "unhealthy",
            "details": scheduler_status
        }
        if not scheduler_status["is_running"]:
            health_status["status"] = "degraded"
    except Exception as e:
        health_status["services"]["scheduler"] = {"status": "unhealthy", "error": str(e)}
        health_status["status"] = "degraded"
    
    # STT 서비스 상태
    try:
        stt_status = realtime_stt_service.get_active_streams_status()
        health_status["services"]["stt"] = {
            "status": "healthy" if realtime_stt_service.stt_client else "unavailable",
            "active_streams": stt_status["total_active"],
            "details": stt_status
        }
    except Exception as e:
        health_status["services"]["stt"] = {"status": "unhealthy", "error": str(e)}
    
    # Circuit Breaker 상태
    try:
        cb_status = circuit_breaker_registry.get_all_status()
        open_breakers = [name for name, status in cb_status.items() if status["state"] == "open"]
        health_status["services"]["circuit_breakers"] = {
            "status": "healthy" if not open_breakers else "degraded",
            "open_breakers": open_breakers,
            "total_breakers": len(cb_status),
            "details": cb_status
        }
        if open_breakers:
            health_status["status"] = "degraded"
    except Exception as e:
        health_status["services"]["circuit_breakers"] = {"status": "unhealthy", "error": str(e)}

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

@router.get("/quality-monitoring")
async def get_quality_monitoring_status():
    """통화 품질 모니터링 상태 조회"""
    try:
        status = call_quality_monitor.get_active_monitors_status()
        return {
            "success": True,
            "data": status
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get quality monitoring status: {str(e)}"
        )

@router.get("/quality-monitoring/{call_id}")
async def get_live_quality_data(call_id: str):
    """특정 통화의 실시간 품질 데이터 조회"""
    try:
        quality_data = await call_quality_monitor.get_live_quality_data(call_id)
        if not quality_data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Call not found or quality monitoring not active"
            )
        
        return {
            "success": True,
            "data": quality_data
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get live quality data: {str(e)}"
        )

@router.get("/timeouts")
async def get_active_timeouts():
    """활성 타임아웃 상태 조회"""
    try:
        timeout_status = call_timeout_manager.get_active_timeouts()
        duration_status = call_duration_manager.get_active_timers()
        
        return {
            "success": True,
            "data": {
                "call_timeouts": timeout_status,
                "duration_timers": duration_status
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get timeout status: {str(e)}"
        )

@router.get("/stt-streams")
async def get_stt_streams_status():
    """STT 스트림 상태 조회"""
    try:
        stt_status = realtime_stt_service.get_active_streams_status()
        return {
            "success": True,
            "data": stt_status
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get STT streams status: {str(e)}"
        )

@router.get("/stt-streams/{call_id}")
async def get_live_transcript(call_id: str):
    """특정 통화의 실시간 트랜스크립트 조회"""
    try:
        transcript = await realtime_stt_service.get_live_transcript(call_id)
        if transcript is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Call not found or STT not active"
            )
        
        return {
            "success": True,
            "data": {
                "call_id": call_id,
                "transcript": transcript
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get live transcript: {str(e)}"
        )

@router.get("/scheduler")
async def get_scheduler_status():
    """스케줄러 상태 상세 조회"""
    try:
        scheduler_status = daily_matching_scheduler.get_scheduler_status()
        return {
            "success": True,
            "data": scheduler_status
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get scheduler status: {str(e)}"
        )

@router.get("/circuit-breakers")
async def get_circuit_breaker_status():
    """Circuit Breaker 상태 조회"""
    try:
        cb_status = circuit_breaker_registry.get_all_status()
        return {
            "success": True,
            "data": cb_status
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get circuit breaker status: {str(e)}"
        ) 