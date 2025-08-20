#!/bin/bash

# 자동 배포 스크립트
# Git main 브랜치 푸시 감지 및 자동 배포

# 설정
REPO_PATH="/home/omc/OMC"
BACKEND_PATH="/home/omc/OMC/backend"
LOG_FILE="/home/omc/OMC/backend/logs/auto_deploy.log"
BRANCH="main"

# 로그 함수
log_message() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S KST')] $1" | tee -a "$LOG_FILE"
}

# 로그 디렉토리 생성
mkdir -p "$(dirname "$LOG_FILE")"

log_message "=== 자동 배포 시스템 시작 ==="

# 초기 상태 저장
cd "$REPO_PATH"
CURRENT_COMMIT=$(git rev-parse HEAD)
log_message "현재 커밋: $CURRENT_COMMIT"

# 무한 루프로 Git 변경사항 감지
while true; do
    cd "$REPO_PATH"
    
    # Git 원격 저장소에서 최신 정보 가져오기 (sudo 환경에서 SSH 키 접근)
    sudo -u omc git fetch origin > /dev/null 2>&1 || {
        log_message "Git fetch 실패 - 인증 문제일 수 있음"
        continue
    }
    
    # 로컬과 원격의 차이 확인
    LOCAL_COMMIT=$(sudo -u omc git rev-parse HEAD)
    REMOTE_COMMIT=$(sudo -u omc git rev-parse origin/$BRANCH)
    
    if [ "$LOCAL_COMMIT" != "$REMOTE_COMMIT" ]; then
        log_message "새로운 커밋 감지: $REMOTE_COMMIT"
        log_message "배포 시작..."
        
        # 변경사항 확인
        CHANGED_FILES=$(sudo -u omc git diff --name-only HEAD origin/$BRANCH)
        log_message "변경된 파일들:"
        echo "$CHANGED_FILES" | while read -r file; do
            if [ -n "$file" ]; then
                log_message "  - $file"
            fi
        done
        
        # 백업 생성
        BACKUP_DIR="/home/omc/OMC/backup/$(date '+%Y%m%d_%H%M%S')"
        mkdir -p "$BACKUP_DIR"
        log_message "백업 생성: $BACKUP_DIR"
        
        # 현재 상태 백업
        sudo -u omc git stash push -m "Auto backup before deployment $(date '+%Y-%m-%d %H:%M:%S')" > /dev/null 2>&1
        
        # 원격 변경사항 가져오기
        log_message "Git pull 실행..."
        if sudo -u omc git pull origin $BRANCH; then
            log_message "Git pull 성공"
            
            # 백엔드 디렉토리로 이동
            cd "$BACKEND_PATH"
            
            # Docker 컨테이너 재시작
            log_message "Docker 컨테이너 재시작 중..."
            if sudo docker compose down; then
                log_message "Docker 컨테이너 중지 완료"
                
                if sudo docker compose up -d; then
                    log_message "Docker 컨테이너 시작 완료"
                    
                    # 서비스 상태 확인
                    sleep 10
                    if sudo docker compose ps | grep -q "Up"; then
                        log_message "✅ 배포 성공 - 모든 서비스 정상 실행"
                        
                        # 배포 완료 알림
                        echo "🚀 자동 배포 완료 - $(date '+%Y-%m-%d %H:%M:%S KST')" >> "$LOG_FILE"
                        echo "새 커밋: $REMOTE_COMMIT" >> "$LOG_FILE"
                        echo "변경된 파일: $(echo "$CHANGED_FILES" | wc -l)개" >> "$LOG_FILE"
                        
                    else
                        log_message "❌ 배포 실패 - 서비스 시작 실패"
                        log_message "이전 상태로 롤백 시도..."
                        
                        # 롤백
                        cd "$REPO_PATH"
                        sudo -u omc git reset --hard "$LOCAL_COMMIT"
                        cd "$BACKEND_PATH"
                        sudo docker compose up -d
                        log_message "롤백 완료"
                    fi
                else
                    log_message "❌ Docker 컨테이너 시작 실패"
                    # 롤백
                    cd "$REPO_PATH"
                    sudo -u omc git reset --hard "$LOCAL_COMMIT"
                    cd "$BACKEND_PATH"
                    sudo docker compose up -d
                    log_message "롤백 완료"
                fi
            else
                log_message "❌ Docker 컨테이너 중지 실패"
            fi
        else
            log_message "❌ Git pull 실패"
        fi
        
        # 백업에서 복원
        sudo -u omc git stash pop > /dev/null 2>&1
        
        log_message "배포 프로세스 완료"
    fi
    
    # 30초 대기
    sleep 30
done
