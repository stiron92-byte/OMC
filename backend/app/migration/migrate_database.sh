#!/bin/bash

# OMC 데이터베이스 마이그레이션 자동화 스크립트
# 사용법: ./migrate_database.sh

set -e  # 에러 시 스크립트 중단

echo "🔄 OMC 데이터베이스 마이그레이션 시작..."
echo "⚠️  주의: 모든 기존 데이터가 삭제됩니다!"

# 덤프 파일 존재 확인
if [ ! -f "omc_database_dump.sql" ]; then
    echo "❌ omc_database_dump.sql 파일이 없습니다!"
    exit 1
fi

echo "📋 마이그레이션 단계를 진행합니다..."
read -p "계속 진행하시겠습니까? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ 마이그레이션이 취소되었습니다."
    exit 1
fi

# 1단계: 기존 데이터베이스 백업
echo "📦 1단계: 기존 데이터베이스 백업..."
docker exec backend-mariadb-1 mysqldump -u root -prootpassword --all-databases > backup_before_migration.sql 2>/dev/null || echo "⚠️ 백업 실패 (컨테이너가 실행 중이 아닐 수 있음)"

# 2단계: Docker 컨테이너 중지
echo "🛑 2단계: Docker 컨테이너 중지..."
docker-compose down

# 3단계: 기존 데이터베이스 볼륨 삭제
echo "🗑️ 3단계: 기존 데이터베이스 볼륨 삭제..."
docker volume rm backend_mariadb_data 2>/dev/null || echo "⚠️ 볼륨이 존재하지 않거나 삭제 실패"

# 4단계: MariaDB 컨테이너 시작
echo "🚀 4단계: MariaDB 컨테이너 시작..."
docker-compose up -d mariadb

# MariaDB 준비 대기
echo "⏳ MariaDB 초기화 대기 중..."
sleep 10

# 연결 테스트
max_attempts=30
attempt=0
while [ $attempt -lt $max_attempts ]; do
    if docker exec backend-mariadb-1 mysql -u root -prootpassword -e "SELECT 1" >/dev/null 2>&1; then
        echo "✅ MariaDB 연결 성공!"
        break
    fi
    attempt=$((attempt + 1))
    echo "⏳ 연결 시도 중... ($attempt/$max_attempts)"
    sleep 2
done

if [ $attempt -eq $max_attempts ]; then
    echo "❌ MariaDB 연결 실패!"
    exit 1
fi

# 5단계: 덤프 파일 적용
echo "📥 5단계: 덤프 파일 적용..."
docker exec -i backend-mariadb-1 mysql -u root -prootpassword < omc_database_dump.sql

# 6단계: 사용자 권한 설정
echo "👤 6단계: 사용자 권한 설정..."
docker exec -i backend-mariadb-1 mysql -u root -prootpassword << EOF
DROP USER IF EXISTS 'user'@'%';
CREATE USER 'user'@'%' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON senior_dating.* TO 'user'@'%';
FLUSH PRIVILEGES;
EOF

# 7단계: 데이터베이스 검증
echo "🔍 7단계: 데이터베이스 검증..."
user_count=$(docker exec backend-mariadb-1 mysql -u user -ppassword -D senior_dating -e "SELECT COUNT(*) FROM users;" 2>/dev/null | tail -n 1)
echo "✅ 사용자 테이블 레코드 수: $user_count"

# 8단계: 모든 서비스 시작
echo "🚀 8단계: 모든 서비스 시작..."
docker-compose up -d

# 9단계: API 연결 테스트
echo "🔗 9단계: API 연결 테스트..."
sleep 15  # API 서버 시작 대기

# API 헬스체크
max_attempts=30
attempt=0
while [ $attempt -lt $max_attempts ]; do
    if curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/docs | grep -q "200"; then
        echo "✅ API 서버 정상 동작!"
        break
    fi
    attempt=$((attempt + 1))
    echo "⏳ API 서버 시작 대기 중... ($attempt/$max_attempts)"
    sleep 2
done

if [ $attempt -eq $max_attempts ]; then
    echo "⚠️ API 서버 응답 없음 (수동 확인 필요)"
else
    echo "🎉 마이그레이션 완료!"
fi

# 최종 상태 확인
echo ""
echo "📊 최종 상태 확인:"
docker-compose ps
echo ""
echo "🎯 다음 URL에서 확인하세요:"
echo "   - API 문서: http://localhost:8000/docs"
echo "   - MongoDB Express: http://localhost:8081"
echo ""
echo "✅ 마이그레이션이 완료되었습니다!" 