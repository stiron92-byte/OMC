# OMC Backend API

온라인 매칭 커뮤니티(OMC) 백엔드 API 서버입니다. FastAPI를 기반으로 하며, MariaDB와 MongoDB를 하이브리드 데이터베이스로 사용합니다.

## 🚀 기술 스택

- **Framework**: FastAPI 0.104.1
- **ORM**: SQLAlchemy 2.0.23
- **Database**: MariaDB 10.6 + MongoDB 6.0
- **Authentication**: JWT (python-jose)
- **Password Hashing**: bcrypt (passlib)
- **Documentation**: Swagger UI
- **Containerization**: Docker & Docker Compose

## 📁 프로젝트 구조

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI 애플리케이션 진입점
│   ├── database.py             # 데이터베이스 연결 설정
│   ├── models/                 # SQLAlchemy 모델
│   │   ├── user.py
│   │   ├── user_profile.py
│   │   ├── heart_transaction.py
│   │   ├── user_heart_wallet.py
│   │   ├── user_ideal_preferences.py
│   │   ├── user_notification.py
│   │   ├── user_review.py
│   │   ├── payment.py
│   │   └── support_ticket.py
│   ├── schemas/                # Pydantic 스키마
│   │   ├── user.py
│   │   ├── user_profile.py
│   │   ├── heart_transaction.py
│   │   ├── user_heart_wallet.py
│   │   ├── user_ideal_preferences.py
│   │   ├── user_notification.py
│   │   ├── user_review.py
│   │   ├── payment.py
│   │   ├── support_ticket.py
│   │   ├── survey_questions.py
│   │   ├── survey_options.py
│   │   ├── user_survey_answers.py
│   │   ├── random_calls.py
│   │   ├── call_reports.py
│   │   ├── call_next_steps.py
│   │   ├── matching_results.py
│   │   ├── match_meetings.py
│   │   ├── user_decision.py
│   │   └── user_ideal_result.py
│   ├── crud/                   # CRUD 작업
│   │   ├── user.py
│   │   ├── user_profile.py
│   │   ├── heart_transaction.py
│   │   ├── user_heart_wallet.py
│   │   ├── user_ideal_preferences.py
│   │   ├── user_notification.py
│   │   ├── user_review.py
│   │   ├── payment.py
│   │   ├── support_ticket.py
│   │   ├── survey_questions.py
│   │   ├── survey_options.py
│   │   ├── user_survey_answers.py
│   │   ├── random_calls.py
│   │   ├── call_reports.py
│   │   ├── call_next_steps.py
│   │   ├── matching_results.py
│   │   ├── match_meetings.py
│   │   ├── user_decision.py
│   │   └── user_ideal_result.py
│   ├── routers/                # FastAPI 라우터
│   │   ├── user.py
│   │   ├── user_profile.py
│   │   ├── heart_transaction.py
│   │   ├── user_heart_wallet.py
│   │   ├── user_ideal_preferences.py
│   │   ├── user_notification.py
│   │   ├── user_review.py
│   │   ├── payment.py
│   │   ├── support_ticket.py
│   │   ├── survey_questions.py
│   │   ├── survey_options.py
│   │   ├── user_survey_answers.py
│   │   ├── random_calls.py
│   │   ├── call_reports.py
│   │   ├── call_next_steps.py
│   │   ├── matching_results.py
│   │   ├── match_meetings.py
│   │   ├── user_decision.py
│   │   └── user_ideal_result.py
│   ├── services/               # 비즈니스 로직 서비스
│   │   ├── auth_service.py
│   │   └── matching_service.py
│   ├── api/                    # API 버전 관리
│   │   └── v1/
│   │       ├── auth.py
│   │       ├── users.py
│   │       ├── survey.py
│   │       └── matching.py
│   └── utility/                # 유틸리티 함수
├── docker-compose.yml          # Docker 서비스 구성
├── Dockerfile                  # 백엔드 컨테이너 설정
├── requirements.txt            # Python 의존성
└── README.md                   # 프로젝트 문서
```

## 🗄️ 데이터베이스 구조

### MariaDB (관계형 데이터)
- **users**: 사용자 기본 정보
- **user_profiles**: 사용자 상세 프로필
- **user_heart_wallet**: 하트 지갑 정보
- **user_ideal_preferences**: 이상형 선호도
- **user_notifications**: 알림 관리
- **user_reviews**: 리뷰 시스템
- **payments**: 결제 정보
- **support_tickets**: 고객 지원
- **heart_transactions**: 하트 거래 내역

### MongoDB (문서형 데이터)
- **survey_questions**: 설문 질문
- **survey_options**: 설문 옵션
- **user_survey_answers**: 사용자 설문 응답
- **random_calls**: 랜덤 통화
- **call_reports**: 통화 신고
- **call_next_steps**: 통화 다음 단계
- **matching_results**: 매칭 결과
- **match_meetings**: 매칭 미팅
- **user_decision**: 사용자 결정
- **user_ideal_result**: 이상형 결과

## 🛠️ 설치 및 실행

### 1. 사전 요구사항
- Docker
- Docker Compose

### 2. 프로젝트 클론
```bash
git clone <repository-url>
cd OMC/backend
```

### 3. 환경 변수 설정
```bash
# .env 파일 생성 (선택사항)
cp .env.example .env
```

### 4. Docker 서비스 실행
```bash
# 모든 서비스 시작
docker-compose up -d

# 로그 확인
docker-compose logs -f backend
```

### 5. 서비스 접속
- **API 서버**: http://localhost:8000
- **API 문서**: http://localhost:8000/docs
- **MariaDB**: localhost:3306
- **MongoDB**: localhost:27017
- **Mongo Express**: http://localhost:8081

## 📚 API 사용법

### 인증
```bash
# 사용자 등록
POST /users/
{
  "email": "user@example.com",
  "password": "password123",
  "name": "홍길동",
  "birth_date": "1990-01-01",
  "gender": "male",
  "location": "서울"
}

# 로그인
POST /token
{
  "username": "user@example.com",
  "password": "password123"
}
```

### 사용자 관리
```bash
# 사용자 목록 조회
GET /api/v1/users/

# 사용자 상세 조회
GET /api/v1/users/{user_id}

# 사용자 정보 수정
PUT /api/v1/users/{user_id}

# 사용자 삭제
DELETE /api/v1/users/{user_id}
```

### 프로필 관리
```bash
# 프로필 조회
GET /api/v1/user-profiles/{user_id}

# 프로필 생성/수정
POST /api/v1/user-profiles/
PUT /api/v1/user-profiles/{user_id}
```

### 하트 시스템
```bash
# 하트 지갑 조회
GET /api/v1/user-heart-wallets/{user_id}

# 하트 거래 내역
GET /api/v1/heart-transactions/
POST /api/v1/heart-transactions/
```

### 설문 시스템
```bash
# 설문 질문 조회
GET /api/v1/survey-questions/

# 설문 응답 제출
POST /api/v1/user-survey-answers/
```

### 매칭 시스템
```bash
# 매칭 결과 조회
GET /api/v1/matching-results/

# 매칭 미팅 생성
POST /api/v1/match-meetings/
```

## 🔧 개발 환경 설정

### 로컬 개발
```bash
# 가상환경 생성
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 의존성 설치
pip install -r requirements.txt

# 환경 변수 설정
export MARIADB_URL=mysql://user:password@localhost:3306/senior_dating
export MONGODB_URL=mongodb://localhost:27017
export SECRET_KEY=your-secret-key-here

# 서버 실행
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 데이터베이스 마이그레이션
```bash
# Alembic 초기화 (필요시)
alembic init alembic

# 마이그레이션 생성
alembic revision --autogenerate -m "Initial migration"

# 마이그레이션 실행
alembic upgrade head
```

## 🧪 테스트

```bash
# 테스트 실행
pytest

# 커버리지 포함 테스트
pytest --cov=app
```

## 📊 API 문서

FastAPI의 자동 생성 문서를 통해 모든 API 엔드포인트를 확인할 수 있습니다:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🔒 보안

- JWT 토큰 기반 인증
- bcrypt를 사용한 비밀번호 해싱
- CORS 설정
- 입력 데이터 검증 (Pydantic)

## 🚀 배포

### Docker 배포
```bash
# 프로덕션 빌드
docker-compose -f docker-compose.prod.yml up -d

# 로그 확인
docker-compose logs -f
```

### 환경 변수
프로덕션 환경에서는 다음 환경 변수를 설정하세요:
- `SECRET_KEY`: 보안 키
- `MARIADB_URL`: MariaDB 연결 문자열
- `MONGODB_URL`: MongoDB 연결 문자열
- `ENVIRONMENT`: 환경 설정 (production/development)

## 🤝 기여하기

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 📞 지원

문제가 발생하거나 질문이 있으시면 이슈를 생성해 주세요.

## 초기 DB 데이터 import 방법

1. MariaDB 컨테이너가 실행 중인지 확인하세요.
   ```bash
   docker-compose up -d
   ```

2. init_data.sql 파일을 MariaDB에 import합니다.
   ```bash
   docker exec -i backend-mariadb-1 mysql -uroot -prootpassword senior_dating < init_data.sql
   ```
   - 컨테이너 이름, DB명, 계정, 비밀번호는 docker-compose.yml을 참고해 맞춰주세요.

3. 정상적으로 import되었는지 DB에서 데이터 확인!

---

**OMC Backend Team** 🚀 