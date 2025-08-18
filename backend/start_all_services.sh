#!/bin/bash

# OMC 전체 서비스 시작 스크립트

echo "=== OMC 전체 서비스 시작 ==="
echo ""

# 디렉토리 이동
cd /home/omc/OMC/backend

# 1. 기존 프로세스 정리
echo "1. 기존 프로세스 정리 중..."
sudo pkill -f auto_deploy.sh 2>/dev/null
sudo pkill -f host_log_collector.sh 2>/dev/null
sleep 2

# 2. 로그 수집기 시작
echo "2. 로그 수집기 시작 중..."
sudo nohup ./host_log_collector.sh > /dev/null 2>&1 &
echo "   ✅ 로그 수집기 시작됨"

# 3. 자동 배포 시스템 시작
echo "3. 자동 배포 시스템 시작 중..."
sudo nohup ./auto_deploy.sh > /dev/null 2>&1 &
echo "   ✅ 자동 배포 시스템 시작됨"

# 4. Docker 컨테이너 상태 확인
echo "4. Docker 컨테이너 상태 확인 중..."
sleep 5
sudo docker compose ps

# 5. 프로세스 상태 확인
echo ""
echo "5. 프로세스 상태 확인:"
ps aux | grep -E "(auto_deploy|host_log_collector)" | grep -v grep

echo ""
echo "=== 모든 서비스 시작 완료 ==="
echo ""
echo "📋 사용 가능한 명령어:"
echo "  - 모니터링: ./deploy_monitor.sh"
echo "  - 자동 배포 로그: tail -f logs/auto_deploy.log"
echo "  - 로그 수집기 로그: tail -f logs/collector.log"
echo "  - 웹 로그 뷰어: https://omc249k.com/api/v1/logs"
