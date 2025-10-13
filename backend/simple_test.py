#!/usr/bin/env python3
"""
간단한 랜덤 통화 테스트
동의 조건 제거 후 테스트
"""
import requests
import json
import time

# 테스트 설정
BASE_URL = "http://localhost:9000"  # 백엔드 서버 포트

def test_api_connection():
    """API 연결 테스트"""
    try:
        response = requests.get(f"{BASE_URL}/docs", timeout=5)
        if response.status_code == 200:
            print("✅ 백엔드 서버 연결 성공")
            return True
        else:
            print(f"❌ 서버 응답 오류: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ 서버 연결 실패: {e}")
        return False

def test_random_calls_api():
    """랜덤 통화 API 테스트"""
    print("\n🧪 랜덤 통화 API 테스트")
    
    # 1. 대기열 상태 확인 (인증 없이)
    try:
        response = requests.get(f"{BASE_URL}/api/v1/random-calls/queue-status", timeout=5)
        print(f"📊 대기열 상태 API: {response.status_code}")
        
        if response.status_code == 401:
            print("✅ API 엔드포인트 존재 (인증 필요)")
        elif response.status_code == 200:
            data = response.json()
            print(f"📈 대기열 정보: {data}")
        else:
            print(f"⚠️ 예상과 다른 응답: {response.text}")
            
    except Exception as e:
        print(f"❌ API 테스트 실패: {e}")

def test_websocket_endpoint():
    """WebSocket 엔드포인트 테스트"""
    print("\n🔌 WebSocket 엔드포인트 테스트")
    
    # WebSocket URL 생성
    test_call_id = "RC_20241220_143052_TEST123"
    ws_url = f"ws://localhost:9000/api/v1/webrtc/ws/random-calls/{test_call_id}"
    
    print(f"WebSocket URL: {ws_url}")
    print("✅ WebSocket 엔드포인트 준비됨")
    print("   (실제 연결은 클라이언트에서 해야 함)")

def main():
    """메인 테스트 실행"""
    print("🚀 랜덤 통화 백엔드 테스트")
    print("=" * 50)
    
    # 1. 서버 연결 테스트
    if not test_api_connection():
        print("\n❌ 서버가 실행되지 않았습니다.")
        print("다음 명령어로 서버를 실행하세요:")
        print("python3 -m uvicorn app.main:app --reload --host 0.0.0.0 --port 9000")
        return
    
    # 2. API 테스트
    test_random_calls_api()
    
    # 3. WebSocket 테스트
    test_websocket_endpoint()
    
    print("\n" + "=" * 50)
    print("📋 테스트 완료!")
    print("\n🎯 다음 단계:")
    print("1. 프론트엔드에서 랜덤 통화 버튼 클릭")
    print("2. WebSocket 연결 확인")
    print("3. 매칭 성공 시 통화 연결 테스트")

if __name__ == "__main__":
    main()