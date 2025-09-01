#!/bin/bash

echo "🚀 Starting OMC deployment..."

# 현재 디렉토리 확인
cd /home/omc/OMC

# Git 최신 코드 가져오기
echo "📥 Pulling latest code..."
git pull origin main

# 백엔드 배포 (Docker Compose)
echo "🔧 Deploying backend..."
cd backend

# Docker 컨테이너 재시작
echo "🔄 Restarting Docker containers..."
docker compose down

# 핵심 파일 변경 확인
echo "🔍 Checking for critical file changes..."
REBUILD_REQUIRED=false

# Git diff로 핵심 파일 변경 확인
CHANGED_FILES=$(git diff HEAD~1 HEAD --name-only 2>/dev/null || echo "")
echo "📋 Changed files:"
echo "$CHANGED_FILES"

# 다음 파일들이 변경되면 빌드 필요
CRITICAL_FILES=("requirements.txt" "Dockerfile" "docker-compose.yml" "docker-compose.yaml")

for file in "${CRITICAL_FILES[@]}"; do
    if echo "$CHANGED_FILES" | grep -q "$file"; then
        echo "📦 $file has changed - rebuild required"
        REBUILD_REQUIRED=true
        break
    fi
done

# backend/app 디렉토리 변경 확인 (코드 변경)
if echo "$CHANGED_FILES" | grep -q "^backend/app/"; then
    echo "📦 Backend code has changed - rebuild required"
    REBUILD_REQUIRED=true
fi

# 조건부 빌드
if [ "$REBUILD_REQUIRED" = true ] || [ "$1" = "--force-build" ]; then
    echo "🔨 Building new backend image (requirements changed or forced)..."
    docker compose build --no-cache
else
    echo "✅ No critical changes detected - skipping build"
    echo "🔄 Using existing images..."
fi

docker compose up -d

# 서비스 상태 확인
echo "✅ Checking backend service status..."
sleep 10
if curl -f http://localhost:8000/health > /dev/null 2>&1; then
    echo "✅ Backend health check passed!"
else
    echo "⚠️ Backend health check failed"
fi

# 컨테이너 상태 확인
echo "📊 Container status:"
docker compose ps

echo "🎉 Deployment completed successfully!"
echo "🌐 Backend API: https://omc249k.com"
echo "🔗 SSH Access: ssh2.omc249k.com"
