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
├── backend/                    # 백엔드 로직 및 서버 관련 코드
├── frontend/                   # 프론트엔드(화면단) 코드
│   ├── .next/                  # Next.js 빌드 결과물
│   ├── node_modules/           # 의존성 모듈
│   ├── public/                 # 정적 파일
│   ├── src/                    # 소스 코드
│   │   ├── app/                # Next.js App Router 페이지
│   │   ├── components/         # 재사용 가능한 UI 컴포넌트
│   │   ├── hooks/              # 커스텀 React 훅
│   │   ├── store/              # 상태 관리 (Zustand 등)
│   │   ├── utils/              # 유틸리티 함수
│   │   ├── lib/                # 라이브러리 설정
│   │   └── data/               # 정적 데이터
│   ├── test/                   # 테스트 파일
│   ├── package.json            # 프로젝트 설정 및 의존성
│   ├── tailwind.config.js      # Tailwind CSS 설정
│   ├── tsconfig.json           # TypeScript 설정
│   ├── next.config.ts          # Next.js 설정
│   └── README.md               # 프론트엔드 문서
├── publish/                    # UI/UX, 디자인, 스타일, 컴포넌트 등
│   ├── .next/                  # Next.js 빌드 결과물
│   ├── node_modules/           # 의존성 모듈
│   ├── public/                 # 정적 파일
│   ├── src/                    # 소스 코드
│   │   ├── app/                # Next.js App Router 페이지
│   │   ├── components/         # UI 컴포넌트
│   │   └── data/               # 데이터 파일
│   ├── test/                   # 테스트 파일
│   ├── package.json            # 프로젝트 설정 및 의존성
│   ├── tailwind.config.js      # Tailwind CSS 설정
│   ├── tsconfig.json           # TypeScript 설정
│   ├── next.config.ts          # Next.js 설정
│   └── README.md               # 퍼블리싱 문서
├── .git/                       # git 버전 관리 폴더
├── .gitignore                  # git 무시 파일 목록
├── .cursorrules.bak            # 커서 관련 설정 백업 파일
└── README.md                   # 프로젝트 설명 파일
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

**역할:**
- 사용자 인터페이스 (UI) 구현
- 상태 관리 및 데이터 플로우 제어
- API 통신 및 데이터 페칭
- 클라이언트 사이드 라우팅
- 반응형 웹 디자인
- 사용자 인증 상태 관리
- 실시간 채팅 인터페이스
- 매칭 시스템 UI/UX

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