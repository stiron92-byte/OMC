# 🔄 OMC 데이터베이스 마이그레이션 간단 가이드

## 📁 생성된 파일들

### 1. 데이터베이스 덤프 파일
- `omc_database_dump.sql` (5.0MB) - 전체 데이터베이스 시스템 백업
- `senior_dating_dump.sql` (84KB) - OMC 앱 전용 데이터베이스만 백업

### 2. 마이그레이션 도구
- `DATABASE_MIGRATION_GUIDE.md` - 상세한 단계별 가이드
- `migrate_database.sh` - 자동화 스크립트

## 🚀 빠른 시작 (다른 PC에서)

### 방법 1: 자동화 스크립트 사용 (권장)
```bash
# 1. 필요한 파일들을 새 PC로 복사
# 2. 스크립트 실행
./migrate_database.sh
```

### 방법 2: 수동 실행
```bash
# 1. 기존 데이터 백업
docker exec backend-mariadb-1 mysqldump -u root -prootpassword --all-databases > backup.sql

# 2. 컨테이너 중지 및 볼륨 삭제
docker-compose down
docker volume rm backend_mariadb_data

# 3. 새 데이터 복원
docker-compose up -d mariadb
docker exec -i backend-mariadb-1 mysql -u root -prootpassword < omc_database_dump.sql

# 4. 모든 서비스 시작
docker-compose up -d
```

## ⚠️ 주의사항

1. **모든 기존 데이터가 삭제됩니다!**
2. 중요한 데이터는 미리 백업하세요
3. 프로덕션 환경에서는 유지보수 시간에 진행하세요

## 📋 확인사항

마이그레이션 완료 후 다음을 확인하세요:

- [ ] API 문서: http://localhost:8000/docs
- [ ] MongoDB Express: http://localhost:8081
- [ ] 컨테이너 상태: `docker-compose ps`
- [ ] 데이터베이스 연결: `docker exec -it backend-mariadb-1 mysql -u user -ppassword -D senior_dating`

## 🆘 문제 해결

문제가 발생하면 `DATABASE_MIGRATION_GUIDE.md`의 "문제 해결" 섹션을 참고하세요.

---

**생성일**: 2024-07-15
**작성자**: OMC 개발팀 