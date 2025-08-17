#!/bin/bash

# 자동 배포 시스템 모니터링 스크립트

echo "=== OMC 자동 배포 시스템 모니터링 ==="
echo ""

# 자동 배포 프로세스 상태 확인
echo "1. 자동 배포 프로세스 상태:"
if ps aux | grep -q "auto_deploy.sh"; then
    echo "   ✅ 자동 배포 프로세스 실행 중"
    ps aux | grep auto_deploy | grep -v grep
else
    echo "   ❌ 자동 배포 프로세스 중지됨"
fi
echo ""

# 로그 수집기 프로세스 상태 확인
echo "2. 로그 수집기 프로세스 상태:"
if ps aux | grep -q "host_log_collector.sh"; then
    echo "   ✅ 로그 수집기 프로세스 실행 중"
    ps aux | grep host_log_collector | grep -v grep
else
    echo "   ❌ 로그 수집기 프로세스 중지됨"
fi
echo ""

# Docker 컨테이너 상태 확인
echo "3. Docker 컨테이너 상태:"
cd /home/omc/OMC/backend
sudo docker compose ps
echo ""

# 최근 자동 배포 로그 확인
echo "4. 최근 자동 배포 로그 (최근 10줄):"
if [ -f "logs/auto_deploy.log" ]; then
    tail -10 logs/auto_deploy.log
else
    echo "   자동 배포 로그 파일이 없습니다."
fi
echo ""

# Git 상태 확인
echo "5. Git 상태:"
cd /home/omc/OMC
echo "   현재 브랜치: $(git branch --show-current)"
echo "   현재 커밋: $(git rev-parse --short HEAD)"
echo "   원격 저장소: $(git remote get-url origin)"
echo ""

# 시스템 리소스 상태
echo "6. 시스템 리소스 상태:"
echo "   CPU 사용률: $(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1)%"
echo "   메모리 사용률: $(free | grep Mem | awk '{printf "%.1f%%", $3/$2 * 100.0}')"
echo "   디스크 사용률: $(df / | tail -1 | awk '{print $5}')"
echo ""

echo "=== 모니터링 완료 ==="
