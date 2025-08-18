# OMC 자동 배포 시스템 가이드

## 📋 목차
1. [시스템 개요](#시스템-개요)
2. [구현된 기능](#구현된-기능)
3. [실행 방법](#실행-방법)
4. [모니터링](#모니터링)
5. [로그 시스템](#로그-시스템)
6. [문제 해결](#문제-해결)
7. [파일 구조](#파일-구조)

## 🚀 시스템 개요

OMC 자동 배포 시스템은 Git main 브랜치의 변경사항을 감지하여 자동으로 코드를 다운로드하고 Docker 컨테이너를 재시작하는 완전 자동화된 배포 시스템입니다.

### 주요 특징
- **Git 푸시 감지**: 30초마다 main 브랜치 변경사항 확인
- **자동 배포**: 코드 다운로드 및 Docker 재시작
- **롤백 기능**: 배포 실패 시 자동 복구
- **실시간 로그**: 웹 기반 로그 뷰어
- **한국 시간**: 모든 로그에 KST 타임스탬프

## ✅ 구현된 기능

### 1. 자동 배포 시스템 (`auto_deploy.sh`)
- Git main 브랜치 푸시 감지
- 자동 코드 다운로드 (`git pull origin main`)
- Docker 컨테이너 재시작 (`docker compose down && docker compose up -d`)
- 배포 실패 시 자동 롤백
- 상세한 배포 로그 기록

### 2. 실시간 로그 시스템 (`host_log_collector.sh`)
- Docker 컨테이너 로그 실시간 수집 (5초마다)
- 한국 시간(KST) 타임스탬프 추가
- 로그 로테이션 (30일 보관)
- 지원 서비스: Backend, MariaDB, MongoDB, Redis

### 3. 웹 로그 뷰어 (`log_viewer.py`)
- 실시간 웹 기반 로그 확인
- 서비스별 로그 필터링
- 자동 새로고침 (30초마다)
- 로그 레벨별 색상 구분

### 4. 모니터링 시스템 (`deploy_monitor.sh`)
- 프로세스 상태 확인
- Docker 컨테이너 상태 모니터링
- Git 상태 및 시스템 리소스 확인

## 🎯 실행 방법

### 전체 서비스 시작 (권장)
```bash
cd /home/omc/OMC/backend
./start_all_services.sh
```

### 개별 서비스 시작

#### 자동 배포 시스템
```bash
cd /home/omc/OMC/backend
sudo nohup ./auto_deploy.sh > /dev/null 2>&1 &
```

#### 로그 수집기
```bash
cd /home/omc/OMC/backend
sudo nohup ./host_log_collector.sh > /dev/null 2>&1 &
```

### 서비스 중지

#### 자동 배포 시스템 중지
```bash
sudo pkill -f auto_deploy.sh
```

#### 로그 수집기 중지
```bash
sudo pkill -f host_log_collector.sh
```

#### 모든 서비스 중지
```bash
sudo pkill -f auto_deploy.sh
sudo pkill -f host_log_collector.sh
```

## 📊 모니터링

### 시스템 상태 확인
```bash
cd /home/omc/OMC/backend
./deploy_monitor.sh
```

### 실시간 로그 모니터링

#### 자동 배포 로그
```bash
cd /home/omc/OMC/backend
tail -f logs/auto_deploy.log
```

#### 로그 수집기 로그
```bash
cd /home/omc/OMC/backend
tail -f logs/collector.log
```

### 웹 기반 모니터링
- **로그 뷰어**: https://omc249k.com/api/v1/logs
- **시스템 상태**: https://omc249k.com/api/v1/logs/system-status

## 📝 로그 시스템

### 로그 파일 위치
```
/home/omc/OMC/backend/logs/
├── auto_deploy.log          # 자동 배포 로그
├── collector.log            # 로그 수집기 로그
├── backend.log              # 백엔드 로그
├── mariadb.log              # MariaDB 로그
├── mongodb.log              # MongoDB 로그
├── redis.log                # Redis 로그
└── *.log.YY-MM-DD           # 로그 백업 파일
```

### 로그 형식
```
[2025-08-17 12:52:40 KST] === 자동 배포 시스템 시작 ===
[2025-08-17 12:52:40 KST] 현재 커밋: ede42334341510c07ae66bfdb469a9c3490d4d4d
[2025-08-17 12:52:40 KST] 새로운 커밋 감지: ede42334341510c07ae66bfdb469a9c3490d4d4d
[2025-08-17 12:52:40 KST] 배포 시작...
```

### 웹 로그 뷰어 기능
- **서비스 선택**: Backend, MariaDB, MongoDB, Redis, All Services
- **라인 수 설정**: 10-1000줄
- **실시간 업데이트**: 30초마다 자동 새로고침
- **로그 레벨 색상**:
  - ERROR: 빨간색
  - WARN: 노란색
  - INFO: 초록색
  - DEBUG: 파란색

## 🔧 문제 해결

### 자동 배포가 작동하지 않는 경우

#### 1. 프로세스 상태 확인
```bash
ps aux | grep -E "(auto_deploy|host_log_collector)" | grep -v grep
```

#### 2. 로그 확인
```bash
tail -20 logs/auto_deploy.log
```

#### 3. Git 인증 문제
```bash
# Git 자격 증명 설정
git config --global credential.helper store

# SSH 키 등록 (GitHub)
# GitHub.com → Settings → SSH and GPG keys → New SSH key
```

#### 4. Docker 권한 문제
```bash
# Docker 그룹에 사용자 추가
sudo usermod -aG docker omc
```

### 로그가 표시되지 않는 경우

#### 1. 로그 수집기 상태 확인
```bash
ps aux | grep host_log_collector
```

#### 2. 로그 파일 권한 확인
```bash
ls -la logs/
sudo chown -R omc:omc logs/
```

#### 3. Docker 컨테이너 상태 확인
```bash
sudo docker compose ps
```

### 웹 로그 뷰어 접속 안 되는 경우

#### 1. Cloudflare Tunnel 상태 확인
```bash
sudo systemctl status cloudflared
```

#### 2. 백엔드 서비스 상태 확인
```bash
curl -I http://localhost:8000/api/v1/logs
```

## 📁 파일 구조

```
/home/omc/OMC/backend/
├── auto_deploy.sh              # 자동 배포 스크립트
├── deploy_monitor.sh           # 모니터링 스크립트
├── start_all_services.sh       # 전체 서비스 시작 스크립트
├── host_log_collector.sh       # 로그 수집기
├── log_collector.sh            # 컨테이너 내부 로그 수집기
├── logs/                       # 로그 파일 디렉토리
│   ├── auto_deploy.log
│   ├── collector.log
│   ├── backend.log
│   ├── mariadb.log
│   ├── mongodb.log
│   └── redis.log
├── app/
│   └── api/
│       └── v1/
│           └── log_viewer.py   # 웹 로그 뷰어 API
└── app/guide/
    └── AUTO_DEPLOYMENT_GUIDE.md # 이 문서
```

## 🎯 사용 시나리오

### 1. 개발자 워크플로우
```
1. 코드 수정
2. Git 커밋 및 푸시
3. 자동 배포 감지 (30초 이내)
4. 웹에서 로그 확인
5. 배포 완료 확인
```

### 2. 모니터링 워크플로우
```
1. ./deploy_monitor.sh 실행
2. 시스템 상태 확인
3. tail -f logs/auto_deploy.log로 실시간 모니터링
4. 웹 로그 뷰어로 상세 로그 확인
```

### 3. 문제 해결 워크플로우
```
1. ./deploy_monitor.sh로 상태 진단
2. 로그 파일 확인
3. 프로세스 재시작
4. 서비스 상태 재확인
```

## 🔐 보안 고려사항

### 1. Git 인증
- SSH 키 기반 인증 권장
- Personal Access Token 사용 가능
- 자격 증명 안전한 저장

### 2. 로그 보안
- 로그 파일 접근 권한 제한
- 민감한 정보 로그에서 제외
- 정기적인 로그 백업

### 3. 시스템 보안
- sudo 권한으로 실행
- 프로세스 격리
- 네트워크 접근 제한

## 📞 지원

### 문제 발생 시 확인 사항
1. 프로세스 상태 확인
2. 로그 파일 확인
3. Docker 컨테이너 상태 확인
4. 네트워크 연결 상태 확인

### 연락처
- 시스템 관리자: omc@omc249k.com
- GitHub 저장소: https://github.com/kjh5555/OMC

---

**마지막 업데이트**: 2025-08-17 12:53 KST  
**버전**: 1.0.0  
**작성자**: OMC Development Team
