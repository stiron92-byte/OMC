#!/bin/bash

# OMC Backend Deployment Script
# 이 스크립트는 Git 푸시 시 자동으로 실행되어 백엔드를 재배포합니다.

set -e  # 에러 발생 시 스크립트 중단

echo "🚀 Starting OMC Backend Deployment..."

# 환경 변수 설정
export COMPOSE_DOCKER_CLI_BUILD=1
export DOCKER_BUILDKIT=1

# 현재 시간 기록
DEPLOY_TIME=$(date '+%Y-%m-%d %H:%M:%S')
echo "📅 Deployment started at: $DEPLOY_TIME"

# 1. Git 상태 확인
echo "📋 Checking Git status..."
if [ -n "$(git status --porcelain)" ]; then
    echo "⚠️  Warning: Working directory has uncommitted changes"
fi

# 2. 최신 코드 가져오기
echo "🔄 Pulling latest changes..."
git pull origin main

# 3. 기존 컨테이너 중지
echo "🛑 Stopping existing containers..."
docker compose down

# 4. 이미지 정리 (선택사항)
if [ "$1" = "--clean" ]; then
    echo "🧹 Cleaning up old images..."
    docker system prune -f
fi

# 5. 새 이미지 빌드
echo "🔨 Building new backend image..."
docker compose build --no-cache backend

# 6. 컨테이너 시작
echo "🚀 Starting containers..."
docker compose up -d

# 7. 서비스 준비 대기
echo "⏳ Waiting for services to be ready..."
sleep 30

# 8. 헬스체크
echo "🏥 Performing health check..."
HEALTH_CHECK_RETRIES=10
HEALTH_CHECK_INTERVAL=10

for i in $(seq 1 $HEALTH_CHECK_RETRIES); do
    echo "Health check attempt $i/$HEALTH_CHECK_RETRIES..."
    
    if curl -f http://localhost:8000/health > /dev/null 2>&1; then
        echo "✅ Health check passed!"
        HEALTH_CHECK_PASSED=true
        break
    else
        echo "⏳ Health check failed, retrying in $HEALTH_CHECK_INTERVAL seconds..."
        sleep $HEALTH_CHECK_INTERVAL
    fi
done

if [ "$HEALTH_CHECK_PASSED" != "true" ]; then
    echo "❌ Health check failed after $HEALTH_CHECK_RETRIES attempts"
    echo "📋 Container logs:"
    docker compose logs --tail=50 backend
    exit 1
fi

# 9. 컨테이너 상태 확인
echo "📊 Container status:"
docker compose ps

# 10. 최근 로그 확인
echo "📋 Recent backend logs:"
docker compose logs --tail=20 backend

# 11. 배포 완료 메시지
echo "🎉 Deployment completed successfully!"
echo "📅 Deployment finished at: $(date '+%Y-%m-%d %H:%M:%S')"
echo "🌐 Backend is available at: http://localhost:8000"
echo "📚 API Documentation: http://localhost:8000/docs"

# 12. 성능 모니터링 시작 (선택사항)
if [ "$2" = "--monitor" ]; then
    echo "📈 Starting performance monitoring..."
    ./deploy_monitor.sh &
fi
