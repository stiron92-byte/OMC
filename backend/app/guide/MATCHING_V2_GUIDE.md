# 새로운 매칭 시스템 v2 사용 가이드

## 📋 개요

새로운 매칭 시스템 v2는 기존의 향상된 매칭 시스템을 개선하여 더욱 안정적이고 확장 가능한 매칭 서비스를 제공합니다.

## 🆕 주요 개선사항

### 1. FCM 디바이스 관리 개선
- ✅ `device_id`를 string 타입으로 변경하여 정상적인 수정/삭제 지원
- ✅ 기존 코드는 이미 구현되어 있음

### 2. 새로운 매칭 플로우
- **요청자**: 매칭 요청 → 5명 후보 선정 → 응답 대기 → 매칭 성사/실패
- **후보자**: 매칭 요청 수신 → 수락/거절 → 매칭 성사 시 장소 제안
- **매칭 성사**: 네이버 플레이스 API로 장소 추천 → 장소/일정 선택 → 매칭 완료

### 3. 데이터베이스 구조 개선
- `matching_sessions`: 매칭 세션 관리
- `matching_meeting_places`: 만남 장소 관리
- `matching_history`: 매칭 히스토리 관리

## 🗄️ 데이터베이스 설정

### 1. 테이블 생성
```bash
# MariaDB에 접속
mysql -u user -p senior_dating

# 마이그레이션 스크립트 실행
source /path/to/backend/migration/create_matching_v2_tables.sql
```

### 2. 환경 변수 설정
```bash
# .env 파일에 추가
NAVER_CLIENT_ID=your_naver_client_id
NAVER_CLIENT_SECRET=your_naver_client_secret
```

## 🔄 매칭 플로우 상세

### 1단계: 매칭 시작
```http
POST /api/v1/matching-v2/start
Authorization: Bearer <token>
Content-Type: application/json

{
  "max_candidates": 5,
  "min_score": 0.3
}
```

**응답:**
```json
{
  "success": true,
  "matching_id": "MATCH_20250120_143022_abc12345",
  "candidates_count": 4,
  "message": "매칭 요청이 성공적으로 시작되었습니다.",
  "expires_in_hours": 72
}
```

### 2단계: 후보자 응답
```http
POST /api/v1/matching-v2/respond
Authorization: Bearer <token>
Content-Type: application/json

{
  "matching_id": "MATCH_20250120_143022_abc12345",
  "response": "accepted",
  "rejection_reason": null
}
```

### 3단계: 매칭 상태 조회
```http
GET /api/v1/matching-v2/status/{matching_id}
Authorization: Bearer <token>
```

### 4단계: 매칭된 상대방 프로필 조회
```http
GET /api/v1/matching-v2/matched-user/{matching_id}
Authorization: Bearer <token>
```

### 5단계: 장소 제안 (매칭 성사 후)
```http
POST /api/v1/matching-v2/propose-places
Authorization: Bearer <token>
Content-Type: application/json

{
  "matching_id": "MATCH_20250120_143022_abc12345",
  "places": [
    {
      "place_name": "스타벅스 강남점",
      "place_address": "서울 강남구 강남대로 123",
      "place_type": "naver_place",
      "place_id_naver": "12345678",
      "place_phone": "02-1234-5678",
      "place_url": "https://map.naver.com/...",
      "latitude": "37.123456",
      "longitude": "127.123456"
    }
  ],
  "available_dates": ["2024-01-25", "2024-01-26", "2024-01-27"]
}
```

### 6단계: 장소 조회
```http
GET /api/v1/matching-v2/meeting-places/{matching_id}
Authorization: Bearer <token>
```

### 7단계: 매칭 완료
```http
POST /api/v1/matching-v2/complete
Authorization: Bearer <token>
Content-Type: application/json

{
  "matching_id": "MATCH_20250120_143022_abc12345",
  "final_place_id": 1,
  "final_date": "2024-01-25",
  "final_time": "14:00",
  "coordination_message": "만나서 이야기 나누고 싶어요!"
}
```

## 📱 FCM 알림 메시지

### 매칭 요청 알림
```json
{
  "notification": {
    "title": "새로운 매칭 요청",
    "body": "새로운 매칭 요청이 도착했습니다. 확인해보세요!"
  },
  "data": {
    "type": "matching_request",
    "matching_id": "MATCH_20250120_143022_abc12345"
  }
}
```

### 매칭 성사 알림
```json
{
  "notification": {
    "title": "매칭 성사!",
    "body": "매칭 요청이 수락되었습니다!"
  },
  "data": {
    "type": "matching_accepted",
    "matching_id": "MATCH_20250120_143022_abc12345"
  }
}
```

### 장소 제안 알림
```json
{
  "notification": {
    "title": "장소 제안",
    "body": "매칭된 상대방이 만남 장소를 제안했습니다."
  },
  "data": {
    "type": "place_proposal",
    "matching_id": "MATCH_20250120_143022_abc12345"
  }
}
```

### 매칭 완료 알림
```json
{
  "notification": {
    "title": "매칭 완료",
    "body": "매칭이 완료되었습니다. 만남을 준비해보세요!"
  },
  "data": {
    "type": "matching_completed",
    "matching_id": "MATCH_20250120_143022_abc12345"
  }
}
```

## 🔧 네이버 플레이스 API 설정

### 1. 네이버 개발자 센터에서 애플리케이션 등록
1. [네이버 개발자 센터](https://developers.naver.com/) 접속
2. 애플리케이션 등록
3. Client ID와 Client Secret 발급

### 2. 환경 변수 설정
```bash
NAVER_CLIENT_ID=your_client_id_here
NAVER_CLIENT_SECRET=your_client_secret_here
```

### 3. 장소 검색 API 사용
```http
GET /api/v1/matching-v2/naver-places?query=카페&location=서울 강남구
Authorization: Bearer <token>
```

## 📊 매칭 상태 관리

### 매칭 상태값
- `searching`: 매칭 검색 중
- `waiting_response`: 후보자 응답 대기 중
- `matched`: 매칭 성사
- `completed`: 매칭 완료
- `failed`: 매칭 실패
- `no_candidates`: 후보자 없음
- `expired`: 만료됨

### 자동 정리
- 만료된 매칭 세션은 자동으로 `expired` 상태로 변경
- 매칭 히스토리는 30일간 보관 후 자동 삭제

## 🛠️ 개발 및 테스트

### 1. 로컬 개발 환경 설정
```bash
# 백엔드 서버 실행
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 데이터베이스 마이그레이션
mysql -u user -p senior_dating < migration/create_matching_v2_tables.sql
```

### 2. API 테스트
```bash
# Swagger UI 접속
http://localhost:8000/docs

# 매칭 시작 테스트
curl -X POST "http://localhost:8000/api/v1/matching-v2/start" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"max_candidates": 5, "min_score": 0.3}'
```

### 3. FCM 테스트
```bash
# FCM 테스트 API 사용
curl -X POST "http://localhost:8000/api/v1/test-fcm/send" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"user_code": "U2400001", "title": "테스트", "body": "FCM 테스트 메시지"}'
```

## 🔍 모니터링 및 로그

### 로그 확인
```bash
# 백엔드 로그
tail -f backend/logs/backend.log

# 매칭 관련 로그 필터링
grep "matching" backend/logs/backend.log
```

### 데이터베이스 모니터링
```sql
-- 활성 매칭 세션 조회
SELECT * FROM matching_sessions WHERE status IN ('searching', 'waiting_response');

-- 매칭 성공률 조회
SELECT 
    status,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER(), 2) as percentage
FROM matching_sessions 
GROUP BY status;

-- 만료된 매칭 세션 정리
CALL cleanup_expired_matching_sessions();
```

## 🚨 주의사항

### 1. 보안
- 모든 API는 JWT 토큰 인증 필요
- 매칭 관련 데이터는 사용자별 접근 권한 확인
- 네이버 API 키는 환경 변수로 관리

### 2. 성능
- 매칭 세션은 72시간 후 자동 만료
- 만료된 세션은 정기적으로 정리
- 인덱스를 활용한 빠른 조회

### 3. 에러 처리
- 매칭 실패 시 적절한 에러 메시지 반환
- 네트워크 오류 시 재시도 로직
- 데이터베이스 트랜잭션 관리

## 📞 지원 및 문의

### 문제 해결
1. 로그 확인: `backend/logs/backend.log`
2. 데이터베이스 상태 확인
3. FCM 토큰 유효성 검사
4. 네이버 API 키 확인

### 추가 기능 요청
- 새로운 매칭 알고리즘
- 추가 알림 타입
- 통계 및 분석 기능
- 관리자 대시보드

---

**버전**: v2.0  
**최종 업데이트**: 2024-01-20  
**작성자**: OMC 개발팀
