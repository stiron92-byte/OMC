#!/usr/bin/env python3
"""
랜덤 통화 백엔드 테스트 스크립트
프론트엔드 없이 백엔드 API만으로 테스트
"""
import asyncio
import json
import websockets
import requests
from datetime import datetime
import uuid

# 테스트 설정
BASE_URL = "http://localhost:8000"
WS_BASE_URL = "ws://localhost:8000"

# 테스트용 사용자 정보
TEST_USERS = [
    {
        "user_code": "TEST_USER_1",
        "name": "테스트남자",
        "gender": "male",
        "jwt_token": "test_token_1"  # 실제로는 JWT 토큰이 필요
    },
    {
        "user_code": "TEST_USER_2", 
        "name": "테스트여자",
        "gender": "female",
        "jwt_token": "test_token_2"
    }
]

async def test_websocket_connection(call_id: str):
    """WebSocket 연결 테스트"""
    print(f"\n🔌 WebSocket 연결 테스트: {call_id}")
    
    try:
        uri = f"{WS_BASE_URL}/api/v1/webrtc/ws/random-calls/{call_id}"
        print(f"연결 시도: {uri}")
        
        async with websockets.connect(uri) as websocket:
            print("✅ WebSocket 연결 성공!")
            
            # 테스트 메시지 전송
            test_message = {
                "type": "join_call",
                "call_id": call_id,
                "user_code": "TEST_USER_1"
            }
            
            await websocket.send(json.dumps(test_message))
            print(f"📤 메시지 전송: {test_message}")
            
            # 응답 대기
            response = await websocket.recv()
            print(f"📥 서버 응답: {response}")
            
    except Exception as e:
        print(f"❌ WebSocket 연결 실패: {e}")

def test_api_endpoints():
    """API 엔드포인트 테스트"""
    print("\n🌐 API 엔드포인트 테스트")
    
    # 1. 서버 상태 확인
    try:
        response = requests.get(f"{BASE_URL}/docs")
        print(f"✅ 서버 실행 중: {response.status_code}")
    except Exception as e:
        print(f"❌ 서버 연결 실패: {e}")
        return False
    
    # 2. 랜덤 통화 API 테스트 (인증 없이)
    try:
        # 대기열 상태 조회 (인증 필요하지만 401 에러로 API 존재 확인)
        response = requests.get(f"{BASE_URL}/api/v1/random-calls/queue-status")
        print(f"📊 대기열 상태 API: {response.status_code}")
        
        if response.status_code == 401:
            print("✅ API 엔드포인트 존재 (인증 필요)")
        else:
            print(f"⚠️ 예상과 다른 응답: {response.text}")
            
    except Exception as e:
        print(f"❌ API 테스트 실패: {e}")
    
    return True

def test_database_connection():
    """데이터베이스 연결 테스트"""
    print("\n🗄️ 데이터베이스 연결 테스트")
    
    try:
        from app.database import SessionLocal
        from app.models.random_calls import RandomCalls
        
        db = SessionLocal()
        
        # 랜덤 통화 테이블 확인
        call_count = db.query(RandomCalls).count()
        print(f"✅ 데이터베이스 연결 성공 (랜덤 통화 레코드 수: {call_count})")
        
        db.close()
        return True
        
    except Exception as e:
        print(f"❌ 데이터베이스 연결 실패: {e}")
        return False

def test_redis_connection():
    """Redis 연결 테스트"""
    print("\n🔴 Redis 연결 테스트")
    
    try:
        import redis
        r = redis.Redis(host='localhost', port=6379, db=0)
        
        # 연결 테스트
        r.ping()
        print("✅ Redis 연결 성공")
        
        # 테스트 데이터 저장/조회
        test_key = "test_random_call"
        test_data = {"call_id": "TEST_123", "status": "active"}
        r.hset(test_key, mapping=test_data)
        
        retrieved_data = r.hgetall(test_key)
        print(f"✅ Redis 데이터 저장/조회 성공: {retrieved_data}")
        
        # 테스트 데이터 삭제
        r.delete(test_key)
        
        return True
        
    except Exception as e:
        print(f"❌ Redis 연결 실패: {e}")
        return False

async def test_janus_connection():
    """Janus WebRTC 서버 연결 테스트"""
    print("\n🎥 Janus WebRTC 서버 테스트")
    
    try:
        from app.services.janus_failover_service import janus_failover_service
        
        # Janus 세션 생성 테스트
        janus_service = await janus_failover_service.create_session_with_failover()
        
        if janus_service:
            print("✅ Janus WebRTC 서버 연결 성공")
            
            # 룸 생성 테스트
            room_id = 12345
            room_result = await janus_service.create_room(room_id, "test_room")
            print(f"✅ Janus 룸 생성 성공: {room_result}")
            
            return True
        else:
            print("❌ Janus 서버 연결 실패")
            return False
            
    except Exception as e:
        print(f"❌ Janus 테스트 실패: {e}")
        return False

def generate_test_call_id():
    """테스트용 call_id 생성"""
    return f"RC_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}"

async def main():
    """메인 테스트 실행"""
    print("🚀 랜덤 통화 백엔드 테스트 시작")
    print("=" * 50)
    
    # 1. 데이터베이스 연결 테스트
    db_ok = test_database_connection()
    
    # 2. Redis 연결 테스트  
    redis_ok = test_redis_connection()
    
    # 3. API 엔드포인트 테스트
    api_ok = test_api_endpoints()
    
    # 4. Janus WebRTC 서버 테스트
    janus_ok = await test_janus_connection()
    
    # 5. WebSocket 연결 테스트
    if api_ok:
        test_call_id = generate_test_call_id()
        await test_websocket_connection(test_call_id)
    
    # 결과 요약
    print("\n" + "=" * 50)
    print("📋 테스트 결과 요약:")
    print(f"  데이터베이스: {'✅' if db_ok else '❌'}")
    print(f"  Redis: {'✅' if redis_ok else '❌'}")
    print(f"  API 서버: {'✅' if api_ok else '❌'}")
    print(f"  Janus WebRTC: {'✅' if janus_ok else '❌'}")
    
    if all([db_ok, redis_ok, api_ok, janus_ok]):
        print("\n🎉 모든 테스트 통과! 랜덤 통화 백엔드가 정상 작동합니다.")
    else:
        print("\n⚠️ 일부 테스트 실패. 설정을 확인해주세요.")

if __name__ == "__main__":
    asyncio.run(main())