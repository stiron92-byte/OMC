# OMC 프로젝트

이 프로젝트는 데이팅 앱을 위한 풀스택 개발 프로젝트입니다.

## 시작하기

아래 명령어로 프로젝트를 설치하고 실행할 수 있습니다.

```bash
# 의존성 설치
npm install

# 프로젝트 실행
npm start
```

## 폴더 구조

```
/omc
├── 📁 backend/                   # 🐍 백엔드 서버 (Python/FastAPI)
│   ├── app/                      # FastAPI 애플리케이션
│   │   ├── api/                  # API 라우터
│   │   │   └── v1/               # API v1 라우트
│   │   ├── models/               # 데이터베이스 모델 (SQLAlchemy)
│   │   ├── schemas/              # Pydantic 스키마 (데이터 검증)
│   │   ├── services/             # 비즈니스 로직 서비스
│   │   └── utility/              # 유틸리티 함수
│   ├── requirements.txt          # Python 의존성
│   ├── docker-compose.yml        # Docker 컨테이너 설정
│   ├── Dockerfile                # Docker 이미지 빌드 설정
│   └── test.py                   # 테스트 파일
│
│
=============================================================================
│
│
│
├── 📁 frontend/                  # ⚛️ 프론트엔드 애플리케이션 (React/Next.js)
│   ├── .next/                    # Next.js 빌드 결과물
│   ├── node_modules/             # 의존성 모듈
│   ├── public/                   # 정적 파일
│   │   └── img/                  # 이미지 파일
│   ├── src/                      # 소스 코드
│   │   ├── app/                  # Next.js App Router 페이지
│   │   │   ├── (main)/           # 메인 라우트 그룹
│   │   │   │   ├── components/   # 메인 페이지 컴포넌트
│   │   │   │   └── hooks/        # 메인 페이지 훅
│   │   │   ├── call/             # 📞 통화 관련 페이지
│   │   │   │   ├── [id]/         # 동적 통화 ID 페이지
│   │   │   │   │   ├── components/
│   │   │   │   │   └── hooks/
│   │   │   │   ├── end/          # 통화 종료 페이지
│   │   │   │   │   ├── components/
│   │   │   │   │   └── hooks/
│   │   │   │   ├── components/   # 통화 공통 컴포넌트
│   │   │   │   └── hooks/        # 통화 관련 훅
│   │   │   ├── customer-service/ # 🎧 고객서비스 페이지
│   │   │   ├── login/            # 🔐 로그인 페이지
│   │   │   │   ├── hooks/        # 인증 관련 훅
│   │   │   │   │   ├── useAuthRedirect.js
│   │   │   │   │   ├── useGuestRoute.js
│   │   │   │   │   └── useProtectedRoute.js
│   │   │   │   └── store/        # 인증 관련 상태 관리
│   │   │   │       └── AuthContext.tsx
│   │   │   ├── loginMain/        # 로그인 메인 페이지
│   │   │   ├── matching/         # 💕 매칭 페이지
│   │   │   │   └── [id]/         # 동적 매칭 ID 페이지
│   │   │   ├── mypage/           # 👤 마이페이지
│   │   │   │   ├── components/   # 마이페이지 컴포넌트
│   │   │   │   └── hooks/        # 마이페이지 훅
│   │   │   ├── notification/     # 🔔 알림 페이지  
│   │   │   │   └── store/        # 알림 관련 상태 관리
│   │   │   │       └── useNotificationStore.js
│   │   │   ├── signup/           # 📝 회원가입 페이지
│   │   │   │   ├── components/   # 회원가입 컴포넌트
│   │   │   │   │   └── steps/    # 회원가입 단계별 컴포넌트
│   │   │   │   ├── hooks/        # 회원가입 훅
│   │   │   │   └── matchingtest/ # 매칭 테스트
│   │   │   │       ├── components/
│   │   │   │       └── hooks/
│   │   │   ├── layout.tsx        # 루트 레이아웃
│   │   │   └── globals.css       # 전역 스타일
│   │   ├── components/           # 🧩 재사용 가능한 UI 컴포넌트
│   │   ├── hooks/                # 🪝 공통 커스텀 React 훅
│   │   │   ├── useTabItems.ts    # 네비게이션 탭 관리
│   │   │   └── useHydrationSafeState.js # 하이드레이션 안전 상태
│   │   ├── store/                # 🗄️ 전역 상태 관리 (Zustand)
│   │   │   ├── useStore.js       # 메인 전역 스토어
│   │   │   └── selectors.js      # 상태 선택자 함수
│   │   ├── utils/                # 🛠️ 유틸리티 함수
│   │   ├── lib/                  # 📚 라이브러리 설정
│   │   │   └── config/           # 설정 파일
│   │   └── data/                 # 📊 정적 데이터
│   ├── test/                     # 🧪 테스트 파일
│   ├── package.json              # 프로젝트 설정 및 의존성
│   ├── tailwind.config.js        # Tailwind CSS 설정
│   ├── tsconfig.json             # TypeScript 설정
│   ├── next.config.ts            # Next.js 설정
│   └── README.md                 # 프론트엔드 문서
│
│
=============================================================================
│
│
├── 📁 publish/                   # 🎨 UI/UX 디자인 시스템 (Design System)
│   ├── .next/                    # Next.js 빌드 결과물
│   ├── node_modules/             # 의존성 모듈
│   ├── public/                   # 정적 파일
│   │   └── img/                  # 이미지 파일
│   ├── src/                      # 소스 코드
│   │   ├── app/                  # Next.js App Router 페이지
│   │   │   ├── call/             # 통화 관련 UI 컴포넌트
│   │   │   │   ├── [id]/         # 동적 통화 페이지
│   │   │   │   └── end/          # 통화 종료 페이지
│   │   │   ├── customer-service/ # 고객서비스 UI
│   │   │   ├── login/            # 로그인 UI 컴포넌트
│   │   │   ├── loginMain/        # 로그인 메인 UI
│   │   │   ├── matching/         # 매칭 UI 컴포넌트
│   │   │   │   └── [id]/         # 동적 매칭 페이지
│   │   │   ├── mypage/           # 마이페이지 UI
│   │   │   ├── notification/     # 알림 UI 컴포넌트
│   │   │   ├── profile/          # 프로필 UI 컴포넌트
│   │   │   │   └── [id]/         # 동적 프로필 페이지
│   │   │   └── signup/           # 회원가입 UI
│   │   │       └── matchingtest/ # 매칭 테스트 UI
│   │   ├── components/           # 🧩 디자인 시스템 컴포넌트
│   │   └── data/                 # 📊 디자인 데이터
│   ├── test/                     # 🧪 테스트 파일
│   ├── package.json              # 프로젝트 설정 및 의존성
│   ├── tailwind.config.js        # Tailwind CSS 설정
│   ├── tsconfig.json             # TypeScript 설정
│   ├── next.config.ts            # Next.js 설정
│   └── README.md                 # 퍼블리싱 문서
│
├── .git/                         # git 버전 관리 폴더
├── .gitignore                    # git 무시 파일 목록
├── .cursorrules.bak              # 커서 관련 설정 백업 파일
├── docker-compose.yml            # 전체 프로젝트 Docker 설정
├── requirements.txt              # 전체 프로젝트 Python 의존성
├── Dockerfile                    # 전체 프로젝트 Docker 이미지
└── README.md                     # 📖 프로젝트 메인 문서
```

## 각 폴더 역할

### Backend (Python/FastAPI)
**주요 기술 스택:**
- **FastAPI** (0.104.1) - 고성능 Python 웹 프레임워크
- **SQLAlchemy** (2.0.23) - Python ORM (Object-Relational Mapping)
- **Uvicorn** (0.24.0) - ASGI 서버
- **Pydantic** (2.5.2) - 데이터 검증 및 직렬화
- **PyMongo** (4.6.1) - MongoDB 드라이버
- **Motor** (3.3.2) - 비동기 MongoDB 드라이버
- **MySQL Client** (2.2.1) - MySQL 데이터베이스 연결
- **Alembic** (1.12.1) - 데이터베이스 마이그레이션
- **Passlib** - 비밀번호 해싱 및 보안
- **Python-JOSE** - JWT 토큰 처리
- **NumPy & SciPy** - 수치 계산 및 데이터 분석

**역할:**
- RESTful API 서버 구축
- 사용자 인증 및 JWT 토큰 관리
- 데이터베이스 연결 및 ORM 관리 (MySQL, MongoDB)
- 매칭 알고리즘 및 비즈니스 로직
- 파일 업로드 및 이미지 처리
- 실시간 채팅 서버 (WebSocket)
- 데이터 검증 및 보안 처리

### Frontend (React/Next.js)
**주요 기술 스택:**
- **Next.js** (15.3.3) - React 기반 풀스택 프레임워크
- **React** (19.0.0) - 사용자 인터페이스 라이브러리
- **TypeScript** (5.x) - 정적 타입 검사
- **Tailwind CSS** (3.4.3) - 유틸리티 우선 CSS 프레임워크
- **Zustand** (5.0.5) - 경량 상태 관리 라이브러리
- **Lucide React** (0.516.0) - 아이콘 라이브러리
- **Immer** (10.1.1) - 불변성 관리
- **ESLint** - 코드 품질 관리
- **PostCSS & Autoprefixer** - CSS 후처리

**아키텍처 특징:**
- **페이지별 모듈화**: 각 페이지별로 독립적인 hooks, store, components 폴더 구조
- **공통 모듈 분리**: 전역에서 사용되는 hooks와 store는 src 레벨에서 관리
- **라우트 그룹**: Next.js App Router의 라우트 그룹 기능 활용
- **동적 라우팅**: call/[id], matching/[id] 등 동적 페이지 구조

**역할:**
- 사용자 인터페이스 (UI) 구현
- 페이지별 상태 관리 및 전역 상태 관리
- API 통신 및 데이터 페칭
- 클라이언트 사이드 라우팅
- 반응형 웹 디자인
- 사용자 인증 상태 관리 (로그인별 독립적 관리)
- 실시간 통화 및 채팅 인터페이스
- 매칭 시스템 UI/UX
- 알림 시스템 (페이지별 독립적 store)

### Publish (UI/UX 디자인 시스템)
**주요 기술 스택:**
- **Next.js** (15.3.3) - 컴포넌트 문서화 및 스토리북
- **React** (19.0.0) - 컴포넌트 개발
- **TypeScript** (5.x) - 타입 안전성
- **Tailwind CSS** (3.4.3) - 디자인 시스템 구축
- **ESLint** - 코드 품질 관리

**역할:**
- 디자인 시스템 및 스타일 가이드 관리
- 재사용 가능한 UI 컴포넌트 라이브러리
- 컴포넌트 문서화 및 스토리북
- 브랜드 아이덴티티 및 테마 관리
- 프로토타이핑 및 디자인 검증
- 접근성(Accessibility) 가이드라인
- 반응형 디자인 패턴
- 애니메이션 및 인터랙션 디자인

## 개발 환경 및 도구

### 공통 도구
- **Docker** - 컨테이너화 및 배포
- **Git** - 버전 관리
- **ESLint** - 코드 품질 관리
- **TypeScript** - 타입 안전성

### 데이터베이스
- **MySQL** - 관계형 데이터베이스 (사용자 정보, 매칭 데이터)
- **MongoDB** - NoSQL 데이터베이스 (채팅 메시지, 로그)

### 배포 및 인프라
- **Docker Compose** - 로컬 개발 환경
- **Uvicorn** - Python ASGI 서버
- **Next.js** - 프론트엔드 빌드 및 배포

## 주요 기능

- 사용자 인증 및 로그인
- 1:1 매칭 시스템
- 실시간 채팅
- 알림 시스템

## 기여 방법

1. 이 저장소를 fork 합니다.
2. 새로운 브랜치를 만듭니다.
3. 변경사항을 커밋합니다.
4. Pull Request를 생성합니다.

## 라이선스

MIT 