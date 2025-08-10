# 🏠 홈서버 원격 접속 가이드

## 📋 개요

이 문서는 OMC 홈서버에 SSH/SFTP로 원격 접속하는 방법을 설명합니다.

## 🌐 서버 정보

- **서버 주소**: `omc249k.com` (도메인) 또는 공인 IP
- **SSH 포트**: `2222` (기본 22번이 아님!)
- **사용자**: `omc`
- **인증 방식**: SSH 키 기반 인증 (비밀번호 불가)

## 🔑 SSH 키 설정 (최초 1회만)

### 1단계: SSH 키 생성

**Windows (PowerShell/WSL):**
```powershell
# SSH 키 생성
ssh-keygen -t ed25519 -C "your-email@example.com" -f ~/.ssh/id_ed25519

# 키 생성 시 비밀번호는 엔터로 건너뛰기
```

**macOS/Linux:**
```bash
# SSH 키 생성
ssh-keygen -t ed25519 -C "your-email@example.com" -f ~/.ssh/id_ed25519

# 키 생성 시 비밀번호는 엔터로 건너뛰기
```

### 2단계: 공개키를 서버에 등록

**방법 1: 기존 접속이 가능한 경우**
```bash
# 공개키를 서버에 복사
ssh-copy-id -p 2222 omc@omc249k.com
```

**방법 2: 수동으로 등록**
```bash
# 1. 로컬에서 공개키 내용 확인
cat ~/.ssh/id_ed25519.pub

# 2. 서버 관리자에게 공개키 내용 전달
# 3. 서버 관리자가 ~/.ssh/authorized_keys에 추가
```

## 🖥️ SSH 접속 방법

### 기본 SSH 접속
```bash
# 도메인으로 접속
ssh -p 2222 omc@omc249k.com

# 또는 공인 IP로 접속 (IP 확인 필요)
ssh -p 2222 omc@[공인IP주소]
```

### 접속 확인 메시지
```
The authenticity of host 'omc249k.com (xxx.xxx.xxx.xxx)' can't be established.
ED25519 key fingerprint is SHA256:xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.
Are you sure you want to continue connecting (yes/no/[fingerprint])? yes
```

**처음 접속 시 `yes` 입력**

### 성공적인 접속 후
```
Welcome to Ubuntu 24.04.1 LTS (GNU/Linux 6.14.0-27-generic x86_64)
...
omc@omc:~$
```

## 📁 SFTP 접속 방법

### 기본 SFTP 접속
```bash
# 도메인으로 접속
sftp -P 2222 omc@omc249k.com

# 또는 공인 IP로 접속
sftp -P 2222 omc@[공인IP주소]
```

### SFTP 기본 명령어
```bash
# 파일 목록 보기
ls

# 디렉토리 변경
cd [디렉토리명]

# 파일 다운로드
get [파일명]

# 파일 업로드
put [파일명]

# 디렉토리 다운로드
get -r [디렉토리명]

# 디렉토리 업로드
put -r [디렉토리명]

# 연결 종료
exit
```

## 🔧 SSH 설정 파일 (선택사항)

### SSH 설정 파일 생성
**Windows**: `C:\Users\[사용자명]\.ssh\config`
**macOS/Linux**: `~/.ssh/config`

```bash
# 설정 파일 생성
touch ~/.ssh/config
```

### 설정 파일 내용
```
Host omc-server
    HostName omc249k.com
    Port 2222
    User omc
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
```

### 설정 후 간단 접속
```bash
# 설정 파일 사용 시
ssh omc-server

# SFTP도 동일하게
sftp omc-server
```

## 🚨 문제 해결

### 1. 연결이 안 되는 경우
```bash
# 연결 테스트
ping omc249k.com

# 포트 확인
telnet omc249k.com 2222
# 또는
nc -zv omc249k.com 2222
```

### 2. 인증 실패
```bash
# SSH 키 권한 확인
chmod 600 ~/.ssh/id_ed25519
chmod 644 ~/.ssh/id_ed25519.pub

# SSH 디렉토리 권한 확인
chmod 700 ~/.ssh
```

### 3. 호스트 키 변경 경고
```bash
# 기존 호스트 키 삭제
ssh-keygen -R omc249k.com
ssh-keygen -R [공인IP주소]
```

### 4. 디버그 모드로 접속
```bash
# 상세한 오류 정보 확인
ssh -v -p 2222 omc@omc249k.com
```

## 📂 주요 디렉토리 구조

```
/home/omc/
├── OMC/                    # 메인 프로젝트
│   ├── backend/           # 백엔드 서버
│   ├── frontend/          # 프론트엔드
│   └── publish/           # 배포용
├── .ssh/                  # SSH 키 파일들
└── ...
```

## 🔍 유용한 명령어

### 시스템 정보 확인
```bash
# 시스템 상태
htop
# 또는
top

# 디스크 사용량
df -h

# 메모리 사용량
free -h

# 네트워크 연결
netstat -tulpn
```

### Docker 컨테이너 관리
```bash
# 컨테이너 상태 확인
cd ~/OMC/backend
sudo docker compose ps

# 로그 확인
sudo docker compose logs [서비스명]

# 컨테이너 재시작
sudo docker compose restart [서비스명]
```

## 📞 지원

### 문제 발생 시 확인사항
1. **네트워크 연결**: 인터넷 연결 상태
2. **도메인 해석**: `nslookup omc249k.com`
3. **포트 접근**: 방화벽 설정
4. **SSH 키**: 키 파일 존재 및 권한
5. **서버 상태**: 서버 관리자에게 문의

### 연락처
- **서버 관리자**: [관리자 연락처]
- **긴급 상황**: [긴급 연락처]

---

**마지막 업데이트**: 2025-08-10  
**문서 버전**: v1.0  
**보안 등급**: 내부용
