#!/bin/bash

# OMC Backend Deployment Monitor
# 이 스크립트는 배포 상태를 모니터링하고 로그를 기록합니다.

LOG_FILE="logs/deploy.log"
DEPLOY_TIME=$(date '+%Y-%m-%d %H:%M:%S')

echo "[$DEPLOY_TIME] 🚀 Starting deployment monitoring..." | tee -a $LOG_FILE

# 1. 컨테이너 상태 확인
echo "[$DEPLOY_TIME] 📊 Checking container status..." | tee -a $LOG_FILE
docker compose ps | tee -a $LOG_FILE

# 2. 백엔드 서버 헬스체크
echo "[$DEPLOY_TIME] 🏥 Performing health check..." | tee -a $LOG_FILE
for i in {1..5}; do
    if curl -f http://localhost:8000/health > /dev/null 2>&1; then
        echo "[$DEPLOY_TIME] ✅ Health check passed on attempt $i!" | tee -a $LOG_FILE
        break
    else
        echo "[$DEPLOY_TIME] ⏳ Health check attempt $i/5 failed, retrying..." | tee -a $LOG_FILE
        sleep 5
    fi
done

# 3. 최근 로그 확인
echo "[$DEPLOY_TIME] 📋 Recent backend logs:" | tee -a $LOG_FILE
docker compose logs --tail=10 backend | tee -a $LOG_FILE

# 4. Cloudflare 터널 상태 확인
echo "[$DEPLOY_TIME] 🌐 Checking Cloudflare tunnel status..." | tee -a $LOG_FILE
if pgrep -f "cloudflared tunnel" > /dev/null; then
    echo "[$DEPLOY_TIME] ✅ Cloudflare tunnel is running" | tee -a $LOG_FILE
else
    echo "[$DEPLOY_TIME] ⚠️ Cloudflare tunnel is not running" | tee -a $LOG_FILE
fi

echo "[$DEPLOY_TIME] 🎉 Deployment monitoring completed!" | tee -a $LOG_FILE
