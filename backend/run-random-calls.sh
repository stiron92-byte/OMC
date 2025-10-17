#!/bin/bash

# 랜덤통화 전용 도커 실행 스크립트
# 1:1 매칭 서비스와 완전히 분리된 독립적인 서비스

echo "🚀 랜덤통화 전용 도커 서비스 시작..."

# 기존 랜덤통화 컨테이너가 있다면 중지
echo "📋 기존 랜덤통화 컨테이너 확인..."
docker-compose -f docker-compose.random-calls.yml down

# 랜덤통화 전용 이미지 빌드
echo "🔨 랜덤통화 전용 도커 이미지 빌드..."
docker-compose -f docker-compose.random-calls.yml build --no-cache

# 랜덤통화 전용 서비스 시작
echo "🎯 랜덤통화 전용 서비스 시작..."
docker-compose -f docker-compose.random-calls.yml up -d

# 서비스 상태 확인
echo "📊 서비스 상태 확인..."
docker-compose -f docker-compose.random-calls.yml ps

echo "✅ 랜덤통화 서비스가 포트 8001에서 실행 중입니다!"
echo "🌐 접속 URL: http://localhost:8001"
echo "📱 WebSocket URL: ws://localhost:8001/ws/random-calls/{call_id}"

# 로그 확인 (선택사항)
echo "📝 로그를 확인하려면 다음 명령어를 실행하세요:"
echo "docker-compose -f docker-compose.random-calls.yml logs -f"
