#!/bin/bash

# Enhanced Matching 문제 해결 스크립트
# 홈서버에서 실행

echo "🚀 Enhanced Matching 문제 해결 시작..."

# 현재 디렉토리 확인
cd /home/kjh5555/OMC/backend

# MariaDB에 SQL 스크립트 실행
echo "📊 데이터베이스 테이블 설정 중..."
mysql -u user -ppassword senior_dating < migration/fix_matching_issues.sql

if [ $? -eq 0 ]; then
    echo "✅ Enhanced Matching 테이블 설정 완료!"
    echo "📋 테이블 상태 확인:"
    mysql -u user -ppassword senior_dating -e "SHOW TABLES LIKE 'matching%';"
else
    echo "❌ SQL 실행 중 오류 발생"
    exit 1
fi

echo "🎯 문제 해결 완료!"
