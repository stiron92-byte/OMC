#!/usr/bin/env python3
"""
모든 사용자의 랜덤 통화 동의를 true로 설정
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# SQLAlchemy 없이 직접 SQL 실행
import sqlite3
import os

def update_all_consent():
    """모든 사용자의 random_call_consent를 true로 설정"""
    
    # 데이터베이스 파일 경로 찾기
    db_paths = [
        "app.db",
        "omc.db", 
        "database.db",
        "../database.db"
    ]
    
    db_path = None
    for path in db_paths:
        if os.path.exists(path):
            db_path = path
            break
    
    if not db_path:
        print("❌ 데이터베이스 파일을 찾을 수 없습니다.")
        return False
    
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # 현재 상태 확인
        cursor.execute("SELECT COUNT(*) FROM users")
        total_users = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM users WHERE random_call_consent = 1")
        consent_users = cursor.fetchone()[0]
        
        print(f"📊 현재 상태:")
        print(f"  - 전체 사용자: {total_users}명")
        print(f"  - 랜덤 통화 동의: {consent_users}명")
        
        # 모든 사용자의 random_call_consent를 true로 설정
        cursor.execute("UPDATE users SET random_call_consent = 1")
        updated_count = cursor.rowcount
        
        conn.commit()
        
        print(f"✅ {updated_count}명의 사용자 동의 상태를 true로 변경했습니다.")
        
        # 결과 확인
        cursor.execute("SELECT COUNT(*) FROM users WHERE random_call_consent = 1")
        new_consent_users = cursor.fetchone()[0]
        print(f"📞 랜덤 통화 동의 사용자: {new_consent_users}명")
        
        # 사용자 목록 출력
        cursor.execute("SELECT user_code, name, gender, random_call_consent FROM users")
        users = cursor.fetchall()
        
        print(f"\n👥 사용자 목록:")
        for user in users:
            consent_status = "✅" if user[3] else "❌"
            print(f"  - {user[0]}: {user[1]} ({user[2]}) {consent_status}")
        
        conn.close()
        return True
        
    except Exception as e:
        print(f"❌ 업데이트 실패: {e}")
        return False

if __name__ == "__main__":
    print("🚀 모든 사용자 랜덤 통화 동의 설정")
    print("=" * 50)
    
    success = update_all_consent()
    
    if success:
        print("\n🎉 설정 완료! 이제 랜덤 통화 테스트를 할 수 있습니다.")
    else:
        print("\n❌ 설정 실패")