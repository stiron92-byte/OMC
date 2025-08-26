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
docker compose build --no-cache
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
