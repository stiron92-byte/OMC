from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException, status
from fastapi.security import HTTPBearer
from sqlalchemy.orm import Session
from typing import Dict, Any
from datetime import datetime
import json
import jwt
import os
from dotenv import load_dotenv

from app.database import get_db, get_redis
from app.websocket_manager import websocket_manager
from app.models.call_sessions import CallSession, CallLog
from app.models.users import Users
from app.schemas.webrtc import (
    WebRTCMessage, IncomingCallMessage, OfferMessage, 
    AnswerMessage, ICECandidateMessage, CallEndMessage
)
from app.services.janus_service import JanusService

load_dotenv()

router = APIRouter()
security = HTTPBearer()

# JWT 시크릿 키
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key")

async def get_current_user(token: str = Depends(security), db: Session = Depends(get_db)):
    """JWT 토큰에서 사용자 정보 추출"""
    try:
        payload = jwt.decode(token.credentials, SECRET_KEY, algorithms=["HS256"])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = db.query(Users).filter(Users.user_code == user_id).first()
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

@router.websocket("/ws/{user_code}")
async def websocket_endpoint(websocket: WebSocket, user_code: str, db: Session = Depends(get_db)):
    """WebSocket 연결 엔드포인트 (기존 call_sessions용)"""
    await websocket_manager.connect(websocket, user_code)
    
    try:
        while True:
            # 클라이언트로부터 메시지 수신
            data = await websocket.receive_text()
            message = json.loads(data)
            
            await handle_webrtc_message(user_code, message, db)
            
    except WebSocketDisconnect:
        await websocket_manager.disconnect(user_code)
    except Exception as e:
        print(f"WebSocket error for user {user_code}: {e}")
        await websocket_manager.disconnect(user_code)

@router.websocket("/ws/random-calls/{call_id}")
async def random_calls_websocket_endpoint(websocket: WebSocket, call_id: str, db: Session = Depends(get_db)):
    """랜덤통화용 WebSocket 연결 엔드포인트"""
    # 랜덤통화 세션 확인
    from app.crud.random_calls import get_random_call
    from app.models.random_calls import CallStatus
    
    random_call = get_random_call(db, call_id)
    if not random_call:
        await websocket.close(code=1008, reason="Call not found")
        return
    
    # 사용자 인증 (JWT 토큰에서)
    # TODO: JWT 토큰 검증 로직 추가
    
    await websocket_manager.connect_random_call(websocket, call_id)
    
    try:
        while True:
            # 클라이언트로부터 메시지 수신
            data = await websocket.receive_text()
            message = json.loads(data)
            
            await handle_random_call_webrtc_message(call_id, message, db)
            
    except WebSocketDisconnect:
        logger.warning(f"WebSocket disconnected for call {call_id}")
        await websocket_manager.disconnect_random_call(call_id)
    except Exception as e:
        logger.error(f"Random call WebSocket error for call {call_id}: {e}")
        await websocket_manager.disconnect_random_call(call_id)

async def handle_webrtc_message(user_code: str, message: Dict[str, Any], db: Session):
    """WebRTC 메시지 처리 (기존 call_sessions용)"""
    message_type = message.get("type")
    
    if message_type == "join_session":
        await handle_join_session(user_code, message, db)
    elif message_type == "offer":
        await handle_offer(user_code, message, db)
    elif message_type == "answer":
        await handle_answer(user_code, message, db)
    elif message_type == "ice_candidate":
        await handle_ice_candidate(user_code, message, db)
    elif message_type == "call_end":
        await handle_call_end(user_code, message, db)
    else:
        print(f"Unknown message type: {message_type}")

async def handle_random_call_webrtc_message(call_id: str, message: Dict[str, Any], db: Session):
    """랜덤통화용 WebRTC 메시지 처리"""
    message_type = message.get("type")
    
    if message_type == "join_call":
        await handle_random_call_join(call_id, message, db)
    elif message_type == "offer":
        await handle_random_call_offer(call_id, message, db)
    elif message_type == "answer":
        await handle_random_call_answer(call_id, message, db)
    elif message_type == "ice_candidate":
        await handle_random_call_ice_candidate(call_id, message, db)
    elif message_type == "call_end":
        await handle_random_call_end(call_id, message, db)
    else:
        print(f"Unknown random call message type: {message_type}")

async def handle_join_session(user_code: str, message: Dict[str, Any], db: Session):
    """세션 참가 처리"""
    session_id = message.get("session_id")
    
    # 세션 존재 확인
    call_session = db.query(CallSession).filter(CallSession.session_id == session_id).first()
    if not call_session:
        await websocket_manager.send_to_user(user_code, {
            "type": "error",
            "message": "Session not found"
        })
        return
    
    # 사용자가 세션의 참가자인지 확인
    if call_session.user_man != user_code and call_session.user_woman != user_code:
        await websocket_manager.send_to_user(user_code, {
            "type": "error",
            "message": "Not authorized for this session"
        })
        return
    
    # WebSocket 세션에 참가
    await websocket_manager.join_session(user_code, session_id)
    
    # 세션 로그 기록
    call_log = CallLog(
        call_session_id=call_session.id,
        user_code=user_code,
        event_type="join_session",
        event_data=json.dumps({"session_id": session_id})
    )
    db.add(call_log)
    db.commit()
    
    await websocket_manager.send_to_user(user_code, {
        "type": "session_joined",
        "session_id": session_id
    })

async def handle_offer(user_code: str, message: Dict[str, Any], db: Session):
    """Offer 메시지 처리"""
    session_id = message.get("session_id")
    sdp = message.get("sdp")
    
    # 세션 확인
    call_session = db.query(CallSession).filter(CallSession.session_id == session_id).first()
    if not call_session:
        return
    
    # 상대방에게 offer 전송
    partner_id = call_session.user_woman if call_session.user_man == user_code else call_session.user_man
    await websocket_manager.send_to_user(partner_id, {
        "type": "offer",
        "session_id": session_id,
        "sdp": sdp,
        "user_code": user_code
    })
    
    # 세션 로그 기록
    call_log = CallLog(
        call_session_id=call_session.id,
        user_code=user_code,
        event_type="offer",
        event_data=json.dumps({"sdp": sdp})
    )
    db.add(call_log)
    db.commit()

async def handle_answer(user_code: str, message: Dict[str, Any], db: Session):
    """Answer 메시지 처리"""
    session_id = message.get("session_id")
    sdp = message.get("sdp")
    
    # 세션 확인
    call_session = db.query(CallSession).filter(CallSession.session_id == session_id).first()
    if not call_session:
        return
    
    # 상대방에게 answer 전송
    partner_id = call_session.user_woman if call_session.user_man == user_code else call_session.user_man
    await websocket_manager.send_to_user(partner_id, {
        "type": "answer",
        "session_id": session_id,
        "sdp": sdp,
        "user_code": user_code
    })
    
    # 세션 상태 업데이트
    call_session.status = "connected"
    db.commit()
    
    # 세션 로그 기록
    call_log = CallLog(
        call_session_id=call_session.id,
        user_code=user_code,
        event_type="answer",
        event_data=json.dumps({"sdp": sdp})
    )
    db.add(call_log)
    db.commit()

async def handle_ice_candidate(user_code: str, message: Dict[str, Any], db: Session):
    """ICE Candidate 메시지 처리"""
    session_id = message.get("session_id")
    candidate = message.get("candidate")
    
    # 세션 확인
    call_session = db.query(CallSession).filter(CallSession.session_id == session_id).first()
    if not call_session:
        return
    
    # 상대방에게 ICE candidate 전송
    partner_id = call_session.user_woman if call_session.user_man == user_code else call_session.user_man
    await websocket_manager.send_to_user(partner_id, {
        "type": "ice_candidate",
        "session_id": session_id,
        "candidate": candidate,
        "user_code": user_code
    })
    
    # 세션 로그 기록
    call_log = CallLog(
        call_session_id=call_session.id,
        user_code=user_code,
        event_type="ice_candidate",
        event_data=json.dumps({"candidate": candidate})
    )
    db.add(call_log)
    db.commit()

async def handle_call_end(user_code: str, message: Dict[str, Any], db: Session):
    """통화 종료 처리"""
    session_id = message.get("session_id")
    reason = message.get("reason", "user_ended")
    
    # 세션 확인
    call_session = db.query(CallSession).filter(CallSession.session_id == session_id).first()
    if not call_session:
        return
    
    # 세션 상태 업데이트
    call_session.status = "ended"
    db.commit()
    
    # 상대방에게 통화 종료 알림
    partner_id = call_session.user_woman if call_session.user_man == user_code else call_session.user_man
    await websocket_manager.send_to_user(partner_id, {
        "type": "call_end",
        "session_id": session_id,
        "reason": reason
    })
    
    # 세션에서 나가기
    await websocket_manager.leave_session(user_code)
    await websocket_manager.leave_session(partner_id)
    
    # 세션 로그 기록
    call_log = CallLog(
        call_session_id=call_session.id,
        user_code=user_code,
        event_type="call_end",
        event_data=json.dumps({"reason": reason})
    )
    db.add(call_log)
    db.commit()

@router.post("/join-queue")
async def join_matching_queue(user: Users = Depends(get_current_user), db: Session = Depends(get_db)):
    """매칭 대기열에 참가"""
    from app.services.matching_service import MatchingService
    
    matching_service = MatchingService(db)
    
    # 나이 계산
    age = datetime.now().year - user.birthdate.year
    if datetime.now().month < user.birthdate.month or (datetime.now().month == user.birthdate.month and datetime.now().day < user.birthdate.day):
        age -= 1
    
    # 프로필 정보 가져오기
    profile = user.profile
    location = profile.location if profile else None
    avatar = profile.profile_photo_url if profile else None
    
    user_data = {
        "name": user.name,
        "age": age,
        "gender": user.gender,
        "location": location,
        "avatar": avatar
    }
    
    await matching_service.add_user_to_queue(user.user_code, user_data)
    
    return {"message": "Successfully joined matching queue"}

@router.post("/leave-queue")
async def leave_matching_queue(user: Users = Depends(get_current_user), db: Session = Depends(get_db)):
    """매칭 대기열에서 나가기"""
    from app.services.matching_service import MatchingService
    
    matching_service = MatchingService(db)
    await matching_service.remove_user_from_queue(user.user_code)
    
    return {"message": "Successfully left matching queue"}

@router.get("/call-sessions/{session_id}")
async def get_call_session(session_id: str, user: Users = Depends(get_current_user), db: Session = Depends(get_db)):
    """통화 세션 정보 조회"""
    call_session = db.query(CallSession).filter(CallSession.session_id == session_id).first()
    
    if not call_session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # 사용자가 세션의 참가자인지 확인
    if call_session.user_man != user.user_code and call_session.user_woman != user.user_code:
        raise HTTPException(status_code=403, detail="Not authorized for this session")
    
    return {
        "session_id": call_session.session_id,
        "user_man": call_session.user_man,
        "user_woman": call_session.user_woman,
        "status": call_session.status,
        "start_time": call_session.start_time,
        "end_time": call_session.end_time,
        "duration_seconds": call_session.duration_seconds
    }

# ============================================================================
# 랜덤통화용 WebRTC 핸들러 함수들
# ============================================================================

async def handle_random_call_join(call_id: str, message: Dict[str, Any], db: Session):
    """랜덤통화 세션 참가 처리"""
    from app.crud.random_calls import get_random_call
    from app.models.random_calls import CallStatus
    from app.services.janus_failover_service import janus_failover_service
    from app.services.random_call_timer_service import random_call_timer_service
    
    # 랜덤통화 세션 확인
    random_call = get_random_call(db, call_id)
    if not random_call:
        await websocket_manager.send_to_random_call(call_id, {
            "type": "error",
            "message": "Call not found"
        })
        return
    
    user_code = message.get("user_code")
    
    # Janus 세션 생성 및 룸 생성
    try:
        janus_service = await janus_failover_service.create_session_with_failover()
        if not janus_service:
            raise Exception("Failed to create Janus session")
        
        # Janus 룸 생성
        room_id = hash(call_id) % 1000000
        room_result = await janus_service.create_room(room_id, f"random_call_{call_id}")
        
        # Redis에 Janus 세션 정보 저장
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
        
        # 사용자를 랜덤 통화에 추가
        await websocket_manager.join_random_call(user_code, call_id)
        
        # 통화 상태 업데이트
        random_call.call_status = CallStatus.SCHEDULED
        random_call.started_at = datetime.now()
        db.commit()
        
        await websocket_manager.send_to_random_call(call_id, {
            "type": "call_joined",
            "call_id": call_id,
            "room_id": room_id,
            "janus_session_id": str(janus_service.session_id),
            "janus_handle_id": room_result["handle_id"],
            "user_code": user_code
        })
        
        # 양쪽 모두 연결되었는지 확인
        connected_users = await websocket_manager.get_random_call_users(call_id)
        if len(connected_users) >= 2:
            # 1분 응답 타이머 취소
            await random_call_timer_service.cancel_response_timer(call_id)
            
            # 5분 통화 타이머 시작
            await random_call_timer_service.start_call_duration_timer(
                call_id, 
                random_call.user1_code, 
                random_call.user2_code, 
                db
            )
            
            # 양쪽에 통화 시작 알림
            await websocket_manager.send_to_random_call(call_id, {
                "type": "call_started",
                "message": "통화가 시작되었습니다. (5분 제한)",
                "call_id": call_id,
                "duration_limit": 300  # 5분
            })
            
            print(f"Both users connected to random call {call_id}. Started 5-minute timer.")
        
    except Exception as e:
        print(f"Error joining random call {call_id}: {e}")
        await websocket_manager.send_to_random_call(call_id, {
            "type": "error",
            "message": f"Failed to join call: {str(e)}"
        })

async def handle_random_call_offer(call_id: str, message: Dict[str, Any], db: Session):
    """랜덤통화 Offer 메시지 처리"""
    sdp = message.get("sdp")
    user_code = message.get("user_code")
    
    # 상대방에게 offer 전송
    await websocket_manager.send_to_random_call(call_id, {
        "type": "offer",
        "call_id": call_id,
        "sdp": sdp,
        "user_code": user_code
    })

async def handle_random_call_answer(call_id: str, message: Dict[str, Any], db: Session):
    """랜덤통화 Answer 메시지 처리"""
    sdp = message.get("sdp")
    user_code = message.get("user_code")
    
    # 상대방에게 answer 전송
    await websocket_manager.send_to_random_call(call_id, {
        "type": "answer",
        "call_id": call_id,
        "sdp": sdp,
        "user_code": user_code
    })

async def handle_random_call_ice_candidate(call_id: str, message: Dict[str, Any], db: Session):
    """랜덤통화 ICE Candidate 메시지 처리"""
    candidate = message.get("candidate")
    user_code = message.get("user_code")
    
    # 상대방에게 ICE candidate 전송
    await websocket_manager.send_to_random_call(call_id, {
        "type": "ice_candidate",
        "call_id": call_id,
        "candidate": candidate,
        "user_code": user_code
    })

async def handle_random_call_end(call_id: str, message: Dict[str, Any], db: Session):
    """랜덤통화 종료 처리"""
    from app.crud.random_calls import get_random_call, update_call_status
    from app.models.random_calls import CallStatus
    from datetime import datetime
    
    reason = message.get("reason", "user_ended")
    user_code = message.get("user_code")
    
    # 랜덤통화 상태 업데이트
    random_call = get_random_call(db, call_id)
    if random_call:
        random_call.call_status = CallStatus.ENDED_BY_USER
        random_call.ended_at = datetime.now()
        random_call.ended_by_user_code = user_code
        db.commit()
    
    # 상대방에게 통화 종료 알림
    await websocket_manager.send_to_random_call(call_id, {
        "type": "call_end",
        "call_id": call_id,
        "reason": reason
    })
    
    # Redis에서 Janus 세션 정보 삭제
    try:
        redis_client = await get_redis()
        session_key = f"random_call_janus:{call_id}"
        await redis_client.delete(session_key)
    except Exception as e:
        print(f"Error cleaning up Redis session for call {call_id}: {e}") 