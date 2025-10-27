#!/bin/bash
# 테스트 데이터 정리 스크립트

echo "=== 테스트 데이터 정리 시작 ==="

# Redis 정리
echo "1. Redis 테스트 데이터 정리 중..."
docker exec -it omc_redis redis-cli << REDIS_COMMANDS
# 랜덤콜 대기열 정리
DEL random_call_queue
DEL call_wait_queue

# 테스트 사용자 데이터 정리
KEYS random_user:U2500* | xargs -r redis-cli DEL
KEYS random_call:RC_* | xargs -r redis-cli DEL
KEYS random_call_janus:RC_* | xargs -r redis-cli DEL
KEYS random_call_users:RC_* | xargs -r redis-cli DEL

# 확인
LLEN random_call_queue
LLEN call_wait_queue
REDIS_COMMANDS

echo "2. MariaDB 테스트 데이터 정리 중..."
docker exec -i omc_mariadb mysql -u user -ppassword senior_dating << SQL_COMMANDS
-- 테스트 랜덤콜 데이터 삭제
DELETE FROM random_calls WHERE call_id LIKE 'RC_%';

-- 확인
SELECT COUNT(*) as remaining_random_calls FROM random_calls;
SQL_COMMANDS

echo "=== 테스트 데이터 정리 완료 ==="
