#!/bin/bash

# 로그 디렉토리 생성
LOG_DIR="/home/omc/OMC/backend/logs"
mkdir -p $LOG_DIR

# 로그 로테이션 함수
rotate_logs() {
    local service=$1
    local log_file="$LOG_DIR/${service}.log"
    local date_suffix=$(date +%y-%m-%d)
    
    if [ -f "$log_file" ]; then
        # 기존 로그를 날짜별로 백업
        mv "$log_file" "$LOG_DIR/${service}.log.${date_suffix}"
        
        # 30일 이상 된 로그 파일 삭제
        find $LOG_DIR -name "${service}.log.*" -mtime +30 -delete
    fi
}

# 로그 수집 함수
collect_logs() {
    local service=$1
    local container_name=$2
    local log_file="$LOG_DIR/${service}.log"
    
    # 매일 자정에 로그 로테이션
    if [ "$(date +%H:%M)" = "00:00" ]; then
        rotate_logs $service
    fi
    
    # Docker 로그 수집 (최근 100줄) + 각 라인에 한국 시간 추가
    if docker logs --tail 100 $container_name 2>/dev/null > "$log_file.tmp"; then
        # 각 로그 라인에 한국 시간 타임스탬프 추가
        echo "=== Logs collected at $(date '+%Y-%m-%d %H:%M:%S KST') ===" > "$log_file.tmp2"
        echo "" >> "$log_file.tmp2"
        
        # 각 라인에 타임스탬프 추가
        while IFS= read -r line; do
            if [[ -n "$line" ]]; then
                echo "[$(date '+%Y-%m-%d %H:%M:%S KST')] $line" >> "$log_file.tmp2"
            fi
        done < "$log_file.tmp"
        
        # 로그 파일이 변경된 경우에만 업데이트
        if ! cmp -s "$log_file.tmp2" "$log_file" 2>/dev/null; then
            mv "$log_file.tmp2" "$log_file"
            echo "$(date '+%Y-%m-%d %H:%M:%S KST') - $service logs updated" >> "$LOG_DIR/collector.log"
        else
            rm -f "$log_file.tmp2"
        fi
        rm -f "$log_file.tmp"
    else
        echo "$(date '+%Y-%m-%d %H:%M:%S KST') - Failed to collect logs for $service ($container_name)" >> "$LOG_DIR/collector.log"
        rm -f "$log_file.tmp"
    fi
}

# 메인 루프
echo "$(date '+%Y-%m-%d %H:%M:%S') - Log collector started" >> "$LOG_DIR/collector.log"

while true; do
    # 각 서비스별 로그 수집
    collect_logs "backend" "backend-backend-1"
    collect_logs "mariadb" "backend-mariadb-1"
    collect_logs "mongodb" "backend-mongodb-1"
    collect_logs "redis" "omc_redis"
    
    # 5초 대기
    sleep 5
done
