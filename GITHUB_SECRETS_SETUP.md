# GitHub Secrets 설정 가이드

## 🔧 **GitHub Secrets 설정 방법**

### **1. GitHub 저장소로 이동**
- https://github.com/kjh5555/OMC 접속
- Settings > Secrets and variables > Actions 클릭

### **2. 필요한 Secrets 추가**

SSH_PRIVATE_KEY 추가
"New repository secret" 버튼 클릭
Name: SSH_PRIVATE_KEY
Value: 아래 내용을 복사해서 붙여넣기


#### **SSH_PRIVATE_KEY**
```
-----BEGIN OPENSSH PRIVATE KEY-----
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
-----END OPENSSH PRIVATE KEY-----
```

"Add secret" 버튼 클릭
1-3. SERVER_HOST 추가
"New repository secret" 버튼 클릭
Name: SERVER_HOST
Value: 192.168.219.100
"Add secret" 버튼 클릭
1-4. SERVER_USER 추가
"New repository secret" 버튼 클릭
Name: SERVER_USER
Value: omc
"Add secret" 버튼 클릭

#### **SERVER_HOST**
```
192.168.219.100
```

#### **SERVER_USER**
```
omc
```

### **3. 설정 완료 확인**

Secrets 설정이 완료되면:
1. GitHub Actions 탭에서 워크플로우 실행 상태 확인
2. main 브랜치에 푸시 시 자동 배포 시작
3. 로컬 서버에서 배포 로그 확인: `tail -f backend/logs/deploy.log`

---

## 🚀 **자동 배포 테스트**

### **테스트 방법**
1. 로컬에서 코드 수정
2. Git 커밋 및 푸시
3. GitHub Actions에서 배포 진행 상황 확인
4. 로컬 서버에서 자동 배포 완료 확인

### **모니터링 명령어**
```bash
# 배포 상태 확인
cd /home/omc/OMC/backend
./deploy_monitor.sh

# 실시간 로그 확인
tail -f logs/deploy.log

# 컨테이너 상태 확인
docker compose ps
```

---

## ⚠️ **주의사항**

1. **SSH 키 보안**: SSH 개인키는 절대 공개하지 마세요
2. **SSH 포트**: 서버는 포트 2222에서 SSH를 실행합니다 (기본 22 포트는 차단됨)
3. **방화벽 설정**: 서버의 SSH 포트(2222)가 열려있어야 합니다
4. **권한 설정**: omc 사용자가 Docker 명령어를 실행할 수 있어야 합니다
5. **네트워크 연결**: GitHub Actions에서 서버로 SSH 연결이 가능해야 합니다

---

## 🔍 **문제 해결**

### **SSH 연결 실패 시**
```bash
# SSH 연결 테스트 (포트 2222 사용)
ssh -p 2222 omc@192.168.219.100

# SSH 키 권한 확인
ls -la ~/.ssh/
chmod 600 ~/.ssh/omc_deploy_key
chmod 644 ~/.ssh/omc_deploy_key.pub
```

### **배포 실패 시**
```bash
# 로그 확인
tail -f backend/logs/deploy.log

# 수동 배포 테스트
cd /home/omc/OMC/backend
./deploy.sh
```

### **Fail2ban 상태 확인**
```bash
# Fail2ban 상태 확인
sudo fail2ban-client status

# SSH jail 상태 확인
sudo fail2ban-client status sshd

# 차단된 IP 목록 확인
sudo fail2ban-client banned
```
