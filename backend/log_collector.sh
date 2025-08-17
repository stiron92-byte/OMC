#!/bin/bash

# 로그 디렉토리 생성
mkdir -p /app/logs

# Docker 로그를 실시간으로 파일에 저장
while true; do
    # 백엔드 로그
    docker logs --tail 100 backend-backend-1 > /app/logs/backend.log 2>&1
    
    # MariaDB 로그
    docker logs --tail 100 backend-mariadb-1 > /app/logs/mariadb.log 2>&1
    
    # MongoDB 로그
    docker logs --tail 100 backend-mongodb-1 > /app/logs/mongodb.log 2>&1
    
    # Redis 로그
    docker logs --tail 100 omc_redis > /app/logs/redis.log 2>&1
    
    # 5초 대기
    sleep 5
done
