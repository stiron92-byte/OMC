#!/usr/bin/env python3
"""
웹소켓 연결 테스트
"""
import asyncio
import websockets
import json
import time

async def test_websocket_connection():
    """웹소켓 연결 테스트"""
    
    # 테스트용 call_id 생성
    test_call_id = "RC_20241220_143052_TEST123"
    ws_url = f"ws://localhost:9000/api/v1/webrtc/ws/random-calls/{test_call_id}"
    
    print(f"🔌 WebSocket 연결 테스트")
    print(f"URL: {ws_url}")
    print("=" * 50)
    
    try:
        # 웹소켓 연결 시도
        async with websockets.connect(ws_url) as websocket:
            print("✅ WebSocket 연결 성공!")
            
            # 테스트 메시지 전송
            test_messages = [
                {
                    "type": "join_call",
                    "call_id": test_call_id,
                    "user_code": "TEST_USER_1"
                },
                {
                    "type": "offer",
                    "call_id": test_call_id,
                    "sdp": "v=0\r\no=test 1234567890 1234567890 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0",
                    "user_code": "TEST_USER_1"
                },
                {
                    "type": "ice_candidate",
                    "call_id": test_call_id,
                    "candidate": "candidate:1 1 UDP 2113667326 192.168.1.100 54400 typ host",
                    "user_code": "TEST_USER_1"
                }
            ]
            
            for i, message in enumerate(test_messages, 1):
                print(f"\n📤 메시지 {i} 전송:")
                print(f"   {json.dumps(message, indent=2)}")
                
                await websocket.send(json.dumps(message))
                
                # 응답 대기 (타임아웃 5초)
                try:
                    response = await asyncio.wait_for(websocket.recv(), timeout=5.0)
                    print(f"📥 서버 응답:")
                    print(f"   {response}")
                except asyncio.TimeoutError:
                    print("⏰ 응답 타임아웃 (5초)")
                except Exception as e:
                    print(f"❌ 응답 수신 오류: {e}")
                
                # 메시지 간 간격
                await asyncio.sleep(1)
            
            print(f"\n✅ 웹소켓 테스트 완료!")
            
    except websockets.exceptions.ConnectionClosed as e:
        print(f"❌ 연결이 닫혔습니다: {e}")
    except websockets.exceptions.InvalidURI as e:
        print(f"❌ 잘못된 URI: {e}")
    except ConnectionRefusedError:
        print("❌ 연결 거부됨 - 서버가 실행되지 않았습니다.")
        print("다음 명령어로 서버를 실행하세요:")
        print("python3 -m uvicorn app.main:app --reload --host 0.0.0.0 --port 9000")
    except Exception as e:
        print(f"❌ 웹소켓 연결 실패: {e}")

async def test_regular_websocket():
    """일반 웹소켓 엔드포인트 테스트"""
    test_user_code = "TEST_USER_1"
    ws_url = f"ws://localhost:9000/api/v1/webrtc/ws/{test_user_code}"
    
    print(f"\n🔌 일반 WebSocket 연결 테스트")
    print(f"URL: {ws_url}")
    print("=" * 50)
    
    try:
        async with websockets.connect(ws_url) as websocket:
            print("✅ 일반 WebSocket 연결 성공!")
            
            # 테스트 메시지
            test_message = {
                "type": "join_session",
                "session_id": "test_session_123"
            }
            
            print(f"\n📤 메시지 전송:")
            print(f"   {json.dumps(test_message, indent=2)}")
            
            await websocket.send(json.dumps(test_message))
            
            # 응답 대기
            try:
                response = await asyncio.wait_for(websocket.recv(), timeout=5.0)
                print(f"📥 서버 응답:")
                print(f"   {response}")
            except asyncio.TimeoutError:
                print("⏰ 응답 타임아웃 (5초)")
            except Exception as e:
                print(f"❌ 응답 수신 오류: {e}")
                
    except Exception as e:
        print(f"❌ 일반 웹소켓 연결 실패: {e}")

async def main():
    """메인 테스트 실행"""
    print("🚀 WebSocket 연결 테스트 시작")
    print("=" * 50)
    
    # 1. 랜덤 통화 웹소켓 테스트
    await test_websocket_connection()
    
    # 2. 일반 웹소켓 테스트
    await test_regular_websocket()
    
    print("\n" + "=" * 50)
    print("📋 테스트 완료!")

if __name__ == "__main__":
    asyncio.run(main())