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

## 📁 프로젝트 구조 (주요)

```
backend/
├── app/                # FastAPI 애플리케이션
│   ├── main.py         # FastAPI 진입점
│   ├── models/         # SQLAlchemy 모델
│   ├── schemas/        # Pydantic 스키마
│   ├── crud/           # CRUD 로직
│   ├── routers/        # FastAPI 라우터
│   ├── api/v1/         # API 엔드포인트
│   └── ...
├── docker-compose.yml  # Docker 서비스 구성
├── Dockerfile          # 백엔드 컨테이너 설정
├── requirements.txt    # Python 의존성
├── init_data.sql       # MariaDB 초기 데이터
└── README.md           # 프로젝트 문서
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

### 3. Docker 서비스 실행
```bash
docker-compose up -d
```

### 4. 서비스 접속
- **API 서버/문서**: http://localhost:8000/docs
- **MariaDB**: localhost:3306
- **MongoDB**: localhost:27017
- **Mongo Express**: http://localhost:8081

## 📚 주요 API 사용법
- Swagger UI에서 모든 엔드포인트 확인 및 테스트 가능: http://localhost:8000/docs

## 초기 DB 데이터 import 방법
1. MariaDB 컨테이너가 실행 중인지 확인
   ```bash
   docker-compose up -d
   ```
2. init_data.sql 파일을 MariaDB에 import
   ```bash
   docker exec -i backend-mariadb-1 mysql -uroot -prootpassword senior_dating < init_data.sql
   ```
   - 컨테이너 이름, DB명, 계정, 비밀번호는 docker-compose.yml을 참고
3. 정상적으로 import되었는지 DB에서 데이터 확인

## 추가 설정 안내 (WebRTC/Media)
- Janus Media Server 설정: `backend/janus_config/janus.jcfg`
- Coturn TURN Server 설정: `backend/coturn_config/turnserver.conf`

## 🤝 기여하기
1. Fork 후 브랜치 생성 및 PR
2. 주요 변경사항은 이슈/PR로 공유

## 📝 라이선스
이 프로젝트는 MIT 라이선스 하에 배포됩니다.

##깃 액션
requirement 수정된경우에만 build 진행됩니다.

## 📞 지원
문제가 발생하거나 질문이 있으시면 이슈를 생성해 주세요.

---
**OMC Backend Team** 🚀 
