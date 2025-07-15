# 📋 OMC 데이터베이스 마이그레이션 가이드

## 🎯 목적
기존 MariaDB 데이터베이스를 완전히 지우고 새로운 덤프 파일을 적용하는 완전한 가이드입니다.

## ⚠️ 주의사항
- **모든 기존 데이터가 삭제됩니다!**
- 중요한 데이터는 반드시 백업하세요
- 프로덕션 환경에서는 더욱 신중하게 진행하세요

## 📁 필요한 파일들
- `omc_database_dump.sql` (5.0MB) - 전체 데이터베이스 덤프
- `senior_dating_dump.sql` (84KB) - OMC 애플리케이션 전용 데이터베이스 덤프

---

## 🚀 마이그레이션 단계

### 1단계: 기존 데이터베이스 백업 (안전장치)
```bash
# 현재 데이터베이스 백업 (만약의 상황 대비)
docker exec backend-mariadb-1 mysqldump -u root -prootpassword --all-databases > backup_before_migration.sql

# 백업 파일 확인
ls -lh backup_before_migration.sql
```

### 2단계: Docker 컨테이너 중지
```bash
# 모든 컨테이너 중지
docker-compose down

# 컨테이너 상태 확인
docker-compose ps
```

### 3단계: 기존 데이터베이스 볼륨 완전 삭제
```bash
# MariaDB 데이터 볼륨 삭제 (기존 데이터 완전 삭제)
docker volume rm backend_mariadb_data

# 볼륨 삭제 확인
docker volume ls | grep mariadb
```

### 4단계: MariaDB 컨테이너 재시작
```bash
# MariaDB 컨테이너만 먼저 시작
docker-compose up -d mariadb

# 컨테이너 로그 확인 (초기화 완료 대기)
docker-compose logs -f mariadb
```

**✅ 확인 포인트**: 로그에서 `ready for connections` 메시지 확인

### 5단계: 새로운 덤프 파일 적용
```bash
# 전체 데이터베이스 덤프 적용
docker exec -i backend-mariadb-1 mysql -u root -prootpassword < omc_database_dump.sql

# 또는 특정 데이터베이스만 적용 (선택사항)
# docker exec -i backend-mariadb-1 mysql -u root -prootpassword < senior_dating_dump.sql
```

### 6단계: 데이터베이스 사용자 및 권한 설정
```bash
# MariaDB 컨테이너 내부 접속
docker exec -it backend-mariadb-1 mysql -u root -prootpassword

# 아래 SQL 명령어들을 실행
```

```sql
-- 기존 사용자 삭제 (있을 경우)
DROP USER IF EXISTS 'user'@'%';

-- 새 사용자 생성
CREATE USER 'user'@'%' IDENTIFIED BY 'password';

-- 권한 부여
GRANT ALL PRIVILEGES ON senior_dating.* TO 'user'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON senior_dating.* TO 'user'@'%';

-- 권한 새로고침
FLUSH PRIVILEGES;

-- 데이터베이스 확인
SHOW DATABASES;

-- 사용자 확인
SELECT user, host FROM mysql.user WHERE user = 'user';

-- 종료
EXIT;
```

### 7단계: 데이터베이스 검증
```bash
# 데이터베이스 연결 테스트
docker exec -it backend-mariadb-1 mysql -u user -ppassword -D senior_dating

# 테이블 확인
```

```sql
-- 테이블 목록 확인
SHOW TABLES;

-- 주요 테이블 데이터 확인
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM user_profiles;
SELECT COUNT(*) FROM matching_results;

-- 종료
EXIT;
```

### 8단계: 모든 서비스 재시작
```bash
# 모든 서비스 시작
docker-compose up -d

# 서비스 상태 확인
docker-compose ps

# 백엔드 로그 확인
docker-compose logs -f backend
```

### 9단계: API 연결 테스트
```bash
# API 서버 헬스 체크
curl -X GET http://localhost:8000/docs

# 데이터베이스 연결 테스트 (실제 API 호출)
curl -X GET http://localhost:8000/api/v1/users/signup-stage/test_user_code
```

---

## 🔧 문제 해결

### 문제 1: 볼륨 삭제 실패
```bash
# 강제 삭제
docker volume rm backend_mariadb_data --force

# 또는 모든 볼륨 정리
docker system prune -a --volumes
```

### 문제 2: 덤프 파일 적용 실패
```bash
# 에러 로그 확인
docker-compose logs mariadb

# 권한 문제 해결
chmod 644 omc_database_dump.sql

# 다시 시도
docker exec -i backend-mariadb-1 mysql -u root -prootpassword < omc_database_dump.sql
```

### 문제 3: 사용자 권한 문제
```bash
# 루트로 접속하여 권한 재설정
docker exec -it backend-mariadb-1 mysql -u root -prootpassword

# 사용자 권한 확인
SHOW GRANTS FOR 'user'@'%';
```

### 문제 4: 백엔드 연결 실패
```bash
# 환경 변수 확인
docker-compose exec backend env | grep MARIADB

# 네트워크 확인
docker network ls
docker network inspect backend_app-network
```

---

## 📋 최종 체크리스트

### ✅ 마이그레이션 완료 확인
- [ ] 기존 데이터베이스 백업 완료
- [ ] 기존 볼륨 삭제 완료
- [ ] 새 덤프 파일 적용 완료
- [ ] 사용자 권한 설정 완료
- [ ] 데이터베이스 연결 테스트 통과
- [ ] API 서버 정상 동작 확인
- [ ] 모든 서비스 정상 상태 확인

### 🔍 검증 명령어
```bash
# 1. 컨테이너 상태
docker-compose ps

# 2. 데이터베이스 연결
docker exec -it backend-mariadb-1 mysql -u user -ppassword -D senior_dating -e "SELECT COUNT(*) FROM users;"

# 3. API 응답
curl -X GET http://localhost:8000/docs

# 4. 로그 확인
docker-compose logs --tail=50 backend
```

---

## 📞 지원

문제가 발생하면:
1. 로그 파일 확인
2. 각 단계별 체크리스트 재확인
3. 백업 파일로 롤백 고려

**중요**: 프로덕션 환경에서는 반드시 **유지보수 시간**에 진행하세요!

---

**마지막 업데이트**: 2024-07-15
**버전**: 1.0
**작성자**: OMC 개발팀 