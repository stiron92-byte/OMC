# 🚀 홈서버 원격 접속 - 빠른 시작 가이드

## ⚡ 5분 만에 접속하기

### 📋 사전 준비사항
- Windows/macOS/Linux PC
- 인터넷 연결
- 서버 관리자로부터 SSH 키 받기

---

## 🔑 1단계: SSH 키 설정

### Windows 사용자
```powershell
# 1. PowerShell 실행 (관리자 권한)
# 2. SSH 키 생성
ssh-keygen -t ed25519 -f C:\Users\[사용자명]\.ssh\id_ed25519

# 3. 비밀번호 입력 시 엔터만 누르기 (2번)
```

### macOS/Linux 사용자
```bash
# 1. 터미널 실행
# 2. SSH 키 생성
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519

# 3. 비밀번호 입력 시 엔터만 누르기 (2번)
```

---

## 📤 2단계: 공개키 전송

### 공개키 내용 확인
```bash
# Windows
type C:\Users\[사용자명]\.ssh\id_ed25519.pub

# macOS/Linux
cat ~/.ssh/id_ed25519.pub
```

### 서버 관리자에게 전송
1. 위 명령어로 나온 내용을 **전체 복사**
2. 서버 관리자에게 **텍스트로 전송**
3. 관리자가 서버에 등록 완료 후 알림 받기

---

## 🖥️ 3단계: SSH 접속

### 기본 접속 명령어
```bash
ssh -p 2222 omc@omc249k.com
```

### 첫 접속 시 확인 메시지
```
The authenticity of host 'omc249k.com' can't be established.
Are you sure you want to continue connecting (yes/no)? yes
```

### 성공 메시지
```
Welcome to Ubuntu 24.04.1 LTS
omc@omc:~$
```

---

## 📁 4단계: SFTP 접속 (파일 전송용)

### SFTP 접속
```bash
sftp -P 2222 omc@omc249k.com
```

### 기본 명령어
```bash
# 파일 목록
ls

# 파일 다운로드
get 파일명

# 파일 업로드
put 파일명

# 종료
exit
```

---

## ⚙️ 5단계: 편의 설정 (선택사항)

### SSH 설정 파일 생성
```bash
# Windows: C:\Users\[사용자명]\.ssh\config
# macOS/Linux: ~/.ssh/config

Host omc-server
    HostName omc249k.com
    Port 2222
    User omc
    IdentityFile ~/.ssh/id_ed25519
```

### 설정 후 간단 접속
```bash
ssh omc-server
sftp omc-server
```

---

## 🚨 문제 해결

### 연결이 안 될 때
```bash
# 1. 도메인 확인
ping omc249k.com

# 2. 포트 확인
telnet omc249k.com 2222

# 3. 디버그 모드
ssh -v -p 2222 omc@omc249k.com
```

### 인증 실패 시
```bash
# 1. 키 파일 권한 확인
chmod 600 ~/.ssh/id_ed25519

# 2. 서버 관리자에게 문의
```

---

## 📞 지원

### 연락처
- **서버 관리자**: [관리자 연락처]
- **긴급 상황**: [긴급 연락처]

### 확인사항
1. 인터넷 연결 상태
2. SSH 키 파일 존재
3. 포트 2222 사용 확인
4. 도메인 omc249k.com 해석 가능

---

**⏱️ 예상 소요 시간**: 5-10분  
**📋 필요 도구**: 터미널/PowerShell  
**�� 보안**: SSH 키 기반 인증
