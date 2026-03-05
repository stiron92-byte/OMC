"""
랜덤전화 API v1
- 실시간 랜덤 매칭
- 통화 상태 관리
- 통화 기록 조회
"""
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks, Request
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from datetime import datetime, timedelta
import uuid
import logging

from app.database import get_db
from app.services.auth_service import get_current_user
from app.schemas.random_calls import (
    RandomCalls, RandomCallsCreate, RandomCallsUpdate, 
    RandomMatchingRequest, RandomMatchingResponse, CallStatusUpdate,
    CallStatusEnum, NextActionEnum
)
from app.crud import random_calls as crud
from app.models.random_calls import CallStatus, NextAction
from app.services.random_call_service import RandomCallService
from app.services.rate_limiter import enforce_rate_limit
from app.services.logging_setup import set_call_context, clear_call_context

logger = logging.getLogger(__name__)

router = APIRouter(tags=["random-calls"])


@router.post("/start-matching/{user_code}", response_model=RandomMatchingResponse)
async def start_random_matching(
    user_code: str,
    request: RandomMatchingRequest,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    실시간 랜덤 매칭 시작
    - 대기열에 참가
    - 매칭 대기
    - 매칭 성공 시 통화 세션 생성
    """
    try:
        logger.info(f"Random matching request from user: {current_user.user_code}")
        # 레이트 리미트 (사용자 단위, 1분 10회)
        await enforce_rate_limit(
            key=f"rl:user:{current_user.user_code}:start-matching",
            max_requests=10,
            window_seconds=60
        )
        
        # URL의 user_code와 토큰의 user_code 일치 확인
        if current_user.user_code != user_code:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="요청한 사용자와 인증된 사용자가 일치하지 않습니다."
            )
        
        # 랜덤 통화 동의 여부 확인 (테스트용으로 임시 비활성화)
        # if not current_user.random_call_consent:
        #     raise HTTPException(
        #         status_code=status.HTTP_400_BAD_REQUEST,
        #         detail="랜덤 통화에 동의하지 않았습니다. 설정에서 동의해주세요."
        #     )
        
        # 사용자가 이미 활성 통화 중인지 확인
        active_calls = crud.get_active_calls_by_user(db, current_user.user_code)
        if active_calls:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="이미 진행 중인 통화가 있습니다."
            )
        
        # 랜덤 통화 서비스 초기화
        random_call_service = RandomCallService(db)
        
        # 사용자 정보 구성 (랜덤 통화는 나이 무관)
        profile = current_user.profile
        
        user_data = {
            "name": current_user.name,
            "gender": current_user.gender,
            "age": 0,  # 랜덤 통화는 나이 무관
            "location": profile.location if profile else None,
            "avatar": profile.profile_photo_url if profile else None
        }
        
        # 랜덤 통화 대기열에 추가
        await random_call_service.add_user_to_random_queue(current_user.user_code, user_data)
        
        # 즉시 랜덤 매칭 시도
        matched_pairs = await random_call_service.match_random_users(db)
        
        if matched_pairs:
            # 매칭 성공 - 현재 사용자가 포함된 매칭 찾기
            user_match = None
            for pair in matched_pairs:
                if (pair["user1"]["user_code"] == current_user.user_code or 
                    pair["user2"]["user_code"] == current_user.user_code):
                    user_match = pair
                    break
            
            if user_match:
                # 랜덤 통화 세션 생성 (WebRTC 연동)
                session_data = user_match["session_data"]
                call_id = session_data["call_id"]
                
                # 상대방 정보
                partner_info = user_match["user2"] if user_match["user1"]["user_code"] == current_user.user_code else user_match["user1"]
                
                return RandomMatchingResponse(
                    success=True,
                    message="매칭이 성공했습니다!",
                    call_id=call_id,
                    partner_info=partner_info,
                    estimated_wait_time=0,
                    # WebRTC 연결 정보 추가
                    janus_session_id=session_data.get("janus_session_id"),
                    room_id=session_data.get("room_id"),
                    websocket_url=f"/api/v1/webrtc/ws/random-calls/{call_id}"
                )
        
        # 매칭 실패 - 대기 상태
        waiting_users = await random_call_service.get_waiting_random_users()
        estimated_wait = max(1, (len(waiting_users) // 2) * 2)  # 대략적인 대기 시간 (분)
        
        return RandomMatchingResponse(
            success=True,
            message=f"매칭 대기 중입니다. 예상 대기 시간: {estimated_wait}분",
            call_id=None,
            partner_info=None,
            estimated_wait_time=estimated_wait
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Random matching error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 시작 중 오류가 발생했습니다: {str(e)}"
        )


@router.post("/cancel-matching/{user_code}")
async def cancel_random_matching(
    user_code: str,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    랜덤 매칭 취소
    - 대기열에서 제거
    """
    try:
        # URL의 user_code와 토큰의 user_code 일치 확인
        if current_user.user_code != user_code:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="요청한 사용자와 인증된 사용자가 일치하지 않습니다."
            )
        
        # 레이트 리미트 (사용자 단위, 1분 10회)
        await enforce_rate_limit(
            key=f"rl:user:{current_user.user_code}:cancel-matching",
            max_requests=10,
            window_seconds=60
        )

        random_call_service = RandomCallService(db)
        await random_call_service.remove_user_from_random_queue(current_user.user_code)
        
        return {
            "success": True,
            "message": "매칭이 취소되었습니다."
        }
        
    except Exception as e:
        logger.error(f"Cancel matching error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"매칭 취소 중 오류가 발생했습니다: {str(e)}"
        )


@router.post("/update-status", response_model=RandomCalls)
async def update_call_status(
    request: CallStatusUpdate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    통화 상태 업데이트
    - 통화 시작/종료
    - 상태 변경
    """
    try:
        # 통화 권한 확인
        call = crud.get_random_call(db, request.call_id)
        if not call:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="통화를 찾을 수 없습니다."
            )
        
        if call.user1_code != current_user.user_code and call.user2_code != current_user.user_code:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="이 통화에 대한 권한이 없습니다."
            )
        
        # 상태 업데이트
        updated_call = crud.update_call_status(
            db, 
            request.call_id, 
            CallStatus(request.status.value),
            request.ended_by_user_code
        )
        
        if not updated_call:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="통화 상태 업데이트에 실패했습니다."
            )
        
        return updated_call
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Update call status error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"상태 업데이트 중 오류가 발생했습니다: {str(e)}"
        )


@router.get("/my-calls", response_model=List[RandomCalls])
async def get_my_calls(
    skip: int = 0,
    limit: int = 20,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    내 통화 기록 조회
    """
    try:
        calls = crud.get_random_calls_by_user_code(db, current_user.user_code, skip, limit)
        return calls
        
    except Exception as e:
        logger.error(f"Get my calls error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"통화 기록 조회 중 오류가 발생했습니다: {str(e)}"
        )


@router.get("/call/{call_id}", response_model=RandomCalls)
async def get_call_details(
    call_id: str,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    특정 통화 상세 정보 조회
    """
    try:
        call = crud.get_random_call(db, call_id)
        if not call:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="통화를 찾을 수 없습니다."
            )
        
        # 권한 확인
        if call.user1_code != current_user.user_code and call.user2_code != current_user.user_code:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="이 통화에 대한 권한이 없습니다."
            )
        
        return call
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get call details error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"통화 정보 조회 중 오류가 발생했습니다: {str(e)}"
        )


@router.get("/queue-status")
async def get_queue_status(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    현재 랜덤 통화 대기열 상태 조회
    """
    try:
        random_call_service = RandomCallService(db)
        waiting_users = await random_call_service.get_waiting_random_users()
        
        # 성별별 대기자 수
        gender_stats = {"male": 0, "female": 0}
        for user in waiting_users:
            gender = user.get("gender", "unknown")
            if gender in gender_stats:
                gender_stats[gender] += 1
        
        return {
            "total_waiting": len(waiting_users),
            "gender_distribution": gender_stats,
            "estimated_wait_minutes": max(1, len(waiting_users) // 2),
            "user_in_queue": any(user.get("user_code") == current_user.user_code for user in waiting_users)
        }
        
    except Exception as e:
        logger.error(f"Get queue status error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"대기열 상태 조회 중 오류가 발생했습니다: {str(e)}"
        )


@router.post("/join-call/{call_id}")
async def join_random_call(
    call_id: str,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    [DEPRECATED] 랜덤통화 참가
    - start-matching에서 이미 Janus 세션 생성됨
    - WebSocket 연결로 대체됨
    - 이 API는 사용하지 않습니다
    """
    try:
        # 통화 권한 확인
        call = crud.get_random_call(db, call_id)
        if not call:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="통화를 찾을 수 없습니다."
            )
        
        if call.user1_code != current_user.user_code and call.user2_code != current_user.user_code:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="이 통화에 대한 권한이 없습니다."
            )
        
        # Janus 세션 생성
        from app.services.janus_failover_service import janus_failover_service
        
        janus_service = await janus_failover_service.create_session_with_failover()
        if not janus_service:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="WebRTC 서비스를 사용할 수 없습니다."
            )
        
        # Janus 룸 생성
        room_id = hash(call_id) % 1000000
        room_result = await janus_service.create_room(room_id, f"random_call_{call_id}")
        
        # Redis에 Janus 세션 정보 저장
        from app.database import get_redis
        redis_client = await get_redis()
        session_key = f"random_call_janus:{call_id}"
        await redis_client.hset(session_key, mapping={
            "call_id": call_id,
            "janus_session_id": str(janus_service.session_id),
            "janus_handle_id": room_result["handle_id"],
            "room_id": str(room_id),
            "status": "active"
        })
        await redis_client.expire(session_key, 3600)  # 1시간 TTL
        
        # 통화 상태 업데이트
        call.call_status = CallStatus.SCHEDULED
        call.started_at = datetime.utcnow()
        db.commit()
        
        return {
            "success": True,
            "call_id": call_id,
            "room_id": room_id,
            "janus_session_id": str(janus_service.session_id),
            "janus_handle_id": room_result["handle_id"],
            "websocket_url": f"/api/v1/webrtc/ws/random-calls/{call_id}"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Join call error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"통화 참가 중 오류가 발생했습니다: {str(e)}"
        )


@router.get("/call-status/{call_id}")
async def get_call_connection_status(
    call_id: str,
    request: Request,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    통화 WebSocket 연결 상태 확인
    - 참가자 수, 연결된 사용자 목록 반환
    """
    try:
        # rate limit: status polling
        await enforce_rate_limit(
            key=f"rl:user:{current_user.user_code}:call-status:{call_id}",
            max_requests=60,
            window_seconds=60
        )
        # rate limit: IP-based protection
        try:
            client_ip = request.client.host if request and request.client else "unknown"
        except Exception:
            client_ip = "unknown"
        await enforce_rate_limit(
            key=f"rl:ip:{client_ip}:call-status",
            max_requests=120,
            window_seconds=60
        )
        from app.websocket_manager import websocket_manager
        from app.database import get_redis
        
        # 통화 권한 확인
        call = crud.get_random_call(db, call_id)
        if not call:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="통화를 찾을 수 없습니다."
            )
        
        if call.user1_code != current_user.user_code and call.user2_code != current_user.user_code:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="이 통화에 대한 권한이 없습니다."
            )
        
        # WebSocket Manager에서 연결 상태 확인
        connected_users = await websocket_manager.get_random_call_users(call_id)
        is_active = await websocket_manager.is_random_call_active(call_id)
        
        # Redis에서도 확인
        redis_client = await get_redis()
        redis_users = await redis_client.smembers(f"random_call_users:{call_id}")
        redis_users_list = [u.decode() if isinstance(u, bytes) else u for u in redis_users] if redis_users else []
        # 세션 상태
        session_info = await redis_client.hgetall(f"random_call_session:{call_id}")
        session_status = None
        if session_info:
            v = session_info.get(b"status") or session_info.get("status")
            session_status = v.decode() if isinstance(v, bytes) else v
        
        return {
            "call_id": call_id,
            "is_active": is_active,
            "connected_users": list(connected_users),
            "redis_users": redis_users_list,
            "total_connected": len(connected_users),
            "both_connected": len(connected_users) >= 2,
            "session_status": session_status,
            "user1": call.user1_code,
            "user2": call.user2_code
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get call status error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"통화 상태 조회 중 오류가 발생했습니다: {str(e)}"
        )


@router.post("/end-call/{call_id}")
async def end_random_call(
    call_id: str,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    랜덤통화 종료
    """
    try:
        # 로깅 컨텍스트
        try:
            set_call_context(call_id, current_user.user_code if hasattr(current_user, 'user_code') else None)
        except Exception:
            pass
        # 통화 권한 확인
        call = crud.get_random_call(db, call_id)
        if not call:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="통화를 찾을 수 없습니다."
            )
        
        if call.user1_code != current_user.user_code and call.user2_code != current_user.user_code:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="이 통화에 대한 권한이 없습니다."
            )
        
        # 타이머 정리
        from app.services.random_call_timer_service import random_call_timer_service
        await random_call_timer_service.cancel_response_timer(call_id)
        await random_call_timer_service.cancel_call_duration_timer(call_id)

        # 통화 상태 업데이트
        call.call_status = CallStatus.ENDED_BY_USER
        call.ended_at = datetime.utcnow()
        call.ended_by_user_code = current_user.user_code
        db.commit()

        # Redis 등 리소스 정리 (공통 유틸)
        try:
            from app.services.random_call_cleanup import cleanup_random_call_resources
            await cleanup_random_call_resources(call_id)
        except Exception as e:
            logger.warning(f"Failed to cleanup resources for call {call_id}: {e}")

        # 메트릭: 통화 지속시간 기록(수동 종료)
        try:
            from app.services.metrics import random_call_call_duration_seconds
            if call.started_at and call.ended_at:
                duration = (call.ended_at - call.started_at).total_seconds()
                if duration >= 0:
                    random_call_call_duration_seconds.observe(duration)
        except Exception:
            pass
        
        return {
            "success": True,
            "message": "통화가 종료되었습니다.",
            "call_id": call_id
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"End call error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"통화 종료 중 오류가 발생했습니다: {str(e)}"
        ) 
    finally:
        try:
            clear_call_context()
        except Exception:
            pass