from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException, status, Request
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
from app.services.rate_limiter import enforce_rate_limit
from app.services.metrics import random_call_ws_connections, random_call_ws_message_dropped_total, random_call_ws_rate_limited_total
import time
import hmac
import hashlib
import base64
from app.services.logging_setup import set_call_context, clear_call_context, set_request_context
from pydantic import ValidationError

load_dotenv()

router = APIRouter()
security = HTTPBearer()

# JWT 시크릿 키
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key")
TURN_SECRET = os.getenv("TURN_SECRET", "change-me")
TURN_HOST = os.getenv("TURN_HOST", "turn.example.com")
TURN_PORT = int(os.getenv("TURN_PORT", "3478"))
TURN_TTL = int(os.getenv("TURN_TTL_SECONDS", "3600"))
_ALLOWED_ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()]

def _origin_allowed(origin: str) -> bool:
    if not _ALLOWED_ORIGINS:
        return True
    try:
        return origin in _ALLOWED_ORIGINS
    except Exception:
        return False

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
    # 사용자 인증 (JWT/쿼리 토큰)
    try:
        # Origin 검사
        try:
            origin = websocket.headers.get("origin")
            if origin and not _origin_allowed(origin):
                await websocket.close(code=1008, reason="Origin not allowed")
                return
        except Exception:
            pass
        token = websocket.query_params.get("token") or websocket.headers.get("authorization")
        if token and isinstance(token, str) and token.lower().startswith("bearer "):
            token = token.split(" ", 1)[1]
        if not token:
            await websocket.close(code=1008, reason="Unauthorized: missing token")
            return
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        token_user_code = payload.get("sub")
        if not token_user_code or token_user_code != user_code:
            await websocket.close(code=1008, reason="Forbidden: user mismatch")
            return
        # 레이트 리미트 (WS 핸드셰이크: 사용자·IP)
        try:
            client_ip = websocket.client.host if websocket.client else "unknown"
        except Exception:
            client_ip = "unknown"
        await enforce_rate_limit(key=f"rl:user:{user_code}:ws", max_requests=15, window_seconds=60)
        await enforce_rate_limit(key=f"rl:ip:{client_ip}:ws", max_requests=60, window_seconds=60)
    except jwt.ExpiredSignatureError:
        await websocket.close(code=1008, reason="Token expired")
        return
    except Exception as e:
        await websocket.close(code=1008, reason=f"Unauthorized: {str(e)}")
        return
    await websocket_manager.connect(websocket, user_code)
    
    try:
        read_timeout = int(os.getenv("RANDOM_CALL_WS_READ_TIMEOUT_SECONDS", "45"))
        idle_strikes = 0
        while True:
            # 클라이언트로부터 메시지 수신
            try:
                data = await asyncio.wait_for(websocket.receive_text(), timeout=read_timeout)
            except asyncio.TimeoutError:
                # idle: ping and count strike
                try:
                    await websocket.send_text(json.dumps({"type": "ping", "ts": int(time.time())}))
                except Exception:
                    pass
                idle_strikes += 1
                if idle_strikes >= 3:
                    try:
                        random_call_ws_idle_disconnects_total.inc()
                    except Exception:
                        pass
                    await websocket.close(code=1001, reason="Idle timeout")
                    await websocket_manager.disconnect_random_call_user(call_id, user_code)
                    break
                continue
            # got data: reset idle strikes
            idle_strikes = 0
            # 메시지 크기 제한(32KB)
            if data and len(data) > 32 * 1024:
                try:
                    random_call_ws_message_dropped_total.inc()
                except Exception:
                    pass
                await websocket.send_text(json.dumps({
                    "type": "error",
                    "message": "Message too large"
                }))
                continue
            # WS 메시지 레이트 리밋 (10초 / 50개)
            try:
                await enforce_rate_limit(
                    key=f"rl:ws:{user_code}",
                    max_requests=50,
                    window_seconds=10
                )
            except Exception:
                try:
                    random_call_ws_rate_limited_total.inc()
                except Exception:
                    pass
                await websocket.send_text(json.dumps({
                    "type": "error",
                    "message": "Rate limited"
                }))
                continue
            # JSON 파싱 검증
            try:
                message = json.loads(data)
            except Exception:
                try:
                    random_call_ws_message_dropped_total.inc()
                except Exception:
                    pass
                await websocket.send_text(json.dumps({
                    "type": "error",
                    "message": "Invalid JSON"
                }))
                continue
            # 허용 타입/스키마 검증
            try:
                msg_type = message.get("type")
                allowed_types = {"offer", "answer", "ice_candidate", "call_end"}
                if msg_type not in allowed_types:
                    try:
                        random_call_ws_message_dropped_total.inc()
                    except Exception:
                        pass
                    await websocket.send_text(json.dumps({"type": "error", "message": "Unsupported message type"}))
                    continue
                if msg_type in {"offer", "answer"}:
                    sdp = message.get("sdp")
                    if not isinstance(sdp, str) or not sdp:
                        try:
                            random_call_ws_message_dropped_total.inc()
                        except Exception:
                            pass
                        await websocket.send_text(json.dumps({"type": "error", "message": "Missing sdp"}))
                        continue
                    if len(sdp) > 200_000:
                        try:
                            random_call_ws_message_dropped_total.inc()
                        except Exception:
                            pass
                        await websocket.send_text(json.dumps({"type": "error", "message": "SDP too large"}))
                        continue
                elif msg_type == "ice_candidate":
                    cand = message.get("candidate")
                    if not isinstance(cand, dict) and not isinstance(cand, str):
                        try:
                            random_call_ws_message_dropped_total.inc()
                        except Exception:
                            pass
                        await websocket.send_text(json.dumps({"type": "error", "message": "Missing candidate"}))
                        continue
                # Pydantic 스키마 검증
                try:
                    if msg_type == "offer":
                        OfferMessage(**message)  # type: ignore[arg-type]
                    elif msg_type == "answer":
                        AnswerMessage(**message)  # type: ignore[arg-type]
                    elif msg_type == "ice_candidate":
                        ICECandidateMessage(**message)  # type: ignore[arg-type]
                    elif msg_type == "call_end":
                        CallEndMessage(**message)  # type: ignore[arg-type]
                except ValidationError:
                    try:
                        random_call_ws_message_dropped_total.inc()
                    except Exception:
                        pass
                    await websocket.send_text(json.dumps({"type": "error", "message": "Invalid message schema"}))
                    continue
            except Exception:
                pass
            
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
    
    # 사용자 인증 (JWT/쿼리 토큰)
    try:
        # Origin 검사
        try:
            origin = websocket.headers.get("origin")
            if origin and not _origin_allowed(origin):
                await websocket.close(code=1008, reason="Origin not allowed")
                return
        except Exception:
            pass
        token = websocket.query_params.get("token") or websocket.headers.get("authorization")
        if token and token.lower().startswith("bearer "):
            token = token.split(" ", 1)[1]
        if not token:
            await websocket.close(code=1008, reason="Unauthorized: missing token")
            return
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        user_code = payload.get("sub")
        if not user_code:
            await websocket.close(code=1008, reason="Unauthorized: invalid token")
            return
        # 참가자 권한 확인
        if user_code not in (random_call.user1_code, random_call.user2_code):
            await websocket.close(code=1008, reason="Forbidden: not a participant")
            return
        # 레이트 리미트 (WS 핸드셰이크: 사용자·IP)
        try:
            client_ip = websocket.client.host if websocket.client else "unknown"
        except Exception:
            client_ip = "unknown"
        await enforce_rate_limit(key=f"rl:user:{user_code}:ws:{call_id}", max_requests=15, window_seconds=60)
        await enforce_rate_limit(key=f"rl:ip:{client_ip}:ws", max_requests=60, window_seconds=60)

        # 중복 연결 방지(같은 사용자가 2번 연결)
        try:
            redis = await get_redis()
            members = await redis.smembers(f"random_call_users:{call_id}")
            existing = set(m.decode() if isinstance(m, bytes) else m for m in (members or []))
            if user_code in existing:
                await websocket.close(code=1008, reason="Duplicate connection")
                return
        except Exception:
            pass
    except jwt.ExpiredSignatureError:
        await websocket.close(code=1008, reason="Token expired")
        return
    except Exception as e:
        await websocket.close(code=1008, reason=f"Unauthorized: {str(e)}")
        return
    
    # 로깅 컨텍스트
    try:
        set_request_context(request_id=None, user_code=user_code)
        set_call_context(call_id, user_code)
    except Exception:
        pass
    await websocket_manager.connect_random_call(websocket, call_id, user_code)
    try:
        random_call_ws_connections.inc()
    except Exception:
        pass
    # 초기 last_seen 기록
    try:
        await websocket_manager.update_random_call_last_seen(call_id, user_code)
    except Exception:
        pass
    
    try:
        while True:
            # 클라이언트로부터 메시지 수신
            data = await websocket.receive_text()
            # 메시지 크기 제한(32KB)
            if data and len(data) > 32 * 1024:
                try:
                    random_call_ws_message_dropped_total.inc()
                except Exception:
                    pass
                await websocket.send_text(json.dumps({
                    "type": "error",
                    "message": "Message too large"
                }))
                continue
            # WS 메시지 레이트 리밋 (10초 / 50개)
            try:
                await enforce_rate_limit(
                    key=f"rl:ws:{call_id}:{user_code}",
                    max_requests=50,
                    window_seconds=10
                )
            except Exception:
                try:
                    random_call_ws_rate_limited_total.inc()
                except Exception:
                    pass
                await websocket.send_text(json.dumps({
                    "type": "error",
                    "message": "Rate limited"
                }))
                continue
            message = json.loads(data)
            # 메시지 사용자 위변조 방지
            try:
                if "user_code" in message and message["user_code"] != user_code:
                    await websocket.send_text(json.dumps({
                        "type": "error",
                        "message": "Forbidden: user mismatch"
                    }))
                    continue
                # 강제 설정
                message["user_code"] = user_code
            except Exception:
                pass
            # 허용된 메시지 타입만 처리
            try:
                msg_type = message.get("type")
                allowed_types = {"offer", "answer", "ice_candidate", "call_end", "ping"}
                if msg_type not in allowed_types:
                    try:
                        random_call_ws_message_dropped_total.inc()
                    except Exception:
                        pass
                    await websocket.send_text(json.dumps({"type": "error", "message": "Unsupported message type"}))
                    continue
                # 필수 필드 검증
                if msg_type in {"offer", "answer"}:
                    sdp = message.get("sdp")
                    if not isinstance(sdp, str) or not sdp:
                        try:
                            random_call_ws_message_dropped_total.inc()
                        except Exception:
                            pass
                        await websocket.send_text(json.dumps({"type": "error", "message": "Missing sdp"}))
                        continue
                    if len(sdp) > 200_000:  # ~200KB 보호 한도
                        try:
                            random_call_ws_message_dropped_total.inc()
                        except Exception:
                            pass
                        await websocket.send_text(json.dumps({"type": "error", "message": "SDP too large"}))
                        continue
                elif msg_type == "ice_candidate":
                    cand = message.get("candidate")
                    if not isinstance(cand, dict) and not isinstance(cand, str):
                        try:
                            random_call_ws_message_dropped_total.inc()
                        except Exception:
                            pass
                        await websocket.send_text(json.dumps({"type": "error", "message": "Missing candidate"}))
                        continue
                # Pydantic 스키마 검증
                try:
                    if msg_type == "offer":
                        OfferMessage(**message)  # type: ignore[arg-type]
                    elif msg_type == "answer":
                        AnswerMessage(**message)  # type: ignore[arg-type]
                    elif msg_type == "ice_candidate":
                        ICECandidateMessage(**message)  # type: ignore[arg-type]
                    elif msg_type == "call_end":
                        CallEndMessage(**message)  # type: ignore[arg-type]
                except ValidationError:
                    try:
                        random_call_ws_message_dropped_total.inc()
                    except Exception:
                        pass
                    await websocket.send_text(json.dumps({"type": "error", "message": "Invalid message schema"}))
                    continue
            except Exception:
                pass
            # Heartbeat 처리
            try:
                if message.get("type") == "ping":
                    await websocket.send_text(json.dumps({"type": "pong", "ts": int(time.time())}))
                    try:
                        await websocket_manager.update_random_call_last_seen(call_id, user_code)
                    except Exception:
                        pass
                    continue
                # 일반 메시지 수신 시에도 last_seen 갱신
                await websocket_manager.update_random_call_last_seen(call_id, user_code)
            except Exception:
                pass
            
            await handle_random_call_webrtc_message(call_id, message, db)
            
    except WebSocketDisconnect:
        logger.warning(f"WebSocket disconnected for call {call_id}")
        await websocket_manager.disconnect_random_call_user(call_id, user_code)
    except Exception as e:
        logger.error(f"Random call WebSocket error for call {call_id}: {e}")
        await websocket_manager.disconnect_random_call_user(call_id, user_code)
    finally:
        try:
            clear_call_context()
        except Exception:
            pass


@router.get("/ice-config")
async def get_ice_config(request: Request, user: Users = Depends(get_current_user)):
    """Return ICE servers (STUN/TURN) with TURN REST auth temporary credentials."""
    # rate limit per user
    try:
        await enforce_rate_limit(key=f"rl:user:{user.user_code}:ice-config", max_requests=30, window_seconds=60)
    except Exception:
        # propagate 429 if raised
        raise
    # rate limit per IP
    try:
        client_ip = request.client.host if request and request.client else "unknown"
        await enforce_rate_limit(key=f"rl:ip:{client_ip}:ice-config", max_requests=60, window_seconds=60)
    except Exception:
        raise
    # Username as timestamp (valid-until): use Unix time + ttl
    valid_until = int(time.time()) + TURN_TTL
    username = str(valid_until)
    # Compute credential via HMAC-SHA1 base64
    digest = hmac.new(TURN_SECRET.encode(), username.encode(), hashlib.sha1).digest()
    credential = base64.b64encode(digest).decode()
    stun_url = f"stun:{TURN_HOST}:{TURN_PORT}"
    turn_udp = f"turn:{TURN_HOST}:{TURN_PORT}?transport=udp"
    turns_tcp = f"turns:{TURN_HOST}:5349?transport=tcp"
    return {
        "iceServers": [
            {"urls": [stun_url]},
            {"urls": [turn_udp, turns_tcp], "username": username, "credential": credential}
        ],
        "ttl": TURN_TTL
    }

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
    age = datetime.utcnow().year - user.birthdate.year
    if datetime.utcnow().month < user.birthdate.month or (datetime.utcnow().month == user.birthdate.month and datetime.utcnow().day < user.birthdate.day):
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
    _span_ctx = None
    try:
        if _tracer:
            _span_ctx = _tracer.start_as_current_span("random_call_join", attributes={"call.id": call_id, "user.code": message.get("user_code")})
            _span_ctx.__enter__()
    except Exception:
        _span_ctx = None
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
        # 세션 상태: connecting (첫 참가자 합류)
        try:
            from app.services.random_call_service import RandomCallService as _RCS
            await _RCS(db).update_random_call_status(call_id, "connecting", updated_at=datetime.utcnow().isoformat())
        except Exception:
            pass
        
        # 통화 상태 업데이트
        random_call.call_status = CallStatus.SCHEDULED
        random_call.started_at = datetime.utcnow()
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
            
            # 5분 통화 타이머 시작 (분산 타이머)
            try:
                from app.services.celery_tasks import schedule_random_call_auto_end
                # Use default env-configured duration
                schedule_random_call_auto_end(call_id, delay_seconds=None)
            except Exception:
                # fallback은 생략(운영에서는 Celery 사용 권장)
                pass
            # 세션 상태: active
            try:
                from app.services.random_call_service import RandomCallService as _RCS
                await _RCS(db).update_random_call_status(call_id, "active", updated_at=datetime.utcnow().isoformat())
            except Exception:
                pass
            
            # 세션 생성→양측 연결까지 연결 지연 측정
            try:
                from datetime import datetime
                from app.database import get_redis
                from app.services.metrics import random_call_connect_time_seconds
                redis_client = await get_redis()
                sess = await redis_client.hgetall(f"random_call_session:{call_id}")
                created = sess.get(b"created_at") or sess.get("created_at")
                if created:
                    created_str = created.decode() if isinstance(created, bytes) else created
                    created_at = datetime.fromisoformat(created_str)
                    delta = (datetime.utcnow() - created_at).total_seconds()
                    if delta >= 0:
                        random_call_connect_time_seconds.observe(delta)
            except Exception:
                pass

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
    _span_ctx = None
    try:
        if _tracer:
            _span_ctx = _tracer.start_as_current_span("random_call_offer", attributes={"call.id": call_id, "user.code": message.get("user_code")})
            _span_ctx.__enter__()
    except Exception:
        _span_ctx = None
    sdp = message.get("sdp")
    user_code = message.get("user_code")
    
    # 상대방에게 offer 전송
    await websocket_manager.send_to_random_call(call_id, {
        "type": "offer",
        "call_id": call_id,
        "sdp": sdp,
        "user_code": user_code
    })
    try:
        if _span_ctx:
            _span_ctx.__exit__(None, None, None)
    except Exception:
        pass

async def handle_random_call_answer(call_id: str, message: Dict[str, Any], db: Session):
    """랜덤통화 Answer 메시지 처리"""
    _span_ctx = None
    try:
        if _tracer:
            _span_ctx = _tracer.start_as_current_span("random_call_answer", attributes={"call.id": call_id, "user.code": message.get("user_code")})
            _span_ctx.__enter__()
    except Exception:
        _span_ctx = None
    sdp = message.get("sdp")
    user_code = message.get("user_code")
    
    # 상대방에게 answer 전송
    await websocket_manager.send_to_random_call(call_id, {
        "type": "answer",
        "call_id": call_id,
        "sdp": sdp,
        "user_code": user_code
    })
    try:
        if _span_ctx:
            _span_ctx.__exit__(None, None, None)
    except Exception:
        pass

async def handle_random_call_ice_candidate(call_id: str, message: Dict[str, Any], db: Session):
    """랜덤통화 ICE Candidate 메시지 처리"""
    _span_ctx = None
    try:
        if _tracer:
            _span_ctx = _tracer.start_as_current_span("random_call_ice", attributes={"call.id": call_id, "user.code": message.get("user_code")})
            _span_ctx.__enter__()
    except Exception:
        _span_ctx = None
    candidate = message.get("candidate")
    user_code = message.get("user_code")
    
    # 상대방에게 ICE candidate 전송
    await websocket_manager.send_to_random_call(call_id, {
        "type": "ice_candidate",
        "call_id": call_id,
        "candidate": candidate,
        "user_code": user_code
    })
    try:
        if _span_ctx:
            _span_ctx.__exit__(None, None, None)
    except Exception:
        pass

async def handle_random_call_end(call_id: str, message: Dict[str, Any], db: Session):
    """랜덤통화 종료 처리"""
    _span_ctx = None
    try:
        if _tracer:
            _span_ctx = _tracer.start_as_current_span("random_call_end", attributes={"call.id": call_id, "user.code": message.get("user_code"), "reason": message.get("reason")})
            _span_ctx.__enter__()
    except Exception:
        _span_ctx = None
    from app.crud.random_calls import get_random_call, update_call_status
    from app.models.random_calls import CallStatus
    from datetime import datetime
    from app.services.random_call_cleanup import cleanup_random_call_resources
    
    reason = message.get("reason", "user_ended")
    user_code = message.get("user_code")
    
    # 랜덤통화 상태 업데이트
    random_call = get_random_call(db, call_id)
    if random_call:
        random_call.call_status = CallStatus.ENDED_BY_USER
        random_call.ended_at = datetime.utcnow()
        random_call.ended_by_user_code = user_code
        db.commit()
    
    # 상대방에게 통화 종료 알림
    await websocket_manager.send_to_random_call(call_id, {
        "type": "call_end",
        "call_id": call_id,
        "reason": reason
    })
    try:
        if _span_ctx:
            _span_ctx.__exit__(None, None, None)
    except Exception:
        pass
    
    # 리소스 정리 및 WS 종료
    try:
        await cleanup_random_call_resources(call_id)
    except Exception as e:
        print(f"Error cleanup resources for call {call_id}: {e}")
    try:
        await websocket_manager.disconnect_random_call(call_id)
    except Exception:
        pass